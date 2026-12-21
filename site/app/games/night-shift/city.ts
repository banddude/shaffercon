import * as THREE from 'three';

// Vertex paint for the miniature city. No textures, external models or lights.
// Keep the set outside the rooftop even when the camera follows a corner.
const paint = {
  plum: 0x312957, dusk: 0x4a3869, violet: 0x665182, roof: 0x736394,
  tiles: 0x51517b, stone: 0x4e5980, cool: 0x334973, blue: 0x263b65,
  alley: 0x181c3c, shade: 0x1d284d, street: 0x282e50, stripe: 0x73709a,
  gold: 0xffbc68, lamp: 0xffe3a1, cream: 0xfff0ca, coral: 0xff7964,
  rose: 0xff5991, ice: 0x7ad9ff, steel: 0x4e8fc5, glass: 0x445e91,
  trunk: 0x382948, bark: 0x915270, leaf: 0x146576, leafEdge: 0x32b9a6,
  canopy: 0x163e59, ridge: 0x554177, mountains: 0x775386, moon: 0xffe3be,
  night: 0x352f60, brake: 0xff474f,
};

type XYZ = [number, number, number];
const TAU = Math.PI * 2;

// Group surfaces by animation instead of drawing hundreds of individual panes.
class Batch {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  color = new THREE.Color();

  face(a: XYZ, b: XYZ, c: XYZ, d: XYZ | null, tint: number, brightness = 1) {
    const n = this.positions.length / 3;
    this.color.setHex(tint).multiplyScalar(brightness);
    this.positions.push(...a, ...b, ...c);
    if (d) this.positions.push(...d);
    for (let i = 0; i < (d ? 4 : 3); i++) {
      this.colors.push(this.color.r, this.color.g, this.color.b);
    }
    this.indices.push(n, n+1, n+2);
    if (d) this.indices.push(n, n+2, n+3);
  }

  pane(x: number, y: number, z: number, w: number, h: number, off: number,
       tint: number, side = false) {
    const a = w / 2;
    const b = h / 2;
    if (side) {
      this.face([x+off,y-b,z-a],[x+off,y+b,z-a],[x+off,y+b,z+a],[x+off,y-b,z+a],tint);
    } else {
      this.face([x-a,y-b,z+off],[x+a,y-b,z+off],[x+a,y+b,z+off],[x-a,y+b,z+off],tint);
    }
  }

  box(x: number, y: number, z: number, width: number, height: number, depth: number,
      tint: number, top = tint) {
    const a=x-width/2, b=x+width/2, l=z-depth/2, r=z+depth/2, t=y+height;
    this.face([a,t,l],[b,t,l],[b,t,r],[a,t,r],top,1.17);
    this.pane(x,y+height/2,r,width,height,0,tint);
    this.face([a,y,l],[b,y,l],[b,t,l],[a,t,l],tint,.62);
    this.face([a,y,l],[a,y,r],[a,t,r],[a,t,l],tint,.73);
    this.face([b,y,l],[b,y,r],[b,t,r],[b,t,l],tint,.46);
  }

  mesh(name: string) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions,3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors,3));
    geometry.setIndex(this.indices);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide, vertexColors: true, toneMapped: false,
    }));
    mesh.name = name;
    return mesh;
  }
}

