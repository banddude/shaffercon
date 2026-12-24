import * as T from 'three';
import {drawLogo} from './brand';
import { places } from './cityMap';
import {townSkin} from './town/look';
import {M} from './town/mason';

// Pigments for the illustrated buildings, printed signs and sunset reflections.
const p = {
  plaster:0xffe5bd, ivory:0xfff4d7, sandstone:0xe5b087, shade:0xb38479, concrete:0x9a9aab,
  saffron:0xffad32, brass:0xffce5c, bulb:0xfff8ae, orange:0xee692d, chili:0xd93843,
  brick:0xb64c3e, tile:0xe06d45, rose:0xff679a, wood:0x99543d, timber:0x693e38,
  green:0x2f9973, cactus:0x317764, lime:0x94c557, pine:0x11655d, patina:0x369594,
  foam:0xa7f5e5, lagoon:0x3bc7c4, water:0x27839f, cobalt:0x2454a3, blue:0x2b7fbd,
  glass:0x275067, sky:0x70cce9, metal:0x66718d, night:0x202443, ink:0x18162c,
  plum:0x682e59, velvet:0x942342, violet:0x8154af, brown:0x5a343d,
};
const made=new Map<number,number>([[p.glass,M.glass],[p.water,M.glass],[p.metal,M.metal],[p.brass,M.metal],[p.bulb,M.lamp],[p.wood,M.wood],[p.timber,M.wood],[p.tile,M.plain],[p.green,M.leaf],[p.lime,M.leaf]]);
const tau=Math.PI*2, half=Math.PI/2;
type V=[number,number,number];
const css=(n:number)=>'#'+n.toString(16).padStart(6,'0');
const sides=[-1,1];

// Paint directly into a shared atlas. Each site batches its signs so the
// renderer can cull all of a building's lettering together with its facade.
type Brush=CanvasRenderingContext2D;
type Art=(c:Brush,w:number,h:number)=>void;
function lettering(c:Brush, text:string, x:number, y:number, w:number, h:number, color:number, font='Arial', italic=false){
  c.font=(italic?'italic ':'')+'900 '+h+'px '+font+', sans-serif';
  c.fillStyle=css(color); c.textAlign='center'; c.textBaseline='middle';
  c.save(); c.translate(x,y); c.scale(w/Math.max(1,c.measureText(text).width),1);
  c.fillText(text,0,0); c.restore();
}
function badge(c:Brush,x:number,y:number,size:number,color:number){
  c.fillStyle=css(color);
  c.beginPath();
  for(let k=0;k<10;k++){
    const a=tau*k/10-half,r=(k%2 ? .43 : 1)*size;
    c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
  }
  c.closePath();c.fill();
}
function label(title:string, sub:string, background:number, text:number, accent:number, italic=false):Art{
  return (c,w,h)=>{
    c.fillStyle=css(background); c.fillRect(0,0,w,h);
    c.lineWidth=h*.034;c.strokeStyle=css(accent);c.strokeRect(h*.09,h*.09,w-h*.18,h*.82);
    if(sub){
      lettering(c,title,w*.5,h*.39,w*.84,h*.51,text,'Arial',italic);
      lettering(c,sub,w*.5,h*.738,w*.59,h*.196,accent);
      badge(c,.11*w,.73*h,.081*h,accent);badge(c,.89*w,.73*h,.081*h,accent);
    } else lettering(c,title,w*.5,h*.537,w*.864,h*.696,text,'Arial',italic);
  };
}
class Atlas {
  private next=0;
  private c:Brush;
  readonly material:T.MeshBasicMaterial;
  constructor(){
    const board=document.createElement('canvas');
    board.width=board.height=2048;
    this.c=board.getContext('2d')!;
    const map=new T.CanvasTexture(board);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    this.material=new T.MeshBasicMaterial({map,alphaTest:.45,side:T.DoubleSide,toneMapped:false});
  }
  print(w:number,h:number,art:Art){
    const n=this.next++,u=(n%4)*512,v=Math.floor(n/4)*256;
    if (v>=2048) throw new Error('Landmark art atlas is full');
    const c=this.c,height=256,width=height*w/h;
    c.save();c.translate(u+3,v+3);c.scale(506/width,250/height);
    c.beginPath();c.rect(0,0,width,height);c.clip();
    art(c,width,height);c.restore();
    const a=(u+4)/2048,b=(u+508)/2048,top=1-(v+4)/2048,bottom=1-(v+252)/2048;
    return [a,bottom,b,bottom,b,top,a,top];
  }
}

