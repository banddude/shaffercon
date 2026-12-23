// Sculpted character parts. Built by scripts/models/build-crew.py.
import * as T from 'three';

type Lod=[number,number,number,number];
type Head={bones:[string,number,[number,number,number]][];slots:string[];count:[number,number];at:number[];
 parts:Record<string,{s:number;l:Lod[]}>};
export type Kit={head:Head;pos:Int16Array;nrm:Int8Array;shade:Uint8Array;bone:Uint8Array;weight:Uint8Array;heat:Uint8Array;index:Uint16Array};
export type Slot='skin'|'hair'|'hat'|'dark'|'lamp'|'shirt'|'trim'|'vest'|'stripe'|'pants'|'belt'|'metal'|'accent'|'glove'|'boot'|'sole'|'white'|'iris'|'brow'|'mouth'|'tongue';
export type Colors=Partial<Record<Slot,number>>;

let ready:Kit|null=null,pending:Promise<Kit>|null=null;
export const crewUrl='/games/day-shift/crew.bin?v=1';

export function unpack(raw:ArrayBuffer):Kit{
 const view=new DataView(raw),size=view.getUint32(4,true);
 const head:Head=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,8,size)));
 const [verts,index]=head.count,base=8+size,at=head.at.map(n=>base+n);
 const mix=new Uint8Array(raw,at[1],verts*4),nrm=new Int8Array(verts*3),shade=new Uint8Array(verts);
 for(let i=0;i<verts;i++){
  for(let k=0;k<3;k++)nrm[i*3+k]=mix[i*4+k]<<24>>24;
  shade[i]=mix[i*4+3];
 }
 return {head,nrm,shade,pos:new Int16Array(raw,at[0],verts*3),bone:new Uint8Array(raw,at[2],verts*4),
  weight:new Uint8Array(raw,at[3],verts*4),heat:new Uint8Array(raw,at[4],verts),index:new Uint16Array(raw,at[5],index)};
}
export function loadKit(){
 return pending??=(async()=>{
  const inline=(globalThis as {__crewData?:string}).__crewData;
  if(inline){
   const text=atob(inline),bytes=new Uint8Array(text.length);
   for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
   return ready=unpack(bytes.buffer);
  }
  // The packed copy is half the download. Older browsers take the plain one.
  if(typeof DecompressionStream!=='undefined')try{
   const packed=await fetch(crewUrl.replace('.bin','.pack'));
   if(packed.ok&&packed.body)return ready=unpack(await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }catch{}
  const reply=await fetch(crewUrl);
  if(!reply.ok)throw new Error('Crew models: '+reply.status);
  return ready=unpack(await reply.arrayBuffer());
 })().catch(e=>{pending=null;throw e;});
}
export const kit=()=>{if(!ready)throw new Error('Crew models are still loading');return ready;};
export const kitReady=()=>!!ready;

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
 const k=kit(),{parts,slots}=k.head;
 const list=names.map(n=>{const p=parts[n];if(!p)throw new Error('No crew part '+n);return {name:n,slot:slots[p.s] as Slot,l:p.l[far?1:0]};});
 let nv=0,ni=0;for(const {l} of list){nv+=l[1];ni+=l[3];}
 const pos=new Float32Array(nv*3),nrm=new Int8Array(nv*4),col=new Float32Array(nv*3),bone=new Uint8Array(nv*4),weight=new Uint8Array(nv*4),glow=new Uint8Array(nv);
 const index=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
 const c=new T.Color(),out=new T.Color();
 let v=0,n=0;
 for(const {slot,l:[va,vc,ia,ic]} of list){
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
