// What afternoon sun, glass, wind and old pavement do to a painted city.
// It all happens where a pixel gets its color, so the streets stay a handful of draw calls.
import * as T from 'three';

export const weather={time:{value:0},day:{value:1}};
/** Where the sun is, matching the shadows painted on the ground. */
export const sunAt=new T.Vector3(-.59,1,-.27).normalize();
const sun=`vec3(${sunAt.toArray().map(n=>n.toFixed(4)).join(',')})`;

const tools=`varying vec3 vTown;uniform float uDay,uTime;
float speck(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float cloudy(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+vec2(1.,1.)),f.x),f.y);}
`;
const light=`
 {
  vec3 N=normalize(cross(dFdx(vTown),dFdy(vTown))),V=normalize(cameraPosition-vTown);if(dot(N,V)<0.)N=-N;
  vec3 c=diffuseColor.rgb;float lum=dot(c,vec3(.2126,.7152,.0722)),flatUp=smoothstep(.86,.97,N.y),facing=dot(N,${sun});
  float leaf=smoothstep(.015,.07,c.g-max(c.r,c.b));
  // The sunny side goes warm and the far side goes cool, the way a street looks at four o'clock.
  vec3 side=mix(vec3(.66,.75,.98),vec3(1.20,1.08,.92),smoothstep(-.14,.46,facing));
  diffuseColor.rgb*=mix(vec3(1.),mix(side,vec3(1.06,1.01,.95),flatUp),uDay);
  // Glass shows the sky, the block across the street and now and then the sun.
  float glass=smoothstep(.045,.15,c.b-c.r)*(1.-smoothstep(.35,.6,abs(N.y)));
  if(glass>.01){
   vec3 R=reflect(-V,N);R.y+=.05*(cloudy(vTown.xy*vec2(1.3,.9)+vTown.z)-.5);
   float roofs=.05+.20*cloudy(vec2(atan(R.x,R.z)*7.,2.)),fres=.20+.66*pow(1.-max(dot(N,V),0.),2.6);
   vec3 scene=mix(vec3(.30,.27,.36),mix(vec3(1.05,.80,.60),vec3(.34,.66,.98),smoothstep(0.,.62,R.y)),smoothstep(roofs-.012,roofs+.012,R.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,scene,glass*fres*uDay);
   diffuseColor.rgb+=glass*uDay*vec3(3.4,2.5,1.5)*pow(max(dot(R,${sun}),0.),420.);
  }
  if(abs(N.y)<.5&&leaf<.5&&glass<.5){
   // Stucco has a grain, dust climbs the bottom yard of every wall and rain leaves faint streaks.
   vec2 w=vec2(dot(vTown.xz,vec2(-N.z,N.x)),vTown.y);
   diffuseColor.rgb*=1.+.10*(cloudy(w*vec2(3.1,2.6))-.5)+.05*(speck(floor(w*34.))-.5);
   diffuseColor.rgb*=1.-.20*smoothstep(1.25,0.,vTown.y)-.09*smoothstep(.62,.95,cloudy(vec2(w.x*5.5,w.y*.35)));
  }
  if(flatUp>.5&&vTown.y<.5){
   // Patches, cracks and the shine that hot asphalt gets when you look toward the sun.
   float road=1.-smoothstep(.12,.21,lum),mottle=cloudy(vTown.xz*.38)*.62+cloudy(vTown.xz*1.55)*.38;
   diffuseColor.rgb*=1.+(mottle-.5)*mix(.15,.38,road);
   float line=abs(cloudy(vTown.xz*.82+cloudy(vTown.xz*2.6)*.6)-.5);
   diffuseColor.rgb*=1.-road*.34*(1.-smoothstep(.002,.013,line))*smoothstep(.45,.6,cloudy(vTown.xz*.11+9.));
   diffuseColor.rgb+=road*uDay*vec3(1.,.80,.58)*.20*pow(max(dot(reflect(-V,N),${sun}),0.),7.);
  }
  if(leaf>.01){
   diffuseColor.rgb*=1.+leaf*.26*(cloudy(vTown.xz*2.2+vTown.y)-.5);
   diffuseColor.rgb+=leaf*uDay*vec3(.20,.24,.03)*pow(max(dot(-V,${sun}),0.),2.);
  }
 }`;
const breeze=`
  float leafy=smoothstep(.015,.07,color.g-max(color.r,color.b))*step(abs(parcel.z-parcel.w),.001)*step(1.1,position.y);
  if(leafy>.01){
   vec2 arm=position.xz-parcel.xy;float reach=length(arm),gust=.55+.45*sin(uTime*.41+parcel.x*.045+parcel.y*.06),beat=sin(uTime*1.9+parcel.x*.9+parcel.y*.7+reach*.9)*gust;
   transformed.y+=leafy*min(.24,reach*reach*.026)*beat;transformed.xz+=leafy*vec2(.92,.40)*(.045*beat+.07*gust)*min(1.,.25+reach*.6);
  }`;
/** Give one of the painted materials real afternoon light. The trees in it can move too. */
export function sunlit<M extends T.MeshBasicMaterial>(m:M,trees=false):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(sh,r)=>{
  before.call(m,sh,r);sh.uniforms.uDay=weather.day;sh.uniforms.uTime=weather.time;
  let v=sh.vertexShader;if(trees)v=v.replace('#include <project_vertex>',breeze+'\n#include <project_vertex>');
  sh.vertexShader='varying vec3 vTown;uniform float uTime;\n'+v.replace('#include <project_vertex>','#include <project_vertex>\nvTown=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=tools+sh.fragmentShader.replace('#include <specularmap_fragment>','#include <specularmap_fragment>'+light);
 };
 m.customProgramCacheKey=()=>'sunlit'+(trees?'-trees':'')+key.call(m);
 return m;
}
