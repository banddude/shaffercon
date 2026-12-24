// Copper with some spring left in it. It hangs, swings, whips around and slaps the wall.
import * as T from 'three';

/** A round tube along a path. The mesh is built once and then reshaped, because these move every frame. */
export class Tube{
 readonly geo=new T.BufferGeometry();private pos:Float32Array;private nor:Float32Array;
 constructor(private seg:number,private rad:number){
  // Two extra rings close the ends.
  const rings=seg+3,n=rings*(rad+1),index:number[]=[];this.pos=new Float32Array(n*3);this.nor=new Float32Array(n*3);
  for(let i=0;i<rings-1;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;index.push(a,a+1,b,b,a+1,b+1);}
  this.geo.setIndex(index);this.geo.setAttribute('position',new T.BufferAttribute(this.pos,3).setUsage(T.DynamicDrawUsage));this.geo.setAttribute('normal',new T.BufferAttribute(this.nor,3).setUsage(T.DynamicDrawUsage));
  this.geo.boundingSphere=new T.Sphere(new T.Vector3(),60);
 }
 lay(path:T.Curve<T.Vector3>,from:number,to:number,r:number){
  const {seg,rad,pos,nor}=this,p=Array.from({length:seg+1},(_,i)=>path.getPoint(from+(to-from)*i/seg)),t=new T.Vector3(),n=new T.Vector3(0,0,1),b=new T.Vector3();let k=0;
  const ring=(c:T.Vector3,size:number,cap:number)=>{for(let j=0;j<=rad;j++){
   const a=j/rad*Math.PI*2,u=Math.cos(a),w=Math.sin(a),x=n.x*u+b.x*w,y=n.y*u+b.y*w,z=n.z*u+b.z*w;
   pos[k]=c.x+x*size;pos[k+1]=c.y+y*size;pos[k+2]=c.z+z*size;nor[k]=cap?t.x*cap:x;nor[k+1]=cap?t.y*cap:y;nor[k+2]=cap?t.z*cap:z;k+=3;}};
  for(let i=0;i<=seg;i++){
   t.subVectors(p[Math.min(seg,i+1)],p[Math.max(0,i-1)]);if(t.lengthSq()<1e-9)t.set(0,-1,0);t.normalize();
   n.addScaledVector(t,-n.dot(t));if(n.lengthSq()<1e-5)n.set(t.y,-t.x,.3).addScaledVector(t,-(t.y*t.x-t.x*t.y+.3*t.z));n.normalize();b.crossVectors(t,n);
   if(!i)ring(p[0],0,-1);ring(p[i],r,0);if(i===seg)ring(p[seg],0,1);
  }
  this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true;
 }
}

const h=1/120,down=13*h*h;
export class Rope{
 readonly pts:T.Vector3[];private old:T.Vector3[];private d=new T.Vector3();private owed=0;
 constructor(root:T.Vector3,tip:T.Vector3,private slack=1.10,n=11,private wall=.07){
  this.pts=Array.from({length:n},(_,i)=>root.clone().lerp(tip,i/(n-1)));this.old=this.pts.map(p=>p.clone());
 }
 /** The ends go where they are told. Everything between them is physics. More wire feeds out of the wall if you pull. */
 step(dt:number,root:T.Vector3,tip:T.Vector3,length=0){
  const p=this.pts,n=p.length,seg=Math.max(length,root.distanceTo(tip)*this.slack+.05)/(n-1);this.owed=Math.min(.05,this.owed+dt);
  while(this.owed>=h){
   this.owed-=h;
   for(let i=1;i<n-1;i++){const a=p[i],o=this.old[i],x=(a.x-o.x)*.982,y=(a.y-o.y)*.982,z=(a.z-o.z)*.982;o.copy(a);a.x+=x;a.y+=y-down;a.z+=z;}
   p[0].copy(root);p[n-1].copy(tip);
   for(let k=0;k<9;k++){
    for(let i=0;i<n-1;i++)this.tie(i,i+1,seg,1);
    // Copper does not like a sharp corner.
    for(let i=0;i<n-2;i++)this.tie(i,i+2,seg*1.86,.34,true);
    for(let i=1;i<n-1;i++)if(p[i].z<this.wall){p[i].z=this.wall;this.old[i].x+=(p[i].x-this.old[i].x)*.06;this.old[i].y+=(p[i].y-this.old[i].y)*.06;}
   }
  }
  p[0].copy(root);p[n-1].copy(tip);
 }
 private tie(i:number,j:number,want:number,stiff:number,push=false){
  const a=this.pts[i],b=this.pts[j],d=this.d.subVectors(b,a),l=d.length()||1e-5;if(push&&l>=want)return;
  const k=(l-want)/l*stiff,last=this.pts.length-1,fa=i===0?0:j===last?1:.5,fb=j===last?0:i===0?1:.5;a.addScaledVector(d,k*fa);b.addScaledVector(d,-k*fb);
 }
 /** Give it a slap. */
 flick(x:number,y:number,z:number){for(let i=1;i<this.old.length-1;i++){const k=Math.sin(Math.PI*i/(this.old.length-1));this.old[i].x-=x*k*h;this.old[i].y-=y*k*h;this.old[i].z-=z*k*h;}}
}
