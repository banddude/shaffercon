// The Shaffer van, and everybody else on the road. Bodies are lofted from a side view, so the
// sun rolls over them the way it does over real sheet metal.
import * as T from 'three';
import {inks,logoDecal} from '../decal';
import {trimOf,trims} from '../vanshop';
import {art} from './art';
import {shared,townSkin} from './look';
import {dice,M,Mason,type P} from './mason';

const black=0x1b1d20,rubber=0x202225,chrome=0xc9ced2,glassy=0x23303a,sides=[-1,1] as const;
type Cut={z:number;y0:number;y1:number;w:number;t?:number;b?:number};
/** One slice across the body, from the right sill, over the roof, to the left sill. */
function slice(c:Cut,lean?:(y:number)=>number):P[]{
 const {z,y0,y1,w}=c,t=c.t??w*.93,b=c.b??.12,q=(x:number,y:number):P=>[x,y,z+(lean?.(y)??0)],half:P[]=[q(w*.90,y0),q(w*.985,y0+.05),q(w,y0+(y1-y0)*.45),q(t+(w-t)*.25,y1-b*1.5),q(t-b*.12,y1-b*.55),q(t-b*.55,y1-b*.12),q(t-b*1.3,y1)];
 return [...half,q(0,y1+.02),...half.slice().reverse().map(([x,y,e]):P=>[-x,y,e])];
}
function cap(b:Mason,row:P[],front:boolean,col:number,kind:number){const c=row.reduce((a,p)=>[a[0]+p[0]/row.length,a[1]+p[1]/row.length,a[2]+p[2]/row.length] as P,[0,0,0] as P);for(let i=0;i<row.length;i++){const p=row[i],q=row[(i+1)%row.length];if(front)b.tri(c,p,q,col,kind);else b.tri(c,q,p,col,kind);}}
/** Tire, rim and five spokes, facing out from the car. */
export function wheel(b:Mason,x:number,y:number,z:number,r:number,s:number,steel=false){
 const n=16,w=r*.62,c=(a:number,k:number,o:number):P=>[x+s*o,y+Math.sin(a)*k,z+Math.cos(a)*k],ring=(r0:number,o0:number,r1:number,o1:number,col:number,kind=0)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2,d=(i+1)/n*Math.PI*2;const q:[P,P,P,P]=[c(a,r0,o0),c(d,r0,o0),c(d,r1,o1),c(a,r1,o1)];if(s>0)b.quad(q[0],q[3],q[2],q[1],col,kind);else b.quad(q[0],q[1],q[2],q[3],col,kind);}};
 ring(r*.04,-w/2,r*.97,-w/2,0x17181a);ring(r*.97,-w/2,r,-w/2+.03,rubber);ring(r,-w/2+.03,r,w/2-.03,rubber);ring(r,w/2-.03,r*.93,w/2,rubber);ring(r*.93,w/2,r*.68,w/2+.005,0x2a2c30);ring(r*.68,w/2+.005,r*.60,w/2-.03,chrome,M.metal);ring(r*.60,w/2-.03,r*.24,w/2-.045,steel?0xb4babf:0x8c9298,M.metal);ring(r*.24,w/2-.045,.0,w/2-.02,chrome,M.metal);
 for(let i=0;i<(steel?8:5);i++){const a=i/(steel?8:5)*Math.PI*2,k=steel?.13:.26,o=w/2-.028;const q:[P,P,P,P]=[c(a-k,r*.56,o),c(a+k,r*.56,o),c(a+k*.6,r*.34,o-.01),c(a-k*.6,r*.34,o-.01)];if(s>0)b.quad(q[0],q[3],q[2],q[1],0x1a1c1f);else b.quad(q[0],q[1],q[2],q[3],0x1a1c1f);}
}
/** The dark mouth over each wheel. */
function arch(b:Mason,x:number,y:number,z:number,r:number,s:number){const n=10;for(let i=0;i<n;i++){const a=-.28+i/n*(Math.PI+.56),d=-.28+(i+1)/n*(Math.PI+.56),p=(k:number):P=>[x,y+Math.sin(k)*r,z+Math.cos(k)*r];if(s>0)b.tri([x,y,z],p(d),p(a),0x101113,0);else b.tri([x,y,z],p(a),p(d),0x101113,0);}}
const face=(b:Mason,s:number,a:P,c:P,d:P,e:P,col:number,kind:number=0,seed=0)=>s>0?b.quad(a,c,d,e,col,kind,{s:[0,0,0,seed]}):b.quad(c,a,e,d,col,kind,{s:[0,0,0,seed]});
/** Lamps, plates and lettering lie flat on a nose or a tail. */
const badge=(b:Mason,z:number,x:number,y:number,w:number,h:number,col:number,kind:number=0,tilt=0)=>{const f=Math.sign(z);if(f>0)b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z-tilt],[x-w/2,y+h/2,z-tilt],col,kind);else b.quad([x+w/2,y-h/2,z],[x-w/2,y-h/2,z],[x-w/2,y+h/2,z+tilt],[x+w/2,y+h/2,z+tilt],col,kind);};

