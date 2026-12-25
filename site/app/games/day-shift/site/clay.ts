// A small modeling kit for rooms, tools and parts. Shapes are collected into a
// batch and merged, so a furnished room is only a few draw calls.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type XYZ=[number,number,number];
export type Finish='matte'|'gloss'|'metal'|'glass'|'glow';
export const tone={
 white:0xf7f5ef,paper:0xefeae0,cream:0xf1e3c8,black:0x1b1d21,coal:0x2a2d33,steel:0x8b95a0,chrome:0xd5dbe0,blue:0x2b7fbd,deep:0x1d5f92,
 wood:0xb98552,oak:0xd3a56c,walnut:0x74492c,brass:0xd9a441,copper:0xc8743c,silver:0xcdd3d8,green:0x3a9a5b,leaf:0x4f9a57,orange:0xf07a2e,red:0xd8433b,
 yellow:0xf4c430,pink:0xf58bb8,concrete:0xa9a49d,floor:0xc8b79c,drywall:0xe9e3d7,stud:0xd8b27c,sage:0xa9bfa0,sky:0xa9d3ea,terracotta:0xc9714a,teal:0x2f8f8b,plum:0x7a4d86
} as const;
const mats:Partial<Record<Finish,T.Material>>={};
export function finish(f:Finish){
 return mats[f]??=f==='glow'?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  :f==='glass'?new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1,transparent:true,opacity:.38,depthWrite:false})
  :new T.MeshStandardMaterial({vertexColors:true,roughness:f==='matte'?.82:f==='gloss'?.32:.34,metalness:f==='metal'?.72:0});
}
const euler=new T.Euler(),quat=new T.Quaternion(),place=new T.Matrix4(),one=new T.Vector3(1,1,1),spot=new T.Vector3(),shade=new T.Color();
function paint(g:T.BufferGeometry,color:number,k=1){
 const n=g.getAttribute('position').count,a=new Float32Array(n*3);shade.setHex(color).multiplyScalar(k);
 for(let i=0;i<n;i++)a.set([shade.r,shade.g,shade.b],i*3);
 g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');
 return g.index?g.toNonIndexed():g;
}
type Opt={f?:Finish;rx?:number;ry?:number;rz?:number;r?:number;s?:number};
export class Batch{
 private bins:Partial<Record<Finish,T.BufferGeometry[]>>={};
 private stack:T.Matrix4[]=[new T.Matrix4()];
 /** Build in a local frame, for example a cabinet turned to face the room. */
 at(x:number,y:number,z:number,ry:number,make:()=>void,s=1){
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s));
  this.stack.push(this.stack[this.stack.length-1].clone().multiply(m));make();this.stack.pop();return this;
 }
 add(g:T.BufferGeometry,color:number,x:number,y:number,z:number,o:Opt={}){
  const p=paint(g,color,o.s??1);
  place.compose(spot.set(x,y,z),quat.setFromEuler(euler.set(o.rx??0,o.ry??0,o.rz??0,'YXZ')),one).premultiply(this.stack[this.stack.length-1]);
  p.applyMatrix4(place);(this.bins[o.f??'matte']??=[]).push(p);return this;
 }
 box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,o:Opt={}){
  const r=Math.min(o.r??.02,w*.49,h*.49,d*.49);
  return this.add(r>.001?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,o);
 }
 /** Stands on y instead of being centred on it. */
 slab(c:number,x:number,y:number,z:number,w:number,h:number,d:number,o:Opt={}){return this.box(c,x,y+h/2,z,w,h,d,o);}
 rod(c:number,x:number,y:number,z:number,r:number,h:number,o:Opt&{top?:number;n?:number}={}){return this.add(new T.CylinderGeometry(o.top??r,r,h,o.n??18),c,x,y,z,o);}
 pipe(c:number,pts:XYZ[],r:number,o:Opt&{n?:number}={}){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.35);
  return this.add(new T.TubeGeometry(curve,Math.max(6,pts.length*7),r,o.n??8,false),c,0,0,0,o);
 }
 ball(c:number,x:number,y:number,z:number,r:number,o:Opt&{sx?:number;sy?:number;sz?:number}={}){return this.add(new T.SphereGeometry(r,18,12).scale(o.sx??1,o.sy??1,o.sz??1),c,x,y,z,o);}
 ring(c:number,x:number,y:number,z:number,R:number,r:number,o:Opt={}){return this.add(new T.TorusGeometry(R,r,8,26),c,x,y,z,o);}
 lathe(c:number,x:number,y:number,z:number,profile:[number,number][],o:Opt={}){return this.add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24),c,x,y,z,o);}
 flat(c:number,x:number,y:number,z:number,w:number,h:number,o:Opt={}){return this.add(new T.PlaneGeometry(w,h),c,x,y,z,o);}
 build(shadow=true){
  const g=new T.Group();
  for(const [f,list] of Object.entries(this.bins) as [Finish,T.BufferGeometry[]][]){
   const m=new T.Mesh(mergeGeometries(list),finish(f));list.forEach(x=>x.dispose());
   if(shadow&&f!=='glow'&&f!=='glass')m.castShadow=m.receiveShadow=true;
   if(f==='glass')m.renderOrder=5;
   g.add(m);
  }
  this.bins={};return g;
 }
}
/** Build one movable object. */
export function model(make:(b:Batch)=>void){const b=new Batch();make(b);return b.build();}

