import * as T from 'three';
import type {Rally} from './rally';
import {paint} from '../night-shift/view';

export function raceArt(scene:T.Scene){
 const root=new T.Group();scene.add(root);
 const hot=new T.MeshStandardMaterial({color:0xff5826});
 const white=new T.MeshBasicMaterial({color:0xfffae5});
 const ink=new T.MeshBasicMaterial({color:0x192340});
 const lemon=new T.MeshBasicMaterial({color:0xffdc37});
 const blue=new T.MeshBasicMaterial({color:paint.mint});
 const roll=new T.Shape();
 roll.moveTo(.14,.85);roll.lineTo(-.55,-.08);roll.lineTo(-.088,-.08);roll.lineTo(-.23,-.86);roll.lineTo(.55,.13);roll.lineTo(.08,.13);roll.closePath();
 const shape=new T.ExtrudeGeometry(roll,{depth:.18,bevelEnabled:true,bevelThickness:.035,bevelSize:.04,bevelSegments:1});
 const arc=new T.TorusGeometry(1.028,.072,5,36);
 const cone=new T.CylinderGeometry(.125,.54,1.27,12),band=new T.CylinderGeometry(.244,.356,.31,12);
 const base=new T.BoxGeometry(1.28,.18,1.28);
 const items=Array.from({length:4},()=>{
   const circle=new T.Mesh(arc,lemon),bolt=new T.Mesh(shape,lemon);
   circle.add(bolt);
   const marker=new T.Mesh(base,ink),top=new T.Mesh(cone,hot),stripe=new T.Mesh(band,white);
   top.position.y=.702;stripe.position.y=.826;marker.add(top,stripe);
   root.add(circle,marker);
   return {circle,marker,bolt};
 });
 const guide=new T.InstancedMesh(new T.BoxGeometry(.14,.085,1.36),blue,50);
 guide.frustumCulled=false;root.add(guide);
 const banner=new T.Group();
 const pole=new T.BoxGeometry(.23,4.8,.23);
 for(const side of [-1,1]){
  const post=new T.Mesh(pole,ink);post.position.set(3.79*side,2.4,0);banner.add(post);
 }
 const square=new T.BoxGeometry(.64,.61,.15);
 for(let i=0;i<24;i++){
   const tile=new T.Mesh(square,(i%2===(i<12?0:1))?white:ink);
   tile.position.set((i%12-5.5)*.64,i<12?4.18:4.79,0);banner.add(tile);
 }
 root.add(banner);
 const dummy=new T.Object3D();
 return (race:Rally|null,t:number)=>{
  root.visible=!!race;if(!race)return;
  const c=race.course,s=race.data;
  items.forEach(({circle,marker,bolt},i)=>{
    const m=c.marks[s.next+i];marker.visible=circle.visible=!!m;
    if(!m)return;
    const a=c.pose(m.at,m.lane),b=c.pose(m.at,m.block);
    circle.position.set(a.x,1.52+Math.sin(t*5+i)*.12,a.z);circle.rotation.y=a.angle+Math.PI;
    bolt.rotation.y=.45*Math.sin(t*5);marker.position.set(b.x,.21,b.z);
  });
  let n=0;
  for(let p=Math.max(0,Math.floor(s.at/2)*2-6);p<=Math.min(s.at+42,c.length);p+=2){
    for(const side of [-1.56,1.56]){
     const q=c.pose(p,side);
     dummy.position.set(q.x,.155,q.z);dummy.rotation.y=q.angle;dummy.updateMatrix();
     guide.setMatrixAt(n++,dummy.matrix);
    }
  }
  guide.count=n;guide.instanceMatrix.needsUpdate=true;
  const end=c.pose(c.length);
  banner.visible=s.at>c.length-60;banner.position.set(end.x,0,end.z);banner.rotation.y=end.angle;
 };
}