export function vanBody(b:Mason,paint=0xd3d6d9){
 const lean=(y:number)=>Math.min(0,1.24-y)*1.02;
 // The box: straight sides, rounded shoulders, and a windshield that leans back.
 const box=[{z:-2.15,y0:.42,y1:1.90,w:.95,b:.20},{z:-2.10,y0:.37,y1:1.96,w:.985,b:.21},{z:-1.2,y0:.36,y1:1.98,w:.99,b:.21},{z:0,y0:.36,y1:1.98,w:.99,b:.21}].map(c=>slice({...c,t:c.w*.90}));
 const tip=slice({z:1.50,y0:.36,y1:1.97,w:.985,t:.875,b:.20},lean),mid=slice({z:.80,y0:.36,y1:1.98,w:.99,t:.89,b:.21},y=>lean(y)*.45);
 b.sheet([...box,mid,tip],paint,M.metal);cap(b,box[0],false,paint,M.metal);
 // A floor, so the shadow is a van and not a picture frame.
 b.quad([-.94,.36,-2.12],[.94,.36,-2.12],[.94,.36,2.04],[-.94,.36,2.04],0x2a2c30);
 // The nose.
 const nose=[{z:1.30,y0:.36,y1:1.30,w:.982},{z:1.52,y0:.36,y1:1.27,w:.98},{z:1.86,y0:.37,y1:1.15,w:.965},{z:2.06,y0:.40,y1:1.04,w:.93},{z:2.15,y0:.46,y1:.90,w:.87}].map(c=>slice({...c,t:c.w*.90,b:.13}));b.sheet(nose,paint,M.metal);cap(b,nose[nose.length-1],true,black,0);
 // Glass. The windshield follows the lean of the box.
 const g=(x:number,y:number):P=>[x,y,1.515+lean(y)];b.quad(g(-.86,1.28),g(.86,1.28),g(.755,1.86),g(-.755,1.86),glassy,M.glass,{s:[0,0,0,9]});b.quad([-.9,1.265,1.53],[.9,1.265,1.53],[.9,1.30,1.50],[-.9,1.30,1.50],black);
 for(const s of sides){
  const x=(y:number)=>s*(.992-Math.max(0,y-1.05)*.075),q=(z:number,y:number,o=.004):P=>[x(y)+s*o,y,z];
  face(b,s,q(1.22,1.27),q(.44,1.27),q(.44,1.78),q(.80,1.78),black);face(b,s,q(1.16,1.30,.008),q(.48,1.30,.008),q(.48,1.75,.008),q(.80,1.75,.008),glassy,M.glass,s>0?20:60);
  // Door seams, the sliding door track, a handle and the fuel cap.
  for(const [z0,y0,y1] of [[.38,.42,1.86],[1.40,.80,1.22],[-.92,.42,1.86]])face(b,s,q(z0+.008,y0),q(z0-.008,y0),q(z0-.008,y1),q(z0+.008,y1),0x8d9296);if(s>0)face(b,s,q(.36,1.16),q(-1.9,1.16),q(-1.9,1.175),q(.36,1.175),0x9da2a6);
  b.box(s*1.0,1.10,.50,.03,.045,.17,black);b.box(s*1.0,1.10,.24,.03,.17,.045,black);
  // Mirrors like dinner plates.
  b.rod([s*.96,1.32,1.14],[s*1.14,1.36,1.18],.025,black);b.box(s*1.19,1.24,1.18,.14,.31,.09,black);b.quad([s*1.19+.055,1.27,1.133],[s*1.19-.055,1.27,1.133],[s*1.19-.055,1.52,1.133],[s*1.19+.055,1.52,1.133],0x9fb4c0,M.glass);
  arch(b,s*.996,.37,1.44,.435,s);arch(b,s*.996,.37,-1.30,.435,s);
  // Black bumpers wrap the corners.
  b.box(s*.46,.34,2.10,.94,.32,.20,black);b.box(s*.90,.34,1.98,.16,.32,.32,black);b.box(s*.46,.38,-2.18,.94,.22,.16,black);b.box(s*.90,.38,-2.06,.15,.22,.24,black);
  badge(b,2.163,s*.66,.90,.30,.20,0xfff4dc,M.lamp);badge(b,2.16,s*.70,.755,.30,.07,0xff9a2e,M.lamp);b.box(s*.855,.80,2.045,.06,.30,.17,0xff9a2e,{kind:M.lamp});
  b.box(s*.93,.96,-2.13,.09,.52,.10,0xc42a22,{kind:M.lamp});b.box(s*.93,.84,-2.13,.09,.12,.10,0xf2ede4);
  badge(b,-2.163,s*.42,1.50,.62,.46,black);badge(b,-2.168,s*.42,1.50,.56,.40,glassy,M.glass);badge(b,-2.165,s*.052,1.05,.045,.17,black);
  b.box(s*.79,.33,.07,.06,.10,1.9,0x3a3d41);
 }
 for(let i=0;i<4;i++)badge(b,2.158,0,.80+i*.062,.92,.028,0x6b7075,M.metal);badge(b,2.17,0,.90,.20,.075,0xd8b24a,M.metal);badge(b,2.206,0,.50,.34,.15,0xf4f1e8);
 badge(b,-2.163,0,1.12,.014,1.42,0x8d9296);badge(b,-2.166,0,.72,.36,.17,0xf4f1e8);badge(b,-2.155,0,1.87,.34,.05,0xc42a22,M.lamp);
 {const p=art.van,z=-2.167,y=.90;b.quad([.56,y,z],[-.56,y,z],[-.56,y+.135,z],[.56,y+.135,z],0xffffff,M.art,{u:[p[0],p[1],p[2],p[1],p[2],p[3],p[0],p[3]],ao:.1});}
 // Two bars, for whatever has to go up there.
 for(const z of [-1.5,-.3]){b.box(0,2.09,z,1.62,.05,.09,0x4a4f55);for(const s of sides)b.box(s*.74,1.97,z,.08,.13,.09,0x4a4f55);}
}
/** What rides on the rack. */
function load(kind:string){
 const g=new T.Group(),b=new Mason();b.at(0,0);
 if(kind==='surf'){
  // Nose up front, three fins at the back, and a stripe that has never seen salt.
  const row=(z:number,w:number,y:number,t:number):P[]=>[[w,y,z],[w*.72,y+t,z],[0,y+t*1.25,z],[-w*.72,y+t,z],[-w,y,z],[-w*.6,y-t*.7,z],[0,y-t,z],[w*.6,y-t*.7,z]];
  const rows=[[-2.05,.05,2.24,.02],[-1.85,.24,2.21,.045],[-1.2,.36,2.19,.055],[-.2,.40,2.19,.055],[.7,.34,2.22,.05],[1.2,.18,2.27,.035],[1.42,.04,2.31,.015]].map(([z,w,y,t])=>row(z,w,y,t));
  b.sheet(rows,0xf0ead8,0);for(let i=1;i<rows.length;i++){const [z0,y0]=[rows[i-1][2][2],rows[i-1][2][1]+.006],[z1,y1]=[rows[i][2][2],rows[i][2][1]+.006];b.quad([.075,y0,z0],[-.075,y0,z0],[-.075,y1,z1],[.075,y1,z1],0x2b7fbd,0,{n:[0,1,0]});}
  for(const x of [-.16,0,.16])b.box(x,2.06-(x?0:.03),-1.62,.02,.18,.18,0x23262b);for(const z of [-1.3,.1])b.box(0,2.25,z,.84,.02,.05,0x23262b);
 }else if(kind==='ladder'){
  for(const [x,c] of [[.30,0xd6dade],[.42,0xd6dade],[.36,0xe8ebee]] as const)b.rod([x,c===0xe8ebee?2.27:2.19,-1.9],[x,c===0xe8ebee?2.27:2.19,.55],.052,c,{kind:M.metal,n:7});
  for(const x of [-.62,-.24])b.box(x,2.14,-.62,.05,.09,2.5,0xe58a2c);for(let i=0;i<9;i++)b.box(-.43,2.16,-1.72+i*.275,.36,.05,.05,0xd9dde0,{kind:M.metal});
 }else b.box(0,2.13,-.62,1.0,.05,1.0,0x4a4f55,{kind:M.metal});
 if(!b.empty){const m=b.mesh(townSkin(),'Roof');m.matrixAutoUpdate=true;m.castShadow=true;g.add(m);}
 let live:((t:number)=>void)|null=null;
 if(kind==='bulb'){
  // Screw base, glass and a filament you can see from Pasadena.
  const metal=new T.MeshStandardMaterial({color:0xb9bfc5,metalness:.9,roughness:.32}),base=new T.Mesh(new T.CylinderGeometry(.235,.20,.44,20),metal);base.position.set(0,2.38,-.62);g.add(base);for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(.235,.026,8,24),metal);r.rotation.x=Math.PI/2;r.position.set(0,2.24+i*.095,-.62);g.add(r);}
  const pts=[[.205,0],[.23,.10],[.34,.30],[.50,.55],[.575,.82],[.52,1.08],[.35,1.27],[.14,1.36],[0,1.375]].map(([x,y])=>new T.Vector2(x,y)),glass=new T.Mesh(new T.LatheGeometry(pts,28),new T.MeshStandardMaterial({color:0xfff0c9,emissive:0xffc45c,emissiveIntensity:.5,roughness:.12,transparent:true,opacity:.86})),halo=new T.Sprite(new T.SpriteMaterial({map:soft(),color:0xffc66b,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
  glass.position.set(0,2.60,-.62);halo.position.set(0,3.35,-.62);halo.scale.setScalar(4.2);g.add(glass,halo);live=t=>{const dark=1-shared.uDay.value,hum=.96+.04*Math.sin(t*61);(glass.material as T.MeshStandardMaterial).emissiveIntensity=(.45+2.3*dark)*hum;halo.material.opacity=.62*dark*hum;};
 }
 if(kind==='taxi'){
  // A lit sign, so there is no confusion. There is still confusion.
  const c=document.createElement('canvas');c.width=768;c.height=176;const k=c.getContext('2d')!;k.fillStyle='#ffc93c';k.fillRect(0,0,768,176);k.fillStyle='#17181b';for(let i=0;i<32;i++)for(let j=0;j<2;j++)if((i+j)%2)for(const y of [0,152])k.fillRect(i*24,y+j*12,24,12);k.font='900 104px Manrope,Arial,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText('NOT A TAXI',384,92,700);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;const face=new T.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.2,roughness:.4}),side=new T.MeshStandardMaterial({color:0x2a2d31,roughness:.6}),sign=new T.Mesh(new T.BoxGeometry(.34,.46,2.0),[face,face,side,side,side,side]);sign.position.set(0,2.40,-.75);sign.castShadow=true;g.add(sign);
  const front=new T.Mesh(new T.BoxGeometry(1.5,.36,.20),[side,side,side,side,face,face]);front.position.set(0,2.32,.42);front.castShadow=true;g.add(front);
  live=()=>{face.emissiveIntensity=.18+.46*(1-shared.uDay.value);};
 }
 if(kind==='disco'){
  // A few hundred little mirrors, each one pointing somewhere slightly different.
  const tiles=mirrors(),ball=new T.Mesh(new T.SphereGeometry(.56,28,18),new T.MeshStandardMaterial({color:0xffffff,map:tiles,emissive:0xffffff,emissiveMap:tiles,emissiveIntensity:.25,metalness:.35,roughness:.22})),stem=new T.Mesh(new T.CylinderGeometry(.05,.09,.36,12),new T.MeshStandardMaterial({color:0x6d747b,metalness:.8,roughness:.4}));stem.position.set(0,2.32,-.62);ball.position.set(0,2.98,-.62);ball.castShadow=true;g.add(stem,ball);
  const glints=Array.from({length:7},(_,i)=>{const p=new T.Sprite(new T.SpriteMaterial({map:star(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:0}));p.renderOrder=4;p.position.set(Math.sin(i*2.4)*.50*Math.cos((i%4-1.5)*.42),2.98+Math.sin((i%4-1.5)*.42)*.56,-.62+Math.cos(i*2.4)*.50*Math.cos((i%4-1.5)*.42));g.add(p);return p;});
  // Spots of light thrown across the street after dark.
  const n=26,spots=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:soft(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:0}),n),o=new T.Object3D(),hues=[0xff5fa2,0x59c7ff,0xffd166,0x8dff9a,0xb98cff];spots.frustumCulled=false;spots.renderOrder=3;for(let i=0;i<n;i++)spots.setColorAt(i,new T.Color(hues[i%5]));g.add(spots);
  live=t=>{ball.rotation.y=t*.9;const dark=1-shared.uDay.value,m=spots.material as T.MeshBasicMaterial;(ball.material as T.MeshStandardMaterial).emissiveIntensity=.22+.75*dark;glints.forEach((p,i)=>{const k=Math.max(0,Math.sin(t*(2.1+i*.37)+i*1.9))**9;p.material.opacity=k*(.75+.25*dark);p.scale.setScalar(.25+k*(.55+.35*dark));p.material.rotation=i+t*.3;});m.opacity=.55*dark;spots.visible=dark>.12;if(!spots.visible)return;for(let i=0;i<n;i++){const a=t*.9+i*2.399,r=2.2+((i*37)%23)/23*4.6;o.position.set(Math.sin(a)*r,.05,-.62+Math.cos(a)*r);o.rotation.y=a;o.scale.set(.34+.05*r,1,.30+.13*r);o.updateMatrix();spots.setMatrixAt(i,o.matrix);}spots.instanceMatrix.needsUpdate=true;};
 }
 return {g,live};
}
let glowDot:T.CanvasTexture|null=null,starDot:T.CanvasTexture|null=null,mirrorMap:T.CanvasTexture|null=null;
/** Rows of little mirrors with grout between them. */
function mirrors(){
 if(mirrorMap)return mirrorMap;const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d')!,r=dice(77);k.fillStyle='#3b4147';k.fillRect(0,0,512,256);
 for(let y=0;y<16;y++){const n=Math.max(6,Math.round(34*Math.sin((y+.5)/16*Math.PI))),w=512/n;for(let x=0;x<n;x++){const v=r(),l=v<.18?94+r()*4:v<.5?70+r()*16:40+r()*26;k.fillStyle=`hsl(${200+r()*50} ${14+r()*26}% ${l}%)`;k.fillRect(x*w+1.4,y*16+1.4,w-2.8,13.2);}}
 mirrorMap=new T.CanvasTexture(c);mirrorMap.colorSpace=T.SRGBColorSpace;mirrorMap.wrapS=T.RepeatWrapping;mirrorMap.anisotropy=4;return mirrorMap;
}
/** Four points and a hot middle. */
function star(){
 if(starDot)return starDot;const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d')!;k.translate(32,32);
 for(let i=0;i<2;i++){k.rotate(Math.PI/2);const g=k.createLinearGradient(-32,0,32,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=g;k.beginPath();k.moveTo(-32,0);k.lineTo(0,-3);k.lineTo(32,0);k.lineTo(0,3);k.fill();}
 const q=k.createRadialGradient(0,0,0,0,0,12);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=q;k.fillRect(-32,-32,64,64);return starDot=new T.CanvasTexture(c);
}
function soft(){if(glowDot)return glowDot;const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d')!,r=k.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=r;k.fillRect(0,0,64,64);return glowDot=new T.CanvasTexture(c);}
export function van(){
 const root=new T.Group(),body=new T.Group(),skin=townSkin();root.add(body);let shell:T.Mesh|null=null,signs:T.Mesh[]=[],top:ReturnType<typeof load>|null=null,worn='';
 /** New paint, or something new on the roof. */
 function dress(paint:string,roof:string){
  const want=paint+'/'+roof;if(want===worn)return false;const [was,had]=worn.split('/');worn=want;
  if(paint!==was){
   const t=trimOf(paint)??trims[0],b=new Mason();vanBody(b,t.color);shell?.removeFromParent();shell?.geometry.dispose();shell=b.mesh(skin,'Shaffer van');shell.matrixAutoUpdate=true;shell.castShadow=shell.receiveShadow=true;body.add(shell);
   // The real logo, right where it is on the real van.
   for(const d of signs){d.removeFromParent();d.geometry.dispose();(d.material as T.Material).dispose();}
   signs=sides.map(s=>{const d=logoDecal(1.72,{px:1024,rough:.35,ink:t.dark?inks.white:inks.light});d.position.set(s*.976,1.555,-.72);d.rotation.set(0,s*Math.PI/2,0);d.rotateX(-.075);body.add(d);return d;});
  }
  if(roof!==had){top?.g.removeFromParent();top?.g.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});top=load(roof);body.add(top.g);}
  return true;
 }
 dress('white','ladder');
 const wheels:{pivot:T.Group;hub:T.Mesh;front:boolean}[]=[];
 for(const s of sides)for(const z of [1.44,-1.30]){const w=new Mason();wheel(w,0,0,0,.37,s,true);const hub=w.mesh(skin,'wheel'),pivot=new T.Group();hub.matrixAutoUpdate=true;hub.castShadow=true;pivot.position.set(s*.895,.37,z);pivot.add(hub);root.add(pivot);wheels.push({pivot,hub,front:z>0});}
 let last=0,spin=0,lean=0,dive=0,was=0,bob=0,sag=0,drop=0;
 return {root,dress,/** The springs take the hit. */bounce(k:number){drop-=k*2.4;},animate(t:number,speed:number,steer:number,yaw=steer*speed*.13,slip=0,air=false){
  top?.live?.(t);
  const dt=Math.min(.09,Math.max(0,t-last));last=t;spin=(spin+speed*dt/.37)%(Math.PI*2);
  for(const w of wheels){if(w.front)w.pivot.rotation.y=steer*.45;w.hub.rotation.x=spin;}
  // Weight moves the way it does with a thousand pounds of copper in the back.
  const go=Math.min(1,Math.abs(speed)*.095),push=dt>0?(speed-was)/dt:0;was=speed;lean+=(Math.max(-.13,Math.min(.13,speed*yaw*.0088*(1+slip*.5)))-lean)*(1-Math.exp(-dt*7));dive+=(Math.max(-.06,Math.min(.06,-push*.0038))-dive)*(1-Math.exp(-dt*5));bob+=dt*(4+Math.abs(speed)*1.4);
  // Springs. They droop in the air and squash on the way down.
  for(let i=0;i<2;i++){drop+=(-(sag-(air?.13:0))*210-drop*13)*dt/2;sag=Math.max(-.17,Math.min(.17,sag+drop*dt/2));}
  body.rotation.z=lean;body.rotation.x=-dive;body.position.y=sag+(air?0:.010*go*Math.sin(bob*2.1)+.006*go*Math.sin(bob*3.7));for(const w of wheels)w.pivot.position.y=.37-(air?Math.max(0,sag)*.6:0);
 }};
}

