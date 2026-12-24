// Day Shift models. Local +Z is forward. Each model, including its articulated
// parts, takes one draw call and needs no downloads, fonts or canvas textures.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {logoDecal} from './decal';

const pi=Math.PI, half=pi/2, sides=[-1,1];
const coal=0x191f35, tire=0x242638, glass=0x254c6c, glint=0x6ebddd;
const white=0xfaf7f1, trim=0xaac3d2, silver=0xdbe9f4, blue=0x1251ab, sky=0x26abec;
const gold=0xffbc28, orange=0xff641c, red=0xf73c41, mint=0x2ae0bd, pink=0xf45e94;
const unit=new T.BoxGeometry(), ball=new T.SphereGeometry(.5,9,6);
const circle=new T.CylinderGeometry(.5,.5,1,16).rotateZ(half),cone=new T.ConeGeometry(.5,1,10);
const arch=new T.CylinderGeometry(.449,.449,1,12,1,false,0,pi).rotateZ(half);
// Cache construction templates, especially the repeated limb and head shapes.
// Only the final merged geometries are uploaded to the GPU.
const rounded=new Map<string,RoundedBoxGeometry>();
const paint=new T.MeshLambertMaterial({vertexColors:true});

class Rig {
  private pos:number[]=[];
  private nrm:number[]=[];
  private colors:number[]=[];
  private indexes:number[]=[];
  private weights:number[]=[];
  private joints:number[]=[];
  private bones:T.Bone[]=[];
  private offset=new T.Vector3();
  private current=0;
  readonly root=new T.Group();
  bone(parent:T.Bone|null,x=0,y=0,z=0){
    const b=new T.Bone();
    b.position.set(x,y,z);
    (parent??this.root).add(b);
    this.bones.push(b);
    this.use(b);
    return b;
  }
  use(b:T.Bone){
    this.current=this.bones.indexOf(b);
    b.getWorldPosition(this.offset);
  }
  add(c:number,g:T.BufferGeometry,x:number,y:number,z:number,w=1,h=1,d=1,roll=0,pitch=0,yaw=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
    const color=new T.Color(c);
    const p=g.getAttribute('position'),n=g.getAttribute('normal');
    const base=this.pos.length/3;
    const v=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d).applyQuaternion(q).add(this.offset);
      this.pos.push(v.x+x,v.y+y,v.z+z);
      v.set(n.getX(i)/w,n.getY(i)/h,n.getZ(i)/d).normalize().applyQuaternion(q);
      this.nrm.push(v.x,v.y,v.z);
      this.colors.push(color.r,color.g,color.b);
      this.joints.push(this.current,0,0,0);
      this.weights.push(255,0,0,0);
    }
    for(let i=0;i<(g.index?.count??p.count);i++)this.indexes.push(base+(g.index?g.index.getX(i):i));
  }
  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,roll=0,pitch=0,yaw=0){
    if(!r)this.add(c,unit,x,y,z,w,h,d,roll,pitch,yaw);
    else {
      const key=[w,h,d,r].join('/');
      let g=rounded.get(key);
      if(!g){g=new RoundedBoxGeometry(w,h,d,1,r);rounded.set(key,g);}
      this.add(c,g,x,y,z,1,1,1,roll,pitch,yaw);
    }
  }
  oval(c:number,x:number,y:number,z:number,w:number,h:number,d:number,roll=0,pitch=0){
    this.add(c,ball,x,y,z,w,h,d,roll,pitch);
  }
  axle(c:number,x:number,y:number,z:number,r:number,d:number){
    this.add(c,circle,x,y,z,d,r*2,r*2);
  }
  finish(){
    const g=new T.BufferGeometry();
    g.setIndex(this.indexes);
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(this.nrm,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.computeBoundingSphere();
    if(this.bones.length){
      g.setAttribute('skinIndex',new T.Uint8BufferAttribute(this.joints,4));
      g.setAttribute('skinWeight',new T.Uint8BufferAttribute(this.weights,4,true));
      const mesh=new T.SkinnedMesh(g,paint);
      this.root.add(mesh);
      this.root.updateMatrixWorld(true);
      const skeleton=new T.Skeleton(this.bones);
      mesh.bind(skeleton);
      mesh.boundingSphere=g.boundingSphere!.clone();
      mesh.boundingSphere.radius+=.7;
      g.addEventListener('dispose',()=>skeleton.dispose());
    }else this.root.add(new T.Mesh(g,paint));
    return this.root;
  }
}