export function makeCity(scene: THREE.Scene, seed: number) {
  const group=new THREE.Group();
  let state = (seed | 0) ^ 0x64a92b7f;
  const random = () => {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const pick = (colors: number[]) => colors[Math.floor(random()*colors.length)];
  const block = new Batch(), power = new Batch(), beacon = new Batch(), sky = new Batch();
  const c = paint, street = -6.8;
  const powerCut: number[] = [];
  const district = Math.abs(seed|0)%5;
  // Silver Lake, Echo Park, Arts District, Hollywood and Downtown.
  const marquee = ['LAKE','ECHO','ARTS','STAR','DTLA'][district];
  const accent = [c.ice,c.leafEdge,c.coral,c.rose,c.gold][district];
  const frontColors = [
    [c.cool,c.blue,c.tiles,c.stone,c.dusk],
    [c.cool,c.stone,c.canopy,c.blue,c.shade],
    [c.plum,c.bark,c.tiles,c.dusk,c.blue],
    [c.dusk,c.violet,c.plum,c.tiles,c.stone],
    [c.blue,c.stone,c.cool,c.shade,c.plum],
  ][district];
  const rooms = [c.lamp,c.gold,c.cream,c.ice,c.steel,accent];
  const roofColors = [c.violet,c.roof,c.tiles,c.stone];
  const ground = (x: number,z: number,w: number,d: number,y: number,col: number) =>
    block.face([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col);

  // Painted depth layers beyond the street. Both the moon and the stars are
  // in world space so they move naturally during an orbit or camera cut.
  for (let i=0; i<160; ++i) {
    const x = random()*146-73, y = random()*44+4, r = .059 + random()**4*.16;
    sky.pane(x,y,-65,r,r,0,i%4 ? c.moon : c.ice);
    if (i%15===0) sky.pane(x,y,-65,r*.45,r*3,0,c.cream);
  }
  const moonX = district===4 ? -32 : -17;
  const moonY = district===4 ? 16 : 13;
  const skyColor = scene.background instanceof THREE.Color ? scene.background : new THREE.Color(c.night);
  const halo = [.1,.054,.022,.008].map(level=>skyColor.clone().lerp(new THREE.Color(c.moon),level).getHex());
  for (let j=0; j<36; j++) {
    const a=j*TAU/36, b=(j+1)*TAU/36;
    const disc = (angle: number,r=4.4): XYZ => [moonX+Math.cos(angle)*r,moonY+Math.sin(angle)*r,-61];
    sky.face([moonX,moonY,-61],disc(a),disc(b),null,c.moon);
    for (let k=0;k<halo.length;k++) {
      const r=4.4+k*.82;
      sky.face(disc(a,r),disc(b,r),disc(b,r+.82),disc(a,r+.82),halo[k]);
    }
  }
  for (let layer=0; layer<2; layer++) {
    const z = -53+layer*10;
    const peak = (x: number) => 3.6-layer*2+Math.sin(x*.125+layer)*1.6+
      Math.sin(x*.33+layer)*.55+Math.min(Math.abs(x/10),3);
    let prev = peak(-72);
    for (let x=-72; x<72; x+=3) {
      const h=peak(x+3)+random()*.9;
      sky.face([x,prev,z],[x+3,h,z],[x+3,-10,z],[x,-10,z],layer ? c.ridge:c.mountains);
      if (layer) {
        for(let k=0;k<3;k++) sky.pane(x+random()*2.8,Math.min(prev,h)-.3-random()*2,z+.02,.14,.08,0,c.gold);
      }
      prev=h;
    }
  }

  // A divided boulevard. Two side lanes leave the play area entirely clear.
  ground(0,-30,120,43,street,c.alley);
  ground(0,21,120,25,street,c.alley);
  ground(0,-20,105,5,street+.015,c.street);
  for (let s=-1; s<=1; s+=2) {
    ground(32*s,0,41,17,street,c.alley);
    ground(18*s,2,4.8,36,street+.015,c.street);
    for (let z=-15;z<15;z+=2.6) ground(18*s,z,.055,1.28,street+.03,c.stripe);
    for (let i=-4;i<5;i++) ground(18*s+i*.43,-17.2,.24,1.1,street+.032,c.stripe);
    ground(0,-20+2.24*s,97,.12,street+.03,c.tiles);
  }
  for (let x=-41;x<41;x+=2.7) ground(x,-20,1.1,.06,street+.036,c.stripe);

  function building(x:number,z:number,w:number,d:number,h:number,far=false) {
    const tint = pick(frontColors), top = pick(roofColors);
    const front = z+d/2, side = x + (x < 0 ? 1 : -1) * (w/2+.016);
    block.box(x,street,z,w,h-street,d,tint,top);
    block.box(x,h-.13,z,w+.13,.15,d+.13,c.shade,top);
    const floors = Math.min(10,Math.floor((h-street)/1.1));
    const pitch = far ? 1.05:.86;
    const cols = Math.floor(w/pitch), rows = Math.floor(d/pitch);
    const glass = random()>.62;
    const signature = pick(rooms);
    for (let floor=0;floor<floors;floor++) {
      const y = h-.75-floor*1.1;
      const lamp = () => random()<.6 ? signature : pick(rooms);
      const width = glass ? .77:.43, height = glass ? .32:.56;
      if (glass) block.pane(x,y,front,w-.32,.48,.009,c.shade);
      for (let k=0; k<cols; k++) {
        const dark = random()<.29;
        const windows = !dark && random()<.43 ? power:block;
        if (windows===power) block.pane(x+(k-(cols-1)/2)*pitch,y,front,width,height,.016,c.shade);
        windows.pane(x+(k-(cols-1)/2)*pitch,y,front,width,height,.023,dark ? c.glass : lamp());
      }
      if (!far) for (let k=0;k<rows;k++) {
        const lit = random()>.45;
        (lit && random()<.52 ? power:block).pane(side,y,z+(k-(rows-1)/2)*pitch,width,height,0,lit ? lamp() : c.shade,true);
      }
    }
    const vent = x+w*.18;
    block.box(vent,h+.02,z-.44,w*.4,.48,d*.27,c.shade,top);
    if (far) {
      if(random()<.45) {
        block.box(vent,h+.48,z-.44,.065,1.2,.065,c.steel);
        beacon.box(vent,h+1.68,z-.44,.14,.14,.14,c.brake);
      }
    } else {
      for (let i=0;i<4;i++) block.pane(vent,h+.1+i*.091,z-.44+d*.135,w*.29,.043,.01,c.glass);
      block.box(x-w*.31,h+.02,z+.28,.54,.23,.6,c.plum,c.stone);
      block.box(x,h+.03,front-.05,w+.07,.1,.16,c.stone,c.roof);
      block.box(x,h+.03,z-d/2+.05,w+.07,.1,.16,c.stone,c.roof);
      if (random()<.66) {
        const neon=pick([c.coral,c.ice,c.rose,c.gold]);
        block.pane(x,h-.22,front,w-.28,.065,.025,neon);
        block.pane(side,h-.22,z,d-.3,.065,0,neon,true);
      }
    }
  }

  // The string lights turn on gradually as the player brings the block back.
  // Store each bulb's final index to avoid partially drawing it.
  const garland=new Batch();
  for(const x of [-3.35,4.23]) {
    block.box(x,street,-10.65,.112,9.57,.112,c.trunk,c.roof);
    block.box(x,2.46,-10.65,.32,.1,.15,c.bark,c.roof);
    for(const off of [-.102,.102]) block.box(x+off,2.56,-10.65,.068,.145,.074,c.ice);
  }
  const position=(t:number,dy:number):XYZ=>[-3.35+7.58*t,2.6+dy-3.56*t*(1-t),-10.65];
  for(let i=0;i<24;i++) {
    const t=i/24, next=(i+1)/24;
    block.face(position(t,0),position(t,.048),position(next,.048),position(next,0),c.alley);
    if (i%2===1) {
      const [x,y,z]=position(t,0);
      block.box(x-.021,y-.14,z,.047,.16,.04,c.trunk);
      block.box(x-.021,y-.23,z,.148,.14,.127,c.bark);
      garland.box(x-.021,y-.23,z,.155,.145,.14,i%4===1?c.cream:c.gold);
      powerCut.push(garland.indices.length);
    }
  }
  for(let x=-46;x<46;) {
    const w=2.2+random()*3.2;
    const h = 1.2 + random()**2*[4,5,5,6,9][district] + (Math.abs(x)<13 ? [0,1,1,1,4][district] : 0);
    building(x+w*.5,-34-random()*4,w,4,h,true);
    x+=w+.41;
  }
  for(let x=-38;x<38;) {
    const w=3.5+random()*3.1;
    building(x+w*.5,-25.5,w,4.8, .3+random()*[2.6,3.4,3.8,3.6,5.5][district],true);
    x+=w+.42;
  }

  // Nearby Art Deco apartment blocks, roofline neon and a water tank on stilts.
  for(const s of [-1,1]) {
    for(let r=0;r<7;r++) {
      building(s*(23.6+random()),-15+r*5.4,5.5,4.8,(-.6+random()*4)-Math.max(r-2,0)*.96);
    }
    for(let r=0;r<5;r++) {
      const x=s*13.65, z=-14.8+r*6.3;
      const height=-2.8+random()*1.3;
      building(x,z,3.8,5.4,height);
      const plant=(cx:number,cz:number) => {
        block.box(cx,height+.03,cz,1.18,.28,1.12,c.plum,c.violet);
        block.box(cx,height+.31,cz,1.26,.095,1.21,c.violet,c.roof);
        block.box(cx,height+.41,cz,1.03,.045,.96,c.alley);
        block.box(cx+.22,height+.46,cz-.27,.44,.24,.46,c.canopy,c.leaf);
        block.box(cx-.31,height+.46,cz+.14,.31,.16,.46,c.canopy,c.leaf);
      };
      if(r===2) plant(s*13.32,-4.2);
      if(r===3) plant(s*13.42,3.6);
      if(r===4) plant(s*13.25,8.6);
    }
    for(let r=0;r<3;r++) building(s*(2.1+r*4.1),12.4,3.7,5.7,-4.5+random()*.7);
  }
  building(-7.3,-14.25,6.6,5.5,.23);
  building(-1.67,-15.6,3.6,3.25,-1.6);
  building(3.25,-14.7,5.3,4.25,-1.15);
  building(8.96,-14.4,4.6,4.8,.95);

  function tank(x:number,y:number,z:number) {
    for (let i=0;i<4;i++) {
      const angle=TAU*i/4+Math.PI/4;
      block.box(x+Math.cos(angle)*.77,y,z+Math.sin(angle)*.77,.082,.92,.082,c.shade);
    }
    for (let k=0;k<12;k++) {
      const a=k*TAU/12, b=(k+1)*TAU/12;
      const v=(angle:number,dy:number,r=1):XYZ=>[x+Math.cos(angle)*r,y+dy,z+Math.sin(angle)*r];
      const shade = .73+Math.cos(a+2.8)*.31;
      block.face(v(a,.85),v(b,.85),v(b,2.42),v(a,2.42),c.bark,shade);
      for(const ring of [.94,1.49,2.25])
        block.face(v(a,ring,1.02),v(b,ring,1.02),v(b,ring+.075,1.02),v(a,ring+.075,1.02),c.shade);
      block.face(v(a,2.42,1.1),v(b,2.42,1.1),[x,y+3.1,z],null,c.roof,shade);
    }
    beacon.box(x,y+3.1,z,.13,.13,.13,c.rose);
  }
  tank(8.1,1,-13.61);
  // The stepped edge, roof ladder and fluted stonework break up repeated
  // rectangular silhouettes on the block directly behind the player.
  for (const x of [6.73,6.97,10.95,11.19]) {
    block.box(x,-4,-11.93,.13,5.26,.17,c.stone,c.roof);
    block.box(x,1.26,-11.93,.14,.14,.17,c.ice);
  }
  for (const x of [-1.85,-1.29]) block.box(x,street,-13.85,.044,5.71,.045,c.shade);
  for (let k=0;k<14;k++) block.box(-1.57,-1.21-.36*k,-13.84,.58,.045,.05,c.shade,c.steel);
  for (let i=0;i<3;i++) {
    block.box(3.25,-1.14+i*.21,-12.61,2.6-i*.55,.22,.22,c.stone,c.roof);
    block.pane(3.25,-1.04+i*.21,-12.61,2.42-i*.55,.062,.121,c.ice);
  }

  // A hand-built sunset marquee in glowing strips above the corner motel.
  const signX=-7.5, signZ=-12.48;
  for(const side of [-1,1]) block.box(signX+side*1.41,.24,signZ,.095,.83,.12,c.alley);
  block.box(signX,.84,signZ,4.77,1.52,.23,c.night,accent);
  const dots: Record<string,string> = {
    A:'010101111101101', C:'111100100100111', D:'110101101101110',
    E:'111100110100111', H:'101101111101101', K:'101101110101101',
    L:'100100100100111', O:'111101101101111', R:'110101110101101',
    S:'111100111001111', T:'111010010010010',
  };
  for (let letter=0;letter<marquee.length;letter++) {
    const shape=dots[marquee[letter]];
    for(let i=0;i<shape.length;i++) if(shape[i]==='1') {
      const x=signX-.706+(letter*4+i%3)*.199;
      block.pane(x,2.025-Math.floor(i/3)*.211,signZ,.191,.193,.124,accent);
    }
  }
  for(let k=-3;k<=3;k++) {
    const len=Math.sqrt(1-(k/3.8)**2)*1.06;
    block.pane(signX-1.48,1.57+k*.158,signZ,len,.125,.124,k>0?c.lamp:k===0?c.gold:c.coral);
  }

  if (district===2) {
    // A geometric mural wraps the side of the Arts District warehouse.
    for (let i=0;i<7;i++) {
      const x=.72+i*.72;
      const z=-12.525;
      block.face([x,-4.23,z],[x+.72,-4.23,z],[x+.72,-1.57,z],null,
        [c.gold,c.rose,c.leaf,c.ice][i%4]);
    }
  }
  if (district===3 || district===4) {
    // Twin theatrical searchlights or the spire atop the downtown tower.
    if (district===3) {
      const sweep = new Batch();
      for (const d of [-1,1]) sweep.face([d*6,1,-30],[d*6.25,1,-30],
        [-d*10,23,-42],[-d*13,23,-42],c.ice);
      const beams=sweep.mesh('Premiere lights');
      beams.material.transparent=true;
      beams.material.opacity=.1;
      beams.material.depthWrite=false;
      group.add(beams);
    } else {
      for(let i=0;i<6;i++) {
        const w=3.75-.55*i;
        block.box(4.57,6+i*1.52,-37,w,1.56,w,c.blue,c.steel);
        block.pane(4.57,7.42+i*1.52,-37,w,.068,w/2+.02,c.gold);
      }
      block.box(4.57,15,-37,.06,2.54,.06,c.ice);
      beacon.box(4.57,17.5,-37,.13,.15,.13,c.brake);
    }
  }

  function palm(x:number,z:number,tip:number,scale:number) {
    const bend=(random()-.5)*.58;
    for(let n=0;n<6;n++) {
      const v=(theta:number,t:number):XYZ=>[
        x+bend*(1-t)**2+Math.sin(theta)*(.1+.1*(1-t)),
        street+(tip-street)*t,z+Math.cos(theta)*(.1+.1*(1-t))];
      const a=n*TAU/6,b=(n+1)*TAU/6;
      for(let j=0;j<4;j++) block.face(v(a,j/4),v(b,j/4),v(b,(j+1)/4),v(a,(j+1)/4),n===1?c.bark:c.trunk);
    }
    for(let n=0;n<13;n++) {
      const angle = TAU*n/13+random()*.15;
      const dx=Math.sin(angle),dz=Math.cos(angle);
      const length = (n%2===0 ? 1.77:1.22)*scale;
      const rise = (n%2===0 ? .51:1.14)*scale;
      const arc=(t:number,w:number):XYZ=>[
        x+length*t*dx+w*dz,
        tip+rise*(1-(t*1.87-1)**2)-t*t*.69*scale-Math.abs(w)*.54,
        z+length*t*dz-w*dx];
      for(let k=0;k<5;k++) {
        const start=k/5,end=(k+1)/5;
        const width = Math.sin(Math.PI*(start+.13))*.32*scale;
        for(const s of [-1,1]) {
          const endWidth=k===4 ? 0:width*.65;
          block.face(arc(start,0),arc(end,0),arc(end,endWidth*s),arc(start+.12,width*s),
            s>0 ? c.canopy : n%3===0 ? c.leafEdge : c.leaf);
        }
      }
    }
  }
  palm(-10.4,-10.45,2.23,1.02);
  palm(-4.2,-10.9,1.08,.83);
  palm(5.55,-10.45,1.67,1);
  palm(10.6,-10.45,2.48,1.09);
  for (const side of [-1,1]) {
    palm(side*13.32,-4.2,1.08,1.1);
    palm(side*13.42,3.6,.28,1.09);
    palm(side*13.25,8.6,-.88,1);
  }

  group.name='Los Angeles after dark';
  const lights=power.mesh('Power restoration');
  const festoon=garland.mesh('Cable lights');
  const signals=beacon.mesh('Aviation lights');
  const horizon=sky.mesh('Hills and night sky');
  horizon.material.fog=false;
  group.add(horizon,block.mesh('Buildings, palms and streets'),lights,signals,festoon);
  const cars = [-1,1].map(dir=>{
    const batch=new Batch();
    for(let i=0;i<7;i++) {
      const x=(i-3)*10.4, z=-20+dir*1.09, y=street+.05;
      batch.box(x,y,z,1.05,.27,.49,dir===1 ? c.steel:c.gold);
      batch.box(x-.06*dir,y+.27,z,.54,.16,.44,c.shade,c.tiles);
      for (const s of [-1,1]) {
        batch.box(x+.54*dir,y+.1,z+s*.15,.086,.094,.106,c.cream);
        batch.box(x-.54*dir,y+.1,z+s*.15,.069,.088,.113,c.brake);
      }
    }
    const mesh=batch.mesh('Boulevard traffic');
    group.add(mesh);
    return mesh;
  });
  scene.add(group);
  const total=lights.geometry.getIndex()!.count;
  lights.geometry.setDrawRange(0,0);
  festoon.geometry.setDrawRange(0,0);
  return {
    update(elapsed: number, dt: number, powered: number) {
      const lit=Math.min(1,Math.max(0,powered));
      lights.geometry.setDrawRange(0,Math.floor(lit*total/6)*6);
      const n=Math.round(lit*powerCut.length);
      festoon.geometry.setDrawRange(0,n ? powerCut[n-1] : 0);
      signals.material.color.setScalar(.45+.55*(.5+.5*Math.cos(elapsed*4.2))**5);
      cars.forEach((car,i)=>{
        const dir=i===0?-1:1;
        car.position.x += Math.min(.1,dt)*dir*(i===0 ? 2.6:2.2);
        if (Math.abs(car.position.x)>10.4) car.position.x-=dir*10.4;
      });
    },
  };
}
