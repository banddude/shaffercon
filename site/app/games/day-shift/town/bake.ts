// Two pictures the graphics card paints once when the city opens: a plan of the ground
// (how far every point is from a curb, a wall, a lawn and water) and the sun's view of
// every roof and tree, which is what puts the whole town in shadow for free.
import * as T from 'three';
import {HALF_H,HALF_W,lakes,parks,places,river,roads} from '../cityMap';
import {shared,sunDir,slow} from './look';

const jobs:{ask:()=>void;paint:()=>void}[]=[];let soon=true;
/** Things to paint once, as soon as the chip has finished mixing. It hears about them early and paints them late, so nobody stands around waiting. */
export const easel={
 /** Somebody who starts in a room does not need the streets yet. Then the chip hears about them later. */
 fresh(now:boolean){jobs.length=0;soon=now;},
 add(ask:()=>void,paint:()=>void){if(soon)ask();jobs.push({ask:soon?()=>{}:ask,paint});},
 ask(){for(const j of jobs)j.ask();},
 async paint(turn:(job:()=>void)=>void|Promise<void>=job=>job()){for(const j of jobs.splice(0))await turn(j.paint);}
};
/** Tell the chip what is coming, and put the painting itself off until later. */
function book(r:T.WebGLRenderer,rt:T.WebGLRenderTarget,s:T.Scene,paper:number,done:()=>void){
 // Rooms carry these pictures around too, so the canvas is there from the start, even while it is blank.
 const cam=new T.Camera();r.initRenderTarget(rt);
 easel.add(()=>{const old=r.getRenderTarget();r.setRenderTarget(rt);r.compile(s,cam);r.setRenderTarget(old);},()=>{const was=r.getRenderTarget(),clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha();r.setRenderTarget(rt);r.setClearColor(paper,1);r.clear();r.render(s,cam);r.setRenderTarget(was);r.setClearColor(clear,alpha);done();});
}
export type Yard={x:number;z:number;w:number;d:number;turn:number;lawn:number;wall:boolean};
const EDGE=46,quad=[-1,-1,0,1,-1,0,1,1,0,-1,1,0];
/** Channels keep the smallest value drawn into them: road, wall, 1 minus lawn, water. */
export function plan(r:T.WebGLRenderer,yards:readonly Yard[]){
 const w=2*(HALF_W+EDGE),h=2*(HALF_H+EDGE),k=Math.min(2.6,r.capabilities.maxTextureSize/w),W=Math.round(w*k),H=Math.round(h*k),half=r.extensions.has('EXT_color_buffer_float')||r.extensions.has('EXT_color_buffer_half_float');
 const rt=new T.WebGLRenderTarget(W,H,{type:half?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:Math.min(8,r.capabilities.getMaxAnisotropy())});
 const a:number[]=[],b:number[]=[],c:number[]=[];
 // Kind 0: a strip along a line. 1: a turned rectangle. 2: an ellipse. The last number picks the channel.
 const add=(p:number[],q:number[],e:number[])=>{a.push(...p);b.push(...q);c.push(...e);};
 for(const road of roads)for(let i=1;i<road.points.length;i++){const [x0,z0]=road.points[i-1],[x1,z1]=road.points[i];add([x0,z0,x1,z1],[road.width/2,0,0,0],[0,0,0,0]);}
 for(let i=1;i<river.length;i++){const [x0,z0]=river[i-1],[x1,z1]=river[i];add([x0,z0,x1,z1],[3.55,0,0,0],[0,3,0,0]);}
 // The river runs on past the edge of the map.
 {const [x0,z0]=river[0],n=river.length-1,[x1,z1]=river[n],[x2,z2]=river[n-1],l=Math.hypot(x1-x2,z1-z2);add([x0,z0,x0,z0-60],[3.55,0,0,0],[0,3,0,0]);add([x1,z1,x1+(x1-x2)/l*60,z1+(z1-z2)/l*60],[3.55,0,0,0],[0,3,0,0]);}
 for(const q of lakes)add([q.x,q.z,q.rx,q.rz],[0,0,0,0],[2,3,0,0]);
 for(const q of parks)add([q.x,q.z,q.rx+.6,q.rz+.6],[1,0,0,0],[2,2,0,0]);
 for(const p of places)add([p.x,p.z,6,4.5],[0,1,0,0],[1,1,0,0]);
 for(const y of yards){
  if(y.wall)add([y.x,y.z,y.w/2,y.d/2],[Math.sin(y.turn),Math.cos(y.turn),0,0],[1,1,0,0]);
  if(y.lawn>0)add([y.x,y.z,y.w/2+2.3,y.d/2+2.7],[Math.sin(y.turn),Math.cos(y.turn),0,0],[1,2,y.lawn,0]);
 }
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(quad,3));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(a),4));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(b),4));g.setAttribute('c',new T.InstancedBufferAttribute(new Float32Array(c),4));g.instanceCount=a.length/4;
 const m=new T.ShaderMaterial({uniforms:{half2:{value:new T.Vector2(w/2,h/2)}},depthTest:false,depthWrite:false,transparent:true,toneMapped:false,blending:T.CustomBlending,blendEquation:T.MinEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:`
attribute vec4 a,b,c;varying vec2 p;flat varying vec4 A,B,C;uniform vec2 half2;
void main(){A=a;B=b;C=c;vec2 lo,hi;float m=4.2;
 if(c.x<.5){lo=min(a.xy,a.zw)-b.x-m;hi=max(a.xy,a.zw)+b.x+m;}
 else{float r=c.x<1.5?length(a.zw):0.;vec2 e=c.x<1.5?vec2(r):a.zw;lo=a.xy-e-m;hi=a.xy+e+m;}
 p=mix(lo,hi,position.xy*.5+.5);gl_Position=vec4(p/half2,0.,1.);}`,fragmentShader:`
varying vec2 p;flat varying vec4 A,B,C;
void main(){float d=9.;
 if(C.x<.5){vec2 q=p-A.xy,e=A.zw-A.xy;float t=clamp(dot(q,e)/max(dot(e,e),1e-4),0.,1.);d=length(q-e*t)-B.x;}
 else if(C.x<1.5){vec2 q=p-A.xy;q=abs(vec2(q.x*B.y-q.y*B.x,q.x*B.x+q.y*B.y))-A.zw;d=length(max(q,0.))+min(max(q.x,q.y),0.);}
 else{vec2 q=p-A.xy;float k=length(q/A.zw);d=(k-1.)*k/max(length(q/(A.zw*A.zw)),1e-4);}
 float v=clamp(d/8.+.5,0.,1.),lawn=1.-(C.x>1.5?1.:C.z)*smoothstep(.9,-.9,d);
 gl_FragColor=C.y<.5?vec4(v,1.,1.,1.):C.y<1.5?vec4(1.,v,1.,1.):C.y<2.5?vec4(1.,1.,lawn,1.):vec4(1.,1.,1.,v);}`});
 const s=new T.Scene(),mesh=new T.Mesh(g,m);mesh.frustumCulled=false;s.add(mesh);book(r,rt,s,0xffffff,()=>{g.dispose();m.dispose();});
 shared.uPlan.value=rt.texture;shared.uPlanBox.value.set(-w/2,-h/2,1/w,1/h);return rt;
}