const bolt=new T.ShapeGeometry(new T.Shape([
  new T.Vector2(.025,.5),new T.Vector2(.31,.5),new T.Vector2(.04,.09),
  new T.Vector2(.29,.09),new T.Vector2(-.18,-.53),new T.Vector2(-.055,-.055),
  new T.Vector2(-.33,-.055),
]));
function wheel(b:Rig,s:number,x:number,y:number,z:number,r:number,detailed=false){
  b.axle(tire,x,y,z,r,.22);
  b.axle(trim,x+s*.112,y,z,r*.63,.022);
  if(detailed){
    b.axle(coal,x+s*.127,y,z,r*.49,.026);
    for(let i=0;i<3;i++)b.box(silver,x+s*.145,y,z,.022,r*1.08,.046,0,0,i*pi/3);
    b.axle(blue,x+s*.16,y,z,.059,.03);
  }else b.axle(coal,x+s*.126,y,z,.058,.018);
}

export function van(){
  const a=new Rig(),body=a.bone(null);
  a.box(coal,0,.39,0,1.79,.25,4.19,.08);
  a.box(white,0,.855,0,1.98,.92,4.22,.145);
  a.box(white,0,1.52,-.425,1.975,1.18,3.36,.155);
  a.box(glass,0,1.566,1.349,1.78,.884,.12,.048,0,-.427);
  a.box(glint,0,1.872,1.274,1.717,.082,.032,0,0,-.427);
  a.box(white,0,2.025,-.462,1.915,.217,3.346,.081);
  a.box(blue,0,.558,.01,2.003,.295,4.18,.075);
  for(const s of sides){
    a.box(white,.903*s,1.568,1.34,.109,.912,.135,.029,0,-.427);
    a.box(glass,.978*s,1.65,.846,.044,.59,.79,.021);
    a.box(glint,1.005*s,1.859,.844,.008,.057,.683);
    a.box(glint,1.005*s,1.676,.66,.008,.304,.066,0,0,.37);
    a.box(trim,.99*s,1.267,.319,.009,1.177,.018);
    a.box(coal,1.01*s,1.22,.538,.041,.058,.225);
    a.box(coal,1.031*s,1.367,1.194,.28,.061,.069);
    a.box(coal,1.146*s,1.431,1.185,.12,.286,.154,.045);
    a.box(silver,1.146*s,1.431,1.101,.092,.215,.02);
    a.box(sky,.994*s,.781,0,.021,.076,3.963);
    a.box(blue,.987*s,.881,-.135,.022,.04,3.568);
    a.add(blue,bolt,1.003*s,1.075,1.06,.506,.443,1,0,0,s*half);
    for(const z of [-1.394,1.435]){
      a.add(coal,arch,s*.915,.393,z,.184);
      a.box(coal,.864*s,.265,z-.364,.228,.311,.05);
    }
    // Tail lamps, door hinges and two-tone reflector bars.
    a.box(red,.846*s,1.126,-2.102,.128,.574,.063,.027);
    a.box(gold,.846*s,1.206,-2.137,.123,.104,.017);
    a.box(white,.846*s,.953,-2.137,.123,.076,.017);
    a.box(glass,.397*s,1.668,-2.106,.693,.49,.05,.025);
    a.box(glint,.397*s,1.849,-2.135,.639,.051,.009);
    a.box(coal,.127*s,1.296,-2.121,.117,.061,.054);
    a.box(white,.705*s,1.045,2.105,.404,.214,.072,.03);
    a.box(gold,.856*s,1.045,2.143,.08,.19,.015);
    a.box(silver,.404*s,1.267,1.565,.476,.04,.034,0,-.09);
    a.box(blue,s*.696,.543,-2.139,.351,.113,.014);
  }
  a.box(trim,0,1.418,-2.112,.021,1.25,.018);
  a.box(white,0,1.003,-2.126,1.49,.46,.035);
  a.box(red,0,2.032,-2.092,.527,.082,.063);
  for(const s of sides){
    a.box(coal,0,.455,s*2.099,2,.237,.189,.058);
    a.box(silver,0,.522,s*2.195,.497,.168,.025);
    a.box(blue,0,.528,s*2.211,.319,.044,.017);
  }
  a.box(coal,0,.968,2.114,.976,.396,.055,.023);
  for(let y=0;y<3;y++)a.box(trim,0,.844+y*.119,2.147,.867,.03,.023);
  a.box(blue,0,.975,2.183,.23,.246,.051);
  a.add(white,bolt,0,.979,2.213,.227,.196);
  // Twin roof rails, extension ladder, orange ratchet straps and conduit tubes.
  for(const z of [-1.67,-.296,.917]){
    for(const s of sides)a.box(coal,.789*s,2.177,z,.149,.139,.124);
    a.box(trim,0,2.25,z,1.852,.079,.125);
  }
  for(const x of [-.697,-.067]){
    a.box(orange,x,2.374,-.182,.087,.154,3.792);
    a.box(gold,x,2.464,-.25,.067,.067,3.325);
    for(const z of [-2.06,1.689])a.box(coal,x,2.382,z,.103,.176,.091);
  }
  for(let i=0;i<13;i++)a.box(silver,-.379,2.39,-1.839+i*.271,.567,.07,.078);
  for(const x of [.34,.54,.74]){
    a.add(silver,circle,x,2.372,-.196,3.385,.157,.157,0,0,half);
    a.add(coal,circle,x,2.372,-1.899,.028,.131,.131,0,0,half);
  }
  for(const z of [-1.572,.935])a.box(blue,0,2.496,z,1.565,.042,.092);
  const wheels:{pivot:T.Bone;hub:T.Bone;front:boolean}[]=[];
  for(const s of sides)for(const end of sides){
    const pivot=a.bone(null,s*.944,.376,end===1?1.435:-1.394);
    const hub=a.bone(pivot);
    wheel(a,s,0,0,0,.376,true);
    wheels.push({pivot,hub,front:end===1});
  }
  const root=a.finish();
  // The real logo, on both sides and the back doors. It leans with the body.
  for(const s of sides){const d=logoDecal(1.98,{px:1024});d.position.set(1.003*s,1.45,-.82);d.rotation.y=s*half;body.add(d);}
  {const d=logoDecal(1.36,{px:512});d.position.set(0,1.003,-2.146);d.rotation.y=pi;body.add(d);}
  let last=0,spin=0;
  return {root,animate(t:number,speed:number,steer:number){
    const dt=Math.min(.09,Math.max(0,t-last));last=t;
    spin=(spin+speed*dt/.376)%(pi*2);
    for(const w of wheels){
      if(w.front)w.pivot.rotation.y=steer*.45;
      w.hub.rotation.x=spin;
    }
    const motion=Math.min(1,Math.abs(speed)*.095);
    body.rotation.z=steer*.044*motion;
    body.position.y=.016*motion*Math.sin(t*17);
  }};
}

