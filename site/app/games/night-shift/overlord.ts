import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { paint as p } from './view';

const half = Math.PI / 2;
const mix = (a:number, b:number, f:number) => new T.Color(a).lerp(new T.Color(b),f).getHex();
const casing = mix(p.hot,p.edge,.56);
const copper = mix(p.gold,p.hot,.59);
const ash = mix(p.edge,p.violet,.22);

// Batch by rigid joint and illumination. Painted bolts, trim and louvers
// contribute vertices to their parent panel rather than separate draws.
class Batch {
  private vertices:number[] = [];
  private normals:number[] = [];
  private colors:number[] = [];
  shape(g:T.BufferGeometry, hue:number, x:number, y:number, z:number) {
    const col = new T.Color(hue);
    const pos = g.getAttribute('position'), normal = g.getAttribute('normal');
    for(let i=0;i<(g.index?.count ?? pos.count);i++){
      const j=g.index ? g.index.getX(i) : i;
      this.vertices.push(pos.getX(j)+x,pos.getY(j)+y,pos.getZ(j)+z);
      this.normals.push(normal.getX(j),normal.getY(j),normal.getZ(j));
      this.colors.push(col.r,col.g,col.b);
    }
    g.dispose();
  }
  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number, bevel=0, tilt=0){
    const g=bevel ? new RoundedBoxGeometry(w,h,d,1,bevel) : new T.BoxGeometry(w,h,d);
    this.shape(tilt?g.rotateZ(tilt):g,c,x,y,z);
  }
  drum(c:number,x:number,y:number,z:number,r:number,h:number,axis:'x'|'y'|'z'='z',segments=12) {
    const g=new T.CylinderGeometry(r,r,h,segments);
    if(axis==='z') g.rotateX(half);
    if(axis==='x') g.rotateZ(half);
    this.shape(g,c,x,y,z);
  }
  put(parent:T.Group,mat:T.Material) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    parent.add(new T.Mesh(geo,mat));
  }
}

function hinge(parent:T.Group,x=0,y=0,z=0){
  const joint=new T.Group();
  joint.position.set(x,y,z);
  parent.add(joint);
  return joint;
}

// Dynamic ribbons with white-hot centers. Each circuit has its own path
// but both hands and the crown share a single dynamic buffer and draw.
function discharges(parent:T.Group) {
  const steps=12, vertexCount=3*steps*12;
  const geo=new T.BufferGeometry();
  const xyz=new T.BufferAttribute(new Float32Array(vertexCount*3),3).setUsage(T.DynamicDrawUsage);
  const color=new T.BufferAttribute(new Float32Array(vertexCount*3),3);
  const ice=new T.Color(p.blue), glow=new T.Color(p.hemi);
  for(let i=0;i<vertexCount;i++){
    const c=i%12<6?ice:glow;
    color.setXYZ(i,c.r,c.g,c.b);
  }
  geo.setAttribute('position',xyz);
  geo.setAttribute('color',color);
  const ribbon=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  ribbon.frustumCulled=false;
  parent.add(ribbon);
  let cursor=0;
  const prev=new T.Vector3(), next=new T.Vector3();
  function arc(start:T.Vector3,end:T.Vector3,seed:number,bend:number,size:number){
    prev.copy(start);
    const dx=end.x-start.x,dy=end.y-start.y;
    const length=Math.max(.01,Math.hypot(dx,dy));
    const scale=1/length;
    for(let i=1;i<=steps;i++){
      const u=i/steps, envelope=Math.sin(u*Math.PI);
      next.lerpVectors(start,end,u);
      const jitter=(Math.sin(seed+i*21.7)+.7*Math.cos(seed*.8+i*4.3))*envelope;
      const offset=Math.min(.132,length*.065)*jitter;
      next.x-=dy*scale*offset;
      next.y+=envelope*bend+dx*scale*offset;
      for(let j=0;j<2;j++){
        const width=size*(j ? .017 : .052);
        const x=dy*scale*width,y=-dx*scale*width,z=j*.021;
        xyz.setXYZ(cursor++,prev.x+x,prev.y+y,prev.z+z);
        xyz.setXYZ(cursor++,prev.x-x,prev.y-y,prev.z+z);
        xyz.setXYZ(cursor++,next.x+x,next.y+y,next.z+z);
        xyz.setXYZ(cursor++,next.x+x,next.y+y,next.z+z);
        xyz.setXYZ(cursor++,prev.x-x,prev.y-y,prev.z+z);
        xyz.setXYZ(cursor++,next.x-x,next.y-y,next.z+z);
      }
      prev.copy(next);
    }
  }
  function commit(){
    geo.setDrawRange(0,cursor);
    xyz.needsUpdate=true;
    cursor=0;
  }
  return {arc,commit};
}