// Reuse the cube template for the hundreds of axis-aligned masonry blocks.
const cube = new T.BoxGeometry();
const corners=cube.getAttribute('position'),faces=cube.getAttribute('normal');
const paletteColor=new T.Color();
class Lot {
  private positions:number[]=[];
  private normals:number[]=[];
  private colors:number[]=[];
  private indices:number[]=[];
  private signs:number[]=[];
  private uv:number[]=[];
  private quads:number[]=[];
  constructor(private atlas:Atlas) {}
  add(g:T.BufferGeometry,color:number,x:number,y:number,z:number){
    const n=this.positions.length/3;
    const pos=g.getAttribute('position'), normals=g.getAttribute('normal');
    const c=new T.Color(color);
    for(let i=0;i<pos.count;i++){
      this.positions.push(x+pos.getX(i),y+pos.getY(i),z+pos.getZ(i));
      this.normals.push(normals.getX(i),normals.getY(i),normals.getZ(i));
      this.colors.push(c.r,c.g,c.b);
    }
    if(g.index)for(let i=0;i<g.index.count;i++)this.indices.push(n+g.index.getX(i));
    else for(let i=0;i<pos.count;i++)this.indices.push(n+i);
    g.dispose();
  }
  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,roll=0,pitch=0,yaw=0){
    if(!(roll || pitch || yaw)){
      const offset=this.positions.length/3, tint=paletteColor.setHex(c);
      for(let i=0;i<corners.count;i++){
        this.positions.push(x+w*corners.getX(i),y+h*corners.getY(i),z+d*corners.getZ(i));
        this.normals.push(faces.getX(i),faces.getY(i),faces.getZ(i));
        this.colors.push(tint.r,tint.g,tint.b);
      }
      for(let i=0;i<cube.index!.count;i++)this.indices.push(offset+cube.index!.getX(i));
      return;
    }
    const g=new T.BoxGeometry(w,h,d);
    if(roll)g.rotateZ(roll);if(pitch)g.rotateX(pitch);if(yaw)g.rotateY(yaw);
    this.add(g,c,x,y,z);
  }
  cylinder(c:number,x:number,y:number,z:number,r:number,h:number,top=r,axis:'x'|'y'|'z'='y',n=12){
    const g=new T.CylinderGeometry(top,r,h,n);
    if(axis==='x')g.rotateZ(half);
    if(axis==='z')g.rotateX(half);
    this.add(g,c,x,y,z);
  }
  oval(c:number,x:number,y:number,z:number,rx:number,ry:number,rz:number){
    this.add(new T.SphereGeometry(1,12,8).scale(rx,ry,rz),c,x,y,z);
  }
  tube(c:number,a:V,b:V,r:number){
    const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
    const g=new T.CylinderGeometry(r,r,v.length(),7).applyQuaternion(q);
    this.add(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  }
  sign(x:number,y:number,z:number,w:number,h:number,art:Art,yaw=0){
    const n=this.signs.length/3,dx=Math.cos(yaw)*w/2,dz=-Math.sin(yaw)*w/2;
    this.signs.push(x-dx,y-h/2,z-dz,x+dx,y-h/2,z+dz,x+dx,y+h/2,z+dz,x-dx,y+h/2,z-dz);
    this.quads.push(n,n+1,n+2,n,n+2,n+3);
    this.uv.push(...this.atlas.print(w,h,art));
  }
  arch(x:number,y:number,z:number,w:number,h:number,c:number,trim:number){
    const r=w/2,top=y+h-r;
    this.box(c,x,y+(h-r)/2,z,w,h-r,.112);
    const arch=new T.CircleGeometry(r,16,0,Math.PI);
    this.add(arch,c,x,top,z+.054);
    this.add(new T.RingGeometry(r,r+.147,16,1,0,Math.PI),trim,x,top,z+.065);
    for(const s of sides)this.box(trim,x+s*(r+.067),y+(h-r)/2,z,.146,h-r,.16);
    this.box(trim,x,top,z+.085,w,.071,.048);
  }
  glass(x:number,y:number,z:number,w:number,h:number,n:number,trim=p.metal){
    this.box(trim,x,y,z,w+.14,h+.14,.17);
    this.box(p.glass,x,y,z+.097,w,h,.064);
    this.box(p.water,x,y+h*.265,z+.131,w,h*.42,.022);
    for(let i=1;i<n;i++) this.box(trim,x-w/2+i*w/n,y,z+.153,.069,h,.054);
    this.box(trim,x,y+h*.115,z+.147,w,.064,.051);
  }
  canopy(x:number,y:number,z:number,w:number,n:number,a:number,b:number){
    for(let i=0;i<n;i++){
      const dx=x-w/2+(i+.5)*w/n,c=i%2?a:b;
      this.box(c,dx,y,z+.61,w/n,.094,1.394,0,.311);
      this.box(c,dx,y-.317,z+1.262,w/n,.244,.089);
    }
  }
  pot(x:number,z:number,scale=1){
    this.cylinder(p.tile,x,.334*scale,z,.324*scale,.598*scale,.447*scale,'y',8);
    this.cylinder(p.brick,x,.582*scale,z,.461*scale,.106*scale,.461*scale,'y',8);
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      const spire=new T.ConeGeometry(.148*scale,.9*scale,5).rotateZ(.645).rotateY(a);
      this.add(spire,i%2?p.green:p.lime,x-.232*scale*Math.cos(a),.895*scale,z+.232*scale*Math.sin(a));
    }
  }
  finish(scene:T.Scene,id:string,x:number,z:number){
    const place=new T.Group(); place.name='landmark-'+id; place.userData.place=id;place.position.set(x,0,z);
    // The same material as the rest of the town, so the landmarks share its sun, glass and shade.
    const g=new T.BufferGeometry(),n=this.positions.length/3,face=new Uint8Array(n*4),tone=new Uint8Array(n*4),c=new T.Color();
    for(let i=0;i<n;i++){
      for(let k=0;k<3;k++)face[i*4+k]=Math.round(this.normals[i*3+k]*127+128);
      const hex=c.setRGB(this.colors[i*3],this.colors[i*3+1],this.colors[i*3+2]).getHex();
      face[i*4+3]=made.get(hex)??0;tone[i*4]=(hex>>16&255)*.90;tone[i*4+1]=(hex>>8&255)*.89;tone[i*4+2]=(hex&255)*.88;tone[i*4+3]=255;
    }
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    g.setAttribute('face',new T.BufferAttribute(face,4));g.setAttribute('tone',new T.BufferAttribute(tone,4,true));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('trait',new T.BufferAttribute(new Uint8Array(n*4).fill(40),4));
    g.setIndex(this.indices);
    const building=new T.Mesh(g,townSkin());
    building.receiveShadow=true;building.layers.enable(1);
    place.add(building);
    if(this.signs.length){
      const art=new T.BufferGeometry();
      art.setAttribute('position',new T.Float32BufferAttribute(this.signs,3));
      art.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
      art.setIndex(this.quads);place.add(new T.Mesh(art,this.atlas.material));
    }
    scene.add(place);
  }
}

function plaza(l:Lot,c=p.sandstone){
  l.box(c,0,.063,0,11.97,.132,8.965);
  for(let j=0;j<3;j++)l.box(p.plaster,0,.18+.104*j,3.89-j*.37,5.2-j*.22,.174,.46);
}

function sideWindows(l:Lot,halfWidth:number,front:number,depth:number,y:number,n:number,h=1.4){
  for(const side of sides)for(let i=0;i<n;i++){
    const z=front-depth*(i+.5)/n;
    l.box(p.glass,side*halfWidth,y,z,.058,h,depth*.63/n);
    l.box(p.sandstone,side*halfWidth,y-h/2,z,.166,.094,depth*.69/n);
    l.box(p.water,side*(halfWidth+.034),y+.293*h,z,.03,.311*h,depth*.548/n);
  }
}

