// Strings of colored lights along a front porch. Off, they are sad. On, they are the best thing on the block.
import * as T from 'three';
import type {Site} from '../infill';
import {bulbs,strands,spotFor} from '../strings';
import {porch} from './houses';
import {M,Mason} from './mason';
import {townSkin} from './look';

const colors=[0xff4a38,0xffb82e,0x35b566,0x3a86ff,0xff6fc4],off=[0x6b4a46,0x6e6350,0x47584c,0x47546b,0x6a5162];
/** A run of bulbs from one side to the other. `lit` is how many are on, counting from the plug. */
export function garland(b:Mason,x:number,y:number,z:number,n:number,lit=n,k=1){
 const at=(i:number)=>{const q=i/(n-1);return [-x+2*x*q,y-.075*k*Math.abs(Math.sin(q*Math.PI*(n-1)/3)),z] as [number,number,number];};
 for(let i=0;i<n;i++){
  const [px,py,pz]=at(i),on=i<lit;if(i)b.rod(at(i-1),[px,py,pz],.009,0x1f3527,{n:3});b.box(px,py-.055*k,pz,.032*k,.05*k,.032*k,0x1f3527);b.blob(px,py-.115*k,pz,.046*k,.066*k,.046*k,(on?colors:off)[i%5],{n:6,kind:on?M.lamp:0});
 }
}
/** One house, one string. */
export function string(b:Mason,l:Site,lit=bulbs){
 const {x,y,z}=porch(l);b.at(l.x,l.z,l.turn);garland(b,x,y,z,bulbs,lit);
 // Down to the outlet by the door. It has a cover on it, because this is a good neighborhood.
 b.rod([-x,y,z],[-x,.62,z-.12],.008,0x1f3527,{n:3});b.box(-x,.5,z-.14,.13,.18,.07,0xd9dcdd);
}
/** A lit window's worth of bubble with a sad bulb in it. */
export function bulbSprite(gift=false){
 const c=document.createElement('canvas');c.width=160;c.height=190;const g=c.getContext('2d')!;
 g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle='#ffffff';g.beginPath();g.roundRect(16,12,128,132,40);g.fill();g.beginPath();g.moveTo(62,140);g.lineTo(98,140);g.lineTo(80,176);g.fill();
 g.shadowColor='transparent';g.strokeStyle=g.fillStyle='#2b7fbd';g.lineWidth=10;g.lineCap=g.lineJoin='round';
 if(gift){g.strokeRect(48,66,64,50);g.strokeRect(42,48,76,18);g.beginPath();g.moveTo(80,48);g.lineTo(80,116);g.moveTo(80,46);g.bezierCurveTo(56,42,52,24,64,24);g.bezierCurveTo(74,24,80,38,80,46);g.bezierCurveTo(80,38,86,24,96,24);g.bezierCurveTo(108,24,104,42,80,46);g.stroke();}
 else{g.beginPath();g.arc(80,66,28,Math.PI*.80,Math.PI*2.20);g.quadraticCurveTo(94,90,94,100);g.lineTo(66,100);g.quadraticCurveTo(66,90,57.5,82);g.stroke();g.beginPath();g.moveTo(69,118);g.lineTo(91,118);g.stroke();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.center.set(.5,0);s.renderOrder=7;return s;
}
/** All ten of them. Each one is built when somebody gets close, and again when it changes. */
export class Strings{
 readonly group=new T.Group();private made=new Map<string,{mesh:T.Mesh;lit:number}>();private mark:T.Sprite|null=null;
 constructor(private sites:readonly Site[]){}
 /** `now` is a string somebody just fixed, coming back on one bulb at a time. */
 step(p:{x:number;z:number},done:readonly string[],now:{id:string;lit:number}|null,t:number,camera:T.Camera,hide:boolean){
  let best:{x:number;z:number}|null=null,far=46;
  for(const s of strands){
   const l=this.sites[s.lot],d=Math.hypot(l.x-p.x,l.z-p.z),old=this.made.get(s.id);if(d>92){if(old){old.mesh.geometry.dispose();old.mesh.removeFromParent();this.made.delete(s.id);}continue;}
   const lit=now?.id===s.id?now.lit:done.includes(s.id)?bulbs:0;if(!done.includes(s.id)&&d<far){const q=spotFor(s);far=d;best={x:q.x,z:q.z};}
   if(old?.lit===lit)continue;if(old){old.mesh.geometry.dispose();old.mesh.removeFromParent();}
   const b=new Mason();string(b,l,lit);const mesh=b.mesh(townSkin(),'String of lights');this.group.add(mesh);mesh.updateMatrixWorld(true);this.made.set(s.id,{mesh,lit});
  }
  if(best&&!hide){const m=this.mark??=bulbSprite();if(!m.parent)this.group.add(m);const q=camera.position,k=Math.hypot(q.x-best.x,q.z-best.z),size=Math.max(.8,Math.min(2.1,k/10))*(k<3.4?k<1.9?.001:(k-1.9)/1.5:1);m.visible=true;m.scale.set(.70*size,.83*size,1);m.position.set(best.x,2.0+.10*Math.sin(t*3.1),best.z);}else if(this.mark)this.mark.visible=false;
 }
}
