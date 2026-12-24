// Rain. In Los Angeles. Streaks that slant when you drive, a crown where each drop lands,
// and an umbrella for anybody who owned one.
import * as T from 'three';
import {shared} from './look';

const DROPS=2300,CROWNS=220;
const box=(n:number,size:number)=>{const a=new Float32Array(n*size);let s=9176;for(let i=0;i<a.length;i++){s=(Math.imul(s,1103515245)+12345)>>>0;a[i]=(s>>>8)/16777216;}return new T.InstancedBufferAttribute(a,size);};
const card=(n:number)=>{const g=new T.InstancedBufferGeometry();g.setIndex([0,1,2,0,2,3]);g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3));g.setAttribute('seed',box(n,4));g.instanceCount=n;return g;};
const ending='\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}';
export class Rain{
 readonly group=new T.Group();private vel=new T.Vector3();private was=new T.Vector3();private fresh=true;
 private streaks:T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>;private crowns:T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>;
 constructor(){
  this.streaks=new T.Mesh(card(DROPS),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uEye:{value:new T.Vector3()},uAhead:{value:new T.Vector3()},uVel:{value:this.vel}},vertexShader:`
attribute vec4 seed;uniform vec3 uEye,uAhead,uVel;uniform float uTime,uRain;varying float vA;varying float vX;varying vec3 vW;
void main(){
 vec3 size=vec3(26.,14.,26.),fall=vec3(1.3,-14.,.6)*(.86+.28*seed.w),c=uEye+uAhead*9.;
 vec3 at=mod(seed.xyz*size+fall*uTime-c+size*.5,size)-size*.5+c;
 // What the drop looks like it is doing depends on what you are doing.
 vec3 run=fall-uVel;float pace=length(run);vec3 d=run/pace,toEye=uEye-at;float far=length(toEye);vec3 side=normalize(cross(toEye/far,d));
 float on=step(seed.w*.999+.001,uRain)*step(.02,at.y);vA=smoothstep(1.2,3.6,far)*(1.-smoothstep(11.,15.,far))*on*(.55+.45*seed.x);vX=position.x*2.;
 vec3 w=at-d*(.026*pace+.10*seed.y)*position.y+side*position.x*(.0034+.0015*far);vW=w;
 gl_Position=on>.5?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);
}`,fragmentShader:`
varying float vA,vX;varying vec3 vW;uniform vec3 uSkyC,uHor;uniform float uDay;uniform sampler2D uLamps;uniform vec4 uPlanBox;
void main(){
 vec3 l=texture2D(uLamps,(vW.xz-uPlanBox.xy)*uPlanBox.zw).rgb;float a=vA*(1.-vX*vX);if(a<.01)discard;
 gl_FragColor=vec4(uSkyC*1.5+uHor*.95+.05+l*l*3.*(1.-uDay)*smoothstep(7.,3.,vW.y),a*.40);`+ending}));
  this.crowns=new T.Mesh(card(CROWNS),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uAt:{value:new T.Vector3()},uDip:{value:.12}},vertexShader:`
attribute vec4 seed;uniform vec3 uAt;uniform vec4 uPlanBox;uniform float uTime,uRain,uDip;uniform sampler2D uPlan;varying vec2 vP;varying float vK;
float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
void main(){
 float T=uTime*(2.3+seed.w)+seed.z*9.,k=fract(T),n=floor(T);vec2 o=vec2(hash(vec2(n*.31,seed.x*91.)),hash(vec2(seed.y*77.,n*.53)));
 vec2 p=mod(o*22.-uAt.xz+11.,22.)-11.+uAt.xz;
 vec4 t=texture2D(uPlan,(p-uPlanBox.xy)*uPlanBox.zw);float dry=step(t.g,.502),y=t.r<.5?-uDip:0.,s=(.030+.042*seed.x)*(.35+1.*k);
 vec4 m=viewMatrix*vec4(p.x,y+.004,p.y,1.);m.xy+=vec2(position.x*2.2,position.y*1.25)*s;vP=vec2(position.x*2.,position.y);vK=k;
 gl_Position=dry>.5||seed.z>uRain?vec4(2.,2.,2.,1.):projectionMatrix*m;
}`,fragmentShader:`
varying vec2 vP;varying float vK;uniform vec3 uSkyC,uHor;
void main(){
 float x=abs(vP.x),rim=.30+.75*x*x,a=(1.-smoothstep(.06,.30,abs(vP.y-rim*(1.-.35*vK))))*(1.-smoothstep(.75,1.,x))*(1.-vK)*(1.-vK);if(a<.02)discard;
 gl_FragColor=vec4(uSkyC*1.1+uHor*.4+.03,a*.55);`+ending}));
  for(const m of [this.streaks,this.crowns]){Object.assign(m.material.uniforms,{uTime:shared.uTime,uRain:shared.uRain,uSkyC:shared.uSkyC,uHor:shared.uHor,uDay:shared.uDay,uLamps:shared.uLamps,uPlan:shared.uPlan,uPlanBox:shared.uPlanBox});m.frustumCulled=false;m.renderOrder=6;this.group.add(m);}
  this.group.visible=false;
 }
 /** Call after the camera has settled for this frame. */
 step(dt:number,camera:T.Camera,x:number,z:number){
  const on=shared.uRain.value>.01;this.group.visible=on;if(!on){this.fresh=true;return;}
  const p=camera.position,u=this.streaks.material.uniforms;if(!this.fresh&&dt>0&&p.distanceTo(this.was)<4){const k=1-Math.exp(-dt*8);for(const a of ['x','y','z'] as const)this.vel[a]+=((p[a]-this.was[a])/dt-this.vel[a])*k;}else this.vel.set(0,0,0);
  this.fresh=false;this.was.copy(p);(u.uEye.value as T.Vector3).copy(p);camera.getWorldDirection(u.uAhead.value as T.Vector3);(this.crowns.material.uniforms.uAt.value as T.Vector3).set(x,0,z);
 }
}
/** One umbrella, with its handle at the origin and the canopy most of a yard above it. */
export function umbrella(){
 const top=new T.ConeGeometry(.68,.30,8,2,true),p=top.getAttribute('position'),pole=new T.CylinderGeometry(.014,.014,.98,6),tip=new T.CylinderGeometry(.008,.014,.10,5);
 // Pull the middle of each panel up a little, so it reads as cloth over ribs.
 for(let i=0;i<p.count;i++){const y=p.getY(i),r=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,y+.075*Math.sin(Math.PI*Math.min(1,r/.68)));}
 top.translate(0,.84,0);pole.translate(0,.42,0);tip.translate(0,1.03,0);const parts=[top,pole,tip],pos:number[]=[],nor:number[]=[],col:number[]=[],idx:number[]=[];
 parts.forEach((g,k)=>{g.computeVertexNormals();const a=g.getAttribute('position'),b=g.getAttribute('normal'),n=pos.length/3;for(let i=0;i<a.count;i++){pos.push(a.getX(i),a.getY(i),a.getZ(i));nor.push(b.getX(i),b.getY(i),b.getZ(i));const c=k?.09:1;col.push(c,c,c);}for(const i of g.index!.array)idx.push(n+i);g.dispose();});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g;
}
