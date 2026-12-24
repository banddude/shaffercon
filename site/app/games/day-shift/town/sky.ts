import * as T from 'three';
import {air,shared,slow} from './look';
import {dice} from './mason';

const W=1536,H=224,TOP=.66;
/** A ring of cartoon thunderheads, painted once. Red and green hold which way each puff faces, blue how high up the cloud it is, alpha how far inside the edge. */
function clouds(){
 const edge=new Float32Array(W*H).fill(-1),z=new Float32Array(W*H),px=new Uint8Array(W*H*4),r=dice(77),kx=W/(Math.PI*2),ky=H/TOP;
 const puff=(a:number,e:number,s:number,base:number,tall:number,lift:number)=>{
  const x0=Math.floor((a-s*1.2)*kx),x1=Math.ceil((a+s*1.2)*kx),y0=Math.max(0,Math.floor((e-s*1.2)*ky)),y1=Math.min(H-1,Math.ceil((e+s*1.2)*ky));
  for(let y=y0;y<=y1;y++){const v=(y+.5)/ky,dv=(v-e)/s;for(let x=x0;x<=x1;x++){
   const du=((x+.5)/kx-a)/s,d=Math.sqrt(du*du+dv*dv),i=y*W+((x%W)+W)%W;
   // The underside is flat, the way the good ones are.
   const inside=Math.min((1-d)*s,(v-base)*1.5+.002*Math.sin(x*.21));if(inside>edge[i])edge[i]=inside;
   if(d<1&&v>base-.012){const t=lift+s*Math.sqrt(1-d*d);if(t>z[i]){z[i]=t;const o=i*4;px[o]=128+du*122;px[o+1]=128+dv*122;px[o+2]=Math.min(255,Math.max(0,(v-base)/tall*255));}}
  }}
 };
 const cloud=(a:number,base:number,w:number,h:number)=>{
  // One tall shoulder somewhere off center, smaller ones trailing away on both sides.
  const n=Math.max(4,Math.round(w/h*1.9)),peak=(r()-.5)*.9;
  for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,far=Math.min(1,Math.abs(u-peak)/(1+Math.abs(peak)*.6)),s=h*(.20+.62*Math.pow(1-far*far,1.4))*(.82+r()*.36),x=a+u*w*.5,y=base+s*(.30+r()*.45);puff(x,y,s,base,h*1.4,0);
   for(let k=0;k<5;k++){const q=.35+k/4*2.44+(r()-.5)*.7,m=s*(.30+r()*.36);puff(x+Math.cos(q)*s*.78,y+Math.sin(q)*s*.78,m,base,h*1.4,s*.30);}}
 };
 for(let i=0;i<13;i++){const a=(i+.2+r()*.6)/13*Math.PI*2,h=.050+r()*.055;cloud(a,.075+r()*.11,h*(3.0+r()*2.4),h);}
 for(let i=0;i<9;i++){const a=(i+r()*.8)/9*Math.PI*2,h=.024+r()*.022;cloud(a,.29+r()*.20,h*(3.4+r()*2.6),h);}
 // Rub the creases out a little. Vapor, not popcorn.
 for(let pass=0;pass<2;pass++){const q=px.slice();for(let y=1;y<H-1;y++)for(let x=0;x<W;x++){const i=y*W+x;if(edge[i]<-.004)continue;const l=y*W+(x+W-1)%W,m=y*W+(x+1)%W;for(let k=0;k<3;k++){let sum=0,n=0;for(const j of [i,i,l,m,i-W,i+W])if(z[j]>0){sum+=q[j*4+k];n++;}if(n)px[i*4+k]=sum/n;}}}
 for(let i=0;i<W*H;i++)px[i*4+3]=Math.max(0,Math.min(255,128+edge[i]*5200));
 const t=new T.DataTexture(px,W,H);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
