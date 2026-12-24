// Squeezes scripts/models/crew.bin into the two small files the game downloads.
// Run after build-crew.py: node scripts/models/pack-crew.cjs
const fs=require('fs'),path=require('path'),ts=require('typescript');
const root=path.join(__dirname,'../../app/games/day-shift/crew'),out=path.join(__dirname,'../../public/games/day-shift');
const api={};new Function('exports','require',ts.transpileModule(fs.readFileSync(path.join(root,'unpack.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText)(api,()=>({}));
const {oct,guess,OCT,unpackKit}=api;
const {MeshoptSimplifier:M}=require('meshoptimizer');
class Writer{
 constructor(){this.low=0;this.range=0xffffffff;this.cache=0;this.size=1;this.out=[];this.m=new Map();}
 bank(k){let a=this.m.get(k);if(!a){a=new Uint16Array(4096).fill(2048);this.m.set(k,a);}return a;}
 shift(){if(this.low<0xff000000||this.low>=0x100000000){const c=this.low>=0x100000000?1:0;let t=this.cache;do{this.out.push((t+c)&255);t=255;}while(--this.size);this.cache=Math.floor(this.low/0x1000000)&255;}this.size++;this.low=(this.low&0x00ffffff)*256;}
 bit(k,i,v){const a=this.bank(k),p=a[i],q=a[i+2048],cut=(this.range>>>12)*((p+q)>>>1);
  if(!v){this.range=cut;a[i]=p+((4096-p)>>4);a[i+2048]=q+((4096-q)>>7);}else{this.low+=cut;this.range=(this.range-cut)>>>0;a[i]=p-(p>>4);a[i+2048]=q-(q>>7);}
  while(this.range<16777216){this.range=(this.range<<8)>>>0;this.shift();}}
 tree(k,n,v){let m=1;for(let i=n-1;i>=0;i--){const b=v>>i&1;this.bit(k,m,b);m=m<<1|b;}}
 num(k,v){if(!v){this.bit(k,0,0);return;}this.bit(k,0,1);this.bit(k,1,v<0?1:0);const a=Math.abs(v),n=31-Math.clz32(a);for(let i=0;i<n;i++)this.bit(k,2+i,1);if(n<18)this.bit(k,2+n,0);
  let u=1;for(let i=n-1;i>=0;i--){const b=a>>i&1;this.bit(k,i>=n-2?24+n*4+(i===n-1?0:2)+(i===n-1?0:u&1):200,b);u=u<<1|b;}}
 end(){for(let i=0;i<5;i++)this.shift();return Uint8Array.from(this.out);}
}
const raw=fs.readFileSync(path.join(__dirname,'crew.bin')),hn=raw.readUInt32LE(4),head=JSON.parse(raw.subarray(8,8+hn)),[nv]=head.count,at=head.at.map(x=>8+hn+x);
const pos=i=>raw.readInt16LE(at[0]+i*2),nrm=(i,k)=>raw.readInt8(at[1]+i*4+k),shade=i=>raw[at[1]+i*4+3],bone=i=>raw[at[2]+i],weight=i=>raw[at[3]+i],heat=i=>raw[at[4]+i],index=i=>raw.readUInt16LE(at[5]+i*2);void nv;
function same(a,b){if(a[1]!==b[1]||a[3]!==b[3])return false;for(let i=0;i<a[1]*3;i++)if(Math.abs(pos(a[0]*3+i)-pos(b[0]*3+i))>8)return false;for(let i=0;i<a[3];i++)if(index(a[2]+i)!==index(b[2]+i))return false;return true;}
/** The sculpt has more corners than anyone can see. Take out the ones that change the shape by less than a millimeter or so. */
function thin(name,lod,[va,vc,ia,ic]){
 const T=[];for(let i=0;i<ic;i+=3)T.push([index(ia+i),index(ia+i+1),index(ia+i+2)]);
 const keep=lod?1:/^(close|head$)/.test(name)?.72:ic<1200?.72:.52;if(keep===1)return T;
 const p=new Float32Array(vc*3),a=new Float32Array(vc*4);for(let i=0;i<vc;i++){for(let k=0;k<3;k++){p[i*3+k]=pos((va+i)*3+k)/16000;a[i*4+k]=nrm(va+i,k)/127;}a[i*4+3]=shade(va+i)/255;}
 const [out]=M.simplifyWithAttributes(Uint32Array.from(T.flat()),p,3,a,4,[.006,.006,.006,.004],null,Math.round(ic*keep/3)*3,.0016,['ErrorAbsolute']);
 const R=[];for(let i=0;i<out.length;i+=3)R.push([out[i],out[i+1],out[i+2]]);return R;
}
function pack(names,mirror){
 const w=new Writer(),parts=[];
 for(const name of names){
  const p=head.parts[name],step=/^(eye|iris|pupil|glint|lid|brow|mouth|teeth|tongue|smile|close|head)/.test(name)?8:16,lods=[];
  p.l.forEach((l,n)=>{
   // Only passers-by are ever drawn from far away.
   if(n&&(same(p.l[0],l)||/^(close|vest|stripe|patch|pouch|handles|belt|buckle|glove|lamp|hat_hard|hat_strap|tie|apron|kneepads|cuff|sleeve|bare[LR]|boot|sole[LR]|watch)/.test(name))){lods.push(0);return;}
   const [va,vc,ia,ic]=l,V=[],T=thin(name,n,l),tris=T.length;lods.push(tris);
   for(let i=0;i<vc;i++){
    const a=va+i,ws=[];for(let k=0;k<4;k++)if(weight(a*4+k))ws.push([bone(a*4+k),weight(a*4+k)]);
    const sum=ws.reduce((s,q)=>s+q[1],0);let q=ws.map(([b,x])=>[b,Math.round(x/sum*15)]).filter(x=>x[1]>0);const off=15-q.reduce((s,x)=>s+x[1],0);q.sort((a,b)=>b[1]-a[1])[0][1]+=off;q.sort((a,b)=>a[0]-b[0]);
    V.push({p:[0,1,2].map(k=>Math.round(pos(a*3+k)/step)),s:Math.round(shade(a)/255*31),h:Math.round(heat(a)/17),b:q.map(x=>x[0]),w:q.map(x=>x[1]),n:oct(nrm(a,0),nrm(a,1),nrm(a,2),OCT)});
   }
   void ia;void ic;
   const edge=new Map();T.forEach((t,i)=>{for(const [a,b] of [[t[0],t[1]],[t[1],t[2]],[t[2],t[0]]]){const k=a*65536+b;if(!edge.has(k))edge.set(k,[]);edge.get(k).push(i);}});
   const id=new Map(),old=[],seen=new Uint8Array(tris),idx=[];let last=[0,0,0],done=0;
   const fresh=(o_,u,v,o)=>{
    const i=old.length;old.push(o_);id.set(o_,i);const q=V[o_],P=j=>V[old[j]];
    const g=[0,1,2].map(k=>u<0?last[k]:v<0?P(u).p[k]:o<0?(P(u).p[k]+P(v).p[k])>>1:P(u).p[k]+P(v).p[k]-P(o).p[k]),c=u<0?0:v<0?1:o<0?2:3;
    for(let k=0;k<3;k++)w.num(10+c*3+k,q.p[k]-g[k]);
    w.num(30,q.s-(u<0?28:v<0?P(u).s:(P(u).s+P(v).s+1)>>1));const hh=u<0?0:v<0?P(u).h:(P(u).h+P(v).h+1)>>1;w.num(31+Math.min(1,hh),q.h-hh);
    const k0=u<0?0:v>=0&&P(u).b.join()===P(v).b.join()?1:2,base=u<0?'':P(u).b.join(),me=q.b.join();
    if(me===base)w.bit(33,k0,0);else{w.bit(33,k0,1);let ok=false;if(v>=0){ok=me===P(v).b.join();w.bit(33,3,ok?1:0);}if(!ok){w.tree(34,2,q.b.length-1);for(const b of q.b)w.tree(35,5,b);}}
    if(q.b.length>1){const from=j=>j>=0&&P(j).b.join()===me?P(j).w:null,x=from(u),y=from(v);let left=15;for(let k=0;k<q.b.length-1;k++){const p=x&&y?(x[k]+y[k]+1)>>1:x?x[k]:y?y[k]:left>>1;w.num(36+k,q.w[k]-p);left-=q.w[k];}}
    return i;
   };
   const bead=[],to=[],from=[],across=[],gone=[],make=(v,o)=>{bead.push(v);across.push(o);to.push(0);from.push(0);gone.push(0);return bead.length-1;},tie=(a,b)=>{to[a]=b;from[b]=a;};
   while(done<tris){
    let s=0;while(seen[s])s++;const t=T[s];seen[s]=1;const g=[];
    t.forEach((o,k)=>{if(id.has(o)){w.bit(1,k,0);w.tree(2,11,id.get(o));g.push(id.get(o));}else{w.bit(1,k,1);g.push(fresh(o,k>0?g[0]:-1,k>1?g[1]:-1,-1));}});
    const [a,b,c]=g,A=make(a,c),B=make(b,a),C=make(c,b),gates=[C,B,A];tie(A,B);tie(B,C);tie(C,A);idx.push(a,b,c);done++;let was=0;
    while(gates.length&&done<tris){
     const i=gates.pop();if(gone[i])continue;const j=to[i],u=bead[i],v=bead[j],say=k=>{w.tree(3+was,3,k);was=k;};
     const hit=(edge.get(old[v]*65536+old[u])||[]).find(q=>!seen[q]);if(hit===undefined){say(4);gone[i]=1;continue;}
     seen[hit]=1;const wo=T[hit].find((x,q)=>T[hit][(q+1)%3]===old[v]&&T[hit][(q+2)%3]===old[u]);let x;
     const insert=()=>{const m=make(x,u);tie(i,m);tie(m,j);across[i]=v;gates.push(m,i);};
     if(!id.has(wo)){say(0);x=fresh(wo,u,v,across[i]);insert();}
     else{
      x=id.get(wo);
      if(bead[to[j]]===x&&to[j]!==i){say(1);const q=to[j];tie(i,q);across[i]=v;gone[j]=1;if(to[q]===i)gone[i]=gone[q]=1;else gates.push(i);}
      else if(bead[from[i]]===x&&from[i]!==j){say(2);const q=from[i];tie(q,j);across[q]=u;gone[i]=1;if(to[j]===q)gone[q]=gone[j]=1;else gates.push(q);}
      else{
       let n=0,q=-1;for(let a=from[i],b=to[j],s=2;s<4000;s++){a=from[a];b=to[b];if(a===i||a===j||b===i||b===j)break;if(bead[a]===x){n=s;q=a;break;}if(bead[b]===x){n=-s;q=b;break;}}
       if(q<0){say(5);w.tree(9,11,x);insert();}else{say(3);w.num(8,n);const m=make(x,u);tie(from[q],m);tie(m,j);tie(i,q);across[i]=v;gates.push(m,i);}
      }
     }
     idx.push(v,u,x);done++;
    }
    last=V[old[a]].p;
   }
   const flat=new Int32Array(old.length*3);old.forEach((o,i)=>flat.set(V[o].p,i*3));const gs=guess(flat,idx);
   old.forEach((o,i)=>{const q=oct(gs[i*3],gs[i*3+1],gs[i*3+2],OCT);w.num(40,V[o].n[0]-q[0]);w.num(41,V[o].n[1]-q[1]);});
  });
  parts.push([name,p.s,step,lods]);
 }
 const body=w.end(),h=Buffer.from(JSON.stringify({bones:head.bones,slots:head.slots,mirror:mirror.filter(m=>names.includes(m)),parts})),o=Buffer.alloc(4+h.length+body.length);o.writeUInt32LE(h.length,0);h.copy(o,4);Buffer.from(body).copy(o,4+h.length);return {file:o,head:h.length,body:body.length};
}
M.useExperimentalFeatures=true;M.ready.then(()=>{
const all=Object.keys(head.parts),mirror=all.filter(n=>/R$/.test(n)&&all.includes(n.replace(/R$/,'L'))),drop=new Set(mirror.map(n=>n.replace(/R$/,'L')));
// Everybody you can meet in the first minute comes first.
const first=['head','eyeR','irisR','pupilR','glintR','lidR','browR','mouth','teeth','tongue','smile','shirt','collar','sleeveR','cuffR','bareR','vest','stripe','patch','pants','kneepads','belt','buckle','pouches','pouch_trim','handles','handles2','gloveR','bootR','soleR','hat_hard','hat_strap','lamp_case','lamp_lens','hat_beanie','hat_cap','hair_crop','hair_bun','handR','shortR','barearmR','shoeR','shoesoleR'].filter(n=>all.includes(n)&&!drop.has(n));
const rest=all.filter(n=>!first.includes(n)&&!drop.has(n));
const A=pack(first,mirror),B=pack(rest,mirror);fs.writeFileSync(out+'/crew-1.bin',A.file);fs.writeFileSync(out+'/crew-2.bin',B.file);
console.log('first',first.length,A.head,A.body,'rest',rest.length,B.head,B.body);
const t0=Date.now(),kit=unpackKit([new Uint8Array(A.file),new Uint8Array(B.file)]);console.log('unpacked in',Date.now()-t0,'ms, corners',kit.head.count.join(' / '));
// Compare with the original, part by part.
let worst=0,wn=0,wname='';for(const n of [...first,...rest])kit.head.parts[n].l.forEach((l,q)=>{if(q&&l===kit.head.parts[n].l[0])return;const o=head.parts[n].l[q];
 const grid=new Map();for(let i=0;i<o[1];i++){const k=[0,1,2].map(c=>Math.round(pos((o[0]+i)*3+c)/16)).join();if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o[0]+i);}
 for(let i=l[0];i<l[0]+l[1];i++){let best=1e9,bn=0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(const j of grid.get([Math.round(kit.pos[i*3]/16)+dx,Math.round(kit.pos[i*3+1]/16)+dy,Math.round(kit.pos[i*3+2]/16)+dz].join())??[]){const d=Math.hypot(...[0,1,2].map(c=>kit.pos[i*3+c]-pos(j*3+c))),m=[0,1,2].reduce((s,c)=>s+kit.nrm[i*3+c]*nrm(j,c),0)/16129;if(d<best-.01||Math.abs(d-best)<=.01&&m>bn){best=d;bn=m;}}worst=Math.max(worst,best);if(bn<(wn||1)){wn=bn;wname=n;}}});
console.log('farthest corner moved',(worst/16).toFixed(2),'mm, worst normal',wn.toFixed(3),wname);
});
