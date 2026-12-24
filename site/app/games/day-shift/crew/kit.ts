// Sculpted character parts. Built by scripts/models/build-crew.py.
import * as T from 'three';
import {unpackKit} from './unpack';

type Lod=[number,number,number,number];
type Head={bones:[string,number,[number,number,number]][];slots:string[];count:[number,number];at:number[];
 parts:Record<string,{s:number;l:Lod[]}>};
export type Kit={head:Head;pos:Int16Array;nrm:Int8Array;shade:Uint8Array;bone:Uint8Array;weight:Uint8Array;heat:Uint8Array;index:Uint16Array};
export type Slot='skin'|'hair'|'hat'|'dark'|'lamp'|'shirt'|'trim'|'vest'|'stripe'|'pants'|'belt'|'metal'|'accent'|'glove'|'boot'|'sole'|'white'|'iris'|'brow'|'mouth'|'tongue';
export type Colors=Partial<Record<Slot,number>>;

/** One store per downloaded file. The first has everyone you meet right away. */
const stores:Kit[]=[];let first:Promise<void>|null=null,all:Promise<void>|null=null;
/** Where the models live. A packed copy of the game can carry them inline. */
type Listed={now:{f:string}[];story:{f:string}[];take?:(f:string)=>Promise<Uint8Array>};
/** The page lists the exact address it already started downloading. Asking for any other one would fetch it twice. */
const address=(i:number)=>{const n='crew-'+(i+1),k=(globalThis as {__dayShift?:Listed}).__dayShift;return (k&&[...k.now,...k.story].find(x=>x.f.includes('/'+n))?.f)??'/games/day-shift/'+n+'.bin';};
async function fetchPart(i:number){
 const inline=(globalThis as {__crewData?:string[]}).__crewData;
 if(inline){const text=atob(inline[i]),b=new Uint8Array(text.length);for(let k=0;k<text.length;k++)b[k]=text.charCodeAt(k);return b;}
 const take=(globalThis as {__dayShift?:Listed}).__dayShift?.take;if(take)return take(address(i));
 // A dropped connection is not the end of the world. Try again a few times.
 for(let n=0;;n++)try{const r=await fetch(address(i));if(!r.ok)throw new Error('Crew models: '+r.status);return new Uint8Array(await r.arrayBuffer());}
 catch(e){if(n>=4)throw e;await new Promise(d=>setTimeout(d,600*2**n));}
}
let rest:Promise<Uint8Array>|null=null;
/** Download the rest of the wardrobe. Hanging it up takes a moment, so that waits until somebody needs it. */
export const orderKit=()=>rest??=fetchPart(1).catch(e=>{rest=null;throw e;});
const add=async(i:number)=>{stores[i]=unpackKit([await (i?orderKit():fetchPart(i))]);if(i)rest=null;};
/** Enough people to start. The rest of the wardrobe follows on its own. */
export const loadKit=()=>first??=add(0).catch(e=>{first=null;throw e;});
export const wholeKit=()=>all??=loadKit().then(()=>add(1)).catch(e=>{all=null;throw e;});
export const kit=()=>{if(!stores[0])throw new Error('Crew models are still loading');return stores[0];};
/** The store that holds a part. */
export const home=(name:string)=>stores.find(k=>k&&k.head.parts[name]);
export const has=(names:string[])=>names.every(n=>!!home(n));

const defaults:Record<Slot,number>={skin:0xc98557,hair:0x2d1f1a,hat:0xffc21c,dark:0x1d2024,lamp:0xfff3c4,shirt:0x2b7fbd,
 trim:0xf3efe6,vest:0xff6a1f,stripe:0xf1f4d8,pants:0x34445f,belt:0x8a5633,metal:0xc9d0d6,accent:0xe8472f,glove:0xe9b04a,
 boot:0x8f5a34,sole:0x26282c,white:0xfdfbf6,iris:0x5a3a22,brow:0x2d1f1a,mouth:0x4a1518,tongue:0xe0686c};
const flush=new T.Color(0xc23a25);