/** Sun, haze and slow clouds. At night the same dome has stars and a moon. */
export function sky(){
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,defines:slow.shade?{RAW_SHADE:''}:{},uniforms:{},vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:`
varying vec3 ray;uniform sampler2D uClouds;${air}
void main(){
 vec3 d=normalize(ray),k=heaven(d);float s=max(dot(d,uSun),0.);
 k+=(1.-uStorm)*uSunC*mix(1.5,14.,uDay)*smoothstep(mix(.9994,.99955,uDay),mix(.99955,.9998,uDay),dot(d,uSun));
 if(uDay<.6&&d.y>.02){vec2 g=d.xz/(d.y+.7)*150.;vec2 i=floor(g);float h=fract(sin(dot(i,vec2(13.1,73.7)))*413.29);k+=(1.-uStorm)*vec3(.9,.95,1.)*step(.972,h)*(1.-smoothstep(.0,.16,length(fract(g)-.5)))*(1.-uDay)*smoothstep(.02,.4,d.y)*(.6+.4*sin(uTime*2.+h*90.));}
 // High, thin streaks behind everything.
 if(d.y>.05){vec2 p=d.xz/(d.y+.22);float a=texture2D(uGrain,p*vec2(.05,.13)+uTime*.0003).r*.6+texture2D(uGrain,p*vec2(.16,.34)).r*.4;k=mix(k,uHor*.42+uSunC*.30+uSkyC*.25,smoothstep(.50,.78,a)*smoothstep(.05,.3,d.y)*mix(.12,.42,uDay));}
 float el=asin(clamp(d.y,-1.,1.));
 if(el>.0&&el<${TOP}){
  vec4 c=texture2D(uClouds,vec2(atan(d.x,-d.z)/6.28318+uTime*.00009,el/${TOP}));float a=smoothstep(.40,.62,c.a);
  if(a>.003){
   vec3 n=vec3(c.rg*2.-1.,0.);n.z=sqrt(max(.03,1.-dot(n.xy,n.xy)));vec2 f=normalize(d.xz+1e-5);vec3 l=vec3(uSun.z*f.x-uSun.x*f.y,uSun.y,-dot(uSun.xz,f));l.x=-l.x;
   float lit=smoothstep(-.25,.95,dot(n,l)),up=c.b;vec3 dim=mix(uSkyC*1.02+uHor*.10,uHor*.74+uCool*.10,(1.-up)*.55),bright=uSunC*.40+uSkyC*.52+uHor*.10;
   vec3 q=mix(dim,bright,lit*(.45+.55*up))+uGlow*(pow(s,14.)*.55+pow(s,3.)*.10)*(1.-smoothstep(.55,.95,c.a));
   k=mix(k,mix(heaven(d),q,smoothstep(.0,.17,el)*.94),a*mix(.62,.98,uDay));
  }
 }
 // The lid. It comes over from the ocean, low and lumpy, and it is brighter toward the edge.
 if(uStorm>.004){vec2 p=d.xz/(max(d.y,0.)+.16)+vec2(uTime*.006,uTime*.0025);float a=texture2D(uGrain,p*.055).r*.62+texture2D(uGrain,p*.17+.3).r*.38,b=texture2D(uGrain,p*.05+.02).r*.62+texture2D(uGrain,p*.17+.33).r*.38;
  vec3 lid=mix(uZen*.78,uHor*1.02,smoothstep(.30,.72,a))*(1.+1.9*(a-b));lid=mix(lid,uHor*.98,smoothstep(.34,.0,d.y));lid+=vec3(.75,.82,1.)*uFlash*(.35+1.5*a*a);
  k=mix(k,lid,clamp(uStorm*1.6-smoothstep(.62,.35,a)*(1.-uStorm)*1.2,0.,1.)*smoothstep(-.06,.03,d.y));}
 gl_FragColor=vec4(k,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 Object.assign(m.uniforms,shared,{uClouds:{value:clouds()}});const o=new T.Mesh(new T.SphereGeometry(10,32,18),m);o.frustumCulled=false;o.renderOrder=-50;o.name='sky';return o;
}