const paints=[0xf2f3f3,0x23262b,0x9aa1a7,0x5d6b78,0xb3352c,0x2f5f8f,0x3f6b57,0xd9c9a8,0xe0a63a,0x6c3f52];
/** kind: 0 sedan, 1 hatchback, 2 SUV, 3 pickup, 4 old convertible, 5 city bus. */
export function carBody(b:Mason,n:number,still=false){
 const r=dice(n*31+7),kind=n%16===7?5:[0,2,1,3,0,2,1,0,4,2][n%10],col=kind===4?[0x7fc4c0,0xd8574a,0xf0d9a0][n%3]:paints[Math.floor(r()*paints.length)],R=kind===2||kind===3?.35:.31;
 if(kind===5){
  const c=n%32===7?0xe0662c:0x2f7f9a,rows=[-2.9,-2.84,0,2.80,2.9].map((z,i)=>slice({z,y0:.36,y1:i%4?2.62:2.54,w:i%4?1.02:.97,t:i%4?.98:.93,b:.14}));b.sheet(rows,0xf3f1ea,M.metal);cap(b,rows[0],false,0xf3f1ea,M.metal);cap(b,rows[4],true,0xf3f1ea,M.metal);
  for(const s of sides){face(b,s,[s*1.026,.40,2.8],[s*1.026,.40,-2.8],[s*1.026,1.15,-2.8],[s*1.026,1.15,2.8],c,M.metal);for(let i=0;i<6;i++){const z=2.62-i*.91;face(b,s,[s*1.03,1.30,z],[s*1.03,1.30,z-.80],[s*1.022,2.22,z-.80],[s*1.022,2.22,z],glassy,M.glass,i*20);}for(const z of [1.75,-1.8]){arch(b,s*1.031,.37,z,.46,s);wheel(b,s*.92,.37,z,.37,s,true);}badge(b,2.908,s*.72,.70,.30,.16,0xfff4dc,M.lamp);badge(b,-2.908,s*.78,.80,.18,.40,0xc42a22,M.lamp);}
  badge(b,2.905,0,1.72,1.72,.95,glassy,M.glass);badge(b,2.91,0,2.36,1.2,.20,0xffb52e,M.lamp);badge(b,2.905,0,.95,1.9,.5,c,M.metal);badge(b,-2.905,0,1.8,1.4,.7,glassy,M.glass);b.box(0,2.62,-.6,1.3,.16,2.4,0xc9ced2,{kind:M.metal});return;
 }
 const tall=kind===2?.10:kind===3?.08:0,w=.84,belt=.90+tall,L=kind===4?2.02:1.84;
 const cuts:Cut[]=kind===3?[{z:-L,y0:.40,y1:belt-.02,w:.78},{z:-L+.08,y0:.34,y1:belt,w},{z:-.35,y0:.32,y1:belt,w},{z:.75,y0:.32,y1:belt-.01,w},{z:1.35,y0:.32,y1:belt-.06,w:.83},{z:L-.12,y0:.36,y1:belt-.12,w:.80},{z:L,y0:.44,y1:belt-.24,w:.72}]
  :[{z:-L,y0:.40,y1:belt-.12,w:.72},{z:-L+.10,y0:.32,y1:belt-.02,w:.80},{z:-1.1,y0:.28+tall*.4,y1:belt,w},{z:.65,y0:.28+tall*.4,y1:belt-.01,w},{z:1.25,y0:.28+tall*.4,y1:belt-.10,w:.83},{z:L-.12,y0:.32,y1:belt-.20,w:.79},{z:L,y0:.40,y1:belt-.32,w:.70}];
 b.quad([-.76,.31,-L+.1],[.76,.31,-L+.1],[.76,.31,L-.12],[-.76,.31,L-.12],0x1c1e21);const rows=cuts.map(c=>slice({...c,t:c.w*.90,b:.09}));b.sheet(rows,col,M.metal);cap(b,rows[0],false,col,M.metal);cap(b,rows[rows.length-1],true,col,M.metal);
 // The cabin: four panes, a roof and the posts between them.
 const top=belt+(kind===2?.52:kind===4?.30:.46),[zb,zf,tb,tf]=kind===0?[-1.22,.86,-.74,.22]:kind===1?[-1.62,.90,-1.22,.24]:kind===2?[-1.66,.82,-1.48,.30]:kind===3?[-.30,.86,-.18,.28]:[-.10,.78,.30,.40],wb=.755,wt=.60,y=belt-.03;
 if(kind!==4){
  b.quad([-wb,y,zf],[wb,y,zf],[wt,top,tf],[-wt,top,tf],glassy,M.glass,{s:[0,0,0,n&255]});b.quad([wb,y,zb],[-wb,y,zb],[-wt,top,tb],[wt,top,tb],glassy,M.glass,{s:[0,0,0,n&255]});
  for(const s of sides){face(b,s,[s*wb,y,zf],[s*wb,y,zb],[s*wt,top,tb],[s*wt,top,tf],glassy,M.glass,(n*7)&255);
   const post=(a:number,t0:number,k=.05)=>face(b,s,[s*(wb+.006),y,a+k],[s*(wb+.006),y,a-k],[s*(wt+.006),top,t0-k],[s*(wt+.006),top,t0+k],col,M.metal);post(zf-.05,tf-.05);post(zb+.05,tb+.05,kind===0?.09:.06);post((zf+zb)/2-.05,(tf+tb)/2-.02,.03);}
  const roof=[[tb-.03,0],[tb+.12,.045],[tf-.12,.045],[tf+.03,0]].map(([z,u])=>slice({z,y0:top-.02,y1:top+.02+u,w:wt+.015,t:wt-.02,b:.03}));b.sheet(roof,kind===2&&n%3===0?black:col,M.metal);
 }else{b.quad([-wb,y,zf],[wb,y,zf],[wt+.05,top,tf],[-wt-.05,top,tf],glassy,M.glass);b.quad([wb,y,zf-.02],[-wb,y,zf-.02],[-wt-.05,top,tf-.02],[wt+.05,top,tf-.02],glassy,M.glass);b.box(0,belt-.05,-.30,1.36,.10,1.5,0x6b2f28);for(const s of sides)b.box(s*.36,belt-.02,-.45,.56,.32,.16,0xf3ead6);}
 if(kind===3){b.box(0,belt-.06,-1.08,1.44,.05,1.36,0x3a3d41);b.quad([.70,belt-.015,-.36],[-.70,belt-.015,-.36],[-.70,belt-.015,-1.78],[.70,belt-.015,-1.78],0x24262a,0,{n:[0,1,0]});if(n%4===1){b.box(.2,belt,-1.1,.7,.3,.9,0xd9b23a);b.box(-.45,belt,-.9,.3,.42,.5,0x8a5f3f);}}
 if(kind===2)for(const s of sides)b.box(s*.50,top+.06,-.55,.035,.05,1.4,black);
 if(n%9===4){b.box(0,top+.05,-.2,.5,.13,.24,0xffc83a,{kind:M.lamp});}
 for(const s of sides){
  const f=L+.004;badge(b,f,s*.52,belt-.36,.26,.10,0xfff4dc,M.lamp,.02);badge(b,-f,s*.54,belt-.26,.26,.12,0xc42a22,M.lamp,.02);b.box(s*.80,belt-.33,L-.19,.03,.09,.20,0xfff4dc,{kind:M.lamp});b.box(s*.81,belt-.22,-L+.17,.03,.10,.18,0xc42a22,{kind:M.lamp});
  b.box(s*.40,.32,L-.02,.72,.13,.10,black);b.box(s*.40,.34,-L+.02,.72,.13,.10,black);if(kind!==4)b.box(s*.90,belt+.02,zf-.30,.15,.11,.09,col,{kind:M.metal});
  for(const z of [1.14,-1.12]){arch(b,s*(w+.012),R,z,R+.075,s);if(still||true)wheel(b,s*(w-.072),R,z,R,s);}
  for(const z of [.52,-.35])face(b,s,[s*(w+.004),.42,z+.006],[s*(w+.004),.42,z-.006],[s*(w-.03),belt-.10,z-.006],[s*(w-.03),belt-.10,z+.006],0x16181b);for(const z of [.12,-.75])b.box(s*(w-.01),belt-.20,z,.03,.03,.14,chrome,{kind:M.metal});
 }
 badge(b,L+.006,0,belt-.37,.62,.12,black);badge(b,-L-.006,0,belt-.34,.32,.13,0xf4f1e8);
}
const made=new Map<number,T.BufferGeometry>();
export function car(n:number){
 let g=made.get(n);if(!g){const b=new Mason();carBody(b,n);const m=b.mesh(townSkin(),'car');g=m.geometry;made.set(n,g);}
 const m=new T.Mesh(g,townSkin()),root=new T.Group();m.castShadow=true;root.add(m);return root;
}
