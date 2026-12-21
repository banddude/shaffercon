import * as T from 'three';
import { lots, roads, parks, lakes, places, river, type Lot } from './cityMap';

// Baked vertex paint and one original, locally drawn sign atlas. None of this
// scenery needs a network asset, a shadow map, or a per-frame update.
const paint = {
  apricot:0xffa16c, orange:0xed6841, red:0xc04542, brick:0xaa4a3e, clay:0xc76648,
  rust:0x963c34, pink:0xeb8392, butter:0xffcd69, banana:0xffb643, honey:0xf99442,
  mint:0x74c7ac, cyan:0x46bbb7, teal:0x167c87, pine:0x205567, water:0x36b7be,
  aqua:0x88e4db, wave:0xc7ffef, ocean:0x307698, ice:0xa5dafa, blue:0x4e89bc,
  navy:0x233854, ink:0x182c41, petrol:0x254661, steel:0x526383, inkLight:0x39536a,
  glass:0x39758a, deepGlass:0x285774, oxide:0x627582, rooftop:0x83828d,
  pale:0xeedbc6, white:0xfff8e5, cream:0xffe0a3, pinkWall:0xf6b59e,
  mintWall:0xb4d8c6, shell:0xffce97, beige:0xebba8a, sand:0xe5ceae,
  asphalt:0x555771, shoulder:0x676982, curb:0xbdaaa5, walk:0xdfc9b5, path:0xf6d699,
  joint:0xd8bfa6, concrete:0xa3928e, metal:0x474b62, lilac:0xada2bd, violet:0x9678ad,
  wood:0x945e49, trunk:0x754636, bark:0xb17451, grass:0x93bd61, lawn:0xacc967,
  turf:0x79af66, fern:0x478b55, evergreen:0x19605e, leaf:0x438e59, lime:0x7fba54,
  sunleaf:0xafce4e, shadow:0x342842, cloud:0xfff4db, cloudEdge:0xffccb1,
  sky:0x58b9e3, sunset:0xffd4a8, haze:0xfba795, peak:0xd29894, ridge:0xb5818c,
  hills:0x8c7f8d, mountain:0xac8a8c, mesa:0xb69786, dirt:0xc0ad79,
};
const p=paint;
const TAU=Math.PI*2;
type Pt=[number,number,number];
type XZ=[number,number];



