// Little balls of dust that swell, drift and vanish. One draw call however many there are.
import * as T from 'three';
import type {Landing} from './gait';

export type Ground='stone'|'wood'|'tile'|'grass';
const tone:Record<Ground,number>={stone:0xe9e1d6,wood:0xe6d6bf,tile:0xf4f4f0,grass:0xbfd58e};
type Puff={x:number;y:number;z:number;vx:number;vy:number;vz:number;age:number;life:number;size:number};
export class Puffs{
 readonly mesh:T.InstancedMesh;private list:Puff[]=[];private o=new T.Object3D();private c=new T.Color();
 constructor(private max=40){
  this.mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62,depthWrite:false}),max);
  for(let i=0;i<max;i++)this.mesh.setColorAt(i,this.c.setHex(tone.stone));this.mesh.frustumCulled=false;this.mesh.count=0;
 }
 private add(p:Puff,g:Ground){if(this.list.length>=this.max)this.list.shift();this.list.push(p);this.mesh.setColorAt(this.list.length-1,this.c.setHex(tone[g]));if(this.mesh.instanceColor)this.mesh.instanceColor.needsUpdate=true;}
 /** A boot came down. Walking barely shows, running kicks some up and a hard stop makes a cloud. */
 step(l:Landing,g:Ground,vx=0,vz=0){
  const n=l.skid?9:l.force>.55?3:l.force>.32&&g==='grass'?1:0,v=Math.hypot(vx,vz)||1;
  for(let i=0;i<n;i++){
   const a=Math.random()*6.3,out=l.skid?.9:.35;
   this.add({x:l.x+Math.cos(a)*.07,y:.05,z:l.z+Math.sin(a)*.07,vx:Math.cos(a)*out+(l.skid?vx*.30:-vx/v*.5),vy:.35+Math.random()*.45,vz:Math.sin(a)*out+(l.skid?vz*.30:-vz/v*.5),age:0,life:.38+Math.random()*.25+(l.skid?.15:0),size:(l.skid?.13:.075)*(.7+Math.random()*.6)},g);
  }
 }
 tick(dt:number){
  this.list=this.list.filter(p=>(p.age+=dt)<p.life);let i=0;
  for(const p of this.list){
   const drag=Math.exp(-dt*5);p.vx*=drag;p.vz*=drag;p.vy*=Math.exp(-dt*3);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   const k=p.age/p.life;this.o.position.set(p.x,p.y,p.z);this.o.rotation.set(p.x*3,k*2,p.z*3);this.o.scale.setScalar(Math.max(.001,p.size*Math.sin(Math.PI*Math.pow(k,.45))));this.o.updateMatrix();this.mesh.setMatrixAt(i++,this.o.matrix);
  }
  this.mesh.count=i;this.mesh.visible=i>0;if(i)this.mesh.instanceMatrix.needsUpdate=true;
 }
}
