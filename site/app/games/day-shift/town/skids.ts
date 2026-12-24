// Black lines on the road. The last couple hundred pieces of evidence, in one draw call.
import * as T from 'three';

const MAX=220;
export class Skids{
 readonly mesh:T.InstancedMesh;private at=0;private last:({x:number;z:number}|null)[]=[null,null];private o=new T.Object3D();private n=0;
 constructor(){
  const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  this.mesh=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0x111214,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),MAX);
  this.mesh.count=0;this.mesh.frustumCulled=false;this.mesh.renderOrder=2;this.mesh.visible=false;
 }
 /** A tire is sliding here. Pass null when it lets go. */
 lay(i:number,x:number,z:number,y:number,on:boolean){
  const q=this.last[i];if(!on){this.last[i]=null;return;}
  if(!q){this.last[i]={x,z};return;}
  const d=Math.hypot(x-q.x,z-q.z);if(d<.22)return;if(d>2.5){this.last[i]={x,z};return;}
  this.o.position.set((x+q.x)/2,y+.012,(z+q.z)/2);this.o.rotation.set(0,Math.atan2(x-q.x,z-q.z),0);this.o.scale.set(.21,1,d+.05);this.o.updateMatrix();this.mesh.setMatrixAt(this.at,this.o.matrix);
  this.at=(this.at+1)%MAX;this.n=Math.min(MAX,this.n+1);this.mesh.count=this.n;this.mesh.visible=true;this.mesh.instanceMatrix.needsUpdate=true;this.last[i]={x,z};
 }
 dispose(){this.mesh.geometry.dispose();(this.mesh.material as T.Material).dispose();}
}
