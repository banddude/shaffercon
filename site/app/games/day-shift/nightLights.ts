import * as T from 'three';
import {places,byId} from './cityMap';

// The opening party reuses the daylight scenery. Toggling is reversible and
// never adds event listeners, shadow casters or a point light per building.
const color = {
  street:0x9593ce, sky:0x282f70, horizon:0xed97a6, glow:0xffa166, moon:0xffefcf,
  window:0xffca77, bright:0xfff0a2, ice:0x79dfff, pink:0xff5791, mint:0x5effcf,
  metal:0x3d405e, indigo:0x8875ba,
};
const palette=[color.bright,color.pink,color.mint,color.ice,color.window];
type Change = {value:T.Color;day:T.Color;night:T.Color};
type Windows = {data:T.BufferAttribute|T.InterleavedBufferAttribute;offsets:number[];original:number[]};

export function nightLights(scene:T.Scene) {
  const reduced=typeof window!=='undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const party=new T.Group();
  party.name='City lights';
  party.visible=false;
  const shifts:Change[]=[];
  const panes:Windows[]=[];
  const lights:number[]=[], rgb:number[]=[], kinds:number[]=[], leads:number[]=[];
  function set(value:T.Color,tint:number,multiply=false){
    const night=new T.Color(tint);
    if(multiply)night.multiply(value);
    shifts.push({value,day:value.clone(),night});
  }
  // All lamps, ground pools, colored festoons and fireworks share one draw.
  function lamp(x:number,y:number,z:number,radius:number,tint:number,kind=0,phase=0) {
    lights.push(x,y,z,radius);
    rgb.push((tint>>16)/255,(tint>>8&255)/255,(tint&255)/255);
    kinds.push(kind,phase);
  }
  const town=scene.getObjectByName('Los Angeles streets');
  const seen=new Set<T.Material>();
  town?.traverse(node=>{
    if(!(node instanceof T.Mesh))return;
    const m=node.material;
    if(m instanceof T.ShaderMaterial && node.name==='Golden hour'){
      set(m.uniforms.horizon.value,color.horizon);
      set(m.uniforms.zenith.value,color.sky);
      set(m.uniforms.solar.value,color.glow);
      set(m.uniforms.cloud.value,color.moon);
    }
    if(m instanceof T.MeshBasicMaterial && !seen.has(m)){
      seen.add(m);
      const tint=node.name==='Hills and skyline'?color.indigo:node.name==='Road and shop lettering'?color.moon:color.street;
      set(m.color,tint,true);
    }
    if(node.name==='Street lights and bridges'){
      const pos=node.geometry.getAttribute('position');
      // Each ceiling fixture has an underside panel at 3.864. Reuse the
      // actual positions instead of guessing the procedural road layout.
      for(let i=0;i<pos.count-3;i++) {
        if(Math.abs(pos.getY(i)-3.864)>.001||Math.abs(pos.getY(i+3)-3.864)>.001)continue;
        const x=(pos.getX(i)+pos.getX(i+2))*.5,z=(pos.getZ(i)+pos.getZ(i+2))*.5;
        lamp(x,3.79,z,1.24,color.window);
        lamp(x,.041,z,3.22,color.window,1);
        i+=3;
      }
    }
    if(node.name.startsWith('Block ')){
      // Select the window quads in the building batch, leaving their mullions
      // and reflection triangles in place. The same camera cutaway still works.
      const pos=node.geometry.getAttribute('position');
      const data=node.geometry.getAttribute('color');
      const indices=node.geometry.index?.array;
      if(!indices)return;
      const offsets:number[]=[],original:number[]=[];
      for(let i=0;i<indices.length-5;i+=3) {
        const n=indices[i];
        if(indices[i+3]!==n || indices[i+4]!==n+2 || indices[i+5]!==n+3)continue;
        i+=3;
        const h=pos.getY(n+2)-pos.getY(n);
        if(h<.66||h>3.2||pos.getY(n)<.15)continue;
        if(data.getX(n)>.11 || data.getZ(n)<.095 || data.getZ(n)<data.getX(n)*1.6)continue;
        if((n*883+17)%101>57)continue;
        for(let j=n;j<n+4;j++) {
          offsets.push(j);original.push(data.getX(j),data.getY(j),data.getZ(j));
        }
      }
      if(offsets.length)panes.push({data,offsets,original});
    }
  });

  for(const site of places) {
    const z=site.z+5.38;
    // Two posts support a gently sagging string of lamps above each entrance.
    for(const d of [-1,1]){
      const x=site.x+d*5.29;
      leads.push(x,.02,z,x,4.28,z);
      lamp(x,4.28,z,.65,color.window);
    }
    let px=site.x-5.29,py=4.28;
    for(let i=1;i<=18;i++) {
      const t=i/18,x=site.x+(t-.5)*10.58,y=4.28-3.29*t*(1-t);
      leads.push(px,py,z,x,y,z);
      if(i<18) {
        leads.push(x,y,z,x,y-.115,z);
        lamp(x,y-.125,z,.44,palette[i%palette.length],0,i*.48);
      }
      px=x;py=y;
    }
    lamp(site.x,.053,z,3.9,color.glow,1);
  }
  const wire=new T.BufferGeometry();
  wire.setAttribute('position',new T.Float32BufferAttribute(leads,3));
  party.add(new T.LineSegments(wire,new T.LineBasicMaterial({color:color.metal})));

  if(!reduced){
    const hall=byId.downtown;
    for(let i=0;i<5;i++){
      const angle=i*2.4;
      // Include smaller salutes on either side of the tower. These are visible
      // even when the camera is looking down on the plaza.
      const x=hall.x+Math.cos(angle)*(i<2?8.4:11);
      const y=i===4?21:4+i*.78;
      const z=hall.z+(i===4?-1:Math.sin(angle)*2.26+2.5);
      for(let j=0;j<40;j++)lamp(x,y,z,.26,palette[i],2+j,i*.3);
    }
  }
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  g.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(lights),4));
  g.setAttribute('shade',new T.InstancedBufferAttribute(new Float32Array(rgb),3));
  g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(kinds),2));
  g.instanceCount=lights.length/4;
  const mat=new T.ShaderMaterial({
    uniforms:{clock:{value:0}},side:T.DoubleSide,forceSinglePass:true,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      attribute vec4 lamp;
      attribute vec3 shade;
      attribute vec2 kind;
      uniform float clock;
      varying vec2 local;
      varying vec3 light;
      varying float dotScale;
      void main(){
        vec3 pt=lamp.xyz;
        float r=lamp.w;
        float power=.91+.09*sin(clock*2.+kind.y);
        dotScale=1.;
        bool floorLight=kind.x==1.;
        if(kind.x>1.){
          float t=fract(clock*.32+kind.y);
          float k=kind.x-2.;
          float a=k*2.399963;
          float dy=k/19.5-1.;
          float h=sqrt(max(0.,1.-dy*dy));
          vec3 ray=vec3(cos(a)*h,dy,sin(a)*h);
          pt+=ray*(1.-pow(1.-t,3.))*(2.5+.6*sin(7.*k));
          pt.y+=1.3*t-4.*t*t;
          r*=1.4-.8*t;
          power=(1.-smoothstep(.33,.85,t))*smoothstep(0.,.065,t);
        }
        vec4 v=modelViewMatrix*vec4(pt,1.);
        if(floorLight){
          v+=modelViewMatrix*vec4(position.x*r,0.,position.y*r,0.);
          power*=.47;
          dotScale=0.;
        } else v.xy+=position.xy*r;
        local=position.xy;
        light=shade*power*(1.-smoothstep(38.,140.,-v.z));
        gl_Position=projectionMatrix*v;
      }
    `,
    fragmentShader:`
      varying vec2 local;
      varying vec3 light;
      varying float dotScale;
      void main(){
        float d=length(local);
        float core=dotScale*(1.-smoothstep(.10,.195,d));
        float halo=pow(max(0.,1.-d),2.25);
        gl_FragColor=vec4(light*(halo+core)+light*light*core*.45,1.);
      }
    `,
  });
  const mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;
  party.add(mesh);
  scene.add(party);
  const warm=new T.Color(color.window),cool=new T.Color(color.ice);
  return (t:number,enabled:boolean)=>{
    if(party.visible!==enabled) {
      party.visible=enabled;
      for(const shift of shifts)shift.value.copy(enabled?shift.night:shift.day);
      for(const {data,offsets,original} of panes) {
        for(let i=0;i<offsets.length;i++){
          const n=offsets[i],c=(i>>2)%5 ? warm:cool;
          if(enabled)data.setXYZ(n,c.r*3.1,c.g*2.91,c.b*1.44);
          else data.setXYZ(n,original[i*3],original[i*3+1],original[i*3+2]);
        }
        data.needsUpdate=true;
      }
    }
    if(enabled&&!reduced)mat.uniforms.clock.value=t;
  };
}