function shop(l:Lot){
  l.box(p.concrete,0,.071,0,11.97,.141,8.94);
  l.box(p.plaster,0,2.489,-2.532,11.46,4.75,3.45);
  for(const x of [-3.593,3.733]) {
    const w=x<0?4.274:3.994;
    l.box(p.plaster,x,2.489,.88,w,4.75,3.36);
    l.box(p.blue,x,.728,.882,w+.053,1.221,3.384);
  }
  l.box(p.plaster,0,3.942,.876,11.46,1.84,3.37);
  l.sign(0,3.532,-4.283,9.215,1.865,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);drawLogo(c,w*.05,h*.1,w*.9,h*.8);},Math.PI);
  l.box(p.night,.14,1.56,-.74,3.21,2.95,.14);
  l.box(p.night,.14,2.985,.82,3.2,.089,3.44);
  l.box(p.bulb,.14,2.88,1.78,2.31,.082,.344);
  l.box(p.concrete,.14,.146,.81,3.2,.07,3.42);
  l.box(p.chili,.31,.651,.815,1.94,.916,.864);
  l.box(p.ink,.31,1.177,.815,2.146,.132,1.011);
  for(let j=0;j<3;j++)l.box(p.ivory,.31,.43+j*.253,1.259,1.52,.041,.071);
  l.sign(.11,2.211,-.648,2.432,.658,label('TOOL ROOM','',p.night,p.ivory,p.saffron));
  for(let j=0;j<6;j++) {
    l.box(j%2?p.saffron:p.orange,-.52+j*.31,1.387,.86,.225,.329,.455);
    l.box(p.concrete,.14,2.427+j*.097,2.561,3.18,.076,.086);
  }
  for(const x of [-1.48,1.745]){
    l.box(p.night,x,1.581,2.613,.177,2.938,.186);
    for(let j=0;j<7;j++)l.box(p.brass,x,.433+j*.377,2.717,.174,.144,.051);
    l.cylinder(p.saffron,x,.49,3.166,.106,.722);
  }
  l.box(p.night,0,4.933,-.842,11.749,.251,7.091);
  l.box(p.blue,0,3.904,2.629,11.46,1.681,.191);
  l.box(p.ivory,0,3.153,2.764,11.46,.099,.143);
  // The real sign: the company logo, the license and the phone number.
  l.box(p.ivory,0,3.957,2.735,11.1,1.56,.06);
  l.sign(0,3.957,2.771,10.96,1.45,(c,w,h)=>{
    c.fillStyle='#ffffff';c.fillRect(0,0,w,h);drawLogo(c,w*.02,h*.1,w*.5,h*.8);
    lettering(c,'ELECTRICAL CONTRACTOR',.765*w,.29*h,.42*w,.25*h,0x000000);
    lettering(c,'(323) 642-8509',.765*w,.54*h,.36*w,.27*h,0x2b7fbd);
    lettering(c,'LICENSE 994593',.765*w,.78*h,.27*w,.19*h,0x000000);
  });
  for(const x of [-3.64]){
    l.box(p.night,x,1.521,2.649,3.55,2.865,.23);
    l.box(p.metal,x,1.551,2.78,3.244,2.56,.06);
    for(let j=0;j<9;j++) l.box(p.concrete,x,.383+j*.281,2.827,3.222,.056,.052);
    for(let j=-1;j<=1;j++)l.box(p.glass,x+j*.99,2.045,2.879,.816,.397,.061);
    for(const s of sides)l.cylinder(p.saffron,x+1.7*s,.496,3.207,.112,.746);
  }
  l.glass(3.728,1.565,2.641,2.58,2.664,3,p.night);
  l.sign(3.72,1.694,2.842,1.324,.427,label('DISPATCH','',p.saffron,p.ink,p.ivory));
  l.pot(5.143,3.272);
  // A trio of tilted solar collectors and a cable reel in the yard.
  for(let i=-1;i<=1;i++){
    l.box(p.metal,i*3.25,5.598,-.81,3.052,.17,3.17,0,.299);
    for(let u=-1;u<=1;u++)for(let v=-2;v<=2;v++)
      l.box(p.glass,i*3.25+u*.963,5.71-.185*v,-.81+.598*v,.91,.049,.581,0,.299);
  }
  {
    const x=-4.65;
    l.cylinder(p.ink,x,.685,3.67,.456,.624,.456,'z');
    for(const z of [3.33,4.02])l.cylinder(p.wood,x,.685,z,.537,.084,.537,'z');
    l.cylinder(p.sandstone,x,.685,4.067,.401,.039,.401,'z');
    l.cylinder(p.night,x,.685,4.089,.138,.028,.138,'z');
    for(const a of [0,half,Math.PI,3*half]) l.cylinder(p.metal,x+.273*Math.sin(a),.685+.273*Math.cos(a),4.089,.048,.026,.048,'z',6);
  }
  for(const x of [-2.97,2.197]) {
    l.box(p.ink,x,.203,3.921,.527,.115,.48);
    l.cylinder(p.orange,x,.552,3.921,.211,.609,.065);
    l.cylinder(p.ivory,x,.545,3.921,.161,.124,.128);
  }
  for(const x of [-4.892,1.104,4.872]){
    l.box(p.night,x,5.05,2.909,.076,.265,.621);
    l.box(p.night,x,4.951,3.158,.493,.144,.262,0,.114);
    l.box(p.bulb,x,4.858,3.158,.412,.048,.218,0,.114);
  }
  l.box(p.blue,.146,1.873,.476,2.11,.928,.085);
  for(let j=-2;j<=2;j++){
    const x=.148+j*.37;
    l.box(p.night,x,1.953,.561,.164,.451,.035,0,.136);
    l.box(p.ivory,x,1.971,.587,.059,.367,.02,0,.136);
    l.cylinder(j%2?p.saffron:p.concrete,x-.019,2.112,.604,.104,.024,.104,'z',6);
  }
  sideWindows(l,5.73,2.561,6.7,2.253,4);
}

