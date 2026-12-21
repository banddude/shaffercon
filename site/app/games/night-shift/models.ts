import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Painted surfaces and lamps in the game world. All models face local +Z.
const paint = {
  ink: 0x18162b, rubber: 0x252138, denim: 0x354673, shirt: 0x3374ab,
  vest: 0xff621e, binding: 0xa93320, safety: 0xffdc35, sun: 0xffaf0d,
  stripe: 0xfffac6, hot: 0xfff6af, skin: 0xd78b56, blush: 0xc16943,
  hair: 0x4d2b25, tool: 0xcbdee9, leather: 0x995332, boot: 0x693724,
  enamel: 0x4685a4, edge: 0x77b0c6, panel: 0x243755, trim: 0x10182f,
  mint: 0x32ffdd, amber: 0xffb21a, danger: 0xfe3857, eye: 0xff4668,
  shell: 0xa83752, white: 0xffffff,
};
const p = paint;
const halfPi = Math.PI * .5;

// Bake all the paint, transforms and shapes of each rigid part into a single
// draw. Game loops animate the pivots only. No per-frame geometry allocation.
class Parts {
  private pos: number[] = [];
  private color: number[] = [];
  private normal: number[] = [];

  add(g: THREE.BufferGeometry, tint: number, x: number, y: number, z: number) {
    const c = new THREE.Color(tint);
    const vs = g.getAttribute('position'), ns = g.getAttribute('normal');
    for (let i = 0; i < (g.index?.count ?? vs.count); i++) {
      const k = g.index ? g.index.getX(i) : i;
      this.pos.push(vs.getX(k) + x, vs.getY(k) + y, vs.getZ(k) + z);
      this.color.push(c.r, c.g, c.b);
      this.normal.push(ns.getX(k), ns.getY(k), ns.getZ(k));
    }
    g.dispose();
  }

  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, radius = 0, roll = 0, pitch = 0) {
    const g = radius ? new RoundedBoxGeometry(w,h,d,1,radius) : new THREE.BoxGeometry(w,h,d);
    if (roll) g.rotateZ(roll);
    if (pitch) g.rotateX(pitch);
    this.add(g,c,x,y,z);
  }

  round(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    this.add(new THREE.SphereGeometry(1,10,7).scale(w/2,h/2,d/2),c,x,y,z);
  }

  disk(c: number, x: number, y: number, z: number, radius: number, depth: number, vertical = false, sides = 12) {
    const g = new THREE.CylinderGeometry(radius,radius,depth,sides);
    if (!vertical) g.rotateX(halfPi);
    this.add(g,c,x,y,z);
  }

  mesh(parent: THREE.Object3D, bright = false) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.normal,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.color,3));
    const mat = bright ? new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})
      : new THREE.MeshLambertMaterial({vertexColors:true});
    const part = new THREE.Mesh(g,mat);
    parent.add(part);
    return part;
  }
}

function pivot(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const joint = new THREE.Group();
  joint.position.set(x,y,z);
  parent.add(joint);
  return joint;
}

