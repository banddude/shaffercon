// Runs a room: walking, people, markers, light switches and story cameras.
import * as T from 'three';
import {Person,type Act,type Mood} from '../crew/body';
import {castLook,dress,type Me} from '../crew/looks';
import {setRoom,type Dress,type Set} from './rooms';
import {Batch,blob,discard,model,tone,windowLight} from './clay';
import {parrot,perch,tapeBlob} from './props';
import type {Room} from '../company/jobs';
import {Puffs,type Ground} from '../crew/puffs';
import type {Landing} from '../crew/gait';
import type {Look} from '../film';

const pi=Math.PI,{clamp}=T.MathUtils;
type Actor={id:string;p:Person;x:number;z:number;yaw:number;to:[number,number]|null;speed:number;shade:T.Mesh;done?:()=>void};
export type Marker='go'|'look'|'talk';
const blue=0x2b7fbd,ray=new T.Raycaster();

const floors:Partial<Record<Room,Ground>>={bath:'tile',laundry:'tile',kitchen:'tile',taqueria:'tile',hall:'wood',larrys:'wood',driveway:'grass',yard:'grass'};
export class Stage{
 readonly scene=new T.Scene();readonly camera=new T.PerspectiveCamera(46,1,.08,90);
 set:Set|null=null;hero:Person;x=0;z=0;angle=pi;speed=0;
 cast=new Map<string,Actor>();
 /** 0 when the power is off and the headlamp takes over. */
 power=1;private lit=1;shake=0;
 private key=new T.DirectionalLight(0xffe3bd,2.3);private sky=new T.HemisphereLight(0xeaf2ff,0xc2a187,1.35);private fill=new T.DirectionalLight(0xe5eeff,.55);
 private bulbs=[new T.PointLight(0xffd7a1,0,9,1.7),new T.PointLight(0xffd7a1,0,9,1.7)];
 private torch=new T.SpotLight(0xfff0cf,0,14,.52,.75,1.1);
 private mark=new T.Group();private arrow:T.Object3D;private halo:T.Mesh;private goal:{at:[number,number,number];stand:[number,number];kind:Marker}|null=null;
 private tips:T.Group[]=[];private load:T.Group|null=null;private heroShade:T.Mesh;
 private eye=new T.Vector3();private aim=new T.Vector3();private snap=true;
 /** A camera shot for talking or for showing something off. */
 shot:null|{kind:'talk';who:string}|{kind:'spot';id:string}|{kind:'wide'}|{kind:'hero'}=null;
 /** Every boot that landed since the last frame, for the sound. */
 readonly falls:Landing[]=[];ground:Ground='stone';private puffs=new Puffs(30);
 private confetti:{m:T.InstancedMesh;p:Float32Array;t:number}|null=null;private dummy=new T.Object3D();
 private bg=new T.Color(0x202226);
 constructor(public me:Me,public rank:number){
  this.hero=new Person(dress(me,rank));this.scene.add(this.hero.root);
  this.key.castShadow=true;this.key.shadow.mapSize.set(2048,2048);this.key.shadow.normalBias=.03;this.key.shadow.radius=5;Object.assign(this.key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:26});
  this.scene.add(this.key,this.key.target,this.sky,this.fill,this.torch,this.torch.target,...this.bulbs,this.mark);
  this.arrow=model(b=>{b.add(new T.ConeGeometry(.13,.24,4),blue,0,0,0,{rx:pi,ry:pi/4,f:'glow'});b.add(new T.OctahedronGeometry(.075),0xffffff,0,.22,0,{f:'glow'});});
  this.halo=new T.Mesh(new T.RingGeometry(.34,.44,40).rotateX(-pi/2),new T.MeshBasicMaterial({color:blue,transparent:true,opacity:.95,toneMapped:false,depthWrite:false}));this.halo.renderOrder=4;this.mark.add(this.arrow,this.halo);this.mark.visible=false;
  this.hero.gait.land=l=>{if(this.shot)return;this.falls.push(l);this.puffs.step(l,this.ground,this.vx,this.vz);};this.scene.add(this.puffs.mesh);
  this.heroShade=blob(.9,.75);this.flag.visible=false;this.flag.renderOrder=4;this.scene.add(this.heroShade,this.flag);
 }
 restyle(me:Me,rank:number){this.me=me;this.rank=rank;this.hero.restyle(dress(me,rank));}
 /** The parrot, when there is one. It hops when it has something to say. */
 private bird:T.Group|null=null;private hop=0;private sunbeam:ReturnType<typeof windowLight>|null=null;
 squawk(){this.hop=1;}
 enter(room:Room,d:Dress,o:{client?:string;at?:[number,number,number];parrot?:boolean;tape?:boolean;dark?:boolean}={}){
  this.leave();const s=this.set=setRoom(room,d);this.scene.add(s.group);this.ground=floors[room]??'stone';
  [this.x,this.z,this.angle]=o.at??s.start;this.speed=0;this.snap=true;this.power=this.lit=1;
  s.lamps.slice(0,2).forEach((p,i)=>this.bulbs[i].position.set(...p));if(s.sky)this.bg.setHex(s.sky);else this.bg.setHex(s.wall).multiplyScalar(.16);
  if(o.client)this.add(o.client,s.client[0],s.client[1],s.client[2]);
  this.sunbeam=s.out||o.dark?null:windowLight(s.w,s.d);if(this.sunbeam)s.group.add(this.sunbeam.g);
  this.bird=null;if(o.parrot){const x=clamp(s.client[0]+.95,-s.w/2+.6,s.w/2-.6),z=Math.max(-s.d/2+.75,s.client[1]-.75),p=model(perch);p.position.set(x,0,z);this.bird=model(parrot);this.bird.position.set(x-.04,1.24,z);s.group.add(p,this.bird);s.solids.push([x,z,.36,.36]);}
  // Somebody with a pink shirt has been here.
  if(o.tape)s.group.add(model(b=>{for(let i=0;i<6;i++)tapeBlob(b,(i/5-.5)*(s.w-1.6)+.25*Math.sin(i*5),.55+.5*((i*2)%3)+.1*Math.sin(i*3),-s.d/2+(s.out?.46:.07),.05+.012*(i%2));}));
 }
 leave(){this.stray();for(const id of [...this.cast.keys()])this.remove(id);if(this.set){discard(this.set.group);this.set=null;}this.target(null);this.hint([]);this.carry(false);this.shot=null;this.hero.play('none','calm');this.hero.gaze=null;}
 dispose(){this.leave();this.hero.dispose();discard(this.scene);}
 // ---------------------------------------------------------------- people
 add(id:string,x:number,z:number,yaw=0){
  this.remove(id);const p=new Person(castLook(id)),shade=blob(.9,.75);this.scene.add(p.root,shade);p.gait.land=l=>{if(a.to)this.falls.push({...l,force:l.force*.7});};
  const a:Actor={id,p,x,z,yaw,to:null,speed:0,shade};this.cast.set(id,a);return a;
 }
 remove(id:string){const a=this.cast.get(id);if(a){a.p.dispose();a.p.root.removeFromParent();a.shade.geometry.dispose();(a.shade.material as T.Material).dispose();a.shade.removeFromParent();this.cast.delete(id);}}
 walk(id:string,x:number,z:number,done?:()=>void){const a=this.cast.get(id);if(a){a.to=[x,z];a.done=done;}else done?.();}
 act(id:string,act:Act,mood?:Mood){const p=id==='you'?this.hero:this.cast.get(id)?.p;p?.play(act,mood);}
 // ---------------------------------------------------------------- pointers
 target(at:{stand:[number,number];look:[number,number,number]}|null,kind:Marker='go'){this.goal=at?{at:at.look,stand:at.stand,kind}:null;}
 hint(list:[number,number,number][]){for(const t of this.tips)discard(t);this.tips=list.map(p=>{const g=model(b=>{b.ball(0xffffff,0,0,0,.055,{f:'glow'});b.ring(blue,0,0,0,.09,.014,{f:'glow'});});g.position.set(...p);this.scene.add(g);return g;});}
 carry(on:boolean){
  if(on&&!this.load){this.load=model(b=>{b.box(0xc79a63,0,0,0,.42,.26,.32,{r:.015});b.box(0xe5cfa0,0,.131,0,.06,.004,.322,{r:0});b.ring(tone.yellow,.02,.17,0,.14,.04,{rx:pi/2});b.box(tone.blue,-.13,.17,.05,.09,.1,.14,{r:.01});});this.scene.add(this.load);this.hero.play('carry');}
  else if(!on&&this.load){discard(this.load);this.load=null;this.hero.play('none');}
 }
 get carrying(){return !!this.load;}
 party(){
  if(!this.confetti){const m=new T.InstancedMesh(new T.PlaneGeometry(.07,.11),new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),110);m.frustumCulled=false;const c=new T.Color();for(let i=0;i<110;i++)m.setColorAt(i,c.setHex([blue,0xffffff,0x1b1d21,0x9cc4e2][i%4]));this.scene.add(m);this.confetti={m,p:new Float32Array(110*4),t:9};}
  const f=this.confetti;f.t=0;f.m.visible=true;for(let i=0;i<110;i++){f.p[i*4]=(Math.random()-.5)*5;f.p[i*4+1]=2.6+Math.random()*2.4;f.p[i*4+2]=(Math.random()-.5)*3.6;f.p[i*4+3]=.7+Math.random();}
 }
 // ---------------------------------------------------------------- moving
 private free(x:number,z:number,r=.24){
  const s=this.set!;if(Math.abs(x)>s.w/2-r-.06||z<-s.d/2+r+.1||z>s.d/2-.1)return false;
  for(const [a,b,w,d] of s.solids)if(Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r)return false;
  // Bumping shoulders stops you. Stepping apart never does.
  for(const p of this.cast.values()){const d=Math.hypot(x-p.x,z-p.z);if(d<.52&&d<Math.hypot(this.x-p.x,this.z-p.z)+1e-6)return false;}
  return true;
 }
 near(at:{stand:[number,number];look:[number,number,number]},r=1.05){return Math.min(Math.hypot(this.x-at.stand[0],this.z-at.stand[1]),Math.hypot(this.x-at.look[0],this.z-at.look[2]))<r;}
 nearPerson(id:string){const a=this.cast.get(id);return !!a&&Math.hypot(this.x-a.x,this.z-a.z)<1.45;}
 private vx=0;private vz=0;
 move(dt:number,sx:number,sz:number,pace=2.95){
  const len=Math.min(1,Math.hypot(sx,sz)),want=len>.08?len*pace*(this.load?.74:1):0,n=Math.hypot(sx,sz)||1;
  // Boots can only push so hard, so starting, stopping and turning around each take a step.
  if(!this.speed)this.vx=this.vz=0;
  const wx=sx/n*want-this.vx,wz=sz/n*want-this.vz,d=Math.hypot(wx,wz),push=(want?15:19)*(this.load?.75:1)*(this.going?1.7:1)*dt,k=d>push?push/d:1;
  this.vx+=wx*k;this.vz+=wz*k;this.speed=Math.hypot(this.vx,this.vz);if(this.speed<.03)this.speed=this.vx=this.vz=0;
  if(want){const yaw=Math.atan2(sx,sz),q=Math.atan2(Math.sin(yaw-this.angle),Math.cos(yaw-this.angle));this.angle+=q*(1-Math.exp(-dt*11));}
  let left=this.speed*dt;const dx=this.vx/(this.speed||1),dz=this.vz/(this.speed||1),ox=this.x,oz=this.z;let hitX=false,hitZ=false;
  while(left>1e-4){const s=Math.min(.06,left);left-=s;if(this.free(this.x+dx*s,this.z))this.x+=dx*s;else hitX=true;if(this.free(this.x,this.z+dz*s))this.z+=dz*s;else hitZ=true;}
  if(hitX)this.vx*=.2;if(hitZ)this.vz*=.2;
  // Never trap someone who starts inside furniture.
  if(want&&this.x===ox&&this.z===oz&&!this.free(this.x,this.z)){this.x+=(0-this.x)*dt*2;this.z+=(1-this.z)*dt*2;}
  this.pace=dt>0?Math.hypot(this.x-ox,this.z-oz)/dt:0;return this.pace*dt;
 }
 /** How fast you are really getting anywhere. */
 private pace=0;
 // ---------------------------------------------------------------- tap to walk
 private path:[number,number][]=[];private stuck=0;private flag=new T.Mesh(new T.RingGeometry(.15,.21,30).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,toneMapped:false,depthWrite:false}));
 get going(){return this.path.length>0;}
 stray(){this.path=[];this.flag.visible=false;}
 /** Which way the blue marker is from here, for the arrow in the goal bar. A narrow screen often cannot show it. */
 get way(){const g=this.goal;return g?{stand:g.stand,turn:Math.atan2(g.stand[0]-this.x,this.z-g.stand[1])}:null;}
 /** What a tap means: a person, a thing worth looking at or a patch of floor. */
 pick(nx:number,ny:number,list:{at:[number,number,number];stand:[number,number]}[]):{to:[number,number];thing:boolean}|null{
  const p=new T.Vector3();let best:[number,number]|null=null,near=.17;
  for(const q of list){p.set(...q.at).project(this.camera);const d=Math.hypot((p.x-nx)*this.camera.aspect,p.y-ny);if(p.z<1&&d<near){near=d;best=q.stand;}}
  if(best)return {to:best,thing:true};
  ray.setFromCamera(new T.Vector2(nx,ny),this.camera);const {origin:o,direction:d}=ray.ray;if(d.y>-.03)return null;
  return {to:[o.x-d.x*o.y/d.y,o.z-d.z*o.y/d.y],thing:false};
 }
 /** Walk around the furniture to the closest spot you can stand. */
 walkTo(x:number,z:number){
  const s=this.set!,c=.2,W=Math.ceil(s.w/c),D=Math.ceil(s.d/c),at=(i:number):[number,number]=>[(i%W+.5)*c-s.w/2,(Math.floor(i/W)+.5)*c-s.d/2],cell=(a:number,b:number)=>clamp(Math.floor((a+s.w/2)/c),0,W-1)+W*clamp(Math.floor((b+s.d/2)/c),0,D-1);
  const open=Array.from({length:W*D},(_,i)=>this.free(...at(i))),from=cell(this.x,this.z),cost=new Float32Array(W*D).fill(1e9),back=new Int32Array(W*D).fill(-1);open[from]=true;cost[from]=0;
  let edge=[from];while(edge.length){const next:number[]=[];for(const i of edge)for(let q=0;q<9;q++){const dx=q%3-1,dz=Math.floor(q/3)-1,a=i%W+dx,b=Math.floor(i/W)+dz,j=a+b*W;if(!dx&&!dz||a<0||b<0||a>=W||b>=D||!open[j]||dx&&dz&&(!open[i+dx]||!open[i+dz*W]))continue;const k=cost[i]+(dx&&dz?1.414:1);if(k<cost[j]-1e-4){cost[j]=k;back[j]=i;next.push(j);}}edge=next;}
  let goal=from,least=1e9;for(let i=0;i<W*D;i++)if(cost[i]<1e8){const [a,b]=at(i),d=Math.hypot(a-x,b-z)+cost[i]*.002;if(d<least){least=d;goal=i;}}
  const line:[number,number][]=[];for(let i=goal;i!==from&&i>=0;i=back[i])line.unshift(at(i));if(this.free(x,z)&&line.length)line[line.length-1]=[x,z];
  // Cut the corners the grid put in.
  const clearTo=(a:[number,number],b:[number,number])=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08);for(let i=1;i<=n;i++)if(!this.free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;};
  const out:[number,number][]=[];let here:[number,number]=[this.x,this.z],i=0;while(i<line.length){let j=line.length-1;while(j>i&&!clearTo(here,line[j]))j--;out.push(line[j]);here=line[j];i=j+1;}
  this.path=out;this.stuck=0;const end=out[out.length-1]??[this.x,this.z];this.flag.position.set(end[0],.028,end[1]);this.flag.visible=out.length>0;return out.length>0;
 }
 /** Which way to walk next, or null once you are there. */
 lead(dt:number):[number,number]|null{
  while(this.path.length){
   const [x,z]=this.path[0],dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz);
   if(d<Math.max(.08,this.speed*dt*1.15)){this.path.shift();if(!this.path.length){this.speed=0;this.stray();return null;}continue;}
   this.stuck=this.pace<.4?this.stuck+dt:Math.max(0,this.stuck-dt*2);if(this.stuck>.7){this.stray();return null;}
   const ease=this.path.length===1?Math.min(1,.34+d/.55):1;return [dx/d*ease,dz/d*ease];
  }return null;
 }
 face(x:number,z:number){this.angle=Math.atan2(x-this.x,z-this.z);}
 /** Put the hero across from someone for a conversation. */
 meet(id:string){const a=this.cast.get(id);if(!a)return;const f=[Math.sin(a.yaw),Math.cos(a.yaw)];this.x=a.x+f[0]*1.15+f[1]*.35;this.z=a.z+f[1]*1.15-f[0]*.35;this.speed=0;this.face(a.x,a.z);}
 // ---------------------------------------------------------------- frame
 /** How much of the screen the words cover, from the bottom. Close-ups sit above them. */
 low=0;private lowNow=0;private view=[0,0,0,0];
 size(w:number,h:number){
  // On a phone held sideways the panel is on the right, so you stand on the left.
  const up=Math.round(this.lowNow*h/2),x=this.shot?.kind==='hero'&&h<=540&&w>h&&!this.calling?Math.round(w*.23):0,v=this.view;if(v[0]===w&&v[1]===h&&v[2]===up&&v[3]===x)return;this.view=[w,h,up,x];
  this.camera.aspect=w/h;if(up||x)this.camera.setViewOffset(w,h,x,up,w,h);else this.camera.clearViewOffset();this.camera.updateProjectionMatrix();
 }
 /** On the phone with Jo. The words are along the bottom, so stay in the middle. */
 private get calling(){return this.hero.act==='phone';}
 tick(dt:number,t:number){
  const s=this.set;if(!s)return;const h=this.hero,L=this.lit+=(this.power-this.lit)*(1-Math.exp(-dt*(this.power>this.lit?7:12)));
  h.root.position.set(this.x,0,this.z);h.root.rotation.y=this.angle;
  if(this.shot?.kind==='talk'){const a=this.cast.get(this.shot.who);h.gaze=a?new T.Vector3(a.x,1.5,a.z):null;}else h.gaze=null;
  h.update(t,dt,this.shot?0:this.speed);this.heroShade.position.set(this.x,.02,this.z);
  if(this.load){const g=h.gait;this.load.position.set(this.x+Math.sin(this.angle)*(.38+g.lean*.3),1.08+(g.hip.y-.85),this.z+Math.cos(this.angle)*(.38+g.lean*.3));this.load.rotation.set(g.lean*.6,this.angle,g.hip.roll*1.4,'YXZ');}
  for(const a of this.cast.values()){
   let v=0;if(a.to){const dx=a.to[0]-a.x,dz=a.to[1]-a.z,d=Math.hypot(dx,dz);if(d<.05){a.to=null;const f=a.done;a.done=undefined;f?.();}else{v=1.75;const m=Math.min(d,v*dt),yaw=Math.atan2(dx,dz);a.x+=dx/d*m;a.z+=dz/d*m;a.yaw+=Math.atan2(Math.sin(yaw-a.yaw),Math.cos(yaw-a.yaw))*(1-Math.exp(-dt*10));}}
   a.speed+=(v-a.speed)*(1-Math.exp(-dt*10));a.p.root.position.set(a.x,0,a.z);a.p.root.rotation.y=a.yaw;a.shade.position.set(a.x,.019,a.z);
   a.p.gaze=Math.hypot(a.x-this.x,a.z-this.z)<4.5?new T.Vector3(this.x,1.5,this.z):null;a.p.update(t,dt,a.speed);
  }
  s.tick?.(t,dt);if(this.sunbeam){this.sunbeam.time.value=t;this.sunbeam.power.value=.35+.65*L;}
  if(this.bird){this.hop=Math.max(0,this.hop-dt*1.3);const b=this.bird;b.position.y=1.24+.09*Math.abs(Math.sin(this.hop*9))*Math.min(1,this.hop*2);b.rotation.set(0,.35+.5*Math.sin(t*.7)+.3*Math.sign(Math.sin(t*1.9)),.10*Math.sin(t*2.3)+.25*Math.sin(this.hop*16)*this.hop);}
  // Lights: warm bulbs with power, one headlamp without it.
  // A headlamp pointed at a face from a yard away is rude, so it dims for a chat.
  const chat=this.shot?.kind==='talk'||this.shot?.kind==='hero'?1-L:0,out=!!s.out;this.key.position.set(out?-6:-3.6,out?9:8.5,out?5:7.4);this.key.intensity=out?2.35:.12+1.48*L;this.sky.intensity=out?.95:.16+.40*L+.50*chat;this.fill.position.set(5,4,6);this.fill.intensity=out?.35:.06+.22*L;this.scene.environmentIntensity=out?.42:.05+.36*L;
  this.bulbs.forEach((b,i)=>{b.intensity=out||!s.lamps[i]?0:7*L;});
  const fx=Math.sin(this.angle),fz=Math.cos(this.angle);this.torch.position.set(this.x+fx*.2,1.72,this.z+fz*.2);this.torch.target.position.set(this.x+fx*4,.75,this.z+fz*4);this.torch.intensity=out?0:36*(1-L)-32*chat;
  this.scene.background=this.bg.clone().multiplyScalar(out?1:.35+.65*L);
  // Markers.
  const g=this.goal;this.mark.visible=!!g&&!this.shot;
  if(g){this.arrow.position.set(g.at[0],g.at[1]+.42+.07*Math.sin(t*5),g.at[2]+(g.at[2]<-s.d/2+.9?.2:0));this.arrow.rotation.y=t*2;this.halo.position.set(g.stand[0],.03,g.stand[1]);this.halo.scale.setScalar(1+.08*Math.sin(t*5));}
  if(this.flag.visible)this.flag.scale.setScalar(1+.14*Math.sin(t*9));
  this.tips.forEach((m,i)=>{m.scale.setScalar(1+.18*Math.sin(t*4+i));m.visible=!this.shot;m.lookAt(this.camera.position);});
  if(this.confetti&&this.confetti.t<4){const f=this.confetti;f.t+=dt;for(let i=0;i<110;i++){const y=f.p[i*4+1]-f.t*f.p[i*4+3]*1.25;this.dummy.position.set(this.x+f.p[i*4]+Math.sin(f.t*2+i)*.12,Math.max(.02,y),this.z+f.p[i*4+2]);this.dummy.rotation.set(f.t*5+i,i,f.t*4);this.dummy.scale.setScalar(f.t>3.2?(4-f.t)/.8:1);this.dummy.updateMatrix();f.m.setMatrixAt(i,this.dummy.matrix);}f.m.instanceMatrix.needsUpdate=true;if(f.t>=4)f.m.visible=false;}
  this.puffs.tick(dt);this.frame(dt,t);
 }
 private frame(dt:number,t:number){
  const s=this.set!,c=this.camera,tall=clamp(1-c.aspect,0,.55),e=new T.Vector3(),a=new T.Vector3();let fov=46+tall*12,rate=5;const k=this.shot;
  if(k?.kind==='talk'){
   const p=this.cast.get(k.who);if(p){const dx=this.x-p.x,dz=this.z-p.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
    // Over the shoulder on a wide screen, closer and straight on for a phone.
    e.set(p.x+ux*(2.15+tall*.5)+uz*.62,1.62*(p.p.style.height??1),p.z+uz*(2.15+tall*.5)-ux*.62);a.set(p.x+uz*.05,1.36*(p.p.style.height??1)-tall*.24,p.z-ux*.05);fov=34+tall*14;this.hero.root.visible=Math.hypot(e.x-this.x,e.z-this.z)>.9;}
  }else if(k?.kind==='spot'){const q=s.spots[k.id];if(q){const m=s.movers?.[k.id]?.position,[x,y,z]=m?[m.x,m.y+.2,m.z]:q.look,dx=q.stand[0]-x,dz=q.stand[1]-z,d=Math.hypot(dx,dz)||1,r=1.75*(q.far??1);e.set(x+dx/d*r+.3*Math.min(1,q.far??1),Math.max(y+(q.lift??.28),.5),z+dz/d*r);a.set(x,y,z);fov=38+tall*10;this.hero.root.visible=false;}}
  else if(k?.kind==='hero'){const x=Math.sin(this.angle),z=Math.cos(this.angle);e.set(this.x+x*2.9+z*.5,1.45,this.z+z*2.9-x*.5);a.set(this.x,1.05-tall*.3,this.z);fov=36+tall*12;this.hero.root.visible=true;}
  else{this.hero.root.visible=true;const lim=Math.max(0,s.w/2+.95-Math.tan(fov*Math.PI/360)*c.aspect*6.6),x=clamp(this.x+.45*Math.sin(this.angle)*(lim>0?1:0),-lim,lim),far=k?.kind==='wide'?2:0;const deep=clamp(this.z,0,3)*.34;e.set(x*.94,3.55+tall*2.5+far,this.z*.86-deep*.5+5.3+tall*1.3+far*1.6);a.set(x,.92-tall*.2,this.z*.86-deep-.95+tall*.5);}
  if(k)rate=7;const q=this.snap?1:1-Math.exp(-dt*rate);this.lowNow+=((k?.kind==='spot'?this.low:0)-this.lowNow)*q;if(this.lowNow<.004)this.lowNow=0;this.eye.lerp(e,q);this.aim.lerp(a,q);this.snap=false;
  this.shake=Math.max(0,this.shake-dt*2.4);const j=this.shake*.07;
  c.position.set(this.eye.x+Math.sin(t*57)*j,this.eye.y+Math.cos(t*49)*j,this.eye.z);c.lookAt(this.aim);
  if(Math.abs(c.fov-fov)>.05){c.fov+=(fov-c.fov)*q;c.updateProjectionMatrix();}
 }
 cut(){this.snap=true;}
 /** How the room is photographed. A close-up throws the background out of focus. */
 get look():Look{
  const k=this.shot,who=k?.kind==='talk'?this.cast.get(k.who):null,q=k?.kind==='spot'?this.set?.spots[k.id]?.look:null;
  const at=who?new T.Vector3(who.x,1.4,who.z):q?new T.Vector3(...q):k?.kind==='hero'?new T.Vector3(this.x,1.2,this.z):null,d=at?this.camera.position.distanceTo(at):0;
  return {ao:.92,reach:.42,glow:.55+.75*(1-this.lit),warm:.8,rich:.12,edge:.26,focus:at?[d+(q?.35:.75),d+(q?1.9:4.2),.94]:undefined};
 }
}
void Batch;