export type Glow={x:number;z:number;r:number;c:number};
/** Where light falls after dark, seen from above. */
export function lamps(r:T.WebGLRenderer,list:readonly Glow[]){
 const w=2*(HALF_W+EDGE),h=2*(HALF_H+EDGE),W=640,H=Math.round(W*h/w),rt=new T.WebGLRenderTarget(W,H,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),g=new T.InstancedBufferGeometry(),c=new T.Color();
 g.setAttribute('position',new T.Float32BufferAttribute(quad,3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>[l.x,l.z,l.r])),3));
 g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>{c.setHex(l.c);return [c.r,c.g,c.b];})),3));g.instanceCount=list.length;
 const m=new T.ShaderMaterial({uniforms:{half2:{value:new T.Vector2(w/2,h/2)}},depthTest:false,depthWrite:false,transparent:true,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:'attribute vec3 a,b;varying vec2 p;varying vec3 k;uniform vec2 half2;void main(){p=position.xy;k=b;gl_Position=vec4((a.xy+position.xy*a.z)/half2,0.,1.);}',fragmentShader:'varying vec2 p;varying vec3 k;void main(){float d=max(0.,1.-length(p));gl_FragColor=vec4(k*sqrt(d*d*(3.-2.*d))*.8,1.);}'});
 const s=new T.Scene(),mesh=new T.Mesh(g,m);mesh.frustumCulled=false;s.add(mesh);book(r,rt,s,0,()=>{g.dispose();m.dispose();});shared.uLamps.value=rt.texture;return rt;
}
const solid=`#include <common>
void main(){vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;}`;
const leafy=`varying vec2 vU;
void main(){vU=uv;vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;}`;
/** Draw half of a tiny depth map, then ask the texture unit which half is closer. Not every phone gives the right answer. */
export function compares(r:T.WebGLRenderer){
 const g=r.getContext() as WebGL2RenderingContext,made:(()=>void)[]=[];let good=false;
 // Every Apple chip gets this right, and asking would hold up the page for a second.
 try{const x=g.getExtension('WEBGL_debug_renderer_info');if(x&&/apple/i.test(String(g.getParameter(x.UNMASKED_RENDERER_WEBGL))))return true;}catch{}
 try{
  const program=(f:string)=>{const p=g.createProgram()!;made.push(()=>g.deleteProgram(p));for(const [t,s] of [[g.VERTEX_SHADER,'uniform vec2 xr;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(mix(xr.x,xr.y,q.x),q.y*2.-1.,0.,1.);}'],[g.FRAGMENT_SHADER,f]] as const){const h=g.createShader(t)!;g.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);g.compileShader(h);g.attachShader(p,h);g.deleteShader(h);}g.linkProgram(p);return p;};
  const texture=(format:number)=>{const t=g.createTexture();made.push(()=>g.deleteTexture(t));g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,format,8,8);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,format===g.DEPTH_COMPONENT16?g.LINEAR:g.NEAREST);return t;};
  const frame=(color:WebGLTexture|null,depth:WebGLTexture|null)=>{const f=g.createFramebuffer();made.push(()=>g.deleteFramebuffer(f));g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,color,0);if(depth)g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,depth,0);return f;};
  g.activeTexture(g.TEXTURE0);const va=g.createVertexArray();made.push(()=>g.deleteVertexArray(va));g.bindVertexArray(va);for(const k of [g.BLEND,g.CULL_FACE,g.SCISSOR_TEST,g.STENCIL_TEST])g.disable(k);
  const depth=texture(g.DEPTH_COMPONENT16);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
  frame(texture(g.RGBA8),depth);g.viewport(0,0,8,8);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.colorMask(true,true,true,true);g.clearDepth(1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const fill=program('out vec4 o;void main(){o=vec4(1.);}');g.useProgram(fill);g.uniform2f(g.getUniformLocation(fill,'xr'),-1,0);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.disable(g.DEPTH_TEST);
  frame(texture(g.RGBA8),null);const look=program('uniform sampler2DShadow t;out vec4 o;void main(){o=vec4(texture(t,vec3(.25,.5,.3)),texture(t,vec3(.25,.5,.7)),texture(t,vec3(.75,.5,.7)),1.);}');g.useProgram(look);g.bindTexture(g.TEXTURE_2D,depth);g.uniform1i(g.getUniformLocation(look,'t'),0);g.uniform2f(g.getUniformLocation(look,'xr'),-1,1);g.viewport(0,0,1,1);g.drawArrays(g.TRIANGLE_STRIP,0,4);
  const px=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);good=px[0]>200&&px[1]<50&&px[2]>200;
 }catch{good=false;}
 for(const f of made)try{f();}catch{}
 g.bindFramebuffer(g.FRAMEBUFFER,null);r.resetState();return good;
}
/** Everything on layer 1 is solid. Layer 2 is palm fronds, which let light through. */
export class Shade{
 private rt:T.WebGLRenderTarget;private cam=new T.OrthographicCamera(-1,1,1,-1,1,900);
 private a=new T.ShaderMaterial({vertexShader:solid,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide});
 private b=new T.ShaderMaterial({vertexShader:leafy,fragmentShader:'varying vec2 vU;void main(){if(vU.y<1.5){float s=abs(vU.x*2.-1.);if(s>.1&&abs(fract(vU.y*7.-s*.55)-.5)*2.<.25+.5*s*s)discard;}gl_FragColor=vec4(1.);}',side:T.DoubleSide});
 constructor(private r:T.WebGLRenderer,size:number){
  const depth=new T.DepthTexture(size,size,T.UnsignedShortType);if(slow.shade)depth.minFilter=depth.magFilter=T.NearestFilter;else{depth.compareFunction=T.LessEqualCompare;depth.minFilter=depth.magFilter=T.LinearFilter;}
  this.rt=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,type:T.UnsignedByteType,depthTexture:depth,depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  r.initRenderTarget(this.rt);shared.uShade.value=depth;shared.uShadePx.value=1/size;this.cam.layers.disableAll();
 }
 /** Let the chip start mixing for this picture. One of each kind of thing is enough. */
 ask(scene:T.Object3D){
  const kinds=new Map<string,T.Object3D>(),r=this.r,old=r.getRenderTarget();
  scene.traverse(q=>{const o=q as T.InstancedMesh;if(!o.isMesh)return;for(const [n,m] of [[1,this.a],[2,this.b]] as const)if(o.layers.isEnabled(n)){const k=n+(o.isInstancedMesh?'i'+!!o.instanceColor:'');if(!kinds.has(k))kinds.set(k,Object.create(o,{material:{value:m}}) as T.Object3D);}});
  const bag={traverse:(f:(o:T.Object3D)=>void)=>kinds.forEach(f),traverseVisible(){}} as unknown as T.Object3D;r.setRenderTarget(this.rt);r.compile(bag,this.cam,new T.Scene());r.setRenderTarget(old);
 }
 bake(scene:T.Object3D){
  const c=this.cam,r=this.r;c.position.copy(sunDir).multiplyScalar(420);c.up.set(0,1,0);c.lookAt(0,0,0);c.updateMatrixWorld();
  // Fit the sun's window around the town as tightly as it goes.
  const box=new T.Box3(),q=new T.Vector3();for(const x of [-HALF_W-6,HALF_W+6])for(const z of [-HALF_H-6,HALF_H+6])for(const y of [-2,24])box.expandByPoint(q.set(x,y,z).applyMatrix4(c.matrixWorldInverse));
  Object.assign(c,{left:box.min.x,right:box.max.x,bottom:box.min.y,top:box.max.y,near:Math.max(1,-box.max.z-30),far:-box.min.z+10});c.updateProjectionMatrix();
  const old=r.getRenderTarget(),auto=r.shadowMap.autoUpdate,world=new T.Scene(),home=scene.parent;r.shadowMap.autoUpdate=false;world.add(scene);world.updateMatrixWorld(true);
  const was=r.autoClear;r.setRenderTarget(this.rt);r.autoClear=false;r.clear();
  world.overrideMaterial=this.a;c.layers.set(1);r.render(world,c);world.overrideMaterial=this.b;c.layers.set(2);r.render(world,c);
  r.autoClear=was;r.setRenderTarget(old);r.shadowMap.autoUpdate=auto;if(home)home.add(scene);
  shared.uShadeM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5-.0009,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 }
}