// Soft wrap light and a sky-facing rim on top of the standard material. Lamps
// carry their own glow so one draw call covers the whole person.
export function clay(rough=.74){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:0});
 m.onBeforeCompile=sh=>{
  sh.vertexShader='attribute float glow;varying float vGlow;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGlow=glow;');
  sh.fragmentShader='varying float vGlow;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance+=diffuseColor.rgb*vGlow*1.6;
   float edge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   totalEmissiveRadiance+=diffuseColor.rgb*(.10+.55*pow(edge,2.6))*smoothstep(-.35,.9,(vec4(normal,0.)*viewMatrix).y);`);
 };
 m.customProgramCacheKey=()=>'day-shift-clay';
 return m;
}
const shared=clay();shared.name='shared';

export function assemble(names:string[],colors:Colors,far=false){
 const {slots}=kit().head;
 const list=names.map(n=>{const k=home(n),p=k?.head.parts[n];if(!k||!p)throw new Error('No crew part '+n);return {name:n,k,slot:slots[p.s] as Slot,l:p.l[far?1:0]};});
 let nv=0,ni=0;for(const {l} of list){nv+=l[1];ni+=l[3];}
 const pos=new Float32Array(nv*3),nrm=new Int8Array(nv*4),col=new Float32Array(nv*3),bone=new Uint8Array(nv*4),weight=new Uint8Array(nv*4),glow=new Uint8Array(nv);
 const index=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
 const c=new T.Color(),out=new T.Color();
 let v=0,n=0;
 for(const {name,k,slot,l:[va,vc,ia,ic]} of list){
  c.setHex(colors[slot]??(slot==='brow'?colors.hair??defaults.brow:defaults[slot]));
  for(let i=0;i<vc;i++){
   const a=va+i,b=v+i;
   for(let j=0;j<3;j++){pos[b*3+j]=k.pos[a*3+j]/16000;nrm[b*4+j]=k.nrm[a*3+j];}
   const s=k.shade[a]/255,h=k.heat[a]/255;
   out.copy(c);if(h&&slot==='skin')out.lerp(flush,h*.34);
   // Deep creases stay warm rather than going grey.
   col[b*3]=out.r*(.30+.70*s);col[b*3+1]=out.g*(.22+.78*s);col[b*3+2]=out.b*(.20+.80*s);
   for(let j=0;j<4;j++){bone[b*4+j]=k.bone[a*4+j];weight[b*4+j]=k.weight[a*4+j];}
   glow[b]=slot==='lamp'?255:0;
  }
  // The front of a shoe follows the toes.
  const toe=/^(?:boot|sole|shoe|shoesole)([LR])$/.exec(name);
  if(toe)for(let i=0;i<vc;i++){
   const b=(v+i)*4,z=pos[(v+i)*3+2],q=Math.max(0,Math.min(1,(z-.088)/.034)),k=q*q*(3-2*q);if(!k)continue;
   let big=0;for(let j=1;j<4;j++)if(weight[b+j]>weight[b+big])big=j;
   let free=(big+1)%4;for(let j=0;j<4;j++)if(j!==big&&weight[b+j]<weight[b+free])free=j;
   const w=Math.round(weight[b+big]*k);bone[b+free]=kit().head.bones.length+(toe[1]==='L'?0:1);weight[b+free]=w;weight[b+big]-=w;
  }
  for(let i=0;i<ic;i++)index[n+i]=k.index[ia+i]+v;
  v+=vc;n+=ic;
 }
 const g=new T.BufferGeometry();
 g.setIndex(new T.BufferAttribute(index,1));
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('normal',new T.BufferAttribute(nrm,4,true));
 g.setAttribute('color',new T.BufferAttribute(col,3));
 g.setAttribute('skinIndex',new T.BufferAttribute(bone,4));
 g.setAttribute('skinWeight',new T.BufferAttribute(weight,4,true));
 g.setAttribute('glow',new T.BufferAttribute(glow,1,true));
 return g;
}
export const material=()=>shared;
/** Rigid sculpted piece, such as the close-up hands. */
export function prop(name:string,colors:Colors={}){
 const m=new T.Mesh(assemble([name],colors),shared);
 m.geometry.deleteAttribute('skinIndex');m.geometry.deleteAttribute('skinWeight');
 m.castShadow=m.receiveShadow=true;return m;
}