class PaintBuffer {
  xyz:number[]=[];rgb:number[]=[];indices:number[]=[];uv:number[]=[];
  color=new T.Color();
  parcel:number[]=[];
  tag(x:number,z:number,w:number,h:number) {
    const n=this.xyz.length/3;
    while(this.parcel.length<4*n)this.parcel.push(x,z,w,h);
  }
  pane(x:number,y:number,z:number,w:number,h:number,col:number) {
    this.face([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col);
  }
  face(a:Pt,b:Pt,c:Pt,d:Pt|null,col:number,shade=1) {
    const n=this.xyz.length/3;
    this.xyz.push(...a,...b,...c);
    if(d)this.xyz.push(...d);
    this.color.setHex(col);
    const r=this.color.r*shade;
    const g=this.color.g*shade;
    const bl=this.color.b*(.65*shade+.35);
    for(let j=0;j<(d?4:3);j++)this.rgb.push(r,g,bl);
    this.indices.push(n,n+1,n+2);
    if(d)this.indices.push(n,n+2,n+3);
  }
  tile(a:Pt,b:Pt,c:Pt,d:Pt,n:number,shade=1) {
    this.face(a,b,c,d,p.white,shade);
    const u=n%4*.25+.002, v=1-Math.floor(n/4)/16-.002;
    this.uv.push(u,v-.0585,u+.246,v-.0585,u+.246,v,u,v);
  }
  rect(x:number,y:number,z:number,w:number,d:number,col:number,shade=1) {
    this.face([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,shade);
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,col:number,top=col) {
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
    this.face([a,y,l],[a,y,r],[a,t,r],[a,t,l],col,1);
    this.face([b,y,l],[b,y,r],[b,t,r],[b,t,l],col,.61);
    this.face([a,y,l],[b,y,l],[b,t,l],[a,t,l],col,.9);
    this.face([a,y,r],[b,y,r],[b,t,r],[a,t,r],col,.79);
    this.rect(x,t,z,w,d,top,1.07);
  }
  disk(x:number,y:number,z:number,rx:number,rz:number,n:number,color:number) {
    let previous:Pt=[x+rx,y,z];
    for(let i=1;i<=n;i++) {
      const next:Pt=[x+Math.cos(i*TAU/n)*rx,y,z+Math.sin(i*TAU/n)*rz];
      this.face([x,y,z],previous,next,null,color);
      previous=next;
    }
  }
  cone(x:number,y:number,z:number,base:number,h:number,top:number,segments:number,col:number,cap=col) {
    for(let i=0;i<segments;i++) {
      const v=(j:number,r:number,t:number):Pt=>[x+Math.cos(TAU*j/segments)*r,t,z+Math.sin(TAU*j/segments)*r];
      const a=v(i,top,y+h),b=v(i+1,top,y+h);
      this.face(v(i,base,y),v(i+1,base,y),b,top?a:null,col,.82+.26*Math.cos((i+.5)*TAU/segments+2.3));
      if(top)this.face(a,b,[x,y+h,z],null,cap,1.14);
    }
  }
  geometry() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
    if(this.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    if(this.parcel.length)g.setAttribute('parcel',new T.Float32BufferAttribute(this.parcel,4));
    g.setIndex(this.indices);
    g.computeBoundingSphere();
    return g;
  }
}

function sunset(group:T.Group) {
  // Pin the sky to the camera, so even at the edge of town the sun is distant.
  const sky = new T.Mesh(new T.SphereGeometry(339,36,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,toneMapped:false,
    uniforms:{
      horizon:{value:new T.Color(p.sunset)},zenith:{value:new T.Color(p.sky)},
      solar:{value:new T.Color(p.cream)},cloud:{value:new T.Color(p.cloud)},
    },
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 horizon,zenith,solar,cloud;
      void main(){
        vec3 d=normalize(ray);
        float altitude=smoothstep(-.02,.61,d.y);
        vec3 sky=mix(horizon,zenith,pow(altitude,.53));
        float r=distance(d,normalize(vec3(-.52,.287,-1.)));
        sky+=solar*(.29*exp(-r*4.)+.22*exp(-r*14.));
        sky=mix(sky,cloud,1.-smoothstep(.053,.057,r));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }
    `,
  }));
  sky.name='Golden hour';sky.frustumCulled=false;sky.renderOrder=-50;
  group.add(sky);
}

function hills(b:PaintBuffer,random:()=>number) {
  // Staggered, faceted mountain ridges outside the block grid.
  for(let layer=0;layer<3;layer++) {
    const n=96, radius=239-layer*32;
    const ring:Pt[]=[], foot:Pt[]=[];
    for(let i=0;i<n;i++) {
      const a=TAU*(i+layer*.5)/n;
      const r=radius+random()*9;
      const north=Math.max(0,-Math.sin(a));
      const y=6+(2-layer)*4+north*(17+(2-layer)*5)+Math.sin(a*5)*3+Math.cos(a*13)*4+random()*7;
      ring.push([r*Math.cos(a),y,r*Math.sin(a)]);
      foot.push([(r-19)*Math.cos(a),-3,(r-19)*Math.sin(a)]);
    }
    for(let i=0;i<n;i++) {
      const j=(i+1)%n,k=[p.peak,p.ridge,p.hills][layer];
      b.face(foot[i],ring[i],ring[j],null,k,.86+random()*.34);
      b.face(foot[i],ring[j],foot[j],null,k,.73+random()*.25);
    }
  }
  for(let i=0;i<30;i++) {
    const a=i*TAU/30;
    const x=204*Math.cos(a),z=204*Math.sin(a), y=35+random()*34;
    const w=10+random()*31;
    const v=(u:number,h:number):Pt=>[x+Math.sin(a)*w*u,y+h,z-Math.cos(a)*w*u];
    b.face(v(-1.07,0),v(1,0),v(.64,1.3),v(-.62,1.3),p.cloudEdge);
    b.face(v(-.74,1.3),v(.75,1.3),v(.35,3.8),v(-.5,3.8),p.cloud);
    b.face(v(-.5,3.8),v(.2,3.8),v(.1,5.6),v(-.21,5.6),p.cloud);
  }
  // Freestanding, hand-built letters across a rocky western ridge.
  b.cone(-92,-1,-151,38,21,29,12,p.hills,p.dirt);
  b.cone(-92,19.98,-151,29,4,24,12,p.mesa,p.dirt);
  const glyphs:Record<string,string>={
    L:'100100100100111',O:'111101101101111',S:'111100111001111',
    A:'010101111101101',N:'1000111001101011001110001',G:'111100101101111',E:'111100110100111',
  };
  let left=-111;
  for(const letter of 'LOS ANGELES') {
    if(letter===' '){left+=1.9;continue;}
    const cells=glyphs[letter],width=cells.length/5;
    for(let j=0;j<cells.length;j++) if(cells[j]==='1') {
      const x=left+(j%width)*.81, z=-130.5-(x+92)**2*.023;
      b.box(x,24+(4-Math.floor(j/width))*.98,z,.826,1,.31,p.white);
    }
    left+=.81*(width+1.22);
  }
  // The radio towers mark the ridge north of the park.
  for(const x of [-67,-61,-56]) {
    const h=x===-61?23:14;
    for(let j=0;j<8;j++) {
      const w=(8-j)*.16;
      b.box(x,26+h*j/8,-154,w,h/8,w,j%2?p.white:p.red);
      if(j===5||j===6)b.box(x,26+h*j/8,-154,w*4,.35,.48,p.steel);
    }
    b.box(x,26+h,-154,.41,.66,.41,p.banana);
  }
}

const shops=['LUNA','GROVE','TACOS','MESA','SODA','PALMA','VINYL','SOL','FRESH','SUNSET','FLOWERS','MARKET'];
const art=[p.orange,p.teal,p.blue,p.red,p.pine,p.ocean,p.brick,p.pink];

// Keep all hand-lettered shopfronts and street names in one texture.
function signAtlas() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d')!;
  const css=(n:number)=>'rgb('+[n>>16,n>>8&255,n&255].join(',')+')';
  const names=[...roads.map(r=>r.name),...shops];
  names.forEach((name,i)=>{
    const road=i<roads.length;
    const bg=road?p.ocean:art[i%art.length];
    ctx.save();
    ctx.translate(i%4*512,Math.floor(i/4)*128);
    ctx.fillStyle=css(bg);ctx.fillRect(0,0,512,128);
    ctx.strokeStyle=css(p.white);ctx.lineWidth=4;
    ctx.strokeRect(12,10,488,108);
    ctx.fillStyle=css(p.white);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 '+(road?71:84)+'px Arial, sans-serif';
    ctx.fillText(name,256,68,453);
    ctx.restore();
  });
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

type Lane={ ax:number;az:number;len:number;dx:number;dz:number;half:number;road:number };
function frame(line:XZ[],width:number,index:number) {
  return line.slice(1).map(([x,z],i)=>{
    const [ax,az]=line[i], len=Math.hypot(x-ax,z-az);
    return {ax,az,len,dx:(x-ax)/len,dz:(z-az)/len,half:width/2,road:index};
  });
}
function at(l:Lane,u:number,v:number,y:number):Pt {
  return [l.ax+l.dx*u-l.dz*v,y,l.az+l.dz*u+l.dx*v];
}
function band(b:PaintBuffer,l:Lane,u:number,end:number,v:number,wide:number,y:number,color:number) {
  b.face(at(l,u,v,y),at(l,end,v,y),at(l,end,v+wide,y),at(l,u,v+wide,y),color);
}
function clearance(x:number,z:number,l:Lane) {
  const t=Math.max(0,Math.min(l.len,(x-l.ax)*l.dx+(z-l.az)*l.dz));
  return Math.hypot(x-l.ax-t*l.dx,z-l.az-t*l.dz)-l.half;
}
function postSign(b:PaintBuffer,signs:PaintBuffer,l:Lane,u:number,v:number,tile:number) {
  const [x,,z]=at(l,u,v,0);
  b.box(x,-.08,z,.105,2.57,.105,p.metal);
  b.box(x,-.08,z,.22,.23,.22,p.oxide);
  const span=1.59;
  for(const s of [-1,1]) {
    const tip=(left:number,y:number)=>at(l,u+left*s,v+.047*s,y);
    signs.tile(tip(-span,2.45),tip(span,2.45),tip(span,3.23),tip(-span,3.23),tile,s===1?1:.9);
  }
  b.box(x,3.225,z,.19,.11,.19,p.oxide);
}

function palms(b:PaintBuffer,x:number,z:number,h:number,rand:()=>number) {
  const angle=rand()*TAU, lean=(.16+rand()*.44);
  const vx=Math.cos(angle)*lean,vz=Math.sin(angle)*lean;
  const size=h>.8 ? Math.min(1.32,h/6):1;
  for(let side=0;side<6;side++){
    const limb=(i:number,t:number):Pt=>{
      const r=.095+.095*(1-t);
      return [x+Math.sin(i*TAU/6)*r+vx*t*t,-.08+h*t,z+Math.cos(i*TAU/6)*r+vz*t*t];
    };
    for(let i=0;i<3;i++)b.face(limb(side,i/3),limb(side+1,i/3),limb(side+1,(i+1)/3),limb(side,(i+1)/3),
      side>2?p.bark:p.trunk,.84+.12*i);
  }
  const cx=x+vx,cz=z+vz;
  b.cone(cx,h-.94,cz,.31,.83,.163,6,p.wood);
  for(let i=0;i<11;i++) {
    const a=TAU*i/11+angle;
    const dx=Math.cos(a),dz=Math.sin(a);
    const length=(i%2 ? 1.68:2.16)*size;
    const arc=(t:number,s:number):Pt=>[
      cx+dx*length*t+dz*s,
      h+size*((i%2?1.39:.75)*Math.sin(t*Math.PI*.91)-t*t*1.18)-Math.abs(s)*.72,
      cz+dz*length*t-dx*s];
    for(let k=0;k<3;k++) {
      const t=k/3,v=(k+1)/3;
      const w= Math.sin((t+.12)*Math.PI)*.5*size;
      const c=i%2?p.leaf:p.evergreen;
      for(const side of [-1,1]) {
        const col=side===1 ? c : i%2 ? p.lime : p.fern;
        b.face(arc(t,0),arc(v,0),arc(t+.27,w*.6*side),arc(t+.11,w*side),col);
      }
    }
  }
}

function shadeTree(b:PaintBuffer,x:number,z:number,h:number) {
  const canopy=h*.39;
  b.cone(x,-.08,z,.21,h*.63,.11,5,p.trunk);
  for(let i=0;i<3;i++) {
    const cx=x+canopy*.49*Math.cos(TAU*i/3),cz=z+canopy*.49*Math.sin(TAU*i/3);
    const r=canopy*(.86-i*.08);
    const y=h*.56+i*.21;
    b.cone(cx,y,cz,r*.49,r*.46,r,6,p.fern);
    b.cone(cx,y+r*.46,cz,r,r*.71,r*.48,6,i===1?p.lime:p.grass,p.sunleaf);
  }
}

function streetLamp(b:PaintBuffer,l:Lane,u:number,v:number) {
  const [x,,z]=at(l,u,v,0), s=Math.sign(v);
  b.box(x,-.08,z,.095,4.12,.095,p.metal);
  b.box(x,-.08,z,.24,.48,.24,p.oxide);
  const corner=at(l,u,v-s*.9,4);
  b.box((corner[0]+x)/2,3.95,(corner[2]+z)/2,Math.abs(x-corner[0])+.1,.095,Math.abs(z-corner[2])+.095,p.metal);
  b.box(corner[0],3.87,corner[2],.37,.17,.53,p.steel);
  b.rect(corner[0],3.864,corner[2],.32,.47,p.white);
}

function building(b:PaintBuffer,signs:PaintBuffer,l:Lot,rand:()=>number) {
  const {x,z,w,d,h,style}=l;
  const tall=h>9;
  const shop=!tall && (style===0||style===2||style===5);
  const tile=rand()>.5?p.clay:p.brick;
  const masonry=[p.shell,p.white,p.pinkWall,p.mintWall,p.pale,p.cream][style%6];
  const roof=style%2?p.rooftop:p.pale;
  const store=Math.floor(rand()*shops.length);
  const brand=art[(store+roads.length)%art.length];
  const body=tall ? [p.blue,p.oxide,p.glass,p.deepGlass][style%4] : masonry;
  const pitched=!shop && !tall && style!==3;
  const height=pitched?h-.73:h;
  b.box(x,-.08,z,w,height+.08,d,body,roof);
  if(!pitched) {
    b.box(x,height-.24,z,w+.09,.26,d+.09,tall?p.steel:p.white,roof);
    b.box(x+w*.12,height+.02,z-d*.15,w*.33,.55,d*.29,p.oxide,p.pale);
    for(let i=0;i<3;i++) b.box(x+w*.12,height+.1+i*.12,z-.003*d,w*.28,.05,.055,p.inkLight);
    if(tall)b.box(x, height+.02,z,w*.61,1.03,d*.39,p.steel,p.pale);
  } else {
    for(const dir of [-1,1]) {
      const xl=x+dir*w/2;
      b.face([xl,height,z-d/2],[xl,height,z+d/2],[xl,h,z],null,masonry,dir<0?1:.63);
      const edge=z+dir*(d*.5+.13);
      b.face([x-w*.5-.13,height,edge],[x+w*.5+.13,height,edge],[x+w*.5+.13,h,z],[x-w*.5-.13,h,z],tile,dir===1?.91:1.16);
      for(let k=1;k<w/.34;k++) {
        const xx=x-w/2+k*.34;
        b.face([xx,height+.015,edge],[xx+.04,height+.015,edge],[xx+.04,h+.015,z],[xx,h+.015,z],p.rust);
      }
    }
    b.box(x,h-.01,z,w+.3,.11,.17,p.clay);
    b.box(x-w*.24,h-.65,z+d*.15,.41,1.1,.54,p.pinkWall,p.red);
  }

  for(let side=0;side<4;side++) {
    const width=side%2 ? d : w, depth=side%2 ? w : d;
    const dx=[1,0,-1,0][side],dz=[0,-1,0,1][side];
    const loc=(u:number,y:number,out:number):Pt=>[
      x+dx*u-dz*(depth/2+out), y, z+dz*u+dx*(depth/2+out)];
    const shade=[.88,.69,1,1.06][side];
    const panel=(u:number,y:number,ww:number,hh:number,out:number,col:number)=>{
      b.face(loc(u-ww/2,y,out),loc(u+ww/2,y,out),loc(u+ww/2,y+hh,out),loc(u-ww/2,y+hh,out),col,shade);
    };
    const floors=Math.max(1,Math.floor((height+.35)/2.62));
    const step=height/floors;
    const cols=Math.max(2,Math.round(width/(tall?1.44:1.9)));
    const pitch=width/cols;
    const cafe=shop && side%2===0;
    const doorway=Math.floor(cols/2);
    if(!tall)panel(0,0,width,.26,.012,style===3?p.teal:p.concrete);
    for(let j=0;j<floors;j++) {
      const y=j*step;
      if(tall && j%2===1)panel(0,y-.12,width,.17,.022,p.pale);
      for(let k=0;k<cols;k++) {
        const u=pitch*(k-(cols-1)/2);
        if(!j && !side && k===doorway) {
          panel(u,.02,1.14,1.99,.034,p.white);
          panel(u,.02,1.01,1.9,.05,shop?p.pine:tile);
          panel(u,1.07,.72,.74,.065,p.deepGlass);
          panel(u+.34,.86,.073,.23,.075,p.butter);
          continue;
        }
        const storeFront=cafe && j===0;
        const ww=pitch*(storeFront?.93:tall?.87:.67);
        const bottom=y+(storeFront?.31:tall?.22:.74),hh=(storeFront ? Math.min(1.56,step-.84) : tall ? step-.48 : Math.min(step-1.18,1.31));
        const glass=rand()<.16 ? p.deepGlass : rand()<.17 ? p.steel : p.glass;
        panel(u,bottom-.059,ww+.12,hh+.121,.025,tall?p.inkLight:p.white);
        panel(u,bottom,ww,hh,.035,glass);
        const left=u-ww*.5,right=u+ww*.5;
        b.face(loc(left,bottom+hh*.73,.043),loc(right,bottom+hh*.44,.043),
          loc(right,bottom+hh,.043),loc(left,bottom+hh,.043),glass===p.steel?p.lilac:p.blue,shade);
        if(!tall) {
          panel(u,bottom,.061,hh,.05,shop?p.pine:p.pale);
          panel(u,bottom+hh*.65,ww,.042,.054,shop?p.pine:p.pale);
          panel(u,bottom-.06,ww+.18,.075,.076,p.concrete);
        }
      }
    }
    if(cafe) {
      const top=Math.min(2.28,height-.51);
      for(let k=0;k<cols*3;k++) {
        const a=-width/2+k*width/(cols*3),end=a+width/(cols*3);
        const color=k%2?p.white:brand;
        b.face(loc(a,top,.09),loc(end,top,.09),loc(end,top-.22,.55),loc(a,top-.22,.55),color);
        b.face(loc(a,top-.22,.55),loc(end,top-.22,.55),loc(end,top-.36,.55),loc(a,top-.36,.55),color,shade);
      }
      const signY=height+.04, span=Math.min(1.93,width*.31);
      panel(0,signY-.16,span*2+.21,1.06,.07,p.inkLight);
      signs.tile(loc(-span,signY-.09,.08),loc(span,signY-.09,.08),loc(span,signY+.82,.08),loc(-span,signY+.82,.08),roads.length+store);
    }
  }
}

function sceneryMaterial(focus:T.Vector2,map?:T.Texture) {
  // Dissolve only scenery intersecting the sightline from the chase camera.
  // An ordered screen door retains correct depth ordering through several lots.
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:map||null});
  m.onBeforeCompile=shader=>{
    shader.uniforms.roofFocus={ value:focus };
    shader.vertexShader=`
      attribute vec4 parcel;
      uniform vec2 roofFocus;
      varying float cutaway;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 delta=parcel.xy-roofFocus;
      float width=abs(delta.x)-parcel.z;
      float intercept=parcel.w-delta.y*.8;
      cutaway=(1.-smoothstep(.64,1.62,width))*(1.-smoothstep(21.,24.,delta.y))
        *smoothstep(-.5,.12,intercept)*step(.04,delta.y);
    `);
    shader.fragmentShader='varying float cutaway;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if (cutaway>.01) {
        vec2 g=floor(gl_FragCoord.xy);
        float pattern=fract(g.x*.25+g.y*.5625);
        if(pattern < cutaway) discard;
      }
    `);
  };
  m.customProgramCacheKey=()=> 'street-cutaway';
  return m;
}

export function streets(scene:T.Scene) {
  let state = 6381;
  function rand() {
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  const group=new T.Group();
  group.name='Los Angeles streets';
  const focus=new T.Vector2(0,0);
  const ground=new PaintBuffer(), far=new PaintBuffer();
  const pavements=Array.from({length:9},()=>new PaintBuffer());
  const signs=new PaintBuffer(), shadows=new PaintBuffer(), posts=new PaintBuffer();
  const chunks=new Map<number,PaintBuffer>();
  function chunk(x:number,z:number) {
    const id=Math.floor((x+120)/48)+Math.floor((z+100)/50)*10;
    if(!chunks.has(id))chunks.set(id,new PaintBuffer());
    return chunks.get(id)!;
  }
  const solid=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  function draw(b:PaintBuffer,mat:T.Material,name:string) {
    if(!b.xyz.length)return;
    const m=new T.Mesh(b.geometry(),mat);
    m.name=name;group.add(m);
  }
  sunset(group);
  hills(far,rand);
  const streetLines=roads.flatMap((road,i)=>frame(road.points,road.width,i));
  const channel=frame(river,7,-1);
  const streetDistance=(x:number,z:number,except=-1)=>{
    let d=Infinity;
    for(const l of streetLines)if(l.road!==except)d=Math.min(d,clearance(x,z,l));
    return d;
  };
  const onWater=(x:number,z:number,safe=0)=>
    lakes.some(l=>Math.hypot((x-l.x)/(l.rx+safe),(z-l.z)/(l.rz+safe))<1)||
    channel.some(l=>clearance(x,z,l)<safe);
  const busy:XZ[]=[];
  function free(x:number,z:number,r=.8) {
    return Math.abs(x)<119 && Math.abs(z)<99 && !onWater(x,z,r) &&
      !places.some(h=>Math.abs(x-h.x)<7.4+r && Math.abs(z-h.z-1.6)<7.6+r) &&
      !lots.some(l=>Math.abs(x-l.x)<l.w*.5+r&&Math.abs(z-l.z)<l.d*.5+r) &&
      !busy.some(([a,b])=>(a-x)**2+(b-z)**2<(1.74+r)**2);
  }
  function tree(x:number,z:number,tall:boolean) {
    const b=chunk(x,z);
    const h=tall?5.9+rand()*3.47:3.1+rand()*2.19;
    if(tall)palms(b,x,z,h,rand);else shadeTree(b,x,z,h);
    b.tag(x,z,tall?1.22:1.47,h+1.2);
    shadows.disk(x+.13,-.016,z+.21,tall?.54:1.72,tall?.77:1.17,8,p.shadow);
    const k=h*.38;
    shadows.disk(x+k,-.016,z+k*.64,tall?1.31:1.53,tall?1.07:1.24,8,p.shadow);
    if(tall)shadows.face([x-.11,-.016,z+.07],[x+.11,-.016,z-.07],[x+k+.1,-.016,z+k*.64-.07],[x+k-.1,-.016,z+k*.64+.07],p.shadow);
    busy.push([x,z]);
  }

  // Sidewalks sit just below the asphalt so every crossing stays seamless.
  ground.rect(0,-.08,0,366,325,p.sand);
  for(let i=-118;i<120;i+=7)for(let j=-98;j<100;j+=7) {
    ground.rect(i,-.079,j,6.96,6.97,(rand()>.5?p.joint:p.sand),.932+rand()*.086);
  }
  for(const v of parks) {
    ground.disk(v.x,-.066,v.z,v.rx,v.rz,38,p.grass);
    for(let i=0;i<35;i++) {
      const r=Math.sqrt(rand())*.86,angle=rand()*TAU;
      const x=v.x+r*v.rx*Math.cos(angle), z=v.z+r*v.rz*Math.sin(angle);
      ground.disk(x,-.064,z,1.3+rand()*2.1,.9+rand()*1.38,7,p.lawn);
    }
    for(let i=0;i<48;i++) {
      const a=i*TAU/48,next=(i+1)*TAU/48;
      const trail=(k:number,t:number):Pt=>[v.x+(v.rx*.8+t)*Math.cos(k),-.058,v.z+(v.rz*.8+t)*Math.sin(k)];
      ground.face(trail(a,0),trail(next,0),trail(next,1.15),trail(a,1.15),p.path);
    }
  }
  for(const l of lots) {
    const b=chunk(l.x,l.z);
    building(b,signs,l,rand);
    b.tag(l.x,l.z,l.w/2,l.h+l.d*.42+1);
    signs.tag(l.x,l.z,l.w/2,l.h+l.d*.42+1);
    const w=l.w/2,d=l.d/2;
    ground.rect(l.x,-.056,l.z,l.w+1.7,l.d+1.63,l.style===1||l.style===4?p.turf:p.walk);
    const h=l.h*.37;
    shadows.face([l.x-w,-.02,l.z+d],[l.x+w,-.02,l.z+d],[l.x+w+h,-.02,l.z+d+h*.7],[l.x-w+h,-.02,l.z+d+h*.7],p.shadow);
    shadows.face([l.x+w,-.02,l.z-d],[l.x+w,-.02,l.z+d],[l.x+w+h,-.02,l.z+d+h*.7],[l.x+w+h,-.02,l.z-d+h*.7],p.shadow);
  }
  for (const h of places) {
    ground.rect(h.x,-.052,h.z,14.24,10.8,p.walk);
    ground.rect(h.x,-.051,h.z+5.46,6.3,3.72,p.pale);
  }
  for(const v of lakes) {
    ground.disk(v.x,-.05,v.z,v.rx+.79,v.rz+.79,42,p.path);
    ground.disk(v.x,-.046,v.z,v.rx,v.rz,42,p.aqua);
    ground.disk(v.x,-.041,v.z,v.rx-.45,v.rz-.41,42,p.water);
    for(let i=0;i<93;i++) {
      const r=rand()*.89, a=rand()*TAU;
      ground.rect(v.x+r*v.rx*Math.cos(a),-.033,v.z+r*v.rz*Math.sin(a),.27+rand()*1.34,.043+rand()*.1,i%2?p.aqua:p.wave);
    }
  }
  for(const section of channel) {
    const {len,ax,az}=section;
    for(const [width,y,col] of [[8.64,-.049,p.concrete],[7.45,-.045,p.pale],[7,-.041,p.aqua],[6.53,-.037,p.water]]) {
      band(ground,section,0,len,-width/2,width,y,col);
      ground.disk(ax,y,az,width/2,width/2,18,col);
    }
    for(let u=.8;u<len;u+=.59) {
      band(ground,section,u,u+.46+rand()*.76,rand()*5.8-2.9,.09,-.032,rand()>.4?p.aqua:p.wave);
    }
  }
  const named=new Map<number,XZ>();
  const signals:XZ[]=[];
  function flowerBed(x:number,z:number,hue:number) {
    const b=chunk(x,z);
    b.disk(x,-.026,z,.91,.58,7,p.fern);
    for(let j=0;j<3;j++) {
      const u=x+(j-1)*.54,v=z+Math.sin(5*x+j)*.17;
      b.cone(u,-.05,v,.46,.29+.06*j,.31,6,j===1?p.lime:p.leaf,p.grass);
      b.box(u,.26+.06*j,v,.21,.12,.23,hue);
      b.box(u+.16,.23+.06*j,v+.1,.18,.1,.16,p.white);
    }
    b.tag(x,z,1,.56);
    busy.push([x,z]);
  }
  function signal(x:number,z:number) {
    // Lights are on the corner, never across the player's route.
    posts.box(x,-.08,z,.103,3.7,.103,p.metal);
    posts.box(x,.01,z,.21,.38,.21,p.oxide);
    posts.box(x,2.6,z,.49,1.26,.48,p.ink,p.steel);
    for (let i=0;i<3;i++) {
      const y=2.69+i*.377;
      const warm=i===2?p.red:p.pine;
      const cool=i===0?p.lime:p.pine;
      for(const dir of [-1,1]) {
        posts.box(x,y,z+.249*dir,.24,.22,.033,cool);
        posts.box(x+.249*dir,y,z,.033,.22,.24,warm);
      }
    }
    busy.push([x,z]);signals.push([x,z]);
  }
  for (const l of streetLines) {
    const {len,half,ax,az,road}=l;
    const tip=at(l,len,0,0);
    const ix=Math.max(0,Math.min(2,Math.floor((ax+tip[0]+240)/160)));
    const iz=Math.max(0,Math.min(2,Math.floor((az+tip[2]+200)/134)));
    const paths=pavements[ix+3*iz];
    const first=ax===roads[road].points[0][0] && az===roads[road].points[0][1];
    for(const [w,y,col] of [[half+1.99,-.027,p.curb],[half+1.85,-.022,p.walk],[half+.17,-.011,p.pale],[half,0,p.asphalt]]) {
      band(paths,l,0,len,-w,w*2,y,col);
      if(first)paths.disk(ax,y,az,w,w,16,col);
      paths.disk(tip[0],y,tip[2],w,w,16,col);
    }
    // Sample distance to nearby cross streets. Reserve unpainted junctions
    // and mark the approach to each junction with a zebra crossing.
    let prev=streetDistance(ax,az,road),lastCross=-10;
    for(let v=0;v<len;v+=.8) {
      const [x,,z]=at(l,v,0,0), d=streetDistance(x,z,road),e=Math.min(len,v+.81);
      const cross=(prev<1.33&&d>=1.33)||(prev>1.33&&d<=1.33);
      if(cross && v-lastCross>5.8 && v>.82 && v<len-.88 && !onWater(x,z)) {
        for(let i=-half+.57;i<half-.32;i+=.72)band(paths,l,v-.56,v+.56,i,.34,.016,p.white);
        lastCross=v;
      }
      if(d>2.32) {
        for(const side of [-1,1]) {
          band(paths,l,v,e,.107*side-.034,.069,.012,p.butter);
          const point=at(l,v,side*(half-.3),0);
          if(streetDistance(point[0],point[2],road)>.3) {
            band(paths,l,v,e,side*(half-.27),.072,.012,p.pale);
            if(half>=4.2 && Math.floor(v/.8)%5<2)band(paths,l,v,e,side*half*.5,.085,.014,p.white);
          }
        }
      }
      if(d>2.4 && Math.round(v/.8)%3===1) {
        for(const side of [-1,1])band(paths,l,v,v+.043,side===1?half+.18:-half-1.87,1.68,-.015,p.curb);
      }
      const old=named.get(road);
      const shouldSign=!old || Math.hypot(old[0]-x,old[1]-z)>31;
      const nearSignal=signals.some(([cx,cz])=>Math.hypot(cx-x,cz-z)<14);
      if((d>=.75&&d<2.4 && (shouldSign||!nearSignal)) || (!old && v>5)) {
        for(const side of [-1,1]) {
          const offset=(half+.87)*side;
          const [sx,,sz]=at(l,v,offset,0);
          if(streetDistance(sx,sz)>.67&&free(sx,sz,.32)){
            if(shouldSign) {
              postSign(posts,signs,l,v,offset,road);
              signs.tag(sx,sz,1.58,3.44);
              busy.push([sx,sz]);named.set(road,[sx,sz]);
            } else if (half>=3.72)signal(sx,sz);
            break;
          }
        }
      }
      prev=d;
    }
    for(const side of [-1,1]) {
      for(let u=3.3;u<len-1;u+=8.9) {
        const v=(half+1.24)*side;
        const [x,,z]=at(l,u,v,0);
        if(!free(x,z,.48)||streetDistance(x,z)<.9)continue;
        if(rand()>.79){
          streetLamp(posts,l,u,v);
          busy.push([x,z]);
        }else tree(x,z,true);
      }
      for(let u=0;u<len-.2;u+=1) {
        const sideV=side*(half+.42);
        const [x,,z]=at(l,u,sideV,0);
        if(!onWater(x,z,.5)||streetDistance(x,z,road)<.68)continue;
        posts.box(x,-.08,z,.21,.96,.21,p.concrete,p.pale);
        const near=at(l,u,sideV,.73),rear=at(l,u+1.02,sideV,.73);
        posts.face(near,rear,at(l,u+1.02,sideV,.9),at(l,u,sideV,.9),p.teal);
        if(u%3===0)posts.box(x,.88,z,.21,.24,.21,p.banana);
      }
    }
  }
  // Open places in the grid become pocket parks and palm groves.
  for(let j=0;j<460;j++){
    const x=rand()*234-117,z=rand()*194-97;
    const park=parks.some(a=>Math.hypot((x-a.x)/a.rx,(z-a.z)/a.rz)<.96);
    if(!park&&rand()>.33)continue;
    if(free(x,z,1.6) && streetDistance(x,z)>2.48) {
      if(!park)ground.disk(x,-.054,z,1.8+rand(),1.25+rand(),9,p.grass);
      tree(x,z,rand()<.24);
    }
  }

  // Green verge, blossoms and hand-painted fire hydrants.
  for(const l of streetLines) {
    for(let u=4;u<l.len;u+=6.8) {
      const side=rand()>.5?1:-1;
      const [x,,z]=at(l,u,side*(l.half+2.92),0);
      if(!free(x,z,1.1)||streetDistance(x,z)<2.34)continue;
      if(rand()<.81) flowerBed(x,z,rand()>.5?p.pink:p.banana);
      else {
        posts.cone(x,-.08,z,.175,.64,.165,7,p.orange);
        posts.cone(x,.55,z,.21,.14,.073,7,p.red);
        posts.box(x,.26,z,.49,.17,.16,p.red);
        posts.box(x,.29,z+.14,.14,.13,.13,p.butter);
        busy.push([x,z]);
      }
    }
  }
  for(const v of parks) {
    for(let i=0;i<18;i++) {
      const a=TAU*i/18,x=v.x+v.rx*.69*Math.cos(a),z=v.z+v.rz*.69*Math.sin(a);
      if(!free(x,z,1.2)||streetDistance(x,z)<2.3)continue;
      if(i%4===1) {
        posts.box(x,.41,z,1.96,.11,.63,p.wood,p.bark);
        posts.box(x,.69,z-.32,1.96,.39,.08,p.bark,p.wood);
        for(const offset of [-.73,.73]){
          posts.box(x+offset,-.07,z,.095,.51,.48,p.metal);
          posts.box(x+offset,.43,z-.32,.094,.56,.09,p.metal);
        }
        busy.push([x,z]);
      } else flowerBed(x,z,i%2?p.pink:p.banana);
    }
  }
  // Distant high-rises frame the playing area without blocking any street.
  for(let j=0;j<72;j++){
    const a=j*TAU/72, x=143*Math.cos(a), z=128*Math.sin(a);
    if(Math.abs(x)<126&&Math.abs(z)<107 || z< -71 || x>113 && z<17)continue;
    const h=4+rand()*(x>23&&z>42?34:9);
    const w=5+rand()*5,d=4+rand()*5;
    const body=[p.steel,p.glass,p.lilac,p.blue,p.oxide][j%5];
    far.box(x,-.2,z,w,h,d,body,p.oxide);
    far.box(x,h-.2,z,w*.62,1.38,d*.63,p.rooftop);
    for(let y=1.1;y<h-.7;y+=1.8) {
      far.pane(x,y,z+(z<0?1:-1)*(d/2+.08),w-.35,.57,p.ice);
      const u=x+(x<0?1:-1)*(w/2+.08);
      far.face([u,y,z-d/2],[u,y+.49,z-d/2],[u,y+.49,z+d/2],[u,y,z+d/2],p.sky);
    }
  }
  draw(ground,solid,'Courtyards and river');
  for(const paths of pavements)draw(paths,solid,'Boulevards and intersections');
  draw(posts,solid,'Street lights and bridges');
  draw(far,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}),'Hills and skyline');
  draw(shadows,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.18,depthWrite:false}),'Afternoon shadows');
  draw(signs,sceneryMaterial(focus,signAtlas()),'Road and shop lettering');
  const walls=sceneryMaterial(focus);
  for(const [id,b] of chunks)draw(b,walls,'Block '+id);
  scene.add(group);
  return (x:number,z:number)=>{focus.set(x,z);};
}
