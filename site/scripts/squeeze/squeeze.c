// A small, strong packer for the game's own code. On a slow line every kilobyte is a wait, and
// this makes the first download about 28% smaller than gzip does. It guesses each bit from what
// came before (the last few letters, the word so far, the last time this happened), blends the
// guesses, and only stores how wrong it was. The page carries the unpacking half, about 2 KB.
//
// build.sh turns this into squeeze.wasm (both halves, used while building the site) and
// unsqueeze.wasm (the unpacking half that travels inside the page).
#include <wasm_simd128.h>
typedef unsigned char u8;typedef unsigned short u16;typedef unsigned u32;
#define NC 7            /* contexts */
#define TB 16           /* 65536 slots each */
#define NI 16           /* two inputs a context, the last match, and a constant */
#define MAX 3000000
#define OUT __attribute__((visibility("default")))
static float st[4096],sq[4100],rate[32],mm[32];
static u16 T[NC][1<<TB][16];static u8 C[NC][1<<TB][16],K[NC][1<<TB];
static float W[768][NI] __attribute__((aligned(16))),V[65536][NI] __attribute__((aligned(16))),x[NI] __attribute__((aligned(16)));
static u8 text[MAX+16],pack[1<<20];static u32 last[1<<18];
static u16*tp[NC];static u8*cp[NC];static u32 h[NC];
static u32 n,at,mp,ml,word,prev,pp,lp,c4,lo,hi,val,ready;static int c0,pm,node,guess;static float pa,pb,*wa,*wb;