function griffith(l:Lot) {
  plaza(l);
  l.box(p.plaster,0,1.58,-.968,10.68,2.824,5.926);
  l.box(p.ivory,0,3.036,-.946,10.85,.21,6.073);
  for(const s of sides){
    for(let j=0;j<4;j++)l.glass(s*(2.086+j*.696),1.853,2.004,.41,1.644,1,p.sandstone);
  }
  for(const x of [-4.444,0,4.444]){
    const main=x===0,r=main?2.386:1.355,z=main?-.713:1.413;
    const h=main?5.317:3.696;
    l.cylinder(p.ivory,x,(h+.24)/2,z,r,h-.24,r,'y',24);
    for(const [level,col] of [[h-.44,p.sandstone],[h-.19,p.ivory],[h,p.pine]]) {
      l.cylinder(col,x,level,z,r+.109,.156,r+.109,'y',24);
    }
    for(let j=0;j<20;j++){
      const a=j*tau/20;
      l.box(p.glass,x+Math.sin(a)*r,h-.938,z+Math.cos(a)*r,r*.146,.624,.08,0,0,a);
      l.box(p.sandstone,x+Math.sin(a)*r,.564,z+Math.cos(a)*r,r*.311,.533,.116,0,0,a);
    }
    l.add(new T.SphereGeometry(r,24,8,0,tau,0,half),p.patina,x,h,z);
    for(let j=0;j<8;j++){
      const g=new T.TorusGeometry(r,.023,4,18,Math.PI).rotateY(j*Math.PI/8);
      l.add(g,p.pine,x,h,z);
    }
    if(!main){
      l.add(new T.TorusGeometry(r,.192,6,18,Math.PI).rotateY(half),p.glass,x,h,z);
      for(const s of sides)l.add(new T.TorusGeometry(r,.082,6,18,Math.PI).rotateY(half),p.metal,x+s*.172,h,z);
    }
    l.cylinder(p.brass,x,h+r+.07,z,.128,.181,.058);
  }
  l.box(p.plaster,0,2.236,2.069,3.71,3.622,1.778);
  l.box(p.sandstone,0,3.18,2.905,3.64,.195,.309);
  l.glass(0,1.684,2.986,2.612,2.431,4,p.glass);
  for(const x of [-1.642,-.803,.803,1.642])l.box(p.ivory,x,1.891,3.134,.281,2.974,.415);
  l.sign(0,3.653,2.976,3.511,.547,label('GRIFFITH OBSERVATORY','',p.plaster,p.pine,p.sandstone));
  l.box(p.ivory,0,4.063,2.069,3.942,.139,2.063);
  for(const x of [-3.13,3.13]){
    l.cylinder(p.brass,x,1.16,3.38,.066,2.156);
    l.oval(p.bulb,x,2.343,3.38,.18,.242,.18);
    l.pot(x*1.564,3.667,.82);
  }
}

function cinema(l:Lot){
  l.box(p.brown,0,.074,0,11.998,.154,8.945);
  l.box(p.velvet,0,3.21,-.789,10.86,6.116,6.509);
  l.box(p.plum,0,6.259,-.786,11.184,.27,6.793);
  l.box(p.night,0,5.266,0,3.645,10.019,5.33);
  l.box(p.chili,0,10.266,-.024,2.251,1.228,5.047);
  for(const s of sides){
    for(let j=0;j<3;j++){
      const h=9.681-.726*j;
      l.box(p.brass,s*(1.361+.339*j),h*.5,2.683,.174,h,.271);
      l.box(p.rose,s*(1.521+.339*j),h*.5,2.628,.069,h-.19,.153);
    }
    l.box(p.night,s*4.707,3.384,2.616,1.387,6.595,.541);
    for(let i=-1;i<=1;i++)l.box(p.brass,s*4.717+i*.335,4.474,2.906,.135,4.531-Math.abs(i)*.786,.237);
    l.box(p.chili,s*4.716,1.579,2.91,1.412,2.513,.114);
    l.sign(s*4.716,1.57,2.99,1.232,2.156,(c,w,h)=>{
      c.fillStyle=css(s>0?p.violet:p.blue);c.fillRect(0,0,w,h);
      c.fillStyle=css(p.saffron);c.beginPath();c.arc(.5*w,.392*h,.374*w,0,tau);c.fill();
      c.fillStyle=css(p.night);
      for(let j=0;j<9;j++) c.fillRect(j*w/9,h*(.409+.217*Math.sin(3*j)**2),w*.128,h);
      lettering(c,s>0?'NIGHT':'SUNSET',.5*w,.779*h,.892*w,.136*h,p.ivory);
      lettering(c,s>0?'SHIFT':'SKIES',.5*w,.896*h,.798*w,.103*h,p.rose);
    });
    l.glass(s*1.88,1.589,2.534,3.408,2.868,4,p.brass);
    for(let j=0;j<3;j++){
      l.cylinder(p.brass,s*1.543,.601,2.933+j*.629,.043,.884);
      l.cylinder(p.brass,s*1.543,.204,2.933+j*.629,.173,.084);
      if(j<2)l.box(p.chili,s*1.543,.949,3.24+j*.629,.067,.066,.629);
    }
  }
  // Rising sun with individual ray blades, gold fan trims and bulb marquee.
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    l.box(p.saffron,.858*Math.cos(a),10.308+.858*Math.sin(a),2.986,j%2 ? .45 : .859,.083,.125,0+a);
  }
  l.cylinder(p.brass,0,10.308,3.048,.63,.137,.63,'z',20);
  l.cylinder(p.rose,0,10.308,3.139,.449,.09,.449,'z',20);
  l.sign(0,7.014,2.716,2.521,3.911,(c,w,h)=>{
    for(const [i,s] of [...'SUNSET'].entries()) lettering(c,s,.5*w,(i+.5)*h/6,w*.339,h*.183,p.bulb);
  });
  l.box(p.saffron,0,3.692,3.309,8.595,1.715,2.01);
  l.box(p.chili,0,3.692,4.124,8.504,1.529,.381);
  l.sign(0,3.683,4.343,8.058,1.184,label('NIGHT SHIFT L.A.','NOW PLAYING    •    SUNSET CINEMA',p.ivory,p.ink,p.chili));
  for(let i=0;i<25;i++)for(const y of [2.949,4.396])
    l.cylinder(p.bulb,-3.98+i*.333,y,4.354,.06,.08,.06,'z',6);
  l.box(p.chili,0,.169,3.486,2.78,.033,1.978);
  sideWindows(l,5.43,2.102,5.897,4.231,4,1.63);
}