export function electrician() {
  const root = new THREE.Group();
  const hips = pivot(root,0,.63);
  const spine = pivot(hips);
  const head = pivot(spine,0,.57);
  const torso = new Parts(), face = new Parts(), eyes = new Parts(), lamp = new Parts();

  torso.box(p.denim,0,.013,0,.48,.19,.335,.06);
  torso.box(p.shirt,0,.294,-.005,.525,.44,.354,.08);
  torso.box(p.vest,0,.265,-.168,.51,.389,.065,.024);
  torso.box(p.stripe,0,.2,-.206,.518,.057,.014);
  torso.box(p.leather,0,.069,0,.543,.101,.403,.03);
  torso.box(p.tool,0,.065,.212,.107,.065,.036,.012);
  for (const side of [-1,1]) {
    torso.box(p.vest,.153*side,.284,.043,.232,.36,.33,.035);
    torso.box(p.stripe,.152*side,.29,.009,.06,.384,.428,.015);
    torso.box(p.stripe,.158*side,.199,.02,.24,.063,.411,.01);
  }
  torso.box(p.leather,.261,.021,-.04,.183,.222,.34,.034);
  torso.box(p.boot,.334,.038,-.028,.062,.09,.26,.013);
  torso.box(p.tool,.37,.045,-.025,.023,.06,.083);
  torso.box(p.ink,-.125,.333,.238,.1,.121,.044,.009);
  torso.box(p.tool,-.125,.347,.261,.07,.02,.009);
  // Rolled cable and two insulated handles on the back of the belt.
  torso.add(new THREE.TorusGeometry(.095,.025,5,13),p.safety,-.128,.078,-.242);
  torso.box(p.leather,.114,.065,-.21,.22,.16,.074,.02);
  torso.box(p.danger,.075,.205,-.233,.05,.16,.05,.018,.17);
  torso.box(p.shirt,.161,.195,-.236,.052,.14,.052,.018,-.13);
  torso.mesh(spine);

  face.box(p.skin,0,.158,.031,.596,.514,.535,.137);
  face.box(p.hair,0,.17,-.164,.625,.32,.286,.072);
  for (const side of [-1,1]) {
    face.round(p.skin,.307*side,.116,.026,.109,.178,.119);
    face.box(p.hair,.273*side,.205,.052,.091,.203,.208,.031);
    face.box(p.hair,.124*side,.238,.297,.114,.029,.023,.006,.13*side);
    face.round(p.blush,.195*side,.074,.281,.078,.049,.021);
    eyes.round(p.ink,.117*side,0,.301,.074,.117,.04);
    eyes.round(p.white,.117*side-.011,.022,.319,.025,.029,.01);
  }
  face.round(p.skin,0,.085,.302,.074,.054,.048);
  face.box(p.hair,0,.031,.299,.072,.018,.018,.007);
  face.box(p.hair,.049,.046,.297,.05,.019,.018,.006,.56);
  const blink = eyes.mesh(head);
  blink.position.y = .139;

  // The helmet silhouette and center ridge remain visible from overhead.
  face.add(new THREE.SphereGeometry(1,16,6,0,Math.PI*2,0,halfPi).scale(.386,.303,.375),p.safety,0,.308,0);
  face.box(p.sun,0,.313,.048,.826,.073,.856,.035);
  face.box(p.sun,0,.566,-.002,.094,.113,.431,.051);
  for (const side of [-1,1]) {
    face.box(p.sun,.169*side,.541,-.016,.038,.071,.269,.016,-.38*side);
  }
  face.box(p.safety,0,.616,.001,.093,.027,.204,.013);
  face.disk(p.ink,0,.422,.364,.123,.135);
  face.disk(p.tool,0,.422,.44,.097,.027);
  lamp.disk(p.hot,0,.422,.46,.082,.016);
  lamp.disk(p.white,0,.422,.47,.055,.006);
  lamp.box(p.stripe,0,.346,-.369,.283,.04,.023);
  face.mesh(head);
  lamp.mesh(head,true);

  const limbs = [-1,1].map(side => {
    const thigh = pivot(hips,.137*side,-.015,0);
    const shin = pivot(thigh,0,-.276,0);
    const arm = pivot(spine,.318*side,.405,0);
    const elbow = pivot(arm,0,-.228,0);
    const upper = new Parts(), lower = new Parts(), sleeve = new Parts(), hand = new Parts();
    upper.box(p.denim,0,-.126,0,.219,.342,.25,.052);
    upper.box(p.shirt,.105*side,-.144,-.01,.047,.154,.155,.014);
    lower.box(p.denim,0,-.107,0,.202,.237,.205,.033);
    lower.box(p.rubber,0,-.004,.107,.15,.148,.078,.024);
    lower.box(p.boot,0,-.225,0,.218,.181,.249,.033);
    lower.box(p.leather,0,-.245,.052,.245,.151,.346,.036);
    lower.box(p.ink,0,-.311,.051,.263,.056,.36,.022);
    lower.box(p.safety,0,-.168,.004,.224,.034,.245);
    sleeve.box(p.shirt,0,-.095,0,.194,.296,.23,.066);
    sleeve.box(p.stripe,0,-.133,0,.202,.051,.241,.018);
    hand.box(p.denim,0,-.078,0,.164,.191,.199,.035);
    hand.box(p.ink,0,-.149,0,.204,.07,.223,.021);
    hand.box(p.safety,0,-.227,.018,.21,.176,.231,.047);
    hand.round(p.sun,-.084*side,-.196,.089,.097,.125,.098);
    if (side < 0) {
      // Short spanner held across the glove. Its open jaw points forward.
      hand.box(p.tool,0,-.237,.142,.055,.066,.404,.012);
      hand.box(p.tool,0,-.237,.32,.083,.16,.067,.019);
      hand.box(p.tool,0,-.178,.366,.077,.047,.122,.01,.0,-.24);
      hand.box(p.tool,0,-.296,.366,.077,.047,.122,.01,.0,.24);
    }
    upper.mesh(thigh);
    lower.mesh(shin);
    sleeve.mesh(arm);
    hand.mesh(elbow);
    return {side,thigh,shin,arm,elbow};
  });

  let phase = 0, stride = 0, work = 0;
  function animate(elapsed: number, dt: number, speedFraction: number, working: boolean) {
    const step = Math.min(.08,Math.max(0,dt));
    const blend = 1 - Math.exp(-18*step);
    work += ((working ? 1 : 0) - work) * blend;
    stride += (THREE.MathUtils.clamp(speedFraction,0,1) * (1-work) - stride) * blend;
    phase += step * (7 + 7.4 * stride);
    const bounce = Math.sin(phase), breathe = Math.sin(3.6*elapsed);
    const turn = Math.sin(elapsed*15);
    hips.position.y = .63 + (.052*bounce*bounce-.029)*stride - work*.034;
    spine.rotation.x = .17*stride + work*(.19+.033*turn);
    spine.rotation.y = .108*bounce*stride + .104*turn*work;
    spine.position.y = .012*breathe;
    head.rotation.x = -.137-.094*stride + .02*breathe + work*.132;
    head.rotation.y = -.072*bounce*stride + .105*Math.sin(elapsed*1.29)*(1-stride)*(1-work);
    blink.scale.y = THREE.MathUtils.clamp(Math.abs((elapsed%3.37)-2.3)*17,.09,1);
    for (const {side,thigh,shin,arm,elbow} of limbs) {
      const lift = Math.max(0,side*Math.cos(phase)) * stride;
      thigh.rotation.x = -.67*bounce*side*stride - .57*lift - .3*work;
      shin.rotation.x = .98*lift + .55*work;
      // Keep the boot sole on the roof through a stride. The forward toe
      // reaches farther from the shin than the heel.
      const footAngle = thigh.rotation.x + shin.rotation.x;
      const toe = footAngle > 0 ? .211 : -.109;
      const reach = .015 + .276*Math.cos(thigh.rotation.x)
        + .339*Math.cos(footAngle) + toe*Math.sin(footAngle);
      hips.position.y = Math.max(hips.position.y, reach);
      arm.rotation.z = side * (.114+.09*work);
      arm.rotation.x = .56*bounce*side*stride - work*(1.18-.14*side*turn);
      elbow.rotation.x = -.25 - .64*stride - work*(.29+.16*side*turn);
    }
  }
  function skate(lift:number,compress:number,lean:number,push:number){
    const crouch=.27+.4*lift+.44*compress;
    hips.position.y=.63-.17*lift-.067*compress;
    spine.rotation.x=.19+.27*compress;
    spine.rotation.y=-.43;spine.rotation.z=lean*.19;
    head.rotation.y=-.76;head.rotation.x=-.12;
    for(const {side,thigh,shin,arm,elbow} of limbs){
      const stride=side<0?push:0;
      thigh.rotation.x=-crouch-.24*lift-.32*stride;
      shin.rotation.x=crouch*1.69+.31*lift+.57*stride;
      arm.rotation.z=side*(.57+.69*lift+.25*compress)-lean*.27;
      arm.rotation.x=side*.49+.31*lean;
      elbow.rotation.x=-.33-.55*lift;
    }
  }
  animate(0,0,0,false);
  return {root,animate,skate};
}