// Skin, hair, jacket, trousers, accent and overall height scale, in place order.
const outfits=[
 [0xc77949,0x3e2331,blue,0x344169,gold,.98],
 [0x955037,0x302536,0x5d449d,0x323252,mint,1.04],
 [0xf0b086,0x7c342a,0xb72448,coal,gold,1.03],
 [0xe3a16e,0x251c2c,0xffe3b4,0x396287,0x0d816f,.95],
 [0xb96e46,0x482935,white,0x344155,0xe94424,1],
 [0x764331,0x2a1924,0x16a0b7,0x295a94,orange,1.06],
 [0xefaf82,0x78384e,0x632da7,0x2f3d5c,0x51deac,.91],
 [0xc78057,0x241f35,white,0x4c68ae,blue,.97],
 [0x94503e,0x433044,0x174567,0x1a2947,0xe3656b,1.04],
 [0xedb486,0xa4a1a6,0xc2375b,0x423454,0xffb623,.94],
 [0x64382c,0x1e1b29,0x233d6d,0x1b2a45,gold,1.075],
];

export function person(index:number){
  const i=Math.abs(Math.trunc(index))%11, local=index>=0 && index<11;
  const [skin,hair,base,pants,accent,height]=outfits[i];
  const shirt=local?base:[mint,pink,blue,orange,white,sky][Math.abs(index)%6];
  const a=new Rig(),hips=a.bone(null,0,.647,0);
  a.box(pants,0,0,0,.456,.189,.304,.056);
  const chest=a.bone(hips,0,.038,0);
  a.box(shirt,0,.227,0,.507,.512,.335,.086);
  a.box(skin,0,.472,0,.213,.149,.202,.046);
  a.box(accent,0,.027,0,.505,.047,.332);
  a.oval(white,0,.434,.012,.321,.123,.342);

  if(!local){
    a.box(accent,0,.237,-.198,.411,.473,.236,.07);
    a.box(pants,0,.159,-.317,.33,.174,.038,.016);
    for(const s of sides)a.box(accent,s*.171,.271,.133,.048,.391,.091,.019);
  }else if(i===3 || i===4 || i===9){
    // Apron bib, straps, topstitching and a pocket with two colored pens.
    a.box(accent,0,.124,.166,.414,.473,.068,.028);
    for(const s of sides)a.box(accent,s*.141,.376,.13,.058,.219,.105,.015);
    a.box(shirt,0,.048,.207,.214,.143,.019);
    a.box(pants,.057,.116,.214,.026,.122,.026);
    a.box(gold,.008,.116,.214,.026,.122,.026);
    a.oval(white,0,.271,.209,.143,.127,.026);
    a.oval(accent,0,.271,.222,.065,.076,.017,-.36);
  }else if(i===5 || i===0){
    a.box(accent,0,.213,-.148,.519,.417,.092,.034);
    for(const s of sides){
      a.box(accent,s*.169,.219,.073,.176,.423,.264,.044);
      a.box(white,s*.169,.268,.208,.142,.063,.013);
      a.box(pants,s*.124,.116,.212,.265,.053,.022);
    }
    a.box(trim,0,.114,.238,.113,.072,.023);
  }else if(i===6 || i===7){
    if(i===7)for(let k=-3;k<=3;k++)a.box(accent,k*.06,.196,.168,.008,.36,.008);
    else a.oval(shirt,0,.428,-.18,.523,.331,.298);
    a.add(accent,bolt,0,.248,.184,.32,.316);
    for(const s of sides)a.box(accent,.064*s,.395,.197,.022,.191,.021);
  }else{
    a.box(white,0,.29,.161,.159,.265,.026);
    for(const s of sides){
      a.box(shirt,s*.117,.286,.167,.094,.338,.039,0,-s*.309);
      if(i===2)a.oval(coal,s*.048,.36,.209,.12,.094,.055,-s*.3);
      if(i===10)a.box(gold,s*.192,.464,0,.117,.053,.197);
    }
    if(i===8 || i===10)a.box(accent,0,.298,.195,.048,.233,.027);
    for(let k=0;k<3;k++)a.oval(accent,0,.062+.058*k,.18,.035,.035,.03);
    if(i===1)a.add(gold,bolt,.154,.319,.201,.127,.129);
    else a.box(gold,.16,.291,.194,.096,.05,.025);
  }
  const head=a.bone(chest,0,.485,0);
  a.box(skin,0,.19,.019,.563,.509,.509,.135);
  a.box(hair,0,.309,-.112,.595,.349,.362,.114);
  a.oval(hair,0,.395,.016,.648,.274,.609);
  a.oval(skin,0,.124,.275,.078,.061,.064);
  for(const s of sides){
    a.oval(skin,s*.284,.129,.019,.104,.142,.093);
    a.box(hair,s*.252,.241,.025,.09,.186,.197,.04);
    a.box(hair,.122*s,.261,.272,.105,.028,.024,0,s*.129);
    a.box(coal,.032*s,.078,.278,.08,.014,.018,0,s*.249);
    if(i===1 || i===8 || i===9)a.oval(gold,.302*s,.064,.056,.044,.06,.048);
    if(i===1 || i===9){
      a.add(coal,new T.TorusGeometry(.099,.012,4,14),.116*s,.179,.299);
      if(s>0)a.box(coal,0,.183,.301,.044,.018,.013);
    }
    if(i===5){
      a.box(coal,.126*s,.184,.294,.233,.142,.032,.016);
      a.box(sky,.14*s,.202,.314,.041,.089,.009,0,-.54);
    }
    if(i===4 || i===10)a.oval(hair,.056*s,.103,.286,.126,.063,.044,-s*.177);
  }
  if(local && (i===0 || i===7 || i===10 || i===2)){
    const cap=i===7?blue:shirt;
    a.oval(cap,0,.422,-.017,.695,.324,.676);
    a.box(cap,0,.382,.19,.647,.066,.515,.031);
    if(i!==7)a.box(gold,0,.414,.328,.466,.033,.021);
    a.oval(i===7?white:gold,0,.478,.312,.091,.084,.028);
    if(i===0){
      a.axle(coal,.324,.182,0,.099,.084);
      a.box(coal,.336,.145,.158,.021,.021,.316,0,0,.249);
      a.oval(coal,.317,.103,.317,.064,.06,.065);
    }
  }else if(i===4 && local){
    a.box(white,0,.443,0,.607,.203,.529,.06);
    for(let j=-1;j<=1;j++)a.oval(white,.189*j,.561-.054*Math.abs(j),0,.34,.312,.621);
  }else if(i===6){
    a.oval(accent,0,.464,0,.676,.436,.637);
    a.box(accent,0,.396,.006,.691,.149,.648,.069);
    a.box(white,.111,.385,.335,.105,.077,.021);
    a.oval(hair,0,.166,-.217,.642,.407,.379);
  }else if(i===1 || i===8 || i===5){
    if(i===8)a.oval(hair,0,.554,-.129,.394,.321,.414);
    else for(let c=0;c<9;c++){
      const u=c*pi*2/9;
      a.oval(hair,.227*Math.sin(u),.402+.034*Math.sin(u*4),.211*Math.cos(u),.266,.244,.26);
    }
    if(i===5)a.box(coal,0,.206,.29,.11,.04,.043);
  }else{
    a.oval(hair,.062,.375,.19,.527,.171,.216,-.18);
    a.oval(hair,0,.078,-.211,.64,.418,.344);
    if(i===3)a.oval(hair,0,.296,-.31,.291,.421,.287);
  }
  const eyes=a.bone(head,0,.173,.27);
  for(const s of sides){
    a.oval(coal,.118*s,0,0,.067,.094,.036);
    a.oval(white,.118*s-.01,.017,.018,.021,.023,.009);
  }
  const limbs=sides.map(s=>{
    const arm=a.bone(chest,.312*s,.365,0);
    a.box(shirt,0,-.102,0,.164,.293,.217,.061);
    a.box(accent,0,-.174,0,.169,.055,.219);
    a.oval(skin,0,-.297,.021,.157,.277,.178);
    a.oval(skin,0,-.413,.052,.166,.172,.184);
    if(local && s===1 && i===3){
      a.add(white,circle,0,-.366,.188,.24,.142,.142,0,half);
      a.add(coal,circle,0,-.241,.188,.029,.166,.166,0,half);
      a.add(accent,circle,0,-.356,.188,.067,.145,.145,0,half);
    }
    if(local && s===1 && (i===8 || i===0)){
      a.box(pants,0,-.421,.147,.252,.326,.052,.022);
      a.box(white,0,-.418,.179,.219,.273,.018);
      a.box(trim,0,-.272,.192,.105,.056,.025);
      for(let k=0;k<3;k++)a.box(blue,0,-.341-k*.048,.193,.129,.017,.013);
    }
    const leg=a.bone(hips,s*.119,-.012,0);
    a.box(pants,0,-.147,0,.211,.357,.242,.038);
    const shin=a.bone(leg,0,-.296,0);
    a.box(i===5?skin:pants,0,-.104,0,.196,.262,.22,.033);
    a.box(i===6?accent:coal,0,-.23,.043,.214,.157,.304,.034);
    a.box(white,0,-.309,.043,.22,.06,.314);
    a.box(accent,0,-.195,.183,.156,.034,.046);
    return {s,leg,shin,arm};
  });
  const root=a.finish();
  root.scale.setScalar(height);
  function animate(t:number,walking:boolean){
    const time=t+index*1.83,phase=time*7.65;
    const swing=walking?Math.sin(phase):0;
    const wave=!walking && local && (time%6)>4.5 ? Math.sin((time%6-4.5)*pi/1.5):0;
    chest.position.y=.038+Math.sin(time*3.61)*.009;
    chest.rotation.y=-swing*.107;
    head.rotation.x=-.079+.036*Math.sin(time*2.32);
    head.rotation.y=walking?.073*swing:.24*Math.sin(time*1.52);
    head.rotation.z=.046*Math.cos(time*1.84);
    eyes.scale.y=Math.min(1,.1+Math.abs((time%3.36)-1.54)*16);
    let reach=.63;
    for(const {s,leg,shin,arm} of limbs){
      const lift=walking?Math.max(0,s*Math.cos(phase)):0;
      leg.rotation.x=-s*swing*.51-lift*.36;
      shin.rotation.x=.661*lift;
      const joint=leg.rotation.x+shin.rotation.x;
      reach=Math.max(reach,.012+.296*Math.cos(leg.rotation.x)+.339*Math.cos(joint)+Math.sin(joint)*(joint>0?.2:-.114));
      arm.rotation.x=s*swing*.52-(s===1 && local && [0,3,8].includes(i)?.48:.114);
      arm.rotation.z=s*(.097+.024*Math.sin(time*2.4))-(s<0?wave*(2.61+.208*Math.sin(time*16)):0);
    }
    hips.position.y=reach;
  }
  animate(0,false);
  return {root,animate};
}

