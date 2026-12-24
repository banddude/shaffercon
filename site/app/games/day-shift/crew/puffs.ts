// Dust and smoke. Every puff is a soft, lumpy ball that swells, drifts and thins out, lit
// by the same sun as everything else. One draw call however many there are.
import * as T from 'three';
import type {Landing} from './gait';

export type Ground='stone'|'wood'|'tile'|'grass';
type Ink=readonly [number,number,number];
const tone:Record<Ground,Ink>={stone:[.86,.78,.66],wood:[.80,.68,.52],tile:[.92,.92,.90],grass:[.60,.66,.36]},rubber:Ink=[.90,.90,.92],WATER:Ink=[.80,.93,1.04];
type Light={uSun:{value:T.Vector3};uSunC:{value:T.Vector3};uSkyC:{value:T.Vector3}};
const indoors:Light={uSun:{value:new T.Vector3(.4,.8,.45)},uSunC:{value:new T.Vector3(1.5,1.4,1.25)},uSkyC:{value:new T.Vector3(.5,.51,.54)}};
type Puff={/** What it can't fall through. */floor?:number;x:number;y:number;z:number;vx:number;vy:number;vz:number;age:number;life:number;size:number;ink:Ink;a:number;seed:number;/** How hard it falls. Smoke doesn't. */fall?:number};
export class Puffs{
 /** Raining: boots throw water instead of dust. */
 soaked=false;
 readonly mesh:T.Mesh;private list:Puff[]=[];private pos:T.InstancedBufferAttribute;private ink:T.InstancedBufferAttribute;private seed:T.InstancedBufferAttribute;private g=new T.InstancedBufferGeometry();
 constructor(private max=40,light:Light=indoors){
  this.g.setIndex([0,1,2,0,2,3]);this.g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
  const make=(n:number)=>new T.InstancedBufferAttribute(new Float32Array(max*n),n).setUsage(T.DynamicDrawUsage);
  this.g.setAttribute('aPos',this.pos=make(4) as T.InstancedBufferAttribute);this.g.setAttribute('aInk',this.ink=make(4) as T.InstancedBufferAttribute);this.g.setAttribute('aSeed',this.seed=make(1) as T.InstancedBufferAttribute);this.g.instanceCount=0;
  this.mesh=new T.Mesh(this.g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uSun:light.uSun,uSunC:light.uSunC,uSkyC:light.uSkyC},
   vertexShader:`attribute vec4 aPos,aInk;attribute float aSeed;uniform vec3 uSun;varying vec2 vP;varying vec4 vInk;varying float vS;varying vec3 vL;
void main(){vP=position.xy;vInk=aInk;vS=aSeed;vL=normalize((viewMatrix*vec4(uSun,0.)).xyz);vec4 m=viewMatrix*vec4(aPos.xyz,1.);m.xy+=position.xy*aPos.w;m.z+=aPos.w*.4;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`uniform vec3 uSunC,uSkyC;varying vec2 vP;varying vec4 vInk;varying float vS;varying vec3 vL;
void main(){float r=length(vP),a=atan(vP.y,vP.x),lump=.10*sin(a*3.+vS)+.07*sin(a*5.-vS*1.7)+.05*sin(a*8.+vS*2.3),k=smoothstep(1.,.25,r+lump*(.4+.6*r));if(k<.01)discard;
 vec3 n=normalize(vec3(vP*(1.+lump),sqrt(max(.05,1.-r*r))));float lit=dot(n,vL)*.5+.5;gl_FragColor=vec4(vInk.rgb*(mix(vec3(dot(uSkyC,vec3(.34))),uSkyC,.45)*1.15+uSunC*lit*lit*.40),k*vInk.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));
  this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.renderOrder=3;
 }
 private add(p:Omit<Puff,'age'|'seed'>){if(this.list.length>=this.max)this.list.shift();this.list.push({...p,age:0,seed:Math.random()*40});}
 /** A boot came down. Walking barely shows, running kicks some up and a hard stop makes a cloud. */
 step(l:Landing,g:Ground,vx=0,vz=0){
  const v=Math.hypot(vx,vz)||1;if(this.soaked){const n=l.skid?10:l.force>.55?6:l.force>.3?3:0;for(let i=0;i<n;i++){const a=Math.random()*6.3,out=.5+Math.random()*(l.skid?1.8:.9);this.add({x:l.x,y:.05,z:l.z,vx:Math.cos(a)*out+vx*.18,vy:.9+Math.random()*1.3*l.force,vz:Math.sin(a)*out+vz*.18,life:.24+Math.random()*.2,size:.035+Math.random()*.045,ink:WATER,a:.7,fall:7});}return;}
  const n=l.skid?9:l.force>.55?3:l.force>.32&&g==='grass'?1:0;
  for(let i=0;i<n;i++){
   const a=Math.random()*6.3,out=l.skid?.9:.35;
   this.add({x:l.x+Math.cos(a)*.07,y:.08,z:l.z+Math.sin(a)*.07,vx:Math.cos(a)*out+(l.skid?vx*.30:-vx/v*.5),vy:.30+Math.random()*.4,vz:Math.sin(a)*out+(l.skid?vz*.30:-vz/v*.5),life:.42+Math.random()*.25,size:(l.skid?.20:.10)+Math.random()*.10,ink:tone[g],a:l.skid?.5:.34});
  }
 }
 /** Something heavy came down. */
 slam(x:number,z:number,k:number){for(let i=0;i<14;i++){const a=i/14*6.28+Math.random()*.3,v=2.2+Math.random()*2.4*k;this.add({x:x+Math.cos(a)*1.1,y:.15,z:z+Math.sin(a)*1.1,vx:Math.cos(a)*v,vy:.4+Math.random()*.6,vz:Math.sin(a)*v,life:.7+Math.random()*.5,size:.45+Math.random()*.4*k,ink:tone.stone,a:.42});}}
 /** Four little wheels, or one whole person, hit the ground. */
 burst(x:number,y:number,z:number,k:number){for(let i=0;i<9;i++){const a=i/9*6.28+Math.random()*.4,v=.8+Math.random()*1.1*k;this.add({x:x+Math.cos(a)*.16,y:y+.10,z:z+Math.sin(a)*.16,vx:Math.cos(a)*v,vy:.22+Math.random()*.35,vz:Math.sin(a)*v,life:.38+Math.random()*.3,size:.12+Math.random()*.16*k,ink:tone.stone,a:.36});}}
 scuff(x:number,z:number,vx:number,vz:number){this.add({x:x+(Math.random()-.5)*.3,y:.07,z:z+(Math.random()-.5)*.3,vx:vx*.35,vy:.25+Math.random()*.3,vz:vz*.35,life:.45,size:.16+Math.random()*.14,ink:tone.stone,a:.34});}
 /** Rubber on asphalt. */
 smoke(x:number,z:number,vx:number,vz:number,k:number){
  this.add({x:x+(Math.random()-.5)*.24,y:.16,z:z+(Math.random()-.5)*.24,vx:vx*.24+(Math.random()-.5)*.9,vy:.55+Math.random()*.8,vz:vz*.24+(Math.random()-.5)*.9,life:.8+Math.random()*.8*k,size:.42+.62*k*Math.random(),ink:rubber,a:.30+.18*k});
 }
 /** What comes off a tire in the rain. */
 spray(x:number,z:number,vx:number,vz:number,k:number,low=0){
  this.add({floor:low,x:x+(Math.random()-.5)*.3,y:low+.10,z:z+(Math.random()-.5)*.3,vx:vx*.30+(Math.random()-.5)*1.5,vy:.8+Math.random()*1.9*k,vz:vz*.30+(Math.random()-.5)*1.5,life:.26+Math.random()*.26,size:.09+.20*k*Math.random(),ink:WATER,a:.34+.20*k,fall:5.5});
 }
 /** A hydrant with its hat off. */
 water(x:number,y:number,z:number,k:number){
  const a=Math.random()*6.3,core=Math.random()<.55,out=core?Math.random()*.35:.5+Math.random()*1.3;this.add({x:x+Math.cos(a)*.05,y,z:z+Math.sin(a)*.05,vx:Math.cos(a)*out,vy:(core?11.4+Math.random()*1.8:8.6+Math.random()*2.6)*Math.sqrt(k),vz:Math.sin(a)*out,life:(core?1.45:1.3)+Math.random()*.35,size:core?.24+Math.random()*.12:.15+Math.random()*.22,ink:WATER,a:core?.85:.6,fall:13.5});
 }
 /** Something big went in the water. */
 splash(x:number,y:number,z:number,k:number){
  for(let i=0;i<34;i++){const a=i/34*6.28+Math.random()*.2,ring=i%2,out=ring?1.5+Math.random()*.7:.25+Math.random()*.7;this.add({floor:y,x:x+Math.cos(a)*.10,y:y+.05,z:z+Math.sin(a)*.10,vx:Math.cos(a)*out,vy:(ring?1.5+Math.random()*.9:3+Math.random()*2.1)*k,vz:Math.sin(a)*out,life:(ring?.55:.95)+Math.random()*.25,size:.07+Math.random()*.11,ink:WATER,a:.8,fall:9});}
 }
 /** One drop, on its way back. */
 drop(x:number,y:number,z:number){this.add({x,y,z,vx:0,vy:-.3,vz:0,life:.40+Math.random()*.2,size:.013+Math.random()*.012,ink:WATER,a:.8,fall:9});}
 tick(dt:number){
  let i=0;const p4=this.pos.array as Float32Array,i4=this.ink.array as Float32Array,s1=this.seed.array as Float32Array;
  this.list=this.list.filter(p=>(p.age+=dt)<p.life);
  for(const p of this.list){
   const k=p.age/p.life;if(p.fall)p.vy-=p.fall*dt;else{const drag=Math.exp(-dt*3.6);p.vx*=drag;p.vz*=drag;p.vy*=Math.exp(-dt*2.2);}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   const size=p.fall?p.size*(.42+.95*k):p.size*(.35+1.05*Math.pow(k,.45));p4.set([p.x,Math.max(p.y,(p.floor??0)+size*.55),p.z,size],i*4);i4.set([p.ink[0],p.ink[1],p.ink[2],p.a*(p.fall?Math.min(1,k*14)*(1-k*k*k):Math.min(1,k*9)*(1-k)*(1-k*.35))],i*4);s1[i]=p.seed;i++;
  }
  this.g.instanceCount=i;this.mesh.visible=i>0;if(i)for(const a of [this.pos,this.ink,this.seed])a.needsUpdate=true;
 }
}
