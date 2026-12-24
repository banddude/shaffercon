// A big magnet on a rope, whatever is stuck to it and the person holding on. It arrives the
// first time somebody goes fishing, so nobody else ever downloads a toaster.
import * as T from 'three';
import type {Person} from '../crew/body';
import type {Puffs} from '../crew/puffs';
import type {Fishing} from '../fishing';
import {clamp} from '../travel';
import {haul} from './haul';
import {townSkin} from './look';
import {horseshoe} from './magnet';
import {Mason} from './mason';

const LINKS=18,pi=Math.PI,smooth=(k:number)=>k*k*(3-2*k),mix=(a:number,b:number,k:number)=>a+(b-a)*k;
const a3=new T.Vector3(),b3=new T.Vector3(),c3=new T.Vector3(),up=new T.Vector3(0,1,0),m4=new T.Matrix4(),q4=new T.Quaternion(),one=new T.Vector3(1,1,1);
export class Tackle{
 readonly group=new T.Group();
 private magnet:T.Mesh;private rope:T.InstancedMesh;private rings:T.Mesh[];private thing:ReturnType<typeof haul>|null=null;private id='';
 private end=new T.Vector3();private grip=new T.Vector3();private hand=new T.Vector3(-.3,1,.2);private drip=0;private wave=0;private sway=0;private lean=0;private dressed=false;
 /** Where the rope goes in, for the camera. */
 readonly spot=new T.Vector3();
 constructor(){
  const b=new Mason();b.at(0,0);horseshoe(b);this.magnet=b.mesh(townSkin(),'Magnet');this.magnet.matrixAutoUpdate=true;this.magnet.castShadow=true;
  this.rope=new T.InstancedMesh(new T.CylinderGeometry(.014,.014,1,5,1,true),new T.MeshStandardMaterial({color:0xe2c98f,roughness:.9}),LINKS);this.rope.frustumCulled=false;this.rope.castShadow=true;
  this.rings=[0,1,2].map(()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,36).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xe8f6fb,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=4;return m;});
  this.group.add(this.magnet,this.rope,...this.rings);this.group.visible=false;
 }
 private take(id:string){
  if(this.id===id)return;this.id=id;if(this.thing){this.thing.mesh.geometry.dispose();this.thing.root.removeFromParent();this.thing=null;}
  if(id)this.group.add((this.thing=haul(id)).root);
 }
 /** Before the body moves: what the arms and the back are up to. Answers with how far to lean. */
 pose(f:Fishing|null,who:Person,t:number,dt:number,holding:boolean){
  if(!f){if(this.dressed){this.dressed=false;who.hand=null;who.play('none','calm');}this.lean=0;return 0;}
  this.dressed=true;const g=c3,heavy=f.catch?.heavy??1;let lean=0,act:'none'|'carry'='none',mood:'calm'|'happy'|'wow'|'sad'='calm',k=12;
  if(f.phase==='aim'){const w=f.swing;g.set(-.34,mix(.98,1.20,w)+.05*(1-w),mix(.34,-.36,w));}
  else if(f.phase==='fly'){const q=Math.min(1,f.t/.2);g.set(-.2,mix(1.2,1.62,q)-(f.t>.3?.35*smooth(clamp((f.t-.3)/.4,0,1)):0),mix(-.3,.56,q));k=34;mood='happy';lean=.10*q;}
  else if(f.phase==='sink'){g.set(-.13,1.10+.012*Math.sin(t*2.4),.42);}
  else if(f.phase==='pull'){const n=holding?1:0;g.set(-.11,1.10+.05*Math.sin(t*(7+2*n))*(.4+.6*n)+.015*Math.sin(t*41)*heavy*.6,.37+.07*Math.sin(t*(7+2*n)+1.6)*(.3+.7*n));act='carry';lean=-.05-.055*heavy*(.35+.65*n);mood=heavy>1?'wow':'calm';k=26;}
  else if(f.phase==='got'){const q=smooth(clamp(f.t/.4,0,1));g.set(mix(-.12,-.44,q),mix(1.1,1.80,q)+(heavy>2?.014*Math.sin(t*37):0),mix(.4,.24,q));mood='happy';lean=heavy>2?-.05:0;}
  else{const q=smooth(clamp(f.t/.4,0,1));g.set(mix(-.12,-.40,q),mix(1.1,1.42,q),mix(.4,.32,q));mood='sad';}
  this.hand.lerp(g,1-Math.exp(-dt*k));who.hand=this.hand;
  if(who.act!==act)who.play(act,mood);else who.mood=mood;
  this.lean+=(lean-this.lean)*(1-Math.exp(-dt*9));return this.lean;
 }
 /** After the body has moved. */
 step(f:Fishing|null,who:Person,t:number,dt:number,splash:Puffs,holding:boolean){
  this.group.visible=!!f;if(!f){this.take('');return;}
  const b=f.bank,sx=Math.sin(b.face),sz=Math.cos(b.face),R=this.grip;who.root.updateWorldMatrix(true,false);R.copy(this.hand).applyMatrix4(who.root.matrixWorld);
  const out=(d:number,y:number,v=a3)=>v.set(b.x+sx*d,y,b.z+sz*d),heavy=f.catch?.heavy??1;let hang=false,taut=0,seen=true;
  if(f.phase==='aim'){hang=true;}
  else if(f.phase==='fly'){const q=clamp((f.t-.16)/.59,0,1);if(!q)hang=true;else{out(f.out,b.low,b3);a3.copy(R).lerp(b3,q);a3.y+=4*1.25*q*(1-q);this.end.copy(a3);this.magnet.rotation.set(q*9,b.face,0);taut=.2;}this.spot.copy(out(f.out,b.low));}
  else if(f.phase==='sink'){out(f.out,b.low-.1-f.t*.9,this.end);seen=this.end.y>b.low-.5;this.spot.copy(out(f.out,b.low));taut=.35;}
  else if(f.phase==='pull'){
   // It fights sideways on the way in.
   const d=mix(f.out,Math.min(1.45,b.near*.6),smooth(f.reel)),side=(.10+.07*heavy)*Math.sin(t*2.3)*(1-f.reel*.6);out(d,b.low-.12-.5*(1-f.reel),this.end);this.end.x+=sz*side;this.end.z-=sx*side;this.spot.set(this.end.x,b.low,this.end.z);taut=1;seen=f.reel>.72;
   this.drip+=dt*(holding?26:9)*(.5+f.reel);
  }else{hang=true;this.drip+=dt*(f.t<2.6?16:3);}
  if(hang){
   // Swinging from the hand, a beat late.
   const v=(R.x-this.end.x)*sx+(R.z-this.end.z)*sz;this.sway+=(clamp(v*1.4,-.7,.7)-this.sway)*(1-Math.exp(-dt*7));this.end.set(R.x-sx*this.sway*.4,R.y-(f.phase==='got'?.52:.60),R.z-sz*this.sway*.4);this.magnet.rotation.set(-this.sway*.8,b.face+(f.phase==='got'?.6*Math.sin(f.t*.9+.4):0),0);taut=1;
  }else if(f.phase!=='fly')this.magnet.rotation.set(.2,b.face+t*.6,0);
  this.magnet.visible=seen;this.magnet.position.copy(this.end);
  // Whatever it found stays a secret until it breaks the surface.
  this.take(f.phase==='got'||f.phase==='pull'&&f.reel>.72?f.catch?.id??'':'');
  if(this.thing){const o=this.thing.root;o.position.set(this.end.x,f.phase==='got'?Math.max(this.end.y+.03,this.thing.tall+.02):this.end.y+.03,this.end.z);o.rotation.set(0,b.face+(f.phase==='got'?.6*Math.sin(f.t*.9+.4):t*.6),f.phase==='pull'?.10*Math.sin(t*8):0);}
  // The rope: straight when something is pulling on it, lazy when nothing is.
  a3.copy(this.end);a3.y+=.47;if(!seen)a3.set(this.spot.x,b.low-.02,this.spot.z);const span=R.distanceTo(a3),sag=(1-taut)*span*.22+(f.phase==='pull'?0:.0),n=LINKS;
  const point=(k:number,v:T.Vector3)=>{v.copy(R).lerp(a3,k);v.y-=4*sag*k*(1-k);if(f.phase==='pull')v.y+=.012*Math.sin(t*46+k*9)*Math.sin(pi*k)*(holding?1:.4);return v;};
  point(0,b3);for(let i=0;i<n;i++){point((i+1)/n,c3);const l=b3.distanceTo(c3);m4.compose(b3.clone().add(c3).multiplyScalar(.5),q4.setFromUnitVectors(up,c3.clone().sub(b3).normalize()),one.set(1,Math.max(.001,l*1.04),1));this.rope.setMatrixAt(i,m4);b3.copy(c3);}one.set(1,1,1);this.rope.instanceMatrix.needsUpdate=true;
  // Water, in the air and on the water.
  while(this.drip>1){this.drip--;if(f.phase==='pull')splash.spray(this.spot.x,this.spot.z,0,0,.35+.5*(holding?1:.2),b.low);else if(this.thing||f.phase==='none')splash.drop(this.end.x+(Math.random()-.5)*.34,this.end.y-(this.thing?this.thing.tall*Math.random():0),this.end.z+(Math.random()-.5)*.34);}
  this.wave+=dt*(f.phase==='pull'?1.1:.7);const wet=f.phase==='sink'||f.phase==='pull';
  this.rings.forEach((m,i)=>{const k=(this.wave+i/3)%1;m.visible=wet;m.position.set(this.spot.x,b.low+.012,this.spot.z);m.scale.setScalar(.10+k*(f.phase==='pull'?1.0:.75));(m.material as T.MeshBasicMaterial).opacity=.5*(1-k)*Math.min(1,k*5);});
 }
 /** The moment it goes in. */
 splash(f:Fishing,water:Puffs){const b=f.bank,x=b.x+Math.sin(b.face)*f.out,z=b.z+Math.cos(b.face)*f.out;water.splash(x,b.low,z,1);this.wave=0;}
}