export function skateboard(){
  const a=new Rig();
  // Laminated maple edge, coral resin underside and dark grip tape.
  a.box(pink,0,.144,0,.392,.043,1.043,.02);
  a.box(gold,0,.165,0,.395,.021,1.042);
  a.box(coal,0,.18,0,.387,.02,1.04);
  a.add(mint,bolt,0,.191,0,.35,.477,1,0,-half);
  for(const s of sides){
    a.box(pink,0,.173,.593*s,.392,.048,.224,.023,0,-s*.274);
    a.box(coal,0,.198,.587*s,.38,.02,.222,.01,0,-s*.274);
    a.box(mint,0,.221,.657*s,.365,.013,.044,0,0,-s*.274);
    a.box(silver,0,.114,.393*s,.163,.053,.11);
    a.axle(trim,0,.072,.393*s,.034,.332);
    for(const k of sides){
      a.axle(mint,.177*k,.069,.393*s,.069,.093);
      a.axle(coal,.224*k,.069,.393*s,.038,.019);
      a.axle(gold,.235*k,.069,.393*s,.016,.007);
      for(const z of [.365,.422])a.box(trim,.054*k,.191,z*s,.016,.003,.016);
    }
  }
  return a.finish();
}

export function car(index:number){
  const n=Math.abs(Math.trunc(index));
  const a=new Rig(),bus=n%8===7;
  if(bus){
    const stripe=n%16===7?orange:0x129baa;
    a.box(coal,0,.43,0,1.869,.302,5.663);
    a.box(white,0,1.477,0,2.026,2.29,5.81,.131);
    a.box(stripe,0,.887,0,2.051,.785,5.825,.067);
    a.box(glass,0,1.863,0,2.053,1.025,5.833,.081);
    a.box(white,0,2.47,0,2.077,.271,5.836,.066);
    a.box(silver,0,2.667,-.558,1.272,.234,2.266,.088);
    for(let i=0;i<6;i++)a.box(trim,0,2.79,-1.258+i*.14,.934,.041,.063);
    a.box(coal,0,2.283,2.928,1.619,.246,.036);
    for(const s of sides){
      a.box(coal,0,.463,2.893*s,2.064,.192,.183);
      a.box(s>0?white:red,.777,.81,s*2.917,.303,.201,.039);
      a.box(s>0?white:red,-.777,.81,s*2.917,.303,.201,.039);
      a.box(stripe,0,2.447,s*2.92,2,.062,.041);
      a.box(trim,0,1.815,s*2.919,.037,.683,.027);
      for(const z of [-1.861,1.715])wheel(a,s,s*.951,.37,z,.37);
      for(let j=0;j<6;j++){
        a.box(white,1.03*s,1.869,-2.59+j*.879,.036,.983,.087);
        a.box(glint,1.03*s,2.111,-2.142+j*.879,.028,.107,.612);
      }
    }
    for(const z of [-.911,2.363]){
      a.box(coal,-1.044,1.447,z,.048,1.944,.834);
      for(const s of sides)a.box(glass,-1.072,1.486,z+s*.194,.022,1.684,.33);
    }
    for(let j=0;j<9;j++)a.box(gold,-.611+j*.153,2.283,2.955,.115,.124-(j%3)*.027,.023);
  }else{
    const color=[0x19acb6,0xeb654c,0xf3c43d,0x6c79c7,0xededdf,0x78beb6,0xae3d72,blue][n%8];
    const wagon=n%3===0,cab=n%8===2;
    const h=wagon?1.273:1.132;
    a.box(coal,0,.328,0,1.51,.267,3.375,.088);
    a.box(color,0,.682,0,1.691,.751,3.626,.161);
    a.box(glass,0,h,wagon?-.321:-.143,1.442,.716,wagon?2.621:2.025,.222);
    a.box(color,0,h+.331,wagon?-.345:-.183,1.413,.134,wagon?2.504:1.788,.064);
    a.box(glass,0,h,.857,1.364,.651,.352,.071,0,-.606);
    a.box(glint,0,h+.138,.95,1.216,.081,.106,0,0,-.606);
    if(cab){
      a.box(coal,0,h+.446,0,.653,.137,.283);
      a.box(gold,0,h+.525,0,.592,.106,.224);
    }
    for(const s of sides){
      a.box(coal,0,.387,1.798*s,1.589,.198,.108);
      a.box(silver,0,.473,1.858*s,.361,.132,.019);
      a.box(coal,.719*s,h+.017,-.088,.044,.563,.082);
      a.box(glint,.724*s,h+.152,.247,.018,.044,.492);
      a.box(color,.829*s,.982,.702,.183,.121,.199);
      a.box(white,.532*s,.804,1.813,.406,.157,.058);
      a.box(red,.532*s,.784,-1.813,.406,.157,.058);
      a.box(coal,.851*s,.806,-.295,.027,.051,.143);
      for(const z of [-1.086,1.118])wheel(a,s,.772*s,.302,z,.302);
    }
    a.box(coal,0,.771,1.809,.502,.181,.035);
    a.box(trim,0,.793,1.831,.427,.038,.018);
  }
  return a.finish();
}