function table(l:Lot,x:number,z:number,c:number){
  l.cylinder(p.night,x,1.29,z,.043,2.352);
  l.cylinder(c,x,2.322,z,.954,.398,.146,'y',8);
  l.cylinder(p.ivory,x,2.541,z,.129,.132,.048,'y',8);
  l.cylinder(p.wood,x,.967,z,.57,.107);
  for(const s of sides){
    l.cylinder(p.night,x+s*.792,.391,z,.069,.556);
    l.cylinder(c,x+s*.792,.648,z,.204,.133);
  }
}
function coffee(l:Lot){
  for(let i=0;i<19;i++)l.box(i%2?p.wood:p.timber,0,.109,-4.167+i*.46,11.988,.222,.454);
  l.box(p.pine,0,1.964,-1.286,9.976,3.487,5.689);
  l.glass(-.372,1.862,1.619,9.498,2.804,9,p.ivory);
  l.box(p.wood,-2.83,.728,1.895,4.565,.961,.184);
  for(let j=0;j<13;j++)l.box(p.sandstone,-4.962+.351*j,.723,2.013,.102,.911,.08);
  l.box(p.plaster,-2.83,1.23,1.93,4.774,.127,.583);
  for(let i=0;i<4;i++)l.cylinder(i%2?p.ivory:p.sky,-4.337+i*.482,1.469,2.119,.106,.353,.14,'y',8);
  for(const s of sides) {
    l.box(p.ivory,2.768*s,4.23,-.846,5.935,.352,6.947,0+s*.245);
    l.box(p.patina,2.768*s,4.429,-.846,5.936,.14,6.949,0+s*.245);
    l.box(p.tile,s*5.104,2.431,2.347,.183,4.417,.221);
  }
  l.box(p.pine,-.644,3.565,2.865,6.753,1.129,.359);
  l.sign(-.644,3.565,3.068,6.7,1.089,label('RESERVOIR','COFFEE   /   SILVER LAKE',p.pine,p.ivory,p.brass,true));
  l.cylinder(p.ivory,3.722,4.43,2.704,.971,.196,.971,'z',28);
  l.sign(3.722,4.43,2.829,1.82,1.82,(c,w,h)=>{
    c.fillStyle=css(p.orange);c.beginPath();c.arc(w/2,h/2,w*.47,0,tau);c.fill();
    c.lineWidth=w*.054;c.strokeStyle=css(p.ivory);c.beginPath();c.arc(.704*w,.534*h,.106*w,0,tau);c.stroke();
    c.fillStyle=css(p.ivory);c.fillRect(.251*w,.404*h,.425*w,.253*h);c.fillRect(.21*w,.689*h,.549*w,.047*h);
    for(let i=0;i<3;i++)c.fillRect((.313+i*.108)*w,.224*h,.041*w,.117*h);
  });
  table(l,-4.673,3.355,p.orange);table(l,4.572,3.366,p.lagoon);l.pot(1.916,2.697,1.169);
  sideWindows(l,4.998,1.465,5.526,1.822,3);
}

function tacos(l:Lot){
  l.box(p.tile,0,.071,0,11.934,.134,8.878);
  l.box(p.brass,0,2.098,-1.181,8.84,3.957,5.432);
  l.box(p.orange,0,.71,-1.18,8.906,1.171,5.477);
  l.box(p.chili,0,4.053,-1.183,9.266,.268,5.867);
  l.box(p.green,0,3.384,1.648,8.645,.809,.296);
  l.box(p.brown,0,1.987,1.61,7.974,1.942,.132);
  l.box(p.ivory,0,1.197,1.785,8.331,.186,.655);
  l.sign(0,3.382,1.812,8.594,.792,label('TAQUERÍA  •  LOS ÁNGELES','',p.pine,p.ivory,p.saffron,true));
  for(const s of sides){
    l.sign(s*2.59,2.019,1.703,2.316,1.211,(c,w,h)=>{
      c.fillStyle=css(p.ink);c.fillRect(0,0,w,h);
      for(const [i,text] of (s<0?['TACOS','BURRITOS','TOSTADAS']:['HORCHATA','JAMAICA','LIMÓN']).entries())
        lettering(c,text,w*.495,(.201+i*.318)*h,w*.736,h*.23,i===1?p.bulb:p.ivory);
    });
    table(l,s*4.75,3.167,s<0?p.chili:p.green);
    l.pot(s*5.126,.782,1.145);
  }
  for(let i=-2;i<=2;i++){
    l.cylinder(i%2?p.chili:p.green,i*.34,1.467,1.889,.111,.398);
    l.cylinder(p.ivory,i*.34,1.714,1.889,.083,.131,.039);
  }
  // A giant sculpted taco, with scalloped lettuce, radish and chile.
  l.add(new T.CylinderGeometry(2.08,2.08,.966,24,1,false,-half,Math.PI).rotateX(-half),p.saffron,0,4.213,-.461);
  for(let i=0;i<11;i++){
    const a=Math.PI*(i+.5)/11;
    l.oval(i%2?p.lime:p.green,1.992*Math.cos(a),4.178+1.991*Math.sin(a),-.137,.354,.352,.305);
    if(i%2===0)l.oval(p.chili,1.934*Math.cos(a),4.215+2.006*Math.sin(a),.021,.216,.242,.249);
  }
  l.add(new T.CircleGeometry(2.028,24,0,Math.PI),p.brass,0,4.223,.254);
  l.sign(0,4.976,.289,2.815,.975,(c,w,h)=>lettering(c,'TACOS',w*.5,h*.516,w*.963,h*.815,p.chili,'Arial',true));
  for(let i=-5;i<=5;i++){
    l.cylinder(p.ink,i*.678,.474,2.69,.07,.625);
    l.cylinder(i%2?p.green:p.chili,i*.678,.814,2.69,.235,.124);
  }
  for(const s of sides)l.cylinder(p.wood,s*5.499,2.842,2.478,.068,5.4);
  for(let j=0;j<17;j++){
    const x=(j-8)*.64,y=4.499+x*x*.036;
    l.box(p.brown,x,y,2.478,.721,.036,.056,Math.atan(.072*x));
    l.add(new T.ConeGeometry(.339,.411,3).rotateX(Math.PI),[p.rose,p.foam,p.saffron,p.chili][j%4],x,y-.223,2.478);
  }
}