static u32 mix(u32 a){a*=0x9E3779B1u;return a^a>>13;}
static void begin(void){
 double e=1+1./268435456;for(int i=0;i<20;i++)e*=e;/* e^(1/256) */
 double v=1;for(int i=0;i<2048;i++)v/=e;for(int i=0;i<4100;i++){sq[i]=(float)(v/(1+v));v*=e;}
 for(int i=0,j=0;i<4096;i++){float p=(i+.5f)/4096;while(j<4096&&sq[j]<p)j++;st[i]=(j-2048)/256.f;}
 for(int i=0;i<32;i++)rate[i]=1/(i+1.5f),mm[i]=.5f+.0153f*i;
 for(int i=0;i<NC;i++)for(int j=0;j<1<<TB;j++){K[i][j]=0;for(int k=0;k<16;k++)T[i][j][k]=32768,C[i][j][k]=0;}
 for(int i=0;i<768;i++)for(int k=0;k<NI;k++)W[i][k]=.19f;
 for(int i=0;i<65536;i++)for(int k=0;k<NI;k++)V[i][k]=.19f;
 for(int i=0;i<1<<18;i++)last[i]=0;
 n=at=mp=ml=word=prev=pp=lp=c4=lo=val=ready=0;hi=~0u;x[15]=.3f;
}
/* Find each context's little tree of counters for the next four bits. */
static void slots(u32 salt){
 for(int k=0;k<NC;k++){
  u32 q=salt?h[k]+mix(salt+300):h[k];q^=q>>15;q*=0x85EBCA6Bu;q^=q>>13;
  u32 s=q&((1<<TB)-1),o=s^1;u8 ck=(u8)(q>>24|1);
  if(K[k][s]!=ck){if(K[k][o]==ck)s=o;else{if(C[k][o][1]<C[k][s][1])s=o;K[k][s]=ck;for(int z=0;z<16;z++)T[k][s][z]=32768,C[k][s][z]=0;}}
  tp[k]=T[k][s];cp[k]=C[k][s];
 }
}
static void letter(void){
 h[0]=mix((c4&0xff)+1);h[1]=mix((c4&0xffff)*7+3);h[2]=mix((c4&0xffffff)*11+5);h[3]=mix(c4*13+7);
 h[4]=mix((c4&0xffff00)+21);h[5]=mix(word*0x3D4D51CBu+(c4&0xff)+15);h[6]=mix(pp*0x2545F491u+word*0x3D4D51CBu+29);
 c0=1;node=1;pm=ml?text[mp]:-1;slots(0);
}
static float squash(float d){d=d>7.99f?7.99f:d<-7.99f?-7.99f:d;float f=(d+8)*256;int i=(int)f;return sq[i]+(sq[i+1]-sq[i])*(f-i);}
/* The chance, out of 65536, that the next bit is a one. */
static u32 chance(void){
 for(int k=0;k<NC;k++){int p=tp[k][node],c=cp[k][node];float s=st[p>>4];x[k*2]=c>3?s:s*c*.25f;x[k*2+1]=c?(p-32768)*(2.f/65536):0;}
 int e=ml>31?31:ml;x[14]=0;if(pm>=0){guess=pm>>7&1;float q=st[(int)(mm[e]*4095.f)];x[14]=guess?q:-q;}
 wa=W[(pm>=0?ml>15?512:256:0)+c0];wb=V[(c4&0xff)<<8|c0];
 // Four at a time, written out by hand, so packing and unpacking round every number the same way.
 v128_t a4=wasm_f32x4_splat(0),b4=a4;for(int k=0;k<NI;k+=4){v128_t q=wasm_v128_load(x+k);a4=wasm_f32x4_add(a4,wasm_f32x4_mul(wasm_v128_load(wa+k),q));b4=wasm_f32x4_add(b4,wasm_f32x4_mul(wasm_v128_load(wb+k),q));}
 float a=wasm_f32x4_extract_lane(a4,0)+wasm_f32x4_extract_lane(a4,1)+wasm_f32x4_extract_lane(a4,2)+wasm_f32x4_extract_lane(a4,3),b=wasm_f32x4_extract_lane(b4,0)+wasm_f32x4_extract_lane(b4,1)+wasm_f32x4_extract_lane(b4,2)+wasm_f32x4_extract_lane(b4,3);
 pa=squash(a);pb=squash(b);int q=(int)(squash((a+b)*.5f)*65536);return q<1?1:q>65535?65535:q;
}
static void learn(int bit){
 v128_t ea=wasm_f32x4_splat((bit-pa)*.03f),eb=wasm_f32x4_splat((bit-pb)*.03f);
 for(int k=0;k<NI;k+=4){v128_t q=wasm_v128_load(x+k);wasm_v128_store(wa+k,wasm_f32x4_add(wasm_v128_load(wa+k),wasm_f32x4_mul(ea,q)));wasm_v128_store(wb+k,wasm_f32x4_add(wasm_v128_load(wb+k),wasm_f32x4_mul(eb,q)));}
 int t=bit?65535:0;for(int k=0;k<NC;k++){int c=cp[k][node];tp[k][node]+=(int)((t-tp[k][node])*rate[c]);if(c<14)cp[k][node]=c+1;}
 if(pm>=0){int e=ml>31?31:ml,ok=guess==bit;mm[e]+=((ok?1:0)-mm[e])*.01f;if(mm[e]>.9997f)mm[e]=.9997f;pm=ok?pm<<1&255:-1;}
 c0=c0<<1|bit;node=node<<1|bit;if(c0>=16&&c0<32){slots(c0);node=1;}
}
static void typed(u8 c){
 text[n++]=c;c4=c4<<8|c;
 if(ml&&text[mp]==c)ml++,mp++;else ml=0;
 if((c>='a'&&c<='z')||(c>='A'&&c<='Z')||(c>='0'&&c<='9')||c=='_'||c=='$')word=(word+c+1)*0x2F0B4C47u;
 else{if(word){prev=word;word=0;}pp=(lp&0xff)<<8|c;lp=c;}
 if(n>5){u32 q=0;for(int k=1;k<7;k++)q=(q+(k<=n?text[n-k]:0)+1)*0x2F0B4C47u;q>>=14;
  if(!ml&&(mp=last[q])){while(ml<32&&ml<mp&&text[mp-ml-1]==text[n-ml-1])ml++;if(ml<5)ml=0;}last[q]=n;}
}
static u32 split(u32 q){u32 r=hi-lo;return lo+(r>>16)*q+((r&0xffff)*q>>16);}
OUT u8*input(void){return pack;}
OUT u8*output(void){return text;}
OUT void start(void){begin();}
/* Unpack as far as the bytes that have arrived allow. Returns how much text there is so far. */
OUT u32 more(u32 have,u32 all,u32 size){
 if(!ready){if(have<4)return 0;for(int i=0;i<4;i++)val=val<<8|pack[at++];ready=1;}
 while(n<size&&(at+24<have||have>=all)){
  letter();while(c0<256){u32 mid=split(chance());int bit=val<=mid;if(bit)hi=mid;else lo=mid+1;learn(bit);
   while(!((lo^hi)>>24)){lo<<=8;hi=hi<<8|255;val=val<<8|(at<all?pack[at]:0);at++;}}
  typed((u8)c0);
 }
 return n;
}
#ifdef PACK
static u8 raw[MAX];
OUT u8*source(void){return raw;}
OUT u32 squeeze(u32 size){
 begin();u32 o=0;for(u32 i=0;i<size;i++){letter();for(int b=7;b>=0;b--){int bit=raw[i]>>b&1;u32 mid=split(chance());if(bit)hi=mid;else lo=mid+1;learn(bit);while(!((lo^hi)>>24)){pack[o++]=hi>>24;lo<<=8;hi=hi<<8|255;}}typed(raw[i]);}
 for(int i=0;i<4;i++){pack[o++]=hi>>24;hi<<=8;}return o;
}
#endif
