import * as T from 'three';
import {paint as p} from '../night-shift/view';
import {rails} from './rails';

// Local X runs down the rail. The pavement stripes, feet and coping share
// the exact same transform as the riding line, including the river bend.
export function railArt(scene:T.Scene){
 const parts:{matrix:T.Matrix4;color:number}[]=[];
 const pose=new T.Object3D();
 const spots=new Map<string,T.Matrix4>();
 const finishes=[p.hot,0x17969a,0x277fa8,p.blue,0xd86643,p.violet];
 for(const [i,rail] of rails.entries()){
  const {a,b,height:h}=rail;
  const bar=rail.kind==='bar',first=rail.id==='frogtown',bank=rail.id==='marsh';
  const length=Math.hypot(b.x-a.x,b.z-a.z),mid=length/2;
  const angle=Math.atan2(b.z-a.z,b.x-a.x),dx=Math.cos(angle),dz=Math.sin(angle);
  const hue=finishes[i],floor=first?.05:0;
  function place(x:number,y:number,z:number,w:number,height:number,d:number,turn=0){
   pose.position.set(a.x+dx*x-dz*z,y,a.z+dz*x+dx*z);
   pose.rotation.y=-angle-turn;
   pose.scale.set(w,height,d);
   pose.updateMatrix();
   return pose.matrix.clone();
  }
  function box(color:number,x:number,y:number,z:number,w:number,height:number,d:number,turn=0){
   parts.push({matrix:place(x,y,z,w,height,d,turn),color});
  }
  function stripe(color:number,x:number,z:number,w:number,d:number,layer=1,turn=0){
   box(color,x,floor+layer*.004-.002,z,w,.004,d,turn);
  }

  // Scored concrete, inset border and a painted chevron pair on both
  // approaches. The narrow first strip sits flush across the park apron.
  const start=bank?-5.85:-8.3,end=length+(first?7.6:7.8);
  const side=first?.73:1.39;
  box(0xc8b7b4,(start+end)/2,floor-.06,0,end-start,.12,2*side);
  for(let x=start+2.6;x<end-.2;x+=2.6)stripe(0xaf9e9c,x,0,.034,2*side);
  for(const s of [-1,1]){
   const z=s*(side-.08);
   stripe(p.steel,(start+end)/2,z,end-start,.09,2);
   stripe(hue,mid,z,length+.96,.1,3);
   const endX=s<0?0:length;
   const cue=endX+s*(bank&&s<0?4.8:6.4);
   stripe(p.deck,cue,0,1.66,1.19,2);
   for(const j of [-1,1]){
    for(const k of [-1,1]){
     stripe(j===s?p.white:p.gold,cue+j*.329,k*.21,.615,.163,3,s*k*.82);
    }
    stripe(p.white,cue+s*.95,j*.32,.121,.37,2);
   }
   // Stenciled LA initials between the arrows and the run of speed marks.
   if(!bank||s>0){
    const x=endX+s*4.57;
    stripe(p.deck,x,0,1.37,.91,2);
    stripe(p.white,x-.46,0,.128,.609,3);
    stripe(p.white,x-.312,.241,.412,.127,3);
    stripe(p.gold,x+.261,.061,.282,.107,3);
    for(const k of [-1,1])stripe(p.gold,x+.261+k*.129,0,.129,.64,3,-k*.351);
   }
   // Small paired speed marks lead the eye from takeoff toward the coping.
   for(let j=0;j<3;j++)stripe(p.white,endX+s*(1.21+j*.8),0,.48,.074,2);
   for(let j=0;j<4;j++)stripe(j%2?p.edge:p.gold,endX+s*(.24+j*.16),0,.16,1.01,2);
  }

  if(bar){
   const count=1+Math.ceil((length-.84)/3.4);
   stripe(0xa09298,mid+.16,.22,length,.165,2);
   for(let j=0;j<count;j++){
    const x=.42+j*(length-.84)/(count-1);
    box(p.steel,x,floor+.032,0,.33,.064,.56);
    for(const s of [-1,1])box(p.white,x,floor+.074,s*.201,.055,.02,.055);
    box(hue,x,h/2,0,.12,h-.05,.125);
    box(p.deck,x,h-.148,0,.23,.108,.139);
   }
   box(p.deck,mid,h-.075,0,length,.145,.156);
   box(hue,mid,h-.075,0,length-.09,.078,.162);
   for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(j===1?p.edge:p.gold,mid+s*(mid-.14-j*.135),h-.08,0,.129,.119,.17);
   }
  }else{
   // Recessed base, split precast faces, glazed tile and a worn steel cap.
   stripe(0x96838a,mid+.13,.13,length+.12,.78,2);
   box(p.deck,mid,.094,0,length-.19,.188,.55);
   const n=Math.ceil(length/2.6),pitch=length/n;
   for(let j=0;j<n;j++){
    const x=(j+.5)*pitch;
    box(j%2?0xdabda7:0xe4c8b3,x,h*.5+.046,0,pitch-.022,h-.15,.727);
    box(hue,x,h-.188,0,pitch-.022,.128,.735);
    for(const s of [-1,1])box(p.white,x,h-.188,s*.372,.089,.089,.017);
   }
   box(p.steel,mid,h-.061,0,length,.102,.766);
   for(const s of [-1,1])box(p.white,mid+s*(mid-.23),h-.064,0,.3,.071,.77);
  }
  const width=bar?.154:.756;
  box(0xd4e6e9,mid,h-.012,0,length,.024,width);
  spots.set(rail.id,place(mid,h-.024,0,length+.012,.059,width+.022));
 }

 // Two draw calls citywide. Move just the luminous rim on target changes.
 const unit=new T.BoxGeometry();
 const art=new T.InstancedMesh(unit,new T.MeshLambertMaterial(),parts.length);
 const tint=new T.Color();
 parts.forEach(({matrix,color},i)=>{
  art.setMatrixAt(i,matrix);art.setColorAt(i,tint.setHex(color));
 });
 art.name='LA skate spots';
 const rim=new T.Mesh(unit,new T.MeshBasicMaterial({color:p.mint}));
 rim.visible=false;rim.matrixAutoUpdate=false;
 scene.add(art,rim);
 return (activeId:string,t:number)=>{
  const at=spots.get(activeId);
  rim.visible=!!at;
  if(at){
   rim.matrix.copy(at);rim.matrixWorldNeedsUpdate=true;
   rim.material.color.setHex(p.mint).lerp(tint.setHex(p.white),.28+.21*Math.sin(t*5));
  }
 };
}