function echo(l:Lot){
  l.box(p.water,0,.101,0,11.963,.219,8.929);
  for(let i=0;i<39;i++)l.box(i%3?p.lagoon:p.foam,Math.sin(5.83*i)*5.366,.212,Math.cos(2.18*i)*4.194,.415+(i%4)*.21,.024,.086);
  for(let i=0;i<9;i++)l.box(i%2?p.wood:p.timber,0,.333,-4.18+i*.452,11.823,.258,.436);
  for(let i=0;i<10;i++)l.box(i%2?p.timber:p.wood,0,.333,-.159+i*.448,2.583,.258,.436);
  for(const x of [-5.622,-3,-1.314,1.314,3,5.622]) {
    l.cylinder(p.timber,x,.617,-.508,.124,.906);
    l.cylinder(p.ivory,x,1.092,-.508,.123,.115);
  }
  l.box(p.patina,0,1.936,-2.775,6.707,3.105,2.762);
  l.glass(0,1.974,-1.371,5.964,2.065,6,p.ivory);
  l.box(p.saffron,0,1.232,-1.09,5.941,.174,.621);
  for(const s of sides)l.box(p.tile,0,3.788,-2.388+s*.928,7.285,.219,2.124,0,s*.421);
  l.box(p.blue,0,3.083,-.244,5.446,1.043,.263);
  l.sign(0,3.083,-.085,5.422,1.015,label('SWAN BOATS','ECHO PARK LAKE',p.blue,p.ivory,p.brass));
  for(const s of sides){
    const x=s*3.598;
    // Bobbing shapes are built around the broad viewer-facing chest.
    l.oval(p.ivory,x,.696,1.945,1.272,.544,1.588);
    l.oval(p.patina,x,1.107,1.839,.92,.126,.996);
    l.box(p.blue,x,1.467,1.102,1.488,.982,.216);
    for(const a of sides){
      l.oval(p.ivory,x+a*.971,1.143,1.823,.395,.618,1.259);
      for(let j=0;j<3;j++)l.oval(p.plaster,x+a*(1.201+j*.043),1.467-j*.19,1.798+j*.131,.109,.152,.695);
    }
    const neck=new T.CatmullRomCurve3([[x,.877,2.824],[x,1.557,3.112],[x,2.28,2.728],[x,2.944,2.776],[x-.296*s,3.179,3.132]].map(v=>new T.Vector3(...v)));
    l.add(new T.TubeGeometry(neck,14,.248,8),p.ivory,0,0,0);
    const head=x-.289*s;
    l.oval(p.ivory,head,3.092,3.238,.453,.391,.493);
    l.oval(p.ink,head,3.051,3.639,.32,.185,.137);
    l.oval(p.orange,head,2.966,3.836,.291,.132,.394);
    for(const a of sides)l.oval(p.ink,head+a*.238,3.19,3.614,.055,.067,.056);
  }
}

function river(l:Lot){
  l.box(p.concrete,0,.084,-1.14,11.964,.172,6.696);
  l.box(p.shade,0,2.211,-4.183,11.968,4.259,.419);
  l.sign(0,2.208,-3.952,11.93,4.227,(c,w,h)=>{
    c.fillStyle=css(p.cobalt);c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){
      c.fillStyle=css([p.sky,p.lagoon,p.rose,p.violet][i%4]);c.beginPath();
      c.arc(i*w/15,h*(.463+.357*Math.sin(i)),h*.491,0,tau);c.fill();
      c.fillRect(i*w/15,h*.363,9,h*(i%5)/6);
    }
    c.rotate(-.034);lettering(c,'FROGTOWN',.488*w,.441*h,.694*w,.536*h,p.ink,'Arial',true);
    lettering(c,'FROGTOWN',.482*w,.414*h,.689*w,.531*h,p.bulb,'Arial',true);
    for(let j=0;j<5;j++)badge(c,.192*w+j*.14*w,h*.792,h*.056,p.ivory);
  });
  for(const s of sides){
    const r=2.24;
    for(let i=0;i<12;i++){
      const a=(i+.5)*half/12,x=1.808+Math.sin(a)*r,y=.223+r*(1-Math.cos(a));
      l.box(i%3?p.sandstone:p.plaster,s*x,y,-.652,.309,.182,5.455,s*a);
    }
    l.box(p.wood,s*4.996,1.306,-.648,1.717,2.377,5.561);
    l.box(p.plaster,s*4.96,2.497,-.646,1.799,.126,5.578);
    l.cylinder(p.metal,4.03*s,2.508,-.641,.072,5.55,.072,'z');
    for(let j=0;j<4;j++)l.box(p.timber,s*4.997,1.024+j*.414,2.151,1.722,.085,.063);
    for(const z of [-3.36,-.704,2.048])l.cylinder(p.night,s*5.716,2.991,z,.051,1.019);
    l.cylinder(p.night,s*5.716,3.431,-.649,.058,5.566,.058,'z');
    l.sign(4.972*s,1.358,2.213,1.582,.773,label('RIVER','SKATE SPOT',p.chili,p.ivory,p.brass,true));
  }
  l.box(p.sandstone,0,.226,-.65,3.736,.171,5.465);
  // The front flat bar belongs to the skate mesh so it stays visible during camera cutaways.
}

