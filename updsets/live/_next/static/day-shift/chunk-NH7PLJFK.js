import{A as M,C as H,Ca as R,Da as Z,G as $,L as q,Ma as J,Na as V,O as j,P as O,R as A,S as U,aa as P,b as L,d as I,k as K,m as G,n as E,u as B}from"./chunk-WRS4VUJB.js";var se=(...u)=>new M(...u),y=(u,e,t)=>new M(u,e,t),le=se(-.8,.8,.56).normalize(),z={uSun:{value:le},uSunC:{value:y(2.5,2.02,1.42)},uSkyC:{value:y(.4,.53,.74)},uDirtC:{value:y(.42,.33,.26)},uZen:{value:y(.1,.33,.78)},uHor:{value:y(1.1,.82,.56)},uCool:{value:y(.62,.76,.92)},uGlow:{value:y(1.15,.62,.3)},uDay:{value:1},uTime:{value:0},uFog:{value:1/270},uGrain:{value:null},uPlan:{value:null},uPlanBox:{value:new H},uArt:{value:null},uShade:{value:null},uShadeM:{value:new $},uShadePx:{value:1/2048},uTown:{value:0},uFocus:{value:new M},uLamps:{value:null},uWet:{value:0},uRain:{value:0},uStorm:{value:0},uFlash:{value:0}},ue={sun:y(2.95,2.06,1.2),sky:y(.32,.45,.7),dirt:y(.42,.32,.24),zen:y(.1,.33,.78),hor:y(1.1,.82,.56),cool:y(.62,.76,.92),glow:y(1.25,.64,.28),fog:1/290},ce={sun:y(.2,.27,.48),sky:y(.13,.15,.3),dirt:y(.11,.08,.12),zen:y(.018,.026,.085),hor:y(.26,.15,.26),cool:y(.14,.12,.28),glow:y(.1,.12,.2),fog:1/230},Q={sun:y(2.15,.98,.4),sky:y(.33,.31,.54),dirt:y(.36,.22,.21),zen:y(.085,.13,.42),hor:y(1.3,.5,.23),cool:y(.5,.34,.56),glow:y(1.7,.6,.2),fog:1/255},_=new M;function ge(u,e=0){let t=z,o=u<.5,n=o?ce:Q,p=o?Q:ue,c=o?u*2:u*2-1,r=(a,i)=>a.value.lerpVectors(n[i],p[i],c);if(r(t.uSunC,"sun"),r(t.uSkyC,"sky"),r(t.uDirtC,"dirt"),r(t.uZen,"zen"),r(t.uHor,"hor"),r(t.uCool,"cool"),r(t.uGlow,"glow"),t.uDay.value=o?u*.8:.4+(u-.5)*1.2,t.uFog.value=n.fog+(p.fog-n.fog)*c,t.uStorm.value=e,e>.002){let a=(s,f)=>{let l=s.value,h=(l.x*.3+l.y*.55+l.z*.15)*f;l.lerp(_.set(h*.93,h,h*1.09),e)};a(t.uSunC,.11),a(t.uSkyC,1.1),a(t.uDirtC,.8),a(t.uZen,1.3),a(t.uHor,.62),a(t.uCool,.78),a(t.uGlow,.05);let i=(1-t.uDay.value)*e;t.uZen.value.add(_.set(.02,.013,.015).multiplyScalar(i)),t.uHor.value.add(_.set(.012,.005,.002).multiplyScalar(i)),t.uDay.value*=1-.26*e,t.uFog.value*=1+.85*e}}function ye(u){let e=(u%24+24)%24,t=(o,n)=>{let p=Math.max(0,Math.min(1,(e-o)/(n-o)));return p*p*(3-2*p)};return e>=7.4&&e<16.6?1:e>=16.6&&e<18.3?1-t(16.6,18.3)*.5:e>=18.3&&e<19.6?.5-t(18.3,19.6)*.5:e>=5.4&&e<6.4?t(5.4,6.4)*.5:e>=6.4&&e<7.4?.5+t(6.4,7.4)*.5:0}function be(){let e=new Uint8Array(262144),t=(r,a,i)=>{let s=Math.imul(r,374761393)+Math.imul(a,668265263)+Math.imul(i,1442695041);return s=Math.imul(s^s>>>13,1274126177),((s^s>>>16)>>>0)/4294967296},o=(r,a,i,s)=>{let f=r*i/256,l=a*i/256,h=Math.floor(f),d=Math.floor(l),x=f-h,v=l-d,m=x*x*(3-2*x),g=v*v*(3-2*v),b=(w,k)=>t((h+w)%i,(d+k)%i,s);return(b(0,0)*(1-m)+b(1,0)*m)*(1-g)+(b(0,1)*(1-m)+b(1,1)*m)*g},n=24,p=Array.from({length:n*n},(r,a)=>[(a%n+t(a%n,Math.floor(a/n),7))/n*256,(Math.floor(a/n)+t(a%n,Math.floor(a/n),8))/n*256,t(a%n,Math.floor(a/n),9)]);for(let r=0;r<256;r++)for(let a=0;a<256;a++){let i=(o(a,r,4,1)*8+o(a,r,8,2)*4+o(a,r,16,3)*2+o(a,r,32,4))/15,s=o(a,r,128,5)*.5+t(a,r,6)*.5,f=1e9,l=1e9,h=0,d=Math.floor(a/256*n),x=Math.floor(r/256*n);for(let b=-1;b<2;b++)for(let w=-1;w<2;w++){let k=p[(d+w+n)%n+(x+b+n)%n*n],S=Math.abs(k[0]-a),T=Math.abs(k[1]-r);S=Math.min(S,256-S),T=Math.min(T,256-T);let D=S*S+T*T;D<f?(l=f,f=D,h=k[2]):D<l&&(l=D)}let v=Math.min(1,(Math.sqrt(l)-Math.sqrt(f))/7)*.6+h*.4,m=1-Math.min(1,Math.abs(o(a,r,6,11)*.6+o(a,r,12,12)*.3+o(a,r,40,13)*.1-.5)*9),g=(r*256+a)*4;e[g]=i*255,e[g+1]=s*255,e[g+2]=v*255,e[g+3]=m*255}let c=new P(e,256,256);return c.wrapS=c.wrapT=K,c.generateMipmaps=!0,c.minFilter=E,c.magFilter=G,c.anisotropy=4,c.needsUpdate=!0,c}var X={shade:!1},Y=`#ifdef RAW_SHADE
uniform highp sampler2D uShade;
float sunTap(vec3 q){vec2 s=q.xy/uShadePx-.5,f=fract(s);ivec2 i=ivec2(floor(s));vec4 k=step(vec4(q.z),vec4(texelFetch(uShade,i,0).r,texelFetch(uShade,i+ivec2(1,0),0).r,texelFetch(uShade,i+ivec2(0,1),0).r,texelFetch(uShade,i+ivec2(1,1),0).r));return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
#else
uniform highp sampler2DShadow uShade;
float sunTap(vec3 q){return texture(uShade,q);}
#endif
`,ee=()=>X.shade?{RAW_SHADE:""}:{},te=`
uniform vec3 uSun,uSunC,uSkyC,uDirtC,uZen,uHor,uCool,uGlow;uniform float uDay,uTime,uFog,uShadePx,uWet,uRain,uStorm,uFlash;uniform sampler2D uGrain;
${Y}uniform mat4 uShadeM;uniform sampler2D uLamps;uniform vec4 uPlanBox;
/** Pools of light under the street lamps and in front of the shops. */
vec3 lampLight(vec3 w,float up){
 if(uDay>.985)return vec3(0.);vec3 l=texture2D(uLamps,(w.xz-uPlanBox.xy)*uPlanBox.zw).rgb;return l*l*1.55*(1.-uDay)*smoothstep(6.4,2.4,w.y)*(.40+.60*max(up,0.));
}
vec3 heaven(vec3 d){
 float h=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);
 float side=.5+.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz));side*=side;
 vec3 low=mix(uCool,uHor,side),k=mix(low,uZen,1.-pow(1.-h,4.6));k=mix(k,uZen*.70,smoothstep(.40,1.,h));
 return k+uGlow*(.34*pow(s,6.)+.42*pow(s,40.))*(1.-.5*h);
}
vec3 haze(vec3 k,vec3 toEye,float D){
 vec3 d=-toEye;d.y=max(d.y,0.)*.6+.015;float f=1.-exp(-pow(D*uFog,1.45));
 return mix(k,heaven(normalize(d))*mix(1.,.94,uDay),clamp(f,0.,1.));
}
float townShade(vec3 w){
 vec3 q=(uShadeM*vec4(w,1.)).xyz;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998||q.z>.999)return 1.;
 vec2 e=vec2(uShadePx*1.15,uShadePx*.55);
 #ifdef RAW_SHADE
 return .5*(sunTap(vec3(q.xy+e*.6,q.z))+sunTap(vec3(q.xy-e*.6,q.z)));
 #else
 float s=sunTap(q)*2.;s+=sunTap(vec3(q.xy+e.xy,q.z))+sunTap(vec3(q.xy-e.xy,q.z))+sunTap(vec3(q.xy+vec2(-e.y,e.x),q.z))+sunTap(vec3(q.xy+vec2(e.y,-e.x),q.z));
 return s/6.;
 #endif
}`,ae=`
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
float walkers(){
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vec3 q=vDirectionalShadowCoord[0].xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;q.z+=directionalLightShadows[0].shadowBias;
 vec2 size=directionalLightShadows[0].shadowMapSize,t=q.xy*size-.5,i=floor(t),f=t-i;float s=0.;
 for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){
  float a=x==-1?1.-f.x:x==2?f.x:1.,b=y==-1?1.-f.y:y==2?f.y:1.;
  s+=a*b*texture2DCompare(directionalShadowMap[0],(i+vec2(float(x),float(y))+.5)/size,q.z);
 }
 vec2 edge=min(q.xy,1.-q.xy);return mix(1.,s/9.,smoothstep(.01,.08,min(edge.x,edge.y)));
 #else
 return 1.;
 #endif
}`,he=`
attribute vec4 face;attribute vec4 tone;attribute vec4 trait;
varying vec3 vW,vN;varying vec4 vC;varying vec2 vU;flat varying vec4 vS;flat varying int vK;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
 mat4 I=modelMatrix;
 #ifdef USE_INSTANCING
 I=modelMatrix*instanceMatrix;
 #endif
 vec4 w=I*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(I)*(face.xyz-128.)/127.);vK=int(face.w+.5);vC=vec4(pow(tone.rgb,vec3(2.2)),tone.a);vU=uv;vS=trait;
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(vW+vN*.03,1.);
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;
}`,fe=`
varying vec3 vW,vN;varying vec4 vC;varying vec2 vU;flat varying vec4 vS;flat varying int vK;
uniform sampler2D uPlan,uArt;
#include <common>
${te}${ae}
float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
float inside(vec2 p,vec2 h,vec2 px){vec2 d=(h-abs(p))/px+.5;return clamp(min(d.x,d.y),0.,1.);}
float line(float d,float w,float px){return 1.-smoothstep(w,w+px,abs(d));}
vec4 speck(vec2 p){return texture2D(uGrain,p);}

/** Where the water collects. */
float puddle(float broad,float fine,float more){return smoothstep(0.,.030,.452+more-broad*.58-fine*.42);}
/** A wet street shows you the sky, the rooftops and every light on the block, stretched toward you. */
vec3 sheen(vec2 p,vec3 V,float D,float pud,vec2 rough,out float F){
 vec2 rip=vec2(0.);
 if(uRain>.02&&D<30.){for(int i=0;i<2;i++){float s=i==0?2.7:4.1;vec2 q=p*s+float(i)*17.3,c=floor(q);float h=hash(c+float(i)*7.1),k=uTime*(1.1+.5*h)+h*9.,n=floor(k);k-=n;vec2 f=fract(q)-.5-(vec2(hash(c+n*.37+1.3),hash(c.yx+n*.71+4.7))-.5)*.56;float l=length(f);rip+=f/max(l,.01)*smoothstep(.10,.0,abs(l-k*.40))*(1.-k)*(1.-k);}rip*=uRain*(1.-smoothstep(9.,24.,D));}
 rough*=1.-.9*pud;vec3 N=normalize(vec3(rip.x*.55+rough.x,1.,rip.y*.55+rough.y)),R=reflect(-V,N);R.y=abs(R.y)+.012;R=normalize(R);
 F=mix(.025,1.,pow(1.-clamp(dot(N,V),0.,1.),4.))*mix(.62,1.,pud);
 float at=atan(R.x,R.z),roofs=.15+.05*sin(at*7.+1.)+.045*sin(at*17.+2.6);
 vec3 m=mix(mix(uDirtC,uHor,.35)*.42,heaven(R),smoothstep(roofs-.08,roofs+.08,R.y));
 vec2 q=p+R.xz*(4.2/max(R.y,.085));vec3 l=texture2D(uLamps,(q-uPlanBox.xy)*uPlanBox.zw).rgb;float pw=min(1.25,max(l.r,max(l.g,l.b)));
 return m+l*pw*pw*pw*2.3*(1.-uDay);
}
/** What the glass shows: the sky, a skyline and now and then the sun. */
vec3 mirror(vec3 N,vec3 V,float seed){
 vec3 R=reflect(-V,normalize(N+.018*(vec3(hash(vec2(seed,1.7)),hash(vec2(seed,4.1)),hash(vec2(seed,9.3)))-.5)));R.y=abs(R.y);
 float at=atan(R.x,R.z),roofs=.10+.045*sin(at*7.+1.)+.035*sin(at*17.+2.6)+.03*step(.2,sin(at*31.));
 vec3 k=mix(mix(uDirtC,uHor,.35)*.50,heaven(R),smoothstep(roofs-.02,roofs+.02,R.y));
 return k+uSunC*5.*pow(max(dot(R,uSun),0.),900.);
}
/** A furnished room behind a flat pane. p is on the glass, k is how far the view shifts per unit of depth. */
vec3 room(vec2 p,vec2 k,vec2 h,float depth,float seed,bool shop,out float lit){
 vec2 t=(h*sign(k)-p)/(k+1e-4*sign(k+1e-6));t=max(t,0.);float d=min(depth,min(t.x,t.y));vec2 q=p+k*d;float back=step(depth-.001,d),side=(1.-back)*step(t.x,t.y);
 vec3 wall=mix(vec3(.62,.52,.40),vec3(.45,.52,.55),hash(vec2(seed,3.1)));if(shop)wall=mix(wall,vec3(.75,.70,.62),.6);
 vec3 k3=wall*(back>.5?.62:side>.5?.42:q.y>0.?.75:.30);
 if(shop){
  if(back>.5||side>.5){float kind=hash(vec2(seed,2.2)),wide=kind<.4?7.5:kind<.75?4.6:2.6;vec2 g=vec2((back>.5?q.x:d)*wide,(q.y+h.y)*(kind<.75?2.5:1.25));vec2 i=floor(g),f=fract(g);float r=hash(i+seed);vec3 stuff=.5+.45*cos(6.283*(vec3(0.,.33,.67)+hash(vec2(seed,7.1))+r*(kind<.4?.45:.22)));stuff=mix(stuff,vec3(.60,.52,.42),.50+.3*hash(i.yx));float tall=.30+.52*hash(i.yx+seed),on=step(.12,r)*step(f.y,tall)*step(.06,f.x)*step(f.x,.94)*step(q.y,h.y*.5);k3=mix(k3,stuff*stuff*(.45+.35*f.y/tall),on);k3*=mix(1.,.40,step(.94,f.y));}
  else if(q.y>0.){k3+=vec3(1.6,1.45,1.15)*step(.72,fract(q.x*.9+.3))*step(.2,fract(d*.8));}
 }else{
  float n=hash(vec2(seed,8.8));if(back>.5){k3=mix(k3,vec3(.32,.20,.13),step(abs(q.x-h.x*(n-.5)),h.x*.42)*step(q.y,-h.y*.15));k3=mix(k3,.5+.5*cos(6.283*(vec3(0.,.33,.67)+n)),step(abs(q.x+h.x*.35),h.x*.22)*step(abs(q.y-h.y*.35),h.y*.25)*.8);}
 }
 lit=step(shop?.12:.52,hash(vec2(seed,5.5)));
 return k3*mix(1.,.45,d/depth);
}

void main(){
 vec3 N=normalize(vN),toEye=cameraPosition-vW;float D=length(toEye);vec3 V=toEye/D;
 vec3 a=vC.rgb,emit=vec3(0.),shine=vec3(0.);float ao=vC.a,gloss=0.,hard=24.,night=1.-uDay,shadeUp=.10;
 float near=1.-smoothstep(26.,64.,D);

 #ifdef GROUND
 {
  // The ground. A plan of the whole city says how far each point is from a curb, a wall, a lawn and water.
  vec2 p=vW.xz,uv=(p-uPlanBox.xy)*uPlanBox.zw;vec4 t=texture2D(uPlan,uv);float r=(t.r-.5)*8.,b=(t.g-.5)*8.,lawn=1.-t.b,wet=(t.a-.5)*8.;
  vec4 g1=speck(p*.021),g2=speck(p*.17),g3=speck(p*1.1);float px=max(fwidth(p.x),fwidth(p.y));
  ao=mix(.50,1.,smoothstep(-.1,1.9,b));float soak=uWet;
  if(vK==8){
   if(r<0.||wet<0.)discard;
   vec3 stone=vec3(.375,.335,.285)*(.80+.40*g1.r)*(.92+.16*g3.g);
   float joint=max(line(r-.20,.010,px),line(r-1.86,.014,px));
   vec3 walk=stone;walk*=1.-.45*joint*near;walk*=1.-.30*smoothstep(.62,.9,g2.r)*(1.-.4*g1.r);walk=mix(walk,walk*1.12,step(r,.2));
   // Past the sidewalk: grass, swept dirt and pavement, with ragged edges between them.
   float edge=lawn+(g2.r-.5)*.34+(g3.b-.5)*.10,grass=smoothstep(.44,.56,edge),bare=smoothstep(.30,.42,edge)*(1.-grass);
   vec3 lush=mix(vec3(.120,.185,.050),vec3(.270,.295,.095),g1.r*.7+g2.r*.45);lush*=.72+.55*g3.b;lush=mix(lush,vec3(.40,.35,.15),.5*smoothstep(.62,.85,g1.a*.35+g2.r*.65));
   vec3 dirt=mix(vec3(.40,.30,.19),vec3(.52,.41,.28),g2.r)*(.85+.3*g3.g);
   vec2 pq=p*.31;float big=max(line((fract(pq.x)-.5)/.31,.012,px),line((fract(pq.y)-.5)/.31,.012,px));
   vec3 yard=stone*vec3(.98,.95,.90)*(1.-.35*big*near)*(.90+.2*hash(floor(pq)));yard=mix(yard,yard*.72,smoothstep(.55,.85,g2.r)*.6);
   yard=mix(yard,dirt,bare);yard=mix(yard,lush,grass);
   a=mix(walk,yard,smoothstep(1.86,1.86+px+.02,r));
   a=mix(a,vec3(.42,.39,.35)*(.85+.3*g2.r),1.-smoothstep(.0,.45,wet)); // stone rim at the water
   N=normalize(vec3((g3.r-.5)*.16*near+(g3.b-.5)*.5*grass*near*step(1.86,r),1.,(g3.g-.5)*.16*near));
   ao*=mix(1.,.86,1.-smoothstep(.0,.10,r));soak*=1.-.88*grass*step(1.86,r);
  }else{
   if(r>0.){
    if(wet<0.)discard;
    // Seen from the street, this is the face of the curb.
    a=vec3(.40,.375,.335)*(.8+.35*g2.r);N=vec3(0.,.35,0.);ao*=mix(.45,.9,smoothstep(0.,.12,r));shadeUp=.16;
   }else{
    float inner=-r;
    a=vec3(.088,.086,.092)*(.80+.42*g1.r)*(.78+.44*g3.g);
    a*=1.-.26*smoothstep(.55,.0,abs(inner-1.75)-.35)*(.5+.5*g2.r); // where the tires go
    float patchy=smoothstep(.56,.575,speck(p*.0121+.37).r);a=mix(a,vec3(.060,.060,.066)*(.9+.2*g3.g),patchy*.75);
    float crack=smoothstep(.86,.97,speck(p*.047).a)*smoothstep(.42,.6,g1.r);a=mix(a,vec3(.018,.018,.021),crack*.85*near);
    a=mix(a,vec3(.03,.028,.03),smoothstep(.70,.86,speck(p*.083+.6).r)*smoothstep(.3,.0,abs(inner-1.7)-.2)*.7); // oil
    float gutter=smoothstep(.44+px,.44,inner);a=mix(a,vec3(.33,.31,.28)*(.75+.4*g2.r)*(1.-.4*line((fract((p.x+p.y)*.22)-.5)/.22,.012,px)*near),gutter);
    a*=1.-.45*smoothstep(.10,.0,inner);ao*=mix(.62,1.,smoothstep(0.,.35,inner));
    N=normalize(vec3((g3.g-.5)*.34*near,1.,(g3.r-.5)*.34*near));gloss=.20*(1.-gutter);hard=10.;
   }
  }
  if(soak>.01&&(vK==8||r<=0.)){
   // Rain goes to the low spots first, then the gutters.
   float gut=vK==8?0.:.085*smoothstep(1.6,.35,-r),pud=puddle(g1.r,g2.r,gut-.07*(1.-soak))*soak,F;vec3 m=sheen(p,V,D,pud,(g3.rg-.5)*.13*near,F);F*=soak;
   a*=mix(1.,vK==8?.60:.56,soak)*mix(1.,.62,pud);a*=1.-.7*F;emit+=m*F*mix(.62,1.,ao);gloss*=1.-soak;
  }
 }
 #else
 if(vK==1){
  a*=.86;
  // Walls: stucco, brick, siding or panels, with real depth in every window.
  vec3 G=N,R=vec3(N.z,0.,-N.x);vec2 size=vS.xy/16.,m=vU*size,px=max(fwidth(m),vec2(.0005));float design=floor(vS.z/8.),skin=vS.z-design*8.,seed=vS.w;
  vec4 g=speck(m*.13+seed*.17),h=speck(m*.9+seed*.31);float fine=1.-smoothstep(.05,.22,px.y);
  if(skin<.5){a*=.93+.14*g.r;a*=1.+(h.g-.5)*.16*fine;N=normalize(N+(R*(h.r-.5)+vec3(0.,h.b-.5,0.))*.14*fine);}
  else if(skin<1.5){vec2 k=vec2(m.x/.46,m.y/.17);float row=floor(k.y);k.x+=.5*mod(row,2.);vec2 i=vec2(floor(k.x),row),f=fract(k)-.5;float mortar=max(line(abs(f.x)*.46-.23,.010,px.x),line(abs(f.y)*.17-.085,.010,px.y));a*=.78+.44*hash(i+seed);a=mix(a,vec3(.42,.38,.33),mortar*.8*fine);a*=.9+.2*h.g;}
  else if(skin<2.5){float k=fract(m.y/.24);a*=.96+.08*g.r;a*=1.-.42*smoothstep(.86,.97,k)*fine;a*=1.+.08*k*fine;N=normalize(N+vec3(0.,-.18*fine,0.));}
  else{vec2 k=vec2(m.x/1.6,m.y/1.2);a*=1.-.20*max(line((fract(k.x+.5)-.5)*1.6,.010,px.x),line((fract(k.y+.5)-.5)*1.2,.010,px.y))*fine;a*=.95+.1*hash(floor(k+.5)+seed);}
  // Dust climbs the bottom yard of every wall. Rain leaves faint streaks.
  a*=1.-.24*smoothstep(1.1,0.,vW.y)*(.6+.6*g.r)-.10*smoothstep(.60,.9,speck(vec2(m.x*.6,m.y*.045)+seed).r);
  ao*=mix(.66,1.,smoothstep(0.,1.5,vW.y));
  if(design>.5){
   vec2 cell=floor(vU),q=(fract(vU)-.5)*size;float id=seed+cell.x*7.13+cell.y*31.7,trimW=.075,depth=.13;vec2 half2=min(vec2(.56,.62),size*.36),off=vec2(0.,.08),bars=vec2(2.,2.);vec3 trim=vec3(.82,.79,.72);bool shop=false,arch=false,tower=false;
   if(design<1.5){}
   else if(design<2.5){half2=min(vec2(1.0,.58),size*vec2(.40,.34));bars=vec2(2.,1.);trim=vec3(.55,.56,.57);trimW=.05;}
   else if(design<3.5){half2=size*vec2(.40,.37);bars=vec2(4.,3.);trim=vec3(.10,.11,.12);depth=.22;trimW=.05;off.y=0.;}
   else if(design<4.5){half2=size*vec2(.485,.27);bars=vec2(3.,1.);trim=vec3(.62,.60,.56);depth=.20;off.y=.05;}
   else if(design<5.5){half2=size*vec2(.47,.40);bars=vec2(1.,1.);trim=vec3(.16,.18,.20);depth=.06;trimW=.02;off.y=.04;tower=true;}
   else if(design<6.5){half2=vec2(size.x*.46,min(size.y*.40,1.25));off.y=-size.y*.5+half2.y+.34;bars=vec2(max(1.,floor(size.x/1.5)),1.);trim=vec3(.12,.13,.14);depth=.16;shop=true;}
   else if(design<7.5){half2=min(vec2(.50,.78),size*vec2(.34,.38));bars=vec2(2.,3.);trim=vec3(.20,.13,.09);depth=.26;arch=true;trimW=.03;}
   else if(design<8.5){half2=min(vec2(.52,1.04),size*.45);off.y=-size.y*.5+half2.y;}
   else if(design<9.5){half2=min(vec2(1.25,1.06),size*vec2(.45,.45));off.y=-size.y*.5+half2.y;}
   else{half2=min(vec2(.46,.95),size*vec2(.30,.40));bars=vec2(2.,4.);trim=vec3(.30,.33,.30);depth=.24;off.y=0.;}
   vec2 w=q-off;float open=inside(w,half2,px),border=inside(w,half2+trimW,px);
   if(arch){float top=half2.y-half2.x;float d=w.y>top?length(vec2(w.x,w.y-top))-half2.x:abs(w.x)-half2.x;d=max(d,-half2.y-w.y);open=clamp(.5-d/px.x,0.,1.);border=clamp(.5-(d-.09)/px.x,0.,1.);trim=vC.rgb*1.12;}
   // Far away a window is smaller than a pixel. Let it melt into the wall instead of sparkling.
   float melt=smoothstep(.30,.9,max(px.x/half2.x,px.y/half2.y));
   vec3 dir=-V;float into=max(dot(dir,-G),.12);vec2 k=vec2(dot(dir,R),dir.y)/into;
   if(design>7.5&&design<9.5){
    // Doors stay shut until somebody with a job knocks.
    vec3 paintc=.5+.5*cos(6.283*(vec3(.02,.36,.62)+hash(vec2(seed,2.))));paintc=mix(paintc*paintc*.6,vec3(.70,.66,.58),design>8.5?.85:.15);vec2 u=w/half2;
    float groove=design>8.5?line((fract(w.y/.48+.5)-.5)*.48,.018,px.y):max(line(abs(u.x)*half2.x-half2.x*.62,.014,px.x)*step(abs(u.y),.82),line(abs(abs(u.y)-.42)*half2.y-half2.y*.36,.014,px.y)*step(abs(u.x),.62));
    a=mix(a,mix(vec3(.80,.77,.70),paintc*(1.-.5*groove),open),border);ao*=mix(1.,.8,open*smoothstep(half2.y-.35,half2.y,w.y));
   }else{
    float sill=inside(w+vec2(0.,half2.y+trimW+.05),vec2(half2.x+trimW+.07,.045),px)*(tower||shop?0.:1.),under=inside(w+vec2(0.,half2.y+trimW+.17),vec2(half2.x+trimW+.05,.075),px)*(tower||shop?0.:1.);
    a*=1.-.34*under*(1.-melt);a=mix(a,trim,max(border*step(.001,trimW),sill)*(tower?1.:.96));
    vec2 e=w+k*depth;float pane=arch?open*inside(w+k*depth*.8,half2,px):open*inside(e,half2-.01,px);
    vec3 jamb=(arch?vC.rgb:trim)*(e.y>half2.y?.30:e.y<-half2.y?.95:.52);a=mix(a,jamb,open*(1.-pane)*(1.-melt));
    vec2 g2=(e/half2*.5+.5)*bars,near2=abs(fract(g2+.5)-.5)/bars*2.*half2;float mull=max(bars.x>1.5?line(near2.x,.020,px.x):0.,bars.y>1.5?line(near2.y,.018,px.y):0.);
    float litUp=0.;vec3 insideC;float curtain=0.;
    if(tower){insideC=vec3(.035,.045,.055);litUp=step(.55,hash(vec2(id,5.5)));if(litUp>.5)insideC=vec3(.8,.66,.42);insideC*=mix(1.,.5,step(.8,fract(vU.y)));}
    else{insideC=room(e,k,half2*vec2(1.15,1.05),shop?3.2:2.1,id,shop,litUp);
     if(!shop){float n=hash(vec2(id,1.1)),drop=n<.35?1.:n<.75?(n-.35)*2.:0.;vec3 cloth=mix(vec3(.78,.72,.60),.5+.5*cos(6.283*(vec3(0.,.33,.67)+hash(vec2(id,6.)))),.25);
      if(n<.75){curtain=step(half2.y-2.*half2.y*drop,e.y);cloth*=.86+.14*step(.5,fract(e.y*11.));}else{curtain=step(half2.x*(.35+.5*(n-.75)*2.),abs(e.x));cloth*=.75+.25*sin(e.x*46.);}
      insideC=mix(insideC*.8,cloth*.62,curtain);}}
    float fres=.07+.80*pow(1.-max(dot(G,V),0.),4.);if(tower)fres=max(fres,.42);
    vec3 glow=insideC*(shop?.55:.42)*uDay+insideC*night*(litUp>.5?(shop?vec3(2.7,2.25,1.6):vec3(2.6,1.75,.85)*mix(1.,.65,curtain)):vec3(.10,.12,.18));
    vec3 pic=glow+mirror(G,V,id)*fres*(tower?vec3(.72,.86,1.):vec3(1.));
    pic=mix(pic,trim*(uSkyC+uSunC*.25),mull*(1.-melt)*(tower?0.:1.));
    // Glass brings its own light, so it skips the paint below.
    vec3 lit=pic*mix(.55,1.,smoothstep(half2.y,half2.y-.35,e.y));
    if(melt>.0){vec3 avg=mirror(G,V,seed)*fres*.8+vec3(.05,.06,.07)*uDay+night*vec3(1.1,.75,.36)*litUp;lit=mix(lit,avg,melt);}
    float cover=pane;a*=1.-cover;emit+=lit*cover;gloss=0.;
   }
  }
 }else if(vK==2||vK==3){
  // Roofs. The tile runs down the slope on its own, whichever way the house faces.
  vec3 R=normalize(cross(vec3(0.,1.,0.),N)),U=cross(N,R);vec2 p=vec2(dot(vW,R),dot(vW,U));float px=max(fwidth(p.x),fwidth(p.y)),fine=1.-smoothstep(.07,.26,px);
  vec4 g=speck(p*.09);
  if(vK==2){vec2 k=p/vec2(.36,.50),i=floor(k),f=fract(k);float bump=cos(6.283*(f.x-.5)),r=hash(i);a*=mix(1.,.72+.50*r,fine*.9);a=mix(a,a*vec3(.72,.62,.62),step(.86,r)*fine);a*=.88+.24*g.r;a*=1.-fine*(.50*smoothstep(.30,-.9,bump)+.40*smoothstep(.16,.0,f.y));N=normalize(N-R*sin(6.283*(f.x-.5))*.62*fine+U*.10*fine);}
  else{vec2 k=p/vec2(.42,.27);k.x+=.5*mod(floor(k.y),2.);vec2 i=floor(k),f=fract(k);a*=mix(1.,.74+.46*hash(i),fine);a*=.85+.3*g.r;a*=1.-fine*(.45*smoothstep(.16,.0,f.y)+.25*step(f.x,.05));}
 }else if(vK==4){
  vec4 g=speck(vW.xz*.06),h=speck(vW.xz*.8);a*=(.80+.36*g.r)*(.93+.14*h.g);a*=1.-.30*near*line((fract(vW.x*.33)-.5)/.33,.03,fwidth(vW.x));a*=1.-.25*smoothstep(.62,.85,speck(vW.xz*.11+.4).r);
 }else if(vK==5){
  float f=.20+.78*pow(1.-max(dot(N,V),0.),3.);emit+=mirror(N,V,vS.w)*f*mix(.35,1.,uDay)+a*.30*(uSkyC*.8+.05);a*=.12;
 }else if(vK==6){
  float f=.05+.65*pow(1.-max(dot(N,V),0.),4.);emit+=heaven(reflect(-V,N))*f*.75*ao;gloss=.9;hard=70.;
 }else if(vK==7){
  emit+=a*mix(3.2,.55,uDay);a*=uDay;
 }else if(vK==10){
  // Road paint, worn where the tires cross it.
  vec4 g=speck(vW.xz*.21),h=speck(vW.xz*1.3);float worn=smoothstep(.50,.80,g.r*.55+h.g*.55);a=mix(a*(.82+.25*h.g),vec3(.10,.10,.105),worn*.75);shadeUp=.16;
 }else if(vK==11){
  a=texture2D(uArt,vU).rgb;emit+=a*night*vC.a*1.5;ao=1.;
 }else if(vK==12){
  vec3 o=abs(vN);vec2 p=o.y>max(o.x,o.z)?vW.xz:o.x>o.z?vW.zy:vW.xy;vec4 g=speck(p*.21),h=speck(p*.62);a*=.55+.95*h.b;a*=.8+.4*g.r;N=normalize(N+(vec3(g.g,h.r,h.g)-.5)*.9*near);emit+=a*uSunC*.10*max(dot(-V,uSun),0.);
 }else if(vK==13){
  vec2 p=vW.xz;vec4 g=speck(p*.045+vec2(uTime*.010,uTime*.006)),h=speck(p*.13-vec2(uTime*.018,-uTime*.011)),q=speck(p*.34+vec2(-uTime*.03,uTime*.024));vec3 n2=normalize(vec3((g.r-.5)*.5+(h.r-.5)*.42+(q.r-.5)*.22,1.,(h.g-.5)*.10+(h.r-g.r)*.5+(q.r-h.r)*.24));
  float f=.06+.86*pow(1.-max(dot(n2,V),0.),3.2);vec3 R=reflect(-V,n2);R.y=abs(R.y)+.02;float web=1.-smoothstep(.0,.07,abs(h.r-q.r*.5-g.r*.5+.02));emit+=heaven(normalize(R))*f+uSunC*3.2*pow(max(dot(R,uSun),0.),180.);a*=.42+.5*g.r;a+=vec3(.10,.17,.15)*web*near;N=n2;
 }else if(vK==16){
  // Chaparral on the hills.
  vec2 p=vW.xz+vW.y*vec2(.6,.4);vec4 g=speck(p*.006),h=speck(p*.021);a=mix(a*vec3(1.16,1.05,.82),a*vec3(.62,.74,.58),smoothstep(.40,.62,h.r*.6+g.r*.4));a*=.8+.4*g.r;
 }else if(vK==14){
  float k=vU.x*vS.x*.25;vec4 g=speck(vec2(k*.9,vU.y*.07)+vS.w*.11);a*=.70+.5*g.r;
 }else if(vK==15){
  if(vS.x>199.){
   // A traffic light. y is which lens, z is which way it faces, w is its own clock. Same rule as light() in streetlife.ts.
   float c=mod(uTime+vS.w*4.+vS.z*12.,24.),on=vS.y<.5?step(c,8.):vS.y<1.5?step(8.,c)*step(c,10.):step(10.,c);emit+=a*mix(6.,1.9,uDay)*on;a*=mix(.13,.5*uDay,on);
  }else{emit+=a*mix(6.,.35,uDay);a*=uDay;}
 }else{
  vec4 g=speck((vW.xz+vW.y*.7)*.35);a*=.90+.2*g.r;
 }
 if(uWet>.01&&vK!=13&&vK!=16){
  // Everything outside gets darker. Paint and doorsteps get the same shine as the ground around them.
  float up=smoothstep(.55,.95,vN.y);a*=1.-uWet*(.15+.23*up);
  if(up>.5&&vW.y<.5&&D<90.&&(vK==10||vK==0)){float F;vec3 m=sheen(vW.xz,V,D,puddle(speck(vW.xz*.021).r,speck(vW.xz*.17).r,-.07*(1.-uWet))*uWet,vec2(0.),F);F*=uWet*up;a*=1.-.7*F;emit+=m*F*.9;}
 }
 #endif

 float nl=max(dot(N,uSun),0.),sh=0.;if(nl>.001)sh=min(townShade(vW+normalize(vN+vec3(0.,.001,0.))*shadeUp),walkers());
 vec3 amb=mix(uDirtC,uSkyC,clamp(N.y*.5+.5,0.,1.))*ao;
 // Light bounces off a sunny street and warms the shady side of the block.
 amb+=uSunC*.075*vec3(1.,.80,.60)*(1.-abs(N.y))*uDay*ao;
 amb+=lampLight(vW,N.y)*ao;amb+=vec3(.70,.78,1.)*uFlash*ao;
 vec3 k=a*(uSunC*nl*sh+amb)+emit;
 if(gloss>.0){vec3 H=normalize(V+uSun);k+=uSunC*gloss*pow(max(dot(N,H),0.),hard)*sh*(.25+.75*pow(1.-max(dot(H,V),0.),3.));}
 gl_FragColor=vec4(haze(k,V,D),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function oe(u){let e=new U({uniforms:A.clone(V.lights),vertexShader:he,fragmentShader:fe,lights:!0,defines:{...ee(),...u?{GROUND:""}:{}}});return Object.assign(e.uniforms,z),e.name=u?"ground":"town",e}var me=null,ve=null,we=()=>me??(me=oe(!1)),ke=()=>ve??(ve=oe(!0));function Se(u){let e=new U({uniforms:A.clone(V.lights),lights:!0,side:u==="crown"?L:I,defines:{...ee(),[u.toUpperCase()]:""},vertexShader:`
