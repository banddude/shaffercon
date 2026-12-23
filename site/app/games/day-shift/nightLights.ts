import * as T from 'three';
import {places,byId} from './cityMap';

// The opening party reuses the daylight scenery. Toggling is reversible and
// never adds event listeners, shadow casters or a point light per building.
const color = {
  street:0xb7a2b4, sky:0x43305f, horizon:0xed97a6, glow:0xffa166, moon:0xffefcf,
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
  const focus:T.Vector2=town?.userData.focus??new T.Vector2();
  let sky:T.IUniform<number>|undefined;
  const seen=new Set<T.Material>();
  town?.traverse(node=>{
    if(!(node instanceof T.Mesh))return;
    const m=node.material;
    if(m instanceof T.ShaderMaterial && node.name==='Golden hour'){
      sky=m.uniforms.night;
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
    // Read the fixtures and lit panes emitted with the geometry. Guessing
    // these from heights and paint colors also picked out foliage and trim.
    for(const [x,y,z] of node.geometry.userData.fixtures||[]){
      const bridge=y<2;
      lamp(x,y,z,bridge?.61:1.24,color.window);
      lamp(x,.041,z,bridge?1.44:3.22,color.window,1);
    }
    const starts:number[]|undefined=node.geometry.userData.windowStarts;
    if(starts){
      const data=node.geometry.getAttribute('color');
      const offsets:number[]=[],original:number[]=[];
      for(const n of starts)for(let j=n;j<n+4;j++) {
        offsets.push(j);original.push(data.getX(j),data.getY(j),data.getZ(j));
      }
      panes.push({data,offsets,original});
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
  const cable=new T.LineBasicMaterial({color:color.metal});
  cable.onBeforeCompile=shader=>{
    shader.uniforms.focus={value:focus};
    shader.vertexShader='varying vec3 wirePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wirePoint=position;
    `);
    shader.fragmentShader='varying vec3 wirePoint; uniform vec2 focus;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      vec3 target=vec3(focus.x,1.2,focus.y);
      vec3 eye=cameraPosition-target;
      float t=clamp(dot(wirePoint-target,eye)/max(.01,dot(eye,eye)),0.,1.);
      if(length(wirePoint-target-eye*t)<1.67)discard;
    `);
  };
  party.add(new T.LineSegments(wire,cable));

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
    uniforms:{clock:{value:0},reach:{value:1},focus:{value:focus},salute:{value:1}},side:T.DoubleSide,forceSinglePass:true,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      attribute vec4 lamp;
      attribute vec3 shade;
      attribute vec2 kind;
      uniform float clock,salute,reach;
      uniform vec2 focus;
      varying vec2 local;
      varying vec3 light;
      varying float dotScale;
      void main(){
        vec3 pt=lamp.xyz;
        float r=lamp.w*(1.+.35*(reach-1.));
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
          power=salute*(1.-smoothstep(.33,.85,t))*smoothstep(0.,.065,t);
        }
        vec4 v=modelViewMatrix*vec4(pt,1.);
        if(floorLight){
          v+=modelViewMatrix*vec4(position.x*r,0.,position.y*r,0.);
          power*=.47;
          dotScale=0.;
        } else {
          // Avoid bleaching the driver or the pedestrian when passing
          // below a lamp or through a string of plaza lights.
          vec3 target=vec3(focus.x,1.2,focus.y);
          vec3 eye=cameraPosition-target;
          float t=clamp(dot(pt-target,eye)/max(.01,dot(eye,eye)),0.,1.);
          power*=smoothstep(1.55,2.55,length(pt-target-eye*t));
          v.xy+=position.xy*r;
        }
        local=position.xy;
        light=shade*power*(1.-smoothstep(38.*reach,140.*reach,-v.z));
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
        // Strings of bulbs overlap when you look down the line. Keep the glow soft.
        float halo=pow(max(0.,1.-d),2.7)*.42;
        gl_FragColor=vec4(light*(halo+core)+light*light*core*.45,1.);
      }
    `,
  });
  const mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;
  party.add(mesh);
  scene.add(party);
  const warm=new T.Color(color.window),cool=new T.Color(color.ice);
  return (t:number,enabled:boolean,finale=true,reach=1)=>{
    mat.uniforms.reach.value=reach;
    mat.uniforms.salute.value=finale?1:0;
    if(party.visible!==enabled) {
      party.visible=enabled;
      if(sky)sky.value=Number(enabled);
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