function stadium(l:Lot){
  l.box(p.concrete,0,.097,0,11.972,.216,8.994);
  l.box(p.plaster,0,1.784,-1.431,11.674,3.155,5.827);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=s*(1.843+i*1.492);
      l.arch(x,.214,1.512,1.128,2.684,p.night,p.sandstone);
      for(let j=-1;j<=1;j++)l.box(p.blue,x+j*.357,1.027,1.608,.086,1.698,.11);
      l.box(p.blue,x,2.024,1.612,1.017,.389,.177);
    }
    // Raked floodlight racks on tapered lattice masts.
    for(const x of [4.048,4.889])l.tube(p.metal,[x*s,3.043,-3.346],[(4.48+(x-4.48)*.61)*s,8.977,-3.346],.086);
    for(let i=0;i<4;i++)l.box(p.metal,s*4.486,6.576+i*.636,-3.346,.798,.066,.116);
    l.box(p.night,s*4.516,9.526,-3.329,2.599,1.693,.322,0,.12);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
      l.cylinder(i===0&&j===1?p.brass:p.bulb,s*4.514+i*.497,9.524+j*.498,-3.11+j*.039,.191,.219,.237,'z',8);
    l.cylinder(p.ivory,s*2.779,7.266,-1.182,.042,2.277);
    l.box(p.rose,s*2.779+.494,7.997,-1.182,.971,.512,.084);
  }
  for(let i=0;i<3;i++) {
    const y=3.5+i*1.277,z=2.1-i*1.528;
    l.box(p.blue,0,y,(z-4.296)*.5,11.827,.327,z+4.296);
    l.box(p.ivory,0,y+.187,(z-4.296)*.5,11.936,.115,z+4.356);
    if(i===2)continue;
    for(let j=-10;j<=10;j++){
      l.box(i?p.orange:p.saffron,j*.557,y+.615,z-.879,.448,.741,.158,0,-.174);
      l.box(i?p.orange:p.saffron,j*.557,y+.378,z-.584,.459,.124,.607);
    }
  }
  l.box(p.cobalt,0,3.576,2.231,8.495,1.601,.281);
  l.sign(0,3.576,2.391,8.445,1.556,label('BALLPARK','ELYSIAN PARK    /    LOS ANGELES',p.cobalt,p.ivory,p.brass,true));
  l.glass(0,1.394,1.547,1.848,2.065,2,p.ink);
  l.oval(p.ivory,0,5.534,1.806,1.212,1.212,1.212);
  for(const s of sides){
    for(let i=-5;i<=5;i++){
      const y=i*.171,x=(.482+.386*y*y)*s;
      const z=Math.sqrt(1.22*1.22-x*x-y*y);
      l.box(p.chili,x,y+5.534,1.806+z,.207,.081,.105,.46*s,0,.68*s);
    }
  }
  sideWindows(l,5.839,1.45,5.688,1.799,4);
}

function hip(l:Lot,x:number,z:number,y:number,w:number,d:number,h:number,top:number,c:number){
  const g=new T.CylinderGeometry(top,1,h,4).rotateY(Math.PI/4).scale(w/Math.SQRT2,1,d/Math.SQRT2);
  l.add(g,c,x,y+h/2,z);
}

function cityHall(l:Lot){
  plaza(l);
  l.box(p.plaster,0,2.921,-.908,10.953,5.471,6.081);
  l.box(p.sandstone,0,.616,-.934,11.066,.831,6.276);
  l.box(p.ivory,0,5.697,-.927,11.414,.373,6.42);
  for(let j=0;j<3;j++)sideWindows(l,5.487,2.117,5.974,1.699+j*1.328,7,.869);
  for(const s of sides){
    for(let i=0;i<4;i++) {
      const x=s*(2.595+.719*i);
      for(let j=0;j<3;j++)l.box(p.glass,x,1.699+j*1.328,2.156,.366,.875,.082);
      l.box(p.ivory,x+s*.369,3.122,2.232,.15,4.927,.23);
    }
    l.pot(s*4.533,3.33,1.14);
  }
  // Three recessed portals below the stepped civic tower.
  l.box(p.ivory,0,3.338,2.322,4.414,5.956,1.411);
  for(const i of [-1,0,1]){
    l.arch(i*1.316,.447,3.058,.994,3.777,p.brown,p.sandstone);
    l.glass(i*1.316,1.524,3.125,.817,2.058,2,p.wood);
  }
  l.sign(0,5.142,3.053,4.147,.904,label('CITY HALL','LOS ANGELES',p.ivory,p.brown,p.shade));
  for(let i=0;i<3;i++)l.box(i===1?p.sandstone:p.ivory,0,6.027+.322*i,-.816,7.826-i*1.197,.396,5.916-i*.463);
  l.box(p.plaster,0,10.815,-.815,4.465,8.032,4.014);
  for(const s of sides){
    for(let j=-2;j<=2;j++){
      l.box(p.shade,j*.687,10.789,-.815+s*2.013,.426,7.699,.068);
      l.box(p.shade,2.247*s,10.789,-.815+j*.644,.067,7.699,.412);
      for(let k=0;k<7;k++){
        const y=7.546+k*1.106;
        l.box(p.glass,j*.687,y,-.815+s*2.054,.37,.804,.065);
        l.box(p.glass,2.294*s,y,-.815+j*.644,.069,.804,.377);
      }
    }
    for(const a of sides)l.box(p.ivory,s*2.096,10.944,-.815+a*1.942,.475,8.567,.421);
  }
  for(let j=0;j<5;j++)l.box(j%2?p.plaster:p.ivory,0,14.9+j*.246,-.814,4.963-j*.312,.281,4.807-j*.325);
  l.box(p.glass,0,16.769,-.814,3.122,1.438,3.027);
  for(const s of sides)for(let j=-2;j<=2;j++){
    l.box(p.ivory,j*.817,16.773,-.815+s*1.507,.23,1.58,.282);
    l.box(p.ivory,s*1.628,16.773,-.815+j*.743,.23,1.58,.254);
  }
  l.box(p.plaster,0,17.591,-.814,3.961,.291,3.871);
  hip(l,0,-.814,17.738,3.691,3.655,1.882,.236,p.sandstone);
  l.box(p.ivory,0,19.677,-.814,1.031,.182,1.001);
  l.cylinder(p.brass,0,20.192,-.814,.057,.875,.037);
}