type Ink={fg?:string;bg?:string|null;font?:string;size?:number;align?:CanvasTextAlign;weight?:number;border?:string;radius?:number};
/** Lettering drawn on a canvas. Lines split on a newline. */
export function lettering(text:string,w:number,h:number,o:Ink={}){
 const k=Math.min(256,640/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(8,Math.round(w*k));c.height=Math.max(8,Math.round(h*k));
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const g=c.getContext('2d')!;
 const draw=(t:string,ink:Ink=o)=>{
  const s={...o,...ink};g.clearRect(0,0,c.width,c.height);
  if(s.bg){g.fillStyle=s.bg;g.beginPath();g.roundRect(0,0,c.width,c.height,(s.radius??0)*c.height);g.fill();}
  if(s.border){g.strokeStyle=s.border;g.lineWidth=c.height*.05;g.beginPath();g.roundRect(g.lineWidth/2,g.lineWidth/2,c.width-g.lineWidth,c.height-g.lineWidth,(s.radius??0)*c.height);g.stroke();}
  const lines=t.split('\n');let size=(s.size??.62)*c.height/lines.length;
  const set=()=>{g.font=`${s.weight??800} ${size}px ${s.font??'Manrope,Arial,sans-serif'}`;};set();
  const wide=Math.max(...lines.map(l=>g.measureText(l).width));if(wide>c.width*.92){size*=c.width*.92/wide;set();}
  g.fillStyle=s.fg??'#1b1d21';g.textAlign=s.align??'center';g.textBaseline='middle';
  const x=s.align==='left'?c.width*.05:s.align==='right'?c.width*.95:c.width/2;
  lines.forEach((l,i)=>g.fillText(l,x,c.height*(i+.5)/lines.length+size*.04));tex.needsUpdate=true;
 };
 draw(text);
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,depthWrite:!!o.bg}));
 return Object.assign(mesh,{write:draw});
}
export type Sign=ReturnType<typeof lettering>;
/** Darkened edge where a wall meets the floor. Cheap ambient shade for a whole room. */
let fade:T.Texture|null=null;
export function crease(w:number,d:number,o=.34){
 if(!fade){
  const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d')!,l=g.createLinearGradient(0,0,0,64);
  l.addColorStop(0,'rgba(7,4,3,1)');l.addColorStop(.35,'rgba(7,4,3,.38)');l.addColorStop(1,'rgba(7,4,3,0)');g.fillStyle=l;g.fillRect(0,0,4,64);fade=new T.CanvasTexture(c);
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fade,transparent:true,opacity:o,depthWrite:false}));m.renderOrder=2;return m;
}
let blobTex:T.Texture|null=null;
export function blob(w:number,d:number,o=.4){
 if(!blobTex){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d')!,l=g.createRadialGradient(32,32,2,32,32,32);
  l.addColorStop(0,'rgba(6,4,3,1)');l.addColorStop(.55,'rgba(6,4,3,.5)');l.addColorStop(1,'rgba(6,4,3,0)');g.fillStyle=l;g.fillRect(0,0,64,64);blobTex=new T.CanvasTexture(c);
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blobTex,transparent:true,opacity:o,depthWrite:false}));m.renderOrder=2;return m;
}
/** Late sun through a window behind the camera. It lands on the floor, climbs the wall and a branch moves in it. */
export function windowLight(w:number,d:number){
 const time={value:0},power={value:1},g=new T.Group();
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,uniforms:{time,power},
  vertexShader:'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 at;uniform float time,power;
  float leaf(vec2 p,float a){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p;return smoothstep(1.,.35,length(p*vec2(1.,3.1)));}
  void main(){
   // Follow the light back to a window frame that hangs in front of the room.
   vec2 q=vec2(at.x-(at.z-3.)*.42-.42-at.y*.10,(at.z-1.1)*.66+at.y*.92);
   vec2 pane=abs(q-vec2(-.25,-.85))-vec2(1.18,.92);float soft=.10,lit=(1.-smoothstep(-soft,soft,pane.x))*(1.-smoothstep(-soft,soft,pane.y));
   lit*=smoothstep(.02,.09,abs(q.x+.25))*smoothstep(.02,.08,abs(q.y+.85));
   float wind=sin(time*.8)*.10+sin(time*1.7)*.04,shade=0.;
   for(int i=0;i<5;i++){float f=float(i);shade=max(shade,leaf(q-vec2(.05+f*.27+wind*(1.+f*.25),-1.35+.30*f+.05*sin(time*1.3+f)),.6+f*.5+wind*1.4)*.75);}
   gl_FragColor=vec4(vec3(1.,.70,.36)*.62*lit*(1.-shade)*power,1.);
  }`});
 const floor=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),m);floor.position.y=.012;floor.renderOrder=3;g.add(floor);
 // Dust only shows where the sun is.
 const n=46,p=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*w*.8;p[i*3+1]=.3+Math.random()*2.1;p[i*3+2]=-d*.3+Math.random()*d*.75;k[i]=Math.random()*6.3;}
 const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(p,3));b.setAttribute('k',new T.BufferAttribute(k,1));
 const dust=new T.Points(b,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,uniforms:{time,power},
  vertexShader:`attribute float k;uniform float time;varying float a;void main(){vec3 p=position+vec3(.22*sin(time*.21+k),.16*sin(time*.17+k*2.),.2*cos(time*.19+k*1.7));vec4 v=modelViewMatrix*vec4(p,1.);a=.35+.65*pow(.5+.5*sin(time*.9+k*3.),2.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(16./-v.z,1.5,5.);}`,
  fragmentShader:'varying float a;uniform float power;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.62)*.55*a*power*smoothstep(.5,.1,r),1.);}'}));
 dust.frustumCulled=false;dust.renderOrder=6;g.add(dust);
 return {g,time,power};
}
let pieces:T.Object3D[]|null=null;
/** One small piece of every kind of paint the jobs use. The chip mixes all of it while you are still on your way, so no step has to wait for its paint. */
export function swatches(){
 if(pieces)return pieces;
 const box=new T.BoxGeometry(.1,.1,.1),dot=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1),one=(m:T.Material,cast=false)=>{const o=new T.Mesh(box,m);o.castShadow=cast;return o;};dot.colorSpace=T.SRGBColorSpace;dot.needsUpdate=true;
 const inked=model(b=>{for(const f of ['matte','glass','glow'] as const)b.add(new T.BoxGeometry(.1,.1,.1),0xffffff,0,0,0,{f});});
 return pieces=[...inked.children,...windowLight(1,1).g.children,one(new T.MeshStandardMaterial(),true),one(new T.MeshStandardMaterial({transparent:true})),one(new T.MeshStandardMaterial({map:dot}),true),
  one(new T.MeshBasicMaterial()),one(new T.MeshBasicMaterial({transparent:true})),one(new T.MeshBasicMaterial({map:dot,transparent:true})),one(new T.MeshBasicMaterial({side:T.DoubleSide}))];
}
export function discard(o:T.Object3D){
 o.traverse(x=>{
  if(x instanceof T.Mesh||x instanceof T.Points||x instanceof T.Line){
   if(!(x instanceof T.SkinnedMesh))x.geometry.dispose();
   const list=Array.isArray(x.material)?x.material:[x.material];
   for(const m of list)if(!Object.values(mats).includes(m)&&m.name!=='shared'){
    const map=(m as T.MeshBasicMaterial).map;if(map&&map!==fade&&map!==blobTex)map.dispose();
    if(!(x instanceof T.SkinnedMesh))m.dispose();
   }
  }
 });
 o.removeFromParent();
}