// The indicator on the roof and the gauge on the door both reflect the same
// switch. The marker and the needle orientation work without relying on hue.
export function cabinet(index: number) {
  const root = new THREE.Group();
  const metal = new Parts(), lights = new Parts(), pointer = new Parts();
  metal.box(p.trim,0,.1,0,1.44,.2,.94,.055);
  metal.box(p.trim,0,.94,0,1.294,1.58,.786,.076);
  metal.box(p.enamel,0,.92,.035,1.281,1.51,.77,.061);
  metal.box(p.panel,0,.933,.429,1.087,1.33,.055,.04);
  metal.box(p.edge,0,1.728,0,1.434,.141,.898,.049);
  metal.box(p.panel,0,1.782,0,1.209,.116,.689,.036);
  metal.box(p.trim,0,1.839,0,.974,.114,.494,.044);
  lights.box(p.white,0,1.953,0,.791,.198,.348,.063);
  lights.box(p.white,0,1.74,.455,.918,.052,.022);
  const n = 1 + (Math.abs(Math.floor(index)) % 5);
  for (let i=0;i<n;i++) {
    metal.disk(p.trim,(i-(n-1)*.5)*.127,2.052,0,.036,.011,true,8);
  }
  for (const side of [-1,1]) {
    metal.box(p.edge,side*.606,.914,.365,.115,1.393,.179,.018);
    metal.box(p.trim,side*.648,.952,-.019,.062,1.219,.511,.025);
    for (let i=0;i<5;i++) metal.box(p.edge,.681*side,.492+i*.119,-.019,.036,.048,.404);
    lights.box(p.white,side*.685,1.331,-.019,.026,.271,.097);
    metal.box(p.trim,.493*side,.222,.46,.104,.106,.03);
    metal.disk(p.tool,.493*side,.222,.486,.034,.031,false,6);
    metal.box(p.trim,.447*side,1.343,.453,.107,.412,.059,.014);
    for (let j=0;j<3;j++) lights.box(p.white,.447*side,1.219+.123*j,.489,.071,.053,.021);
  }
  metal.box(p.trim,0,1.34,.468,.694,.41,.084,.038);
  metal.box(p.stripe,0,1.341,.51,.584,.314,.028,.013);
  for (let i=-3;i<=3;i++) {
    const angle = i*.305;
    metal.box(i===3?p.danger:p.ink,.245*Math.sin(angle),1.23+.222*Math.cos(angle),.53,.022,.058,.015,0,-angle);
  }
  metal.disk(p.ink,0,1.227,.557,.047,.041);
  pointer.box(p.danger,0,.095,0,.031,.209,.025);
  const needle = pointer.mesh(root);
  needle.position.set(0,1.227,.545);
  metal.disk(p.trim,0,.742,.467,.363,.063);
  metal.disk(p.enamel,0,.742,.501,.335,.034);
  metal.disk(p.ink,0,.742,.521,.295,.026);
  const bolt = new THREE.Shape();
  bolt.moveTo(.021,.231);
  bolt.lineTo(-.161,-.018);
  bolt.lineTo(-.014,-.018);
  bolt.lineTo(-.051,-.234);
  bolt.lineTo(.165,.042);
  bolt.lineTo(.026,.042);
  bolt.lineTo(.114,.231);
  bolt.closePath();
  lights.add(new THREE.ExtrudeGeometry(bolt,{depth:.029,bevelEnabled:false}),p.white,0,.742,.54);
  metal.box(p.trim,0,.273,.456,.754,.111,.058);
  for (let i=-2;i<=2;i++) metal.box(p.safety,i*.128,.274,.49,.064,.113,.019,0,-.51);
  for (let j=0;j<3;j++) metal.box(p.edge,-.567,.467+j*.431,.479,.071,.181,.066);
  metal.box(p.tool,.432,.839,.509,.068,.322,.099,.022);
  metal.mesh(root);
  const status = lights.mesh(root,true);
  function setPowered(powered: boolean) {
    status.material.color.setHex(powered ? p.mint : p.amber);
    needle.rotation.z = powered ? -.53 : .92;
  }
  setPowered(false);
  return {root,setPowered};
}