function market(l:Lot){
  l.box(p.shade,0,.067,0,11.994,.152,8.964);
  l.box(p.brick,0,3.477,-1.151,11.56,6.732,6.155);
  for(const y of [3.222,6.782,7.125])l.box(y>7?p.tile:p.plaster,0,y,-1.126,11.881,.269,6.455);
  for(let j=-3;j<=3;j++){
    const x=j*1.56;
    l.arch(x,3.647,2.008,1.159,2.738,p.glass,p.plaster);
    l.box(p.sandstone,x,3.692,2.112,1.436,.221,.208);
    l.box(p.sandstone,x,4.723,2.092,.083,2.059,.079);
    l.box(p.brown,x,1.613,1.962,1.419,2.887,.132);
  }
  l.canopy(0,3.021,2.067,11.464,23,p.ivory,p.green);
  l.box(p.velvet,0,4.193,2.564,8.917,1.342,.398);
  l.sign(0,4.193,2.778,8.806,1.27,label('GRAND CENTRAL MARKET','B R O A D W A Y    •    D O W N T O W N',p.chili,p.ivory,p.bulb));
  for(const s of sides){
    const cx=s*3.283;
    l.box(p.wood,cx,.608,2.831,3.856,.859,1.264);
    l.sign(cx,.591,3.481,3.635,.584,label(s>0?'FRESH  FRUIT':'FLOWERS','',p.pine,p.ivory,p.saffron));
    for(let i=-2;i<=2;i++){
      const x=cx+i*.733;
      l.box(p.sandstone,x,1.021,2.941,.712,.249,.992);
      for(let u=0;u<4;u++) {
        const hue=(s>0?[p.orange,p.chili,p.lime,p.saffron,p.green]:[p.rose,p.brass,p.lagoon,p.ivory,p.chili])[i+2];
        l.add(new T.IcosahedronGeometry(.192,0),hue,x+(u%2-.5)*.337,1.245+(u>1 ? .112 : 0),2.971+Math.floor(u/2)*.385);
      }
    }
  }
  for(const y of [1.729,4.874])sideWindows(l,5.788,1.896,6.028,y,5,1.896);
  for(let i=-3;i<=3;i++){
    l.cylinder(p.night,i*1.553,2.497,2.362,.044,.597);
    l.cylinder(p.brass,i*1.553,2.255,2.362,.221,.17,.08);
    l.oval(p.bulb,i*1.553,2.11,2.362,.108,.14,.108);
  }
}

function station(l:Lot){
  plaza(l);
  l.box(p.ivory,0,2.526,-1.248,11.256,4.676,5.49);
  hip(l,0,-1.238,4.738,11.739,5.95,1.376,.475,p.tile);
  l.box(p.brick,0,4.648,-1.194,11.63,.224,5.807);
  for(let j=-3;j<=3;j++) {
    l.arch(j*1.548,.263,1.546,1.193,3.637,p.brown,p.sandstone);
    l.glass(j*1.548,1.648,1.617,.961,2.455,2,p.wood);
  }
  l.box(p.ivory,-.962,3.467,2.052,4.453,6.055,1.645);
  l.arch(-.962,.435,2.983,3.471,4.19,p.glass,p.sandstone);
  l.glass(-.962,1.613,3.109,3.472,2.336,5,p.timber);
  l.sign(-.962,5.322,2.924,4.23,.925,label('UNION STATION','LOS ANGELES',p.ivory,p.wood,p.shade));
  hip(l,-.962,2.024,6.362,4.852,2.311,.954,.356,p.tile);
  const x=3.41,z=-.514;
  l.box(p.plaster,x,5.292,z,2.306,10.337,2.237);
  l.box(p.ivory,x,9.28,z,2.574,3.4,2.508);
  for(const y of [7.55,10.966])l.box(p.shade,x,y,z,2.832,.147,2.771);
  for(let j=-1;j<=1;j++)l.box(p.wood,x+j*.491,7.001,z+1.136,.157,1.017,.117);
  hip(l,x,z,11.061,3.227,3.189,1.317,.047,p.tile);
  const clock:Art=(c,w,h)=>{
    c.fillStyle=css(p.night);c.beginPath();c.arc(w/2,h/2,w*.491,0,tau);c.fill();
    c.fillStyle=css(p.ivory);c.beginPath();c.arc(w/2,h/2,w*.439,0,tau);c.fill();
    c.save();c.translate(w/2,h/2);c.fillStyle=css(p.timber);
    for(let i=0;i<12;i++){c.fillRect(-w*.017,-h*.413,w*.034,h*.087);c.rotate(tau/12);}
    c.rotate(.901);c.fillRect(-w*.022,-h*.312,w*.044,h*.35);
    c.rotate(-1.904);c.fillRect(-w*.029,-h*.258,w*.058,h*.311);c.restore();
  };
  for(let i=0;i<4;i++){
    const a=i*half;
    l.sign(x+Math.sin(a)*1.319,9.336,z+Math.cos(a)*1.299,2.09,2.09,clock,a);
  }
  l.cylinder(p.timber,x,12.639,z,.057,.714,.039);
  for(const side of sides)l.pot(side*4.44,2.913,1.455);
  sideWindows(l,5.641,1.434,5.066,2.353,4,2.631);
}

const builders:Record<string,(lot:Lot)=>void> = {
  shop,griffith,hollywood:cinema,lake:coffee,tacos,echo,river,stadium,downtown:cityHall,market,station,
};
export function landmarks(scene:T.Scene):void{
  const atlas=new Atlas();
  for(const place of places){
    const build=builders[place.id];
    if(!build)continue;
    const lot=new Lot(atlas);
    build(lot);
    lot.finish(scene,place.id,place.x,place.z);
  }
}