// All of the soft halos use one additive pass, with falloff baked at the
// vertices. They need no postprocessing targets or extra lights.
function halos(parent:T.Group) {
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,toneMapped:false});
  const pos:number[]=[], rgba:number[]=[];
  function halo(x:number,y:number,z:number,w:number,h:number,hue:number) {
    const c=new T.Color(hue);
    const g=new T.RingGeometry(0,1,16,4);
    const index=g.getIndex()!;
    const v=g.getAttribute('position');
    for(let i=0;i<index.count;i++){
      const j=index.getX(i);
      pos.push(x+v.getX(j)*w,y+v.getY(j)*h,z);
      const radius=Math.min(1,Math.hypot(v.getX(j),v.getY(j)));
      rgba.push(c.r,c.g,c.b,(1-radius)**2);
    }
    g.dispose();
  }
  for(const s of [-1,1]){
    halo(s*1.674,1.794,.221,.618,.776,p.gold);
    halo(s*.744,.384,1.09,.921,.446,p.hot);
  }
  halo(0,-.785,1.29,.7,.7,p.mint);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  parent.add(new T.Mesh(geo,mat));
  return mat;
}

export function overlord(){
  const root=new T.Group(), body=hinge(root);
  const panel=new Batch(), lamps=new Batch(), eyes=new Batch(), rotor=new Batch(), lens=new Batch();
  const metal=new T.MeshLambertMaterial({vertexColors:true});
  const light=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const warning=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const coreLight=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const scan=hinge(body,0,.395,.959);
  const wheel=hinge(body,0,-.785,1.008), heart=hinge(body,0,-.785,1.048);
  const power=discharges(body), haze=halos(body);

  // Massive laminated transformer core, recessed visor and a floating turbine.
  panel.box(p.edge,0,-.09,0,3.56,2.44,1.39,.28);
  panel.box(ash,0,.36,.475,3.25,1.36,.785,.225);
  panel.box(p.edge,0,.41,.805,2.985,.967,.217,.116);
  panel.box(casing,0,1.048,.118,3.21,.408,1.492,.137);
  panel.box(p.steel,0,1.244,.11,2.337,.19,1.026,.094);
  panel.box(p.edge,0,1.343,.121,1.806,.032,.838);
  for(let i=-3;i<=3;i++) panel.box(p.aluminum,.236*i,1.38,.12,.111,.056,.67);
  for(let j=-2;j<=2;j++) panel.box(p.aluminum,.126*j,.854,.94,.065,.197,.069);
  panel.box(p.steel,0,-1.277,0,2.419,.444,1.105,.15);
  panel.drum(p.edge,0,-1.52,0,.906,.23,'y',16);
  lamps.drum(p.hot,0,-1.664,0,.736,.105,'y',16);
  panel.drum(p.steel,0,-1.773,0,.562,.135,'y',16);
  lamps.drum(p.gold,0,-1.864,0,.408,.088,'y',16);
  const arms=[-1,1].map(side=>{
    const s=side;
    // Hood and narrow pupils. Their opposing angles keep the scowl legible
    // when the boss is only a few dozen pixels wide on a phone.
    panel.box(casing,s*.786,.829,.907,1.443,.232,.25,.067,s*.257);
    lamps.box(p.hot,s*.744,.384,.927,1.047,.337,.043,.018,s*.287);
    lamps.box(copper,s*.756,.397,.953,.855,.239,.022,.01,s*.287);
    eyes.box(p.white,s*.746,0,.026,.173,.216,.027,.012,s*.21);
    panel.box(p.steel,s*.835,-.029,.923,1.034,.113,.157,.048,-s*.192);
    panel.box(p.aluminum,s*1.526,.183,.586,.24,.964,.514,.08);
    panel.box(casing,s*1.368,-.707,.599,.523,1.026,.409,.089,-s*.182);
    panel.box(p.edge,s*1.139,-.748,.807,.757,.538,.114,.046);
    for(let k=0;k<4;k++) panel.box(p.gold,s*(.906+.141*k),-.754,.874,.072,.435,.035,0,-s*.315);
    panel.drum(p.aluminum,s*1.371,-1.157,.809,.077,.072,'z',6);
    panel.drum(p.edge,s*1.674,.982,-.105,.316,.313,'y');
    // High-voltage ceramic insulators and their live copper windings.
    panel.drum(copper,s*1.674,1.422,-.105,.138,.83,'y');
    for(let j=0;j<3;j++){
      panel.drum(p.aluminum,s*1.674,1.184+j*.206,-.105,.299,.101,'y');
      lamps.drum(p.gold,s*1.674,1.282+j*.206,-.105,.234,.084,'y');
    }
    panel.drum(p.steel,s*1.674,1.815,-.105,.222,.14,'y');
    lamps.shape(new T.IcosahedronGeometry(.159,1),p.white,s*1.674,1.937,-.105);
    // Shoulders carry the armatures and the long swinging forearms.
    const shoulder=hinge(body,s*1.989,.282,-.03);
    const upper=new Batch(), clamp=new Batch(), filaments=new Batch();
    panel.box(p.steel,s*1.91,.248,0,.941,1.315,1.184,.194);
    panel.box(casing,s*1.95,.638,.039,.904,.708,1.271,.13,s*.133);
    panel.drum(p.edge,s*1.951,.326,.61,.383,.224);
    panel.drum(p.aluminum,s*1.951,.326,.757,.296,.094,'z',8);
    panel.drum(ash,s*1.951,.326,.846,.198,.094,'z',8);
    lamps.drum(p.hot,s*1.951,.326,.911,.105,.058);
    upper.drum(p.edge,s*.598,0,0,.284,1.193,'x');
    upper.drum(copper,s*.621,0,0,.303,.543,'x');
    for(let j=0;j<3;j++) upper.drum(p.edge,s*(.416+.179*j),0,0,.328,.072,'x');
    upper.drum(p.steel,s*1.024,0,0,.403,.722);
    upper.drum(p.aluminum,s*1.024,0,.368,.29,.119,'z',8);
    upper.drum(p.edge,s*1.024,0,.443,.152,.066,'z',6);
    upper.put(shoulder,metal);

    const elbow=hinge(shoulder,s*1.024,0,0);
    clamp.drum(ash,0,-.435,0,.383,.86,'y');
    for(let j=0;j<3;j++) filaments.drum(p.hot,0,-.392-j*.167,0,.437,.087,'y');
    clamp.box(p.steel,0,-.952,.032,.94,.598,.89,.145);
    clamp.box(casing,0,-.988,.317,.955,.412,.397,.083);
    for(let j=-1;j<=1;j++) filaments.box(p.gold,.232*j,-.981,.523,.133,.275,.046,0,-.244);
    for(const tine of [-1,1]){
      clamp.box(p.edge,.309*tine,-1.319,.109,.227,.366,.466,.051,tine*.283);
      clamp.box(p.aluminum,.276*tine,-1.544,.129,.222,.442,.303,.049,-tine*.538);
      filaments.drum(p.white,.179*tine,-1.718,.129,.101,.156,'y',8);
    }
    clamp.put(elbow,metal);
    filaments.put(elbow,warning);
    return {s,shoulder,elbow,tip:new T.Vector3(),socket:new T.Vector3(s*1.429,-.285,.853)};
  });

  // Bright, independently pulsing target inside a spinning segmented rotor.
  panel.drum(p.edge,0,-.785,.765,.817,.342,'z',16);
  panel.drum(p.aluminum,0,-.785,.95,.728,.061,'z',16);
  panel.drum(p.edge,0,-.785,.985,.638,.057,'z',16);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    rotor.box(j%2?p.gold:p.hot,.545*Math.cos(a),.545*Math.sin(a),.027,.108,.278,.069,.023,a);
  }
  lens.drum(p.mint,0,0,0,.394,.127,'z',8);
  lens.drum(p.edge,0,0,.076,.304,.061,'z',8);
  lens.box(p.white,0,0,.116,.31,.31,.061,.016,Math.PI/4);
  panel.put(body,metal);
  lamps.put(body,warning);
  eyes.put(scan,light);
  rotor.put(wheel,light);
  lens.put(heart,coreLight);

  const a=new T.Vector3(-1.674,1.954,-.105),b=new T.Vector3(1.674,1.954,-.105);
  const red=new T.Color(p.hot), ice=new T.Color(p.mint);
  let spin=0;
  function animate(t:number,dt:number,remaining:number,charging:number,damage:number){
    const charge=T.MathUtils.clamp(charging,0,1), hit=T.MathUtils.clamp(damage,0,1);
    const rage=1-T.MathUtils.clamp(remaining,0,1);
    const pulse=.5+.5*Math.sin(9*t+charge*8);
    spin+=Math.min(.1,Math.max(0,dt))*(1.78+charge*10+rage*1.87);
    body.position.set(hit*.12*Math.sin(63*t),.116*Math.sin(2.6*t)+charge*.164,-.283*hit);
    body.rotation.set(-.286+.038*Math.cos(2*t)-.125*hit,.091*Math.sin(1.8*t)*(1-charge),.038*Math.sin(2.35*t)+.087*hit);
    scan.position.x=.184*Math.sin(t*2.12)*(1-charge);
    scan.scale.y=1+charge*.22-hit*.79;
    wheel.rotation.z=spin;
    heart.scale.setScalar(.933+pulse*.116+charge*.175+hit*.226);
    coreLight.color.copy(ice).lerp(red,charge*.78).multiplyScalar(1.6+hit*2);
    haze.opacity=.23+.072*pulse+.32*charge+.08*hit;
    warning.color.setScalar(.816+.147*pulse+charge*.91+hit*1.15);
    metal.emissive.copy(red).multiplyScalar(.077*charge+.72*hit);
    const bolt=Math.floor(t*16);
    power.arc(a,b,bolt,.267+.147*charge,.79+charge*.8);
    for(const arm of arms){
      const {s,shoulder,elbow,tip,socket}=arm;
      shoulder.rotation.z=s*(-.239+.148*Math.sin(t*2.14+s)+charge*.78-hit*.34);
      elbow.rotation.z=s*(.312+.178*Math.cos(t*2.64+s)-charge*.848);
      elbow.rotation.x=-.381-.132*Math.cos(t*2.08+s)-charge*.896;
      if(charge>.04 || hit>.1){
        elbow.updateMatrix();
        shoulder.updateMatrix();
        tip.set(0,-1.735,.129).applyMatrix4(elbow.matrix).applyMatrix4(shoulder.matrix);
        power.arc(socket,tip,bolt+21*s,-.313,.46+charge*1.26+hit*.63);
      }
    }
    power.commit();
  }
  animate(0,0,1,0,0);
  return {root,animate};
}