export function drone() {
  const root = new THREE.Group();
  const frame = new Parts(), signal = new Parts();
  frame.box(p.ink,0,.01,0,.822,.612,.702,.17);
  frame.box(p.shell,0,.045,-.038,.872,.477,.636,.108);
  frame.box(p.rubber,0,.013,.274,.82,.412,.207,.104);
  frame.box(p.trim,0,.025,.375,.727,.293,.043,.014);
  frame.box(p.danger,0,.312,-.031,.351,.091,.407,.04);
  frame.box(p.ink,0,.362,-.031,.23,.041,.291,.02);
  signal.box(p.eye,0,.389,-.032,.144,.024,.2,.009);
  for (const side of [-1,1]) {
    // Canted eye panels and offset antenna give the damaged bot a scowl.
    signal.box(p.eye,side*.165,.057,.411,.236,.107,.035,.012,side*.345);
    signal.box(p.hot,side*.135,.045,.431,.041,.066,.01,0,side*.345);
    frame.box(p.rubber,.469*side,-.014,-.019,.228,.221,.249,.031);
    frame.disk(p.ink,.511*side,.027,-.009,.134,.385,true);
    frame.disk(p.tool,.511*side,.208,-.009,.138,.085,true);
    frame.disk(p.ink,.511*side,-.199,-.009,.153,.097,true);
    signal.disk(p.eye,.511*side,-.25,-.009,.119,.059,true);
    signal.disk(p.hot,.511*side,-.288,-.009,.074,.04,true);
    signal.disk(p.eye,.511*side,.258,-.009,.09,.028,true);
    frame.box(p.tool,.262*side,-.253,.062,.066,.196,.085,0,.294*side);
    frame.box(p.ink,.294*side,-.351,.058,.136,.079,.147,.026);
  }
  for (let i=-1;i<=1;i++) frame.box(p.tool,i*.082,-.198,.311,.036,.102,.067);
  frame.box(p.ink,-.228,.334,-.071,.066,.318,.066,0,.394);
  frame.box(p.tool,-.3,.481,-.071,.168,.052,.058,0,-.348);
  signal.round(p.eye,-.393,.518,-.071,.15,.15,.15);
  const shell = pivot(root,0,-.03);
  shell.scale.x = .95;
  frame.mesh(shell);
  signal.mesh(shell,true);

  return root;
}