attribute float sway;attribute vec3 tint;
varying vec3 vW,vN,vC;varying vec2 vU;varying float vTop;
uniform float uTime;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
 mat4 I=modelMatrix;
 #ifdef USE_INSTANCING
 I=modelMatrix*instanceMatrix;
 #endif
 vec4 w=I*vec4(position,1.);vN=normalize(mat3(I)*normal);
 vec2 root=I[3].xz;float gust=.55+.45*sin(uTime*.41+root.x*.045+root.y*.06),beat=sin(uTime*1.7+root.x*.9+root.y*.7+position.x*.8+position.z*.6)*gust;
 w.xz+=vec2(.92,.40)*sway*(.10*beat+.16*gust);w.y+=sway*.07*beat;
 vW=w.xyz;vU=uv;vTop=sway;vC=tint;
 #ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
 #endif
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(vW+vN*.05,1.);
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;
}`,fragmentShader:`
varying vec3 vW,vN,vC;varying vec2 vU;varying float vTop;uniform vec3 uFocus;
#include <common>
${te}${ae}
void main(){
 vec3 toEye=cameraPosition-vW;float D=length(toEye);vec3 V=toEye/D,N=normalize(vN),a=vC;float ao=1.,thin=.5;
 {vec3 e=cameraPosition-uFocus;float l=length(e),t=dot(vW-uFocus,e)/max(l*l,.01);if(t>.08&&t<1.2){float gone=1.-smoothstep(.35,1.0,length(vW-uFocus-e*t));vec2 g=floor(gl_FragCoord.xy);if(fract(g.x*.25+g.y*.5625)<gone*.92)discard;}}
 #ifdef PALM
  // Fronds are cut into leaflets, wide at the stem and gone at the tip.
  if(vU.y>1.5){float ring=fract(vW.y*3.4);a*=.62+.55*texture2D(uGrain,vec2(vU.x*1.5,vW.y*.35)).r;a*=1.-.26*smoothstep(.6,1.,ring)*(1.-smoothstep(12.,34.,D));thin=0.;}
  else{float side=abs(vU.x*2.-1.),teeth=abs(fract(vU.y*15.-side*.55)-.5)*2.,far=smoothstep(26.,70.,D);if(side>.07&&teeth<mix(.10+.62*side*side+.12*vU.y,.0,far*.7))discard;a*=.70+.45*teeth;a*=mix(1.15,.82,side);a=mix(a,a*vec3(1.5,1.18,.55),smoothstep(.72,1.,vU.y)*.55);if(!gl_FrontFacing)N=-N;}
 #endif
 #ifdef CROWN
  vec3 o=abs(vN);vec2 p=o.y>max(o.x,o.z)?vW.xz:o.x>o.z?vW.zy:vW.xy;vec4 g=texture2D(uGrain,p*.13),h=texture2D(uGrain,p*.30);
  float rim=dot(N,V);if(rim<.12+.34*h.b*(1.-smoothstep(45.,110.,D)))discard;
  a*=.50+.95*h.b;a*=.82+.36*g.r;N=normalize(N+(vec3(h.r,g.r,h.g)-.5)*.95);ao=mix(.50,1.,smoothstep(-.7,.5,vN.y))*mix(.78,1.,h.b);
 #endif
 #ifdef BLADE
  a*=mix(.45,1.15,vTop);ao=mix(.6,1.,vTop);N=vec3(0.,1.,0.);thin=.35;
 #endif
 float sun=dot(N,uSun),sh=min(townShade(vW+uSun*.35),walkers());
 vec3 k=a*(uSunC*sh*(max(sun,0.)*.85+max(-sun,0.)*thin*.55+.10)+mix(uDirtC,uSkyC,N.y*.5+.5)*ao);
 k*=1.-.22*uWet;k+=a*(uSkyC*.55+vec3(.030,.036,.062))*(1.-uDay)*(.55+.45*ao);k+=a*vec3(.70,.78,1.)*uFlash*ao;k+=a*lampLight(vW,.4);k+=a*vec3(1.3,1.25,.55)*uSunC*thin*.42*sh*pow(max(dot(-V,uSun),0.),3.);
 gl_FragColor=vec4(haze(k,V,D),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});return Object.assign(e.uniforms,z),e.name="leaf-"+u,e}function pe(u,e=!0){if(!(u instanceof R||u instanceof Z))return;let t=u.userData.shaded;if(t){e&&(t.value=1);return}let o=u.userData.shaded={value:e?1:0},n=u.onBeforeCompile,p=u.customProgramCacheKey;u.onBeforeCompile=(c,r)=>{n.call(u,c,r),Object.assign(c.uniforms,{uLamps:z.uLamps,uPlanBox:z.uPlanBox,uDay:z.uDay,uShade:z.uShade,uShadeM:z.uShadeM,uShadePx:z.uShadePx,uTown:z.uTown,uMine:o}),c.vertexShader=`varying vec3 vTownAt;
`+c.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
   vec4 townAt=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   townAt=instanceMatrix*townAt;
   #endif
   vTownAt=(modelMatrix*townAt).xyz;`),c.fragmentShader=(X.shade?`#define RAW_SHADE
`:"")+`varying vec3 vTownAt;uniform mat4 uShadeM;uniform sampler2D uLamps;uniform vec4 uPlanBox;uniform float uShadePx,uTown,uMine,uDay;
`+Y+c.fragmentShader.replace("#include <lights_fragment_begin>",J.lights_fragment_begin.replace(/getDirectionalLightInfo\(\s*directionalLight,\s*directLight\s*\);/,`getDirectionalLightInfo(directionalLight,directLight);
   if(uTown*uMine>.5){vec3 tq=(uShadeM*vec4(vTownAt+vec3(-.12,.16,.08),1.)).xyz;if(tq.x>.002&&tq.y>.002&&tq.x<.998&&tq.y<.998&&tq.z<.999){float ts=0.;for(int ti=0;ti<4;ti++)ts+=sunTap(vec3(tq.xy+uShadePx*vec2(ti<2?-.8:.8,ti==0||ti==2?-.8:.8),tq.z));directLight.color*=mix(.04,1.,ts*.25);}}`)+`
   if(uTown*uMine>.5&&uDay<.985){vec3 pool=texture2D(uLamps,(vTownAt.xz-uPlanBox.xy)*uPlanBox.zw).rgb;reflectedLight.directDiffuse+=diffuseColor.rgb*pool*pool*(1.-uDay)*1.1;}`)},u.customProgramCacheKey=()=>"shaded"+p.call(u),u.needsUpdate=!0}var W=null;function Me(u){for(let e of u){let t=e;if(t.isMesh)for(let o of Array.isArray(t.material)?t.material:[t.material])!(o instanceof R)||o.userData.alike||(o.userData.alike=!0,pe(o,!1),o.map||(W||(W=new P(new Uint8Array([255,255,255,255]),1,1),W.colorSpace=B,W.needsUpdate=!0),o.map=W,o.needsUpdate=!0))}}var F={plain:0,wall:1,tile:2,shingle:3,flat:4,glass:5,metal:6,glow:7,land:8,road:9,paint:10,art:11,leaf:12,water:13,wood:14,lamp:15,hill:16},Te={blank:0,sash:1,slider:2,loft:3,ribbon:4,tower:5,store:6,arch:7,door:8,garage:9,deco:10},De={stucco:0,brick:1,siding:2,panel:3},N=u=>Math.max(0,Math.min(255,Math.round(u))),ie=class{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.s=[];this.i=[];this.ox=0;this.oy=0;this.oz=0;this.cs=1;this.sn=0}get empty(){return!this.i.length}at(e,t,o=0,n=0){return this.ox=e,this.oy=n,this.oz=t,this.cs=Math.cos(o),this.sn=Math.sin(o),this}put(e,t,o,n,p,c,r,a,i,s,f,l){this.p.push(this.ox+e*this.cs+o*this.sn,this.oy+t,this.oz-e*this.sn+o*this.cs),this.n.push(N((n*this.cs+c*this.sn)*127+128),N(p*127+128),N((-n*this.sn+c*this.cs)*127+128),i),this.c.push(r>>16&255,r>>8&255,r&255,N(a*255)),this.u.push(s,f),this.s.push(l[0],l[1],l[2],l[3])}quad(e,t,o,n,p,c=0,r={}){let a=r.n;if(!a){let d=t[0]-e[0],x=t[1]-e[1],v=t[2]-e[2],m=n[0]-e[0],g=n[1]-e[1],b=n[2]-e[2];a=[x*b-v*g,v*m-d*b,d*g-x*m];let w=Math.hypot(...a)||1;a=[a[0]/w,a[1]/w,a[2]/w]}let i=this.p.length/3,s=r.u??[0,0,1,0,1,1,0,1],f=r.s??[0,0,0,0],l=r.ao??1,h=typeof l=="number"?[l,l,l,l]:l;[e,t,o,n].forEach((d,x)=>this.put(d[0],d[1],d[2],a[0],a[1],a[2],p,h[x],c,s[x*2],s[x*2+1],f)),this.i.push(i,i+1,i+2,i,i+2,i+3)}tri(e,t,o,n,p=0,c=1){this.quad(e,t,o,o,n,p,{ao:c}),this.i.length-=3}box(e,t,o,n,p,c,r,a={}){let i=e-n/2,s=e+n/2,f=o-c/2,l=o+c/2,h=t+p,d=a.kind??0,x=a.skip??"b",v={ao:a.ao??1};x.includes("f")||this.quad([i,t,l],[s,t,l],[s,h,l],[i,h,l],r,d,v),x.includes("k")||this.quad([s,t,f],[i,t,f],[i,h,f],[s,h,f],r,d,v),x.includes("r")||this.quad([s,t,l],[s,t,f],[s,h,f],[s,h,l],r,d,v),x.includes("l")||this.quad([i,t,f],[i,t,l],[i,h,l],[i,h,f],r,d,v),x.includes("t")||this.quad([i,h,l],[s,h,l],[s,h,f],[i,h,f],a.top??r,a.topKind??d,v),x.includes("b")||this.quad([i,t,f],[s,t,f],[s,t,l],[i,t,l],r,d,{ao:.5})}drum(e,t,o,n,p,c,r,a,i={}){let s=i.kind??0,f=[0,0,0,0],l=(n-p)/Math.max(.001,c),h=Math.hypot(1,l),d=this.p.length/3,x=i.ao??1;for(let v=0;v<=r;v++){let m=v/r*Math.PI*2+(i.turn??0),g=Math.cos(m),b=Math.sin(m);this.put(e+g*n,t,o+b*n,g/h,l/h,b/h,a,x,s,v/r,0,f),this.put(e+g*p,t+c,o+b*p,g/h,l/h,b/h,a,x,s,v/r,1,f)}for(let v=0;v<r;v++){let m=d+v*2;this.i.push(m,m+1,m+2,m+2,m+1,m+3)}if(i.cap!==!1&&p>.001){let v=this.p.length/3;for(let m=0;m<r;m++){let g=m/r*Math.PI*2+(i.turn??0);this.put(e+Math.cos(g)*p,t+c,o+Math.sin(g)*p,0,1,0,i.cap??a,x,s,0,0,f)}for(let m=2;m<r;m++)this.i.push(v,v+m,v+m-1)}}blob(e,t,o,n,p,c,r,a={}){let i=a.n??7,s=Math.max(3,Math.round(i*.6)),f=this.p.length/3,l=[0,0,0,0],h=a.ao??1;for(let d=0;d<=s;d++){let x=d/s*Math.PI,v=Math.sin(x),m=Math.cos(x);for(let g=0;g<=i;g++){let b=g/i*Math.PI*2,w=Math.cos(b)*v,k=Math.sin(b)*v,S=Math.hypot(w/n,m/p,k/c)||1;this.put(e+w*n,t+m*p,o+k*c,w/n/S,m/p/S,k/c/S,r,h*(.72+.28*(m*.5+.5)),a.kind??0,g/i,d/s,l)}}for(let d=0;d<s;d++)for(let x=0;x<i;x++){let v=f+d*(i+1)+x,m=v+i+1;d&&this.i.push(v,v+1,m),d<s-1&&this.i.push(v+1,m+1,m)}}rod(e,t,o,n,p={}){let c=p.n??5,r=new M(t[0]-e[0],t[1]-e[1],t[2]-e[2]).normalize(),a=Math.abs(r.y)>.9?new M(1,0,0):new M(0,1,0),i=new M().crossVectors(r,a).normalize();a.crossVectors(i,r);let s=this.p.length/3,f=[0,0,0,0];for(let l=0;l<=c;l++){let h=l/c*Math.PI*2,d=Math.cos(h),x=Math.sin(h),v=a.x*d+i.x*x,m=a.y*d+i.y*x,g=a.z*d+i.z*x;for(let b of[e,t])this.put(b[0]+v*o,b[1]+m*o,b[2]+g*o,v,m,g,n,1,p.kind??0,l/c,0,f)}for(let l=0;l<c;l++){let h=s+l*2;this.i.push(h,h+2,h+1,h+2,h+3,h+1)}}sheet(e,t,o=0,n={}){let p=this.p.length/3,c=e[0].length,r=[0,0,0,n.seed??0];e.forEach((a,i)=>a.forEach((s,f)=>{let l=a[Math.max(0,f-1)],h=a[Math.min(c-1,f+1)],d=e[Math.max(0,i-1)][f],x=e[Math.min(e.length-1,i+1)][f],v=h[0]-l[0],m=h[1]-l[1],g=h[2]-l[2],b=x[0]-d[0],w=x[1]-d[1],k=x[2]-d[2],S=m*k-g*w,T=g*b-v*k,D=v*w-m*b,C=Math.hypot(S,T,D)||1;this.put(s[0],s[1],s[2],S/C,T/C,D/C,t,(n.ao??1)*(T/C<-.3?.4:1),o,f/(c-1),i/(e.length-1),r)}));for(let a=0;a<e.length-1;a++)for(let i=0;i<c-1;i++){let s=p+a*c+i;this.i.push(s,s+1,s+c+1,s,s+c+1,s+c)}}mesh(e,t){let o=new j,n=this.p.length/3;o.setAttribute("position",new q(new Float32Array(this.p),3)),o.setAttribute("face",new q(new Uint8Array(this.n),4)),o.setAttribute("tone",new q(new Uint8Array(this.c),4,!0)),o.setAttribute("uv",new q(new Float32Array(this.u),2)),o.setAttribute("trait",new q(new Uint8Array(this.s),4)),o.setIndex(new q(n>65535?new Uint32Array(this.i):new Uint16Array(this.i),1)),o.computeBoundingSphere();let p=new O(o,e);return p.name=t,p.matrixAutoUpdate=!1,this.p=[],this.n=[],this.c=[],this.u=[],this.s=[],this.i=[],p}};function qe(u){let e=u*2654435761+101>>>0;return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}var de=13186090,xe=12173509;function re(u,e,t,o,n,p,c,r=12){let a=[],i=(s,f,l,h)=>a.push(Array.from({length:10},(d,x)=>{let v=x/9*Math.PI*2,m=Math.cos(v)*n,g=-Math.sin(v)*n;return[e+s+l*m,f+h*m,t+g]}));i(o,p,1,0);for(let s=0;s<=r;s++){let f=Math.PI*s/r;i(Math.cos(f)*o,c+Math.sin(f)*o,Math.cos(f),Math.sin(f))}i(-o,p,-1,0),u.sheet(a,de)}function Ne(u,e=0){re(u,0,0,.13,.055,e+.09,e+.26);for(let t of[-1,1])u.drum(t*.13,e,0,.057,.057,.1,12,15133678,{kind:F.metal});u.rod([0,e+.42,0],[0,e+.48,0],.022,xe,{n:6})}function Ae(u,e,t,o){u.at(e,t,o+Math.PI),u.rod([1.5,0,.1],[1.5,1.55,.1],.035,7031340,{n:6}),u.box(1.5,1.12,.14,.62,.62,.05,16052712),u.box(1.5,1.09,.13,.68,.68,.04,2850749),re(u,1.5,.185,.13,.045,1.32,1.45,9);for(let n of[-1,1])u.drum(1.5+n*.13,1.23,.185,.046,.046,.1,8,9410459);u.drum(-.72,0,.12,.15,.19,.34,14,10134441,{cap:!1,kind:F.metal}),u.drum(-.72,.3,.12,.175,.175,.01,14,2061440)}export{le as a,z as b,ge as c,ye as d,be as e,X as f,te as g,we as h,ke as i,Se as j,pe as k,Me as l,F as m,Te as n,De as o,ie as p,qe as q,Ne as r,Ae as s};
