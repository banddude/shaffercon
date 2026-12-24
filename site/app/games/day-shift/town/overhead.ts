// Things that go over your head: a very slow company blimp, the wild parrots that really do
// live here, and at night the string of planes lined up for the airport.
import * as T from 'three';
import {drawLogo,inks} from '../brand';
import {shared} from './look';

const {sin,cos,hypot,random,max,min}=Math,LONG=21,FAT=3.3;
/** The envelope's paint, unrolled. Across is around the balloon, down is nose to tail. */
function skin(){
 const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d')!;g.fillStyle='#f4f1ea';g.fillRect(0,0,n,n);
 // Seams, a blue belly and a blue tail.
 g.strokeStyle='rgba(90,96,104,.20)';g.lineWidth=2;for(let i=0;i<16;i++){g.beginPath();g.moveTo(i*n/16,0);g.lineTo(i*n/16,n);g.stroke();}for(const y of [.18,.34,.5,.66,.82]){g.beginPath();g.moveTo(0,y*n);g.lineTo(n,y*n);g.stroke();}
 g.fillStyle=inks.light.blue;g.fillRect(0,n*.90,n,n*.10);g.fillRect(n*.165,0,n*.17,n);g.fillStyle='#f4f1ea';g.fillRect(n*.175,0,n*.006,n);g.fillRect(n*.319,0,n*.006,n);
 for(const [at,turn] of [[.0,-1],[.5,1]] as const)for(const wrap of [0,1]){g.save();g.translate((at+wrap)*n,n*.47);g.rotate(turn*Math.PI/2);drawLogo(g,-n*.33,-n*.105,n*.66,n*.21,'full',inks.light);g.restore();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping;return t;
}
function blimp(){
 const root=new T.Group(),map=skin(),hull=new T.SphereGeometry(1,40,28),p=hull.getAttribute('position');
 for(let i=0;i<p.count;i++){const y=p.getY(i),k=y<0?1-.20*y*y*y*y+.04*y:1;p.setXYZ(i,p.getX(i)*FAT*k,y*LONG/2,p.getZ(i)*FAT*k);}
 hull.computeVertexNormals();hull.rotateX(Math.PI/2);const body=new T.MeshStandardMaterial({map,roughness:.55,emissive:0xffffff,emissiveMap:map,emissiveIntensity:0}),blue=new T.MeshStandardMaterial({color:0x2b7fbd,roughness:.6,emissive:0x2b7fbd,emissiveIntensity:0}),dark=new T.MeshStandardMaterial({color:0x2a2e34,roughness:.5}),glass=new T.MeshStandardMaterial({color:0xffe2a8,emissive:0xffc768,emissiveIntensity:.2,roughness:.3});
 const add=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;};add(hull,body);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,s=new T.Shape();s.moveTo(0,0);s.lineTo(4.2,0);s.lineTo(3.4,2.3);s.lineTo(1.5,2.3);const f=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}).translate(0,0,-.08).rotateY(Math.PI/2),o=add(f,blue,sin(a)*1.55,cos(a)*1.55,-LONG*.34);o.rotation.z=-a;}
 add(new T.CapsuleGeometry(.62,2.6,4,10).rotateX(Math.PI/2),dark,0,-FAT-.42,1.6);add(new T.BoxGeometry(1.16,.42,2.7),glass,0,-FAT-.32,1.7);for(const s of [-1,1])add(new T.CylinderGeometry(.26,.20,1.1,10).rotateX(Math.PI/2),dark,s*1.25,-FAT-.30,.5);
 const props=[-1,1].map(s=>add(new T.BoxGeometry(1.5,.10,.05),dark,s*1.25,-FAT-.30,-.12));
 const lamp=(c:number,x:number,y:number,z:number)=>add(new T.SphereGeometry(.17,8,6),new T.MeshBasicMaterial({color:c,toneMapped:false}),x,y,z);
 return {root,body,blue,glass,props,lamps:[lamp(0xff3b30,-1.32,-FAT-.30,1.05),lamp(0x3bff6a,1.32,-FAT-.30,1.05),lamp(0xffffff,0,-FAT-1.05,1.6),lamp(0xffffff,0,0,-LONG/2)]};
}
const N=18;
/** Green, loud and gone before you find your phone. */
function parrots(){
 const g=new T.InstancedBufferGeometry(),pos:number[]=[],wing:number[]=[],tone:number[]=[];
 const tri=(a:number[],b:number[],c:number[],w:number[],col:number[])=>{pos.push(...a,...b,...c);wing.push(...w);for(let i=0;i<3;i++)tone.push(...col);};
 const green=[.16,.52,.12],deep=[.07,.30,.10],red=[.75,.10,.06];
 for(const s of [-1,1]){tri([0,.02,.10],[s*.46,.02,.02],[0,.02,-.12],[0,1,0],green);tri([s*.46,.02,.02],[s*.30,.02,-.17],[0,.02,-.12],[1,.65,0],deep);tri([0,.05,.24],[s*.055,0,.06],[0,.03,-.16],[0,0,0],green);tri([0,-.04,.10],[0,.02,-.52],[s*.05,0,-.10],[0,0,0],deep);}
 tri([-.03,.045,.22],[.03,.045,.22],[0,.03,.29],[0,0,0],red);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('wing',new T.Float32BufferAttribute(wing,1));g.setAttribute('tone',new T.Float32BufferAttribute(tone,3));
 const seat=new Float32Array(N*4);for(let i=0;i<N;i++){const a=random()*6.28,r=.8+3.4*Math.sqrt(random());seat.set([cos(a)*r*1.5,(random()-.5)*2.4,sin(a)*r,random()*6.28],i*4);}g.setAttribute('seat',new T.InstancedBufferAttribute(seat,4));g.instanceCount=N;
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uTime:shared.uTime,uSunC:shared.uSunC,uSkyC:shared.uSkyC},vertexShader:`attribute float wing;attribute vec3 tone;attribute vec4 seat;uniform float uTime;varying vec3 vC;varying float vUp;
void main(){float beat=sin(uTime*(24.+3.*sin(seat.w))+seat.w*5.),glide=smoothstep(.2,.8,sin(uTime*1.7+seat.w*3.));vec3 p=position;p.y+=wing*wing*.30*mix(beat,.35,glide*.7);p.x*=1.-.12*wing*abs(beat);
 p+=seat.xyz+vec3(sin(uTime*1.3+seat.w)*.5,sin(uTime*1.9+seat.w*2.)*.4,sin(uTime*.9+seat.w*4.)*.6);vC=tone;vUp=.65+.35*beat*wing;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform vec3 uSunC,uSkyC;varying vec3 vC;varying float vUp;void main(){gl_FragColor=vec4(vC*(uSkyC*1.1+uSunC*.42*vUp),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;return o;
}
export class Overhead{
 readonly group=new T.Group();readonly ship=blimp();private flock=parrots();private planes:T.Points<T.BufferGeometry,T.PointsMaterial>;private wait=28;/** Where on its lap the blimp starts. */shift=0;private fly:{x:number;z:number;dx:number;dz:number;y:number;t:number;said:boolean}|null=null;
 constructor(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(15),3));const c=document.createElement('canvas');c.width=c.height=32;const k=c.getContext('2d')!,r=k.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.35,'#fff');r.addColorStop(1,'transparent');k.fillStyle=r;k.fillRect(0,0,32,32);
  this.planes=new T.Points(g,new T.PointsMaterial({color:0xfff0cf,map:new T.CanvasTexture(c),size:7,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false,blending:T.AdditiveBlending}));this.planes.frustumCulled=false;this.group.add(this.ship.root,this.flock,this.planes);this.group.name='Overhead';this.group.userData.sky=this;
 }
 /** Answers true the moment the parrots get loud. They come from behind you, so you see them leave. */
 step(t:number,dt:number,x:number,z:number,day:number,cloud:number,yaw:number){
  // Once around the city takes about four minutes. Nobody is in a hurry up there.
  const a=t*.026+2.1+this.shift,s=this.ship,bx=8+104*cos(a),bz=4+84*sin(a),hx=-104*sin(a),hz=84*cos(a);s.root.position.set(bx,31+1.4*sin(t*.21),bz);s.root.rotation.set(.03*sin(t*.33),Math.atan2(hx,hz),.035*sin(t*.27),'YXZ');
  const dark=1-min(1,max(0,(day-.12)/.4));s.body.emissiveIntensity=.05+.42*dark;s.blue.emissiveIntensity=.35*dark;s.glass.emissiveIntensity=.15+1.3*dark;for(const p of s.props)p.rotation.z=t*31;
  s.lamps.forEach((l,i)=>{l.visible=i<2||(t*(i===2?.9:.7))%1<.12;l.scale.setScalar(1+.9*dark);});
  const q=this.planes.geometry.getAttribute('position') as T.BufferAttribute;for(let i=0;i<5;i++){const k=((t*.011+i*.21)%1.05)/1.05;q.setXYZ(i,-330+640*k,104-52*k,-250+40*k);}q.needsUpdate=true;this.planes.material.opacity=.9*dark*(1-cloud);this.planes.visible=this.planes.material.opacity>.02;
  let loud=false;const f=this.fly;
  if(f){f.t+=dt;const px=f.x+f.dx*13*f.t,pz=f.z+f.dz*13*f.t;this.flock.position.set(px,f.y+1.2*sin(f.t*.9),pz);this.flock.rotation.y=Math.atan2(f.dx,f.dz)+.12*sin(f.t*1.1);if(!f.said&&hypot(px-x,pz-z)<34){f.said=true;loud=true;}if(f.t>13){this.fly=null;this.flock.visible=false;this.wait=65+random()*60;}}
  else if(day>.35&&cloud<.4&&(this.wait-=dt)<0){const h=yaw+(random()-.5)*1.5,dx=sin(h),dz=-cos(h),off=(random()-.5)*14;this.fly={x:x-dx*78+dz*off,z:z-dz*78-dx*off,dx,dz,y:11+random()*4,t:0,said:false};this.flock.visible=true;}
  return loud;
 }
}
