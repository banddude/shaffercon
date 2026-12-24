// The character models, squeezed to about a tenth of their size. Each new corner of a
// mesh is guessed from the triangle next door, and only the surprise is stored.
import type {Kit} from './kit';

/** A bit at a time, with a memory of what usually comes next. */
class Reader{
 private at=5;private range=0xffffffff;private code=0;private m=new Map<number,Uint16Array>();
 constructor(private b:Uint8Array){for(let i=1;i<5;i++)this.code=(this.code<<8|b[i])>>>0;}
 private bank(k:number){let a=this.m.get(k);if(!a){a=new Uint16Array(4096).fill(2048);this.m.set(k,a);}return a;}
 bit(k:number,i:number){
  const a=this.bank(k),p=a[i],q=a[i+2048],cut=(this.range>>>12)*((p+q)>>>1);let v:number;
  if(this.code<cut){this.range=cut;a[i]=p+((4096-p)>>4);a[i+2048]=q+((4096-q)>>7);v=0;}
  else{this.code=(this.code-cut)>>>0;this.range=(this.range-cut)>>>0;a[i]=p-(p>>4);a[i+2048]=q-(q>>7);v=1;}
  while(this.range<16777216){this.range=(this.range<<8)>>>0;this.code=(this.code<<8|(this.b[this.at++]??0))>>>0;}
  return v;
 }
 tree(k:number,n:number){let m=1;for(let i=0;i<n;i++)m=m<<1|this.bit(k,m);return m-(1<<n);}
 /** Small numbers are cheap, either sign. */
 num(k:number){
  if(!this.bit(k,0))return 0;const s=this.bit(k,1);let n=0;while(n<18&&this.bit(k,2+n))n++;
  let v=1;for(let i=n-1;i>=0;i--)v=v<<1|this.bit(k,i>=n-2?24+n*4+(i===n-1?0:2)+(i===n-1?0:v&1):200);
  return s?-v:v;
 }
}
const oct=(x:number,y:number,z:number,n:number):[number,number]=>{
 const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;let u=x/l,v=y/l;if(z<0){const a=(1-Math.abs(v))*(u<0?-1:1),b=(1-Math.abs(u))*(v<0?-1:1);u=a;v=b;}
 return [Math.round((u*.5+.5)*n),Math.round((v*.5+.5)*n)];
};
export const OCT=62;
/** Normals the shape implies, from the triangles around each corner. */
export function guess(pos:Int32Array,index:number[]){
 const n=new Float64Array(pos.length);
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of [a,b,c]){n[k]+=x;n[k+1]+=y;n[k+2]+=z;}
 }
 return n;
}
export {oct};
export function unpackKit(files:Uint8Array[]):Kit{
 const raw=files.map(f=>{const v=new DataView(f.buffer,f.byteOffset,f.byteLength),n=v.getUint32(0,true);return {head:JSON.parse(new TextDecoder().decode(f.subarray(4,4+n))),body:f.subarray(4+n)};});
 const bones=raw[0].head.bones,slots=raw[0].head.slots as string[],names=bones.map((b:[string])=>b[0]) as string[],flip=names.map(n=>{const t=n.replace(/[LR]$/,c=>c==='L'?'R':'L'),i=names.indexOf(t);return i<0?names.indexOf(n):i;});
 const P:number[]=[],N:number[]=[],S:number[]=[],B:number[]=[],W:number[]=[],H:number[]=[],I:number[]=[],parts:Kit['head']['parts']={};
 for(const {head,body} of raw){
  const r=new Reader(body);
  for(const [name,slot,step,lods] of head.parts as [string,number,number,number[]][]){
   const l:[number,number,number,number][]=[];
   for(const tris of lods){
    if(!tris){l.push(l[0]);continue;}
    const va=P.length/3,ia=I.length,pos:number[]=[],idx:number[]=[],sh:number[]=[],ht:number[]=[],bo:number[][]=[],we:number[][]=[];
    let last=[0,0,0];
    const fresh=(u:number,v:number,o:number)=>{
     const i=pos.length/3,g=[0,1,2].map(k=>u<0?last[k]:v<0?pos[u*3+k]:o<0?(pos[u*3+k]+pos[v*3+k])>>1:pos[u*3+k]+pos[v*3+k]-pos[o*3+k]),c=u<0?0:v<0?1:o<0?2:3;
     for(let k=0;k<3;k++)pos.push(g[k]+r.num(10+c*3+k));
     sh.push((u<0?28:v<0?sh[u]:(sh[u]+sh[v]+1)>>1)+r.num(30));const hh=u<0?0:v<0?ht[u]:(ht[u]+ht[v]+1)>>1;ht.push(hh+r.num(31+Math.min(1,hh)));
     let b=u<0?[]:bo[u],w:number[]=[];
     if(r.bit(33,u<0?0:v>=0&&bo[u].join()===bo[v].join()?1:2)){if(v>=0&&r.bit(33,3))b=bo[v];else{b=[];const n=1+r.tree(34,2);for(let k=0;k<n;k++)b.push(r.tree(35,5));}}
     if(b.length>1){const from=(q:number)=>q>=0&&bo[q].join()===b.join()?we[q]:null,x=from(u),y=from(v);let left=15;for(let k=0;k<b.length-1;k++){const p=x&&y?(x[k]+y[k]+1)>>1:x?x[k]:y?y[k]:left>>1,q=p+r.num(36+k);w.push(q);left-=q;}w.push(left);}else w=[15];
     bo.push(b);we.push(w);return i;
    };
    // The open edge of what is built so far is a ring of beads. Every bead owns the edge to the next one.
    const bead:number[]=[],to:number[]=[],from:number[]=[],across:number[]=[],gone:number[]=[],make=(v:number,o:number)=>{bead.push(v);across.push(o);to.push(0);from.push(0);gone.push(0);return bead.length-1;},tie=(a:number,b:number)=>{to[a]=b;from[b]=a;};
    let done=0;
    while(done<tris){
     const a=r.bit(1,0)?fresh(-1,-1,-1):r.tree(2,11),b=r.bit(1,1)?fresh(a,-1,-1):r.tree(2,11),c=r.bit(1,2)?fresh(a,b,-1):r.tree(2,11);
     const A=make(a,c),B=make(b,a),C=make(c,b),gates=[C,B,A];tie(A,B);tie(B,C);tie(C,A);idx.push(a,b,c);done++;let was=0;
     while(gates.length&&done<tris){
      const i=gates.pop()!;if(gone[i])continue;const j=to[i],u=bead[i],v=bead[j],k=r.tree(3+was,3);was=k;
      if(k===4){gone[i]=1;continue;}
      let w:number;
      if(k===0||k===5){w=k?r.tree(9,11):fresh(u,v,across[i]);const m=make(w,u);tie(i,m);tie(m,j);across[i]=v;gates.push(m,i);}
      else if(k===1){const q=to[j];w=bead[q];tie(i,q);across[i]=v;gone[j]=1;if(to[q]===i)gone[i]=gone[q]=1;else gates.push(i);}
      else if(k===2){const q=from[i];w=bead[q];tie(q,j);across[q]=u;gone[i]=1;if(to[j]===q)gone[q]=gone[j]=1;else gates.push(q);}
      else{let n=r.num(8),q=n>0?i:j;for(;n>0;n--)q=from[q];for(;n<0;n++)q=to[q];w=bead[q];const m=make(w,u);tie(from[q],m);tie(m,j);tie(i,q);across[i]=v;gates.push(m,i);}
      idx.push(v,u,w);done++;
     }
     last=[pos[a*3],pos[a*3+1],pos[a*3+2]];
    }
    const g=guess(Int32Array.from(pos),idx);
    for(let i=0;i<pos.length/3;i++){
     const q=oct(g[i*3],g[i*3+1],g[i*3+2],OCT),u=(q[0]+r.num(40))/OCT*2-1,v=(q[1]+r.num(41))/OCT*2-1;let z=1-Math.abs(u)-Math.abs(v),x=u,y=v;if(z<0){x=(1-Math.abs(v))*(u<0?-1:1);y=(1-Math.abs(u))*(v<0?-1:1);}const m=Math.hypot(x,y,z)||1;
     N.push(Math.round(x/m*127),Math.round(y/m*127),Math.round(z/m*127));for(let k=0;k<3;k++)P.push(Math.max(-32767,Math.min(32767,pos[i*3+k]*step)));S.push(Math.min(255,Math.max(0,Math.round(sh[i]*255/31))));H.push(ht[i]*17);
     for(let k=0;k<4;k++){B.push(bo[i][k]??0);W.push(k<bo[i].length?we[i][k]*17:0);}
    }
    for(const i of idx)I.push(i);l.push([va,pos.length/3,ia,idx.length]);
   }
   parts[name]={s:slot,l:l as never};
   // Left hands are right hands seen in a mirror.
   if(/R$/.test(name)&&(head.mirror as string[]).includes(name)){
    const copy=l.map(([va,vc,ia,ic],n)=>{if(n&&l[n]===l[0])return null;const v2=P.length/3,i2=I.length;
     for(let i=va;i<va+vc;i++){P.push(-P[i*3],P[i*3+1],P[i*3+2]);N.push(-N[i*3],N[i*3+1],N[i*3+2]);S.push(S[i]);H.push(H[i]);for(let k=0;k<4;k++){B.push(flip[B[i*4+k]]);W.push(W[i*4+k]);}}
     for(let i=0;i<ic;i+=3)I.push(I[ia+i],I[ia+i+2],I[ia+i+1]);return [v2,vc,i2,ic] as [number,number,number,number];});
    parts[name.replace(/R$/,'L')]={s:slot,l:copy.map(c=>c??copy[0]!) as never};
   }
  }
 }
 return {head:{bones,slots,count:[P.length/3,I.length],at:[],parts},pos:Int16Array.from(P),nrm:Int8Array.from(N),shade:Uint8Array.from(S),bone:Uint8Array.from(B),weight:Uint8Array.from(W),heat:Uint8Array.from(H),index:Uint16Array.from(I)};
}
