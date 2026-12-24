import * as T from 'three';
import {air,shared} from './look';
/** Sun, haze and slow clouds. At night the same dome has stars and a moon. */
export function sky(){
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:`
varying vec3 ray;${air}
float puff(vec2 p){vec4 a=texture2D(uGrain,p*.5+uTime*.0011),b=texture2D(uGrain,p*1.7-uTime*.0008),c=texture2D(uGrain,p*4.6);return a.r*.60+b.r*.27+c.r*.13;}
void main(){
 vec3 d=normalize(ray),k=heaven(d);float s=max(dot(d,uSun),0.);
 if(d.y>.012){
  vec2 p=d.xz/(d.y+.16)*.19;float a=puff(p),b=puff(p+uSun.xz*.035),thin=smoothstep(.50,.72,a),lit=clamp(.5+(a-b)*5.,0.,1.);
  vec3 cloud=mix(uHor*vec3(.80,.74,.78)*.95,uSunC*.55+uHor*.32,lit)+uGlow*pow(s,8.)*.5;k=mix(k,cloud,thin*smoothstep(.012,.16,d.y)*mix(.35,.78,uDay));
 }
 k+=uSunC*mix(1.5,14.,uDay)*smoothstep(mix(.9994,.99955,uDay),mix(.99955,.9998,uDay),dot(d,uSun));
 if(uDay<.6&&d.y>.02){vec2 g=d.xz/(d.y+.7)*150.;vec2 i=floor(g);float h=fract(sin(dot(i,vec2(13.1,73.7)))*413.29);k+=vec3(.9,.95,1.)*step(.972,h)*(1.-smoothstep(.0,.16,length(fract(g)-.5)))*(1.-uDay)*smoothstep(.02,.4,d.y)*(.6+.4*sin(uTime*2.+h*90.));}
 gl_FragColor=vec4(k,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 Object.assign(m.uniforms,shared);const o=new T.Mesh(new T.SphereGeometry(10,32,18),m);o.frustumCulled=false;o.renderOrder=-50;o.name='sky';return o;
}