// One floppy ear, a white blaze and a tiny enamel lightning tag.
/** A present. Jo wrapped it, so there is a lot of tape. */
export function present(){
  const a=new Rig();a.bone(null,0,0,0);
  a.box(blue,0,.27,0,.62,.52,.62,.02);a.box(blue,0,.545,0,.68,.13,.68,.02);
  for(const y of [.27,.545]){const d=y>.4?.69:.63,h=y>.4?.135:.525;a.box(white,0,y,0,.13,h,d);a.box(white,0,y,0,d,h,.13);}
  for(const s of sides){a.oval(white,s*.135,.69,0,.27,.15,.13,s*.42);a.oval(white,s*.09,.655,.10,.08,.06,.26,s*.2,.3);}
  a.oval(white,0,.665,0,.12,.11,.12);
  return a.finish();
}

/** In December there is a hat. He did not get a vote. */
export function puppy(hat=false){
  const ginger=0xdc7942,dark=0x863c2c,cream=0xffebc5;
  const a=new Rig(),body=a.bone(null,0,.324,0);
  a.oval(ginger,0,.002,0,.458,.451,.733);
  a.oval(cream,0,-.064,.155,.438,.369,.479);
  a.oval(sky,0,.098,.202,.436,.172,.394);
  a.oval(gold,0,-.015,.394,.112,.139,.045);
  a.add(blue,bolt,0,-.015,.42,.111,.102);
  const tail=a.bone(body,0,.046,-.286);
  a.oval(ginger,0,.056,-.119,.145,.161,.373,0,.495);
  a.oval(cream,0,.163,-.255,.148,.144,.201,0,.855);
  const head=a.bone(body,0,.176,.234);
  a.oval(ginger,0,.082,.023,.589,.503,.482);
  a.oval(cream,0,.111,.061,.112,.467,.432);
  a.oval(dark,-.119,.095,.195,.204,.202,.105);
  a.oval(coal,0,-.033,.218,.174,.144,.123);
  for(const s of sides){
    a.oval(cream,s*.074,.009,.237,.203,.148,.169);
    a.oval(cream,s*.126,.192,.211,.078,.029,.04,s*.221);
  }
  a.oval(coal,0,.061,.309,.115,.08,.087);
  a.oval(silver,-.019,.078,.346,.025,.014,.013);
  const tongue=a.bone(head,0,-.06,.269);
  a.oval(pink,0,-.035,.008,.092,.131,.06);
  if(hat){
    a.bone(head,-.015,.315,-.02);
    a.oval(white,0,.012,0,.36,.10,.34,.10);
    a.add(red,cone,-.02,.13,-.01,.28,.25,.27,.26);
    a.add(red,cone,-.115,.235,-.015,.135,.19,.135,1.3);
    a.oval(white,-.205,.245,-.015,.105,.105,.105);
  }
  const eyes=a.bone(head,0,.109,.228);
  for(const s of sides){
    a.oval(coal,s*.118,0,.006,.085,.107,.061);
    a.oval(white,s*.118-.016,.017,.036,.029,.031,.012);
  }
  const ears=sides.map(s=>{
    const ear=a.bone(head,s*.194,.206,-.019);
    if(s>0){
      a.oval(dark,.058,.069,0,.188,.293,.174,-.503);
      a.oval(0xd78a77,.058,.069,.06,.101,.19,.081,-.503);
    }else{
      a.oval(dark,-.061,-.044,0,.197,.354,.219,.335);
      a.oval(dark,-.106,-.16,.016,.184,.174,.229);
    }
    return ear;
  });
  const paws:{leg:T.Bone;side:number}[]=[];
  for(const s of sides)for(const d of sides){
    const leg=a.bone(body,s*.139,-.039,d*.185);
    a.oval(ginger,0,-.088,0,.155,.243,.157);
    a.oval(cream,0,-.213,.023,.161,.144,.216);
    paws.push({leg,side:s*d});
  }
  const root=a.finish();
  /** `joy` is how much petting is going on. */
  function animate(t:number,walking:boolean,joy=0){
    const stride=walking?Math.sin(t*13):0;
    body.position.y=.324+.022*stride*stride+.055*joy*Math.abs(Math.sin(t*8.5));body.rotation.y=.24*joy*Math.sin(t*17);
    for(const {leg,side} of paws)leg.rotation.x=side*.68*stride;
    head.rotation.y=Math.sin(t*2.64)*.25;
    head.rotation.z=Math.sin(t*1.64)*.188;
    head.rotation.x=-.237+.061*Math.sin(t*4.85)-.26*joy;
    tail.rotation.y=.881*Math.sin(t*(joy?26:13));
    tail.rotation.x=.193+.044*Math.sin(t*15);
    ears[0].rotation.x=.279*stride;
    ears[1].rotation.z=.116*Math.sin(t*5);
    eyes.scale.y=joy>.4?.16:Math.min(1,.09+Math.abs((t%3.11)-1.71)*15);
    tongue.scale.y=.924+.228*Math.sin(t*15);
  }
  animate(0,false);
  return {root,animate};
}
