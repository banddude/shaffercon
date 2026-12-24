import {
  tape
} from "./chunk-QXQ2ARJT.js";
import {
  Batch,
  Person,
  Puffs,
  RoundedBoxGeometry,
  discard,
  lettering,
  logoDecal,
  tone
} from "./chunk-UT6RGZRZ.js";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  Bone,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Camera,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  ConeGeometry,
  CustomBlending,
  CylinderGeometry,
  DataTexture,
  DepthTexture,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  FrontSide,
  Group,
  HalfFloatType,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LessEqualCompare,
  Line,
  LineBasicMaterial,
  LineSegments,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  MinEquation,
  NearestFilter,
  Object3D,
  OneFactor,
  OrthographicCamera,
  PCFSoftShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Points,
  Quaternion,
  Raycaster,
  RedFormat,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderChunk,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Skeleton,
  SkinnedMesh,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Uint8BufferAttribute,
  UniformsLib,
  UniformsUtils,
  UnsignedByteType,
  UnsignedIntType,
  UnsignedShortType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
  drawLogo,
  has,
  inks
} from "./chunk-QFLLRY5O.js";
import {
  paint
} from "./chunk-GC3ATRJO.js";
import {
  deckFor,
  grinds
} from "./chunk-W3TECXAZ.js";
import {
  at,
  block,
  channel,
  crosswalks,
  door,
  flowerBeds,
  footing,
  onWater,
  parked,
  poles,
  post,
  shoreline,
  skateLines,
  skateSolids,
  streetDistance,
  streetLines,
  town
} from "./chunk-Y2ZFL3LI.js";
import "./chunk-ZSNRDUFJ.js";
import "./chunk-P75GN5BC.js";
import {
  lamps
} from "./chunk-U4WKAH3M.js";
import {
  castLook,
  dress,
  me,
  stranger
} from "./chunk-VGMV726U.js";
import "./chunk-OIKHIKJ5.js";
import "./chunk-FXOGKCAM.js";
import {
  HALF_H,
  HALF_W,
  byId,
  clamp,
  clear,
  distance,
  face,
  fromLatLng,
  garageCurb,
  lakes,
  parks,
  places,
  ramps,
  river,
  roads,
  segment,
  sightline,
  streetAt
} from "./chunk-P4CBWHVE.js";
import {
  barks
} from "./chunk-AXF74LCT.js";

// app/games/day-shift/crew/extra.ts
var built = 0;
var Extra = class {
  constructor(style) {
    this.style = style;
    this.root = new Group();
    this.gaze = null;
    this.who = null;
    this.act = "none";
    this.mood = "calm";
  }
  play(act, mood) {
    this.act = act;
    if (mood) this.mood = mood;
    this.who?.play(act, mood);
  }
  update(t, dt, speed) {
    if (!this.who) {
      const now = performance.now();
      if (now - built < 30 || !has(this.style.parts)) return;
      built = now;
      this.who = new Person(this.style);
      this.who.play(this.act, this.mood);
      this.root.add(this.who.root);
    }
    this.who.gaze = this.gaze;
    this.who.update(t, dt, speed);
  }
  dispose() {
    this.who?.dispose();
  }
};

// app/games/day-shift/carts.ts
var half = Math.PI / 2;
function cart(b, f) {
  const c2 = f.color;
  b.slab(c2, 0, 0.16, 0, 1.5, 0.74, 0.72, { r: 0.03 });
  b.slab(tone.white, 0, 0.9, 0.02, 1.62, 0.06, 0.84, { r: 0.02 });
  b.box(tone.white, 0, 0.53, 0.366, 1.3, 0.44, 0.012, { r: 0.02 });
  for (const s of [-1, 1]) {
    b.rod(tone.coal, s * 0.62, 0.17, 0.38, 0.17, 0.07, { rx: half });
    b.rod(tone.chrome, s * 0.62, 0.17, 0.42, 0.07, 0.02, { rx: half, f: "metal" });
    b.rod(tone.chrome, s * 0.7, 1.42, 0.3, 0.018, 1, { f: "metal" });
    b.rod(tone.chrome, s * 0.7, 1.42, -0.3, 0.018, 1, { f: "metal" });
  }
  for (let i = 0; i < 8; i++) {
    const x = -0.77 + i * 0.22, k = i % 2 ? tone.white : c2;
    b.box(k, x, 2, 0.06, 0.22, 0.03, 1.06, { rx: 0.2, r: 4e-3 });
    b.box(k, x, 1.83, 0.585, 0.22, 0.13, 0.03, { r: 0.05 });
  }
  if (f.id === "coffee") {
    b.slab(tone.chrome, -0.3, 0.96, -0.05, 0.56, 0.42, 0.42, { r: 0.04, f: "metal" });
    b.slab(tone.black, -0.3, 1.38, -0.05, 0.58, 0.05, 0.44, { r: 0.02 });
    for (let i = 0; i < 4; i++) b.rod(tone.white, 0.22 + i * 0.13, 1.04, 0.12, 0.045, 0.13, { top: 0.055 });
    b.box(tone.wood, 0.45, 1.02, -0.2, 0.5, 0.12, 0.2);
  }
  if (f.id === "tamales") {
    b.rod(tone.chrome, -0.28, 1.16, 0, 0.27, 0.4, { f: "metal" });
    b.rod(tone.chrome, -0.28, 1.38, 0, 0.28, 0.04, { f: "metal" });
    b.ball(tone.black, -0.28, 1.43, 0, 0.035);
    for (let i = 0; i < 5; i++) b.box([15126410, 14269804][i % 2], 0.22 + i * 0.11, 1, 0.08, 0.09, 0.08, 0.26, { r: 0.03, ry: 0.1 * (i - 2) });
  }
  if (f.id === "flowers") for (let i = 0; i < 15; i++) {
    const x = -0.62 + i % 8 * 0.18, z = i < 8 ? 0.16 : -0.14, y = 1.14 + 0.1 * (i * 7 % 3) / 2 + (i < 8 ? 0 : 0.12);
    b.rod(tone.leaf, x, y - 0.1, z, 0.011, 0.26);
    b.ball([tone.pink, tone.yellow, tone.white, tone.red, tone.orange][i % 5], x, y + 0.06, z, 0.075, { sy: 0.8 });
    if (i < 4) b.rod(tone.terracotta, -0.5 + i * 0.34, 1, 0, 0.13, 0.12, { top: 0.15 });
  }
  if (f.id === "boba") for (let i = 0; i < 5; i++) {
    const x = -0.5 + i * 0.25;
    b.rod([14262378, 15185359, 11129754, 14262378, 13219046][i], x, 1.1, 0.05, 0.075, 0.26, { top: 0.095 });
    b.rod(tone.white, x, 1.24, 0.05, 0.1, 0.02);
    b.rod(tone.blue, x + 0.02, 1.34, 0.05, 0.012, 0.24, { rz: 0.15 });
    for (let k = 0; k < 4; k++) b.ball(tone.black, x + (k % 2 ? 0.03 : -0.03), 1 + 0.02 * k, 0.12, 0.018);
  }
  if (f.id === "records") {
    for (let i = 0; i < 12; i++) b.box([tone.red, tone.yellow, tone.teal, tone.cream, tone.plum, tone.blue][i % 6], -0.6 + i * 0.05, 1.1, 0.05, 0.03, 0.32, 0.32, { r: 4e-3, rz: -0.12 });
    b.slab(tone.walnut, 0.4, 0.96, 0, 0.5, 0.1, 0.42, { r: 0.02 });
    b.rod(tone.black, 0.36, 1.075, 0, 0.17, 0.012);
    b.rod(tone.red, 0.36, 1.083, 0, 0.06, 0.01);
    b.pipe(tone.chrome, [[0.6, 1.1, -0.14], [0.58, 1.13, 0], [0.46, 1.09, 0.08]], 0.01, { f: "metal" });
  }
}
function amp(b) {
  b.slab(tone.black, 0, 0, 0, 0.82, 0.78, 0.44, { r: 0.04 });
  b.box(3816770, 0, 0.34, 0.222, 0.7, 0.52, 0.01, { r: 0.02 });
  b.ring(5593439, 0, 0.34, 0.228, 0.2, 0.02);
  b.ball(2764083, 0, 0.34, 0.22, 0.17, { sz: 0.25 });
  b.box(tone.brass, 0, 0.7, 0.224, 0.7, 0.09, 0.01, { r: 0.01, f: "metal" });
  for (let i = 0; i < 5; i++) b.rod(tone.cream, -0.26 + i * 0.13, 0.7, 0.235, 0.022, 0.02, { rx: half });
  b.at(-0.72, 0, 0.1, 0.3, () => {
    b.rod(tone.black, 0, 0.02, 0, 0.16, 0.03);
    b.rod(tone.chrome, 0, 0.72, 0, 0.013, 1.4, { f: "metal" });
    b.rod(tone.chrome, 0.09, 1.42, 0.06, 0.012, 0.3, { rz: 1.1, f: "metal" });
    b.ball(tone.coal, 0.24, 1.5, 0.1, 0.055);
  });
  b.at(0.86, 0, 0.32, -0.5, () => {
    b.slab(tone.black, 0, 0, 0, 0.42, 0.09, 1.05, { r: 0.04 });
    b.box(tone.red, 0, 0.092, 0, 0.34, 0.01, 0.96, { r: 0.03 });
    for (let i = 0; i < 4; i++) b.box(8367738, -0.06 + 0.05 * (i % 3), 0.102 + 3e-3 * i, -0.2 + i * 0.13, 0.13, 4e-3, 0.06, { r: 0, ry: i * 1.3 });
    b.rod(tone.brass, 0.08, 0.103, 0.22, 0.025, 6e-3, { f: "metal" });
  });
  b.pipe(tone.black, [[0.3, 0.1, -0.2], [0.6, 0.02, -0.1], [0.5, 0.02, 0.5], [0.1, 0.02, 0.62]], 0.014);
}
function film(b) {
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09;
    b.rod(tone.coal, -0.4 + Math.sin(a) * 0.2, 0.36, Math.cos(a) * 0.2, 0.016, 0.8, { rx: -Math.cos(a) * 0.5, rz: Math.sin(a) * 0.5 });
  }
  b.rod(tone.coal, -0.4, 1.2, 0, 0.02, 1.1);
  b.at(-0.4, 1.82, 0.05, 0.35, () => {
    b.box(tone.black, 0, 0, 0, 0.5, 0.44, 0.22, { r: 0.03 });
    b.box(7170650, 0, 0, 0.12, 0.42, 0.36, 0.02, { r: 0.02 });
    for (const s of [-1, 1]) {
      b.box(tone.coal, s * 0.36, 0, 0.22, 0.03, 0.4, 0.26, { ry: s * 0.6, r: 0 });
      b.box(tone.coal, 0, s * 0.3, 0.22, 0.46, 0.03, 0.26, { rx: -s * 0.6, r: 0 });
    }
  });
  b.at(0.5, 0, -0.05, -0.4, () => {
    b.box(tone.blue, 0, 0.55, 0, 0.46, 0.03, 0.4);
    b.box(tone.blue, 0, 0.98, -0.19, 0.46, 0.2, 0.02);
    for (const s of [-1, 1]) {
      b.box(tone.oak, s * 0.23, 0.5, 0, 0.03, 1.12, 0.03, { rx: 0.36 });
      b.box(tone.oak, s * 0.23, 0.3, 0, 0.03, 0.75, 0.03, { rx: -0.72 });
      b.box(tone.oak, s * 0.24, 0.74, 0, 0.05, 0.03, 0.42);
      b.box(tone.oak, s * 0.23, 0.95, -0.19, 0.03, 0.44, 0.03);
    }
  });
  b.at(0.08, 0, 0.42, 0.2, () => {
    b.box(tone.black, 0, 0.2, 0, 0.4, 0.28, 0.03, { r: 0.01, rx: -0.3 });
    b.box(tone.white, 0, 0.36, -0.05, 0.4, 0.05, 0.03, { r: 0, rx: -0.3, rz: 0.14 });
  });
}
function shed(b, f) {
  b.slab(f.color, 0, 0, -0.18, 1.5, 1.6, 0.86, { r: 0.02 });
  for (let i = 0; i < 7; i++) b.box(7031344, -0.69 + i * 0.23, 0.8, 0.254, 0.012, 1.58, 6e-3, { r: 0 });
  for (const s of [-1, 1]) b.box(tone.blue, s * 0.42, 1.86, -0.18, 1.02, 0.05, 1.12, { rz: -s * 0.55, r: 0.01 });
  b.box(f.color, 0, 1.72, -0.18, 0.9, 0.3, 0.82, { r: 0 });
  b.box(tone.cream, 0, 0.66, 0.262, 0.62, 1.28, 0.02, { r: 0.01 });
  b.ball(tone.brass, 0.22, 0.66, 0.29, 0.03, { f: "metal" });
  b.slab(tone.steel, -0.58, 0.9, 0.28, 0.24, 0.34, 0.1, { r: 0.015 });
  b.at(0.72, 0, 0.42, -0.5, () => {
    b.rod(tone.wood, 0, 0.62, 0, 0.017, 1.2, { rx: -0.2 });
    b.box(tone.steel, 0, 0.1, 0.12, 0.2, 0.24, 0.03, { rx: -0.2, f: "metal" });
  });
}
function arcade(b, f) {
  b.slab(f.color, 0, 0, -0.08, 0.82, 0.92, 0.72, { r: 0.02 });
  b.slab(f.color, 0, 0.92, -0.22, 0.82, 0.98, 0.44, { r: 0.02 });
  b.box(tone.black, 0, 1.34, 0.02, 0.66, 0.52, 0.03, { rx: -0.16, r: 0.02 });
  b.box(tone.black, 0, 0.98, 0.18, 0.8, 0.06, 0.34, { rx: 0.2, r: 0.01 });
  b.box(tone.yellow, 0, 1.78, 0.03, 0.78, 0.22, 0.06, { r: 0.01 });
  b.rod(tone.black, -0.2, 1.06, 0.2, 0.012, 0.1);
  b.ball(tone.red, -0.2, 1.13, 0.21, 0.036, { f: "gloss" });
  for (let i = 0; i < 3; i++) b.rod([tone.red, tone.yellow, tone.white][i], 0.08 + i * 0.1, 1.03, 0.2, 0.028, 0.03, { rx: 0.2, f: "gloss" });
  b.box(tone.coal, 0, 0.45, 0.285, 0.3, 0.34, 0.01, { r: 0.01 });
  for (const s of [-1, 1]) b.box(tone.yellow, s * 0.06, 0.52, 0.293, 0.02, 0.08, 6e-3, { r: 0 });
}
function lights(b) {
  for (const s of [-1, 1]) {
    b.rod(tone.wood, s * 0.95, 1.15, 0, 0.045, 2.3);
    b.slab(tone.concrete, s * 0.95, 0, 0, 0.3, 0.14, 0.3, { r: 0.03 });
    b.box(tone.white, s * 0.95, 1.12, 0.06, 0.12, 0.18, 0.05, { r: 0.01 });
  }
  const p2 = [];
  for (let i = 0; i <= 8; i++) {
    const x = -0.95 + i * 0.2375, y = 2.26 - 0.34 * Math.sin(i / 8 * Math.PI);
    p2.push([x, y, 0]);
    if (i && i < 8) {
      b.rod(tone.black, x, y - 0.05, 0, 0.018, 0.05);
      b.ball(15326382, x, y - 0.115, 0, 0.05, { sy: 1.2 });
    }
  }
  b.pipe(tone.black, p2, 0.011);
  b.slab(tone.plum, 0, 0.7, -0.05, 1.3, 0.05, 0.56, { r: 0.02 });
  for (const s of [-1, 1]) b.slab(tone.walnut, s * 0.56, 0, -0.05, 0.06, 0.7, 0.5);
  for (let i = 0; i < 5; i++) b.lathe([tone.teal, tone.pink, tone.yellow, tone.orange, tone.blue][i], -0.48 + i * 0.24, 0.75, -0.02, [[1e-3, 0], [0.06, 0], [0.08, 0.08], [0.045, 0.15], [0.05, 0.18]]);
}
function porch(b, f) {
  b.slab(tone.concrete, 0, 0, 0, 1.6, 0.12, 0.9, { r: 0.02 });
  b.slab(f.color, 0, 0.12, -0.32, 1.5, 2.1, 0.12, { r: 0.01 });
  b.slab(tone.blue, -0.1, 0.12, -0.245, 0.72, 1.66, 0.05, { r: 0.01 });
  b.ball(tone.brass, 0.17, 0.9, -0.2, 0.032, { f: "metal" });
  b.box(tone.terracotta, 0, 2.32, -0.12, 1.76, 0.12, 0.76, { r: 0.02, rx: 0.12 });
  b.at(0.54, 1.62, -0.22, 0, () => {
    b.box(tone.black, 0, 0, 0, 0.14, 0.3, 0.12, { rz: 0.32, r: 0.02 });
    b.box(14274472, 0, -0.01, 0.05, 0.09, 0.2, 0.05, { rz: 0.32, r: 0.01 });
  });
  b.rod(tone.terracotta, 0.56, 0.22, 0.14, 0.11, 0.2, { top: 0.14 });
  b.ball(tone.leaf, 0.56, 0.46, 0.14, 0.17);
  b.at(-0.98, 0, 0.36, 0.2, () => {
    b.rod(tone.white, 0, 0.5, 0, 0.03, 1);
    b.box(tone.red, 0, 1.06, 0, 0.2, 0.2, 0.38, { r: 0.07 });
    b.box(tone.white, 0.11, 1.12, 0, 0.01, 0.16, 0.05, { r: 0 });
  });
}
function scooter(b, f) {
  b.slab(tone.white, -0.55, 0, -0.1, 0.34, 1.3, 0.24, { r: 0.06 });
  b.box(f.color, -0.55, 1, 0.03, 0.26, 0.3, 0.02, { r: 0.03 });
  b.pipe(tone.black, [[-0.42, 0.8, 0], [-0.2, 0.35, 0.12], [0, 0.55, 0.16], [0.12, 0.9, 0.14]], 0.018);
  for (let i = 0; i < 2; i++) b.at(0.2 + i * 0.5, 0, -0.05 + i * 0.06, 0.25, () => {
    for (const z of [-0.36, 0.42]) {
      b.rod(tone.black, 0, 0.11, z, 0.11, 0.05, { rz: half });
      b.rod(tone.chrome, 0, 0.11, z, 0.04, 0.055, { rz: half, f: "metal" });
    }
    b.box(f.color, 0, 0.2, 0, 0.15, 0.05, 0.7, { r: 0.02 });
    b.rod(tone.coal, 0, 0.64, 0.44, 0.018, 0.96, { rx: -0.14 });
    b.rod(tone.black, 0, 1.1, 0.37, 0.017, 0.42, { rz: half });
    b.box(tone.black, 0, 1.13, 0.38, 0.08, 0.05, 0.04, { r: 0.01 });
  });
}
var makers = { cart, amp, film, shed, arcade, lights, porch, scooter };
var signs = { cart: [0.53, 0.376, 1.16, 0.32], amp: [0.98, 0, 0.8, 0.24], film: [0.62, 0.02, 0.5, 0.18], shed: [1.5, 0.268, 0.98, 0.22], arcade: [1.78, 0.066, 0.7, 0.17], lights: [0.42, 0.24, 1, 0.26], porch: [1.92, -0.21, 0.5, 0.18], scooter: [1, 0.045, 0.24, 0.06] };
function makeCart(f) {
  const b = new Batch();
  makers[f.kind](b, f);
  const g = b.build(), [y, z, w, h] = signs[f.kind];
  if (f.kind !== "film") {
    const s = lettering(f.sign, w, h, { fg: f.kind === "cart" || f.kind === "porch" ? "#1b1d21" : "#ffffff", bg: f.kind === "amp" || f.kind === "lights" ? "#1b1d21" : null, weight: 800, size: 0.92, radius: 0.2 });
    s.position.set(f.kind === "scooter" ? -0.55 : f.kind === "porch" ? -0.1 : 0, y, z);
    g.add(s);
  }
  return g;
}
function helpSprite() {
  const c2 = document.createElement("canvas");
  c2.width = 160;
  c2.height = 190;
  const g = c2.getContext("2d");
  g.shadowColor = "rgba(0,0,0,.35)";
  g.shadowBlur = 12;
  g.shadowOffsetY = 4;
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(16, 12, 128, 132, 40);
  g.fill();
  g.beginPath();
  g.moveTo(62, 140);
  g.lineTo(98, 140);
  g.lineTo(80, 176);
  g.fill();
  g.shadowColor = "transparent";
  g.fillStyle = "#2b7fbd";
  g.beginPath();
  g.moveTo(66, 34);
  g.lineTo(94, 34);
  g.lineTo(88, 94);
  g.lineTo(72, 94);
  g.closePath();
  g.fill();
  g.beginPath();
  g.arc(80, 117, 12, 0, 7);
  g.fill();
  const map2 = new CanvasTexture(c2);
  map2.colorSpace = SRGBColorSpace;
  const s = new Sprite(new SpriteMaterial({ map: map2, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  s.center.set(0.5, 0);
  s.scale.set(0.74, 0.88, 1);
  s.renderOrder = 7;
  return s;
}
function beam(at2) {
  const g = new Group(), mat = (map2) => new MeshBasicMaterial({ map: map2, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, side: DoubleSide });
  g.add(new Mesh(new PlaneGeometry(5.4, 48).translate(0, 24, 0), mat(shaft ?? (shaft = soft((x, y) => Math.exp(-(((x - 0.5) * 7.5) ** 2)) * 0.55 * y ** 2.2 + Math.exp(-(((x - 0.5) * 24) ** 2)) * 0.75 * y ** 1.4)))), new Mesh(new PlaneGeometry(15, 15).rotateX(-half).translate(0, 0.3, 0), mat(pool ?? (pool = soft((x, y) => Math.max(0, 1 - Math.hypot(x - 0.5, y - 0.5) * 2) ** 2 * 0.9)))));
  g.position.set(at2.x, 0, at2.z);
  g.visible = false;
  g.renderOrder = 9;
  return g;
}
var shaft = null;
var pool = null;
function soft(f) {
  const w = 64, h = 128, d = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v2 = Math.min(1, f((i + 0.5) / w, 1 - (j + 0.5) / h));
    d.set([150 * v2, 205 * v2, 255 * v2, 255], (j * w + i) * 4);
  }
  const t = new DataTexture(d, w, h);
  t.colorSpace = SRGBColorSpace;
  t.magFilter = t.minFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

// app/games/day-shift/town/art.ts
var SIZE = 2048;
var shopList = [
  ["DONUT DISTRICT", 16230584, 5909034, 0],
  ["TACOS EL SOL", 16762414, 11740702, 1],
  ["LUCKY LAUNDRY", 15332342, 2056075, 2],
  ["VINYL CHAPEL", 2039844, 15909198, 3],
  ["PALMA FLOWERS", 16052450, 3107647, 4],
  ["SUNSET LIQUOR", 11740702, 16771512, 1],
  ["NOODLE HOUR", 16446435, 12596523, 2],
  ["BOBA BLVD", 8015238, 16777215, 0],
  ["GUITAR HOSPITAL", 2764083, 16777215, 3],
  ["SMOG CHECK", 16777215, 1866302, 1],
  ["PAN DULCE", 14711391, 16774364, 4],
  ["NAILS BY NANCY", 16573676, 11543391, 4],
  ["THRIFT ODYSSEY", 3112838, 16773583, 0],
  ["SKATE OR BAKE", 1908514, 16742972, 3],
  ["PLANT PARENTS", 3104067, 15854290, 4],
  ["LA BOTANICA", 5909852, 16766571, 4],
  ["MIDNIGHT BOOKS", 1581882, 15852740, 2],
  ["CAR WASH", 2850749, 16777215, 1],
  ["PIZZA DIVISION", 12596523, 16777215, 0],
  ["BARBER SHOP", 16052454, 2303531, 2],
  ["24 HR COFFEE", 3877408, 16769968, 1],
  ["PAWN AND KEYS", 16765503, 1908514, 1],
  ["KARATE", 16777215, 11740702, 3],
  ["MARKET", 2976335, 16777215, 0]
];
var nameList = [["The Capri", 2056043], ["Casa Luna", 8141615], ["Sunset Palms", 12737068], ["The Starlite", 2832981], ["Lanai Gardens", 3107663], ["Royal Palms", 5909852], ["Tiki Isle", 9062948], ["The Algiers", 2303531], ["Silver Lanai", 4872806], ["Echo Manor", 10174271]];
var spot = (x, y, w, h) => [(x + 3) / SIZE, 1 - (y + h - 3) / SIZE, (x + w - 3) / SIZE, 1 - (y + 3) / SIZE];
var lay = (n, across, w, h, top) => Array.from({ length: n }, (_, i) => [i % across * w, top + Math.floor(i / across) * h, w, h]);
var spots = { shops: lay(shopList.length, 4, 512, 102, 0), streets: lay(roads.length, 6, 341, 85, 612), names: lay(nameList.length, 5, 409, 102, 1130), boards: lay(4, 4, 512, 256, 1338), murals: lay(4, 4, 512, 384, 1600) };
var panels = (k) => spots[k].map((s) => spot(...s));
var plate = [0, 1984, 512, 62];
var art = { van: spot(...plate), shops: panels("shops"), streets: panels("streets"), names: panels("names"), boards: panels("boards"), murals: panels("murals") };
function paintArt() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const c2 = canvas.getContext("2d"), css2 = (n) => "#" + n.toString(16).padStart(6, "0");
  const inside = (s, f) => {
    c2.save();
    c2.beginPath();
    c2.rect(...s);
    c2.clip();
    c2.translate(s[0], s[1]);
    f(s[2], s[3]);
    c2.restore();
  };
  const bold = '"Barlow Condensed","Arial Narrow",Arial,sans-serif', plain = "Manrope,Arial,sans-serif", script = '"Snell Roundhand","Dancing Script","Brush Script MT",cursive', serif = 'Georgia,"Times New Roman",serif';
  const say = (t2, x, y, most, font, col) => {
    c2.font = font;
    c2.fillStyle = col;
    c2.textAlign = "center";
    c2.textBaseline = "middle";
    const w = c2.measureText(t2).width;
    c2.save();
    c2.translate(x, y);
    if (w > most) c2.scale(most / w, 1);
    c2.fillText(t2, 0, 0);
    c2.restore();
  };
  shopList.forEach(([t2, bg, fg, style], i) => inside(spots.shops[i], (w, h) => {
    c2.fillStyle = css2(bg);
    c2.fillRect(0, 0, w, h);
    const f = css2(fg);
    const fonts = ["900 66px " + plain, "700 80px " + bold, "700 62px " + serif, "italic 900 70px " + bold, "700 76px " + script];
    if (style === 1) {
      c2.fillStyle = f;
      c2.fillRect(0, 0, w, 9);
      c2.fillRect(0, h - 9, w, 9);
    }
    if (style === 2) {
      c2.strokeStyle = f;
      c2.lineWidth = 4;
      c2.strokeRect(10, 10, w - 20, h - 20);
    }
    if (style === 0) {
      c2.strokeStyle = f;
      c2.lineWidth = 6;
      c2.beginPath();
      c2.roundRect?.(9, 9, w - 18, h - 18, 28);
      c2.stroke();
    }
    if (style === 3) {
      c2.fillStyle = f;
      c2.beginPath();
      c2.moveTo(0, h);
      c2.lineTo(52, h);
      c2.lineTo(20, 0);
      c2.lineTo(0, 0);
      c2.fill();
    }
    say(t2, w / 2 + (style === 3 ? 14 : 0), h / 2 + 4, w - (style === 3 ? 120 : 62), fonts[style], f);
  }));
  roads.forEach((r, i) => inside(spots.streets[i], (w, h) => {
    c2.fillStyle = "#1d5fa8";
    c2.fillRect(0, 0, w, h);
    c2.strokeStyle = "#fff";
    c2.lineWidth = 4;
    c2.strokeRect(7, 7, w - 14, h - 14);
    say(r.name, w / 2, h / 2 + 3, w - 34, "700 52px " + bold, "#fff");
  }));
  nameList.forEach(([t2, col], i) => inside(spots.names[i], (w, h) => {
    c2.fillStyle = "#f3ead6";
    c2.fillRect(0, 0, w, h);
    say(t2, w / 2, h / 2 + 4, w - 30, "700 74px " + script, css2(col));
  }));
  inside(spots.boards[0], (w, h) => {
    c2.fillStyle = "#fff";
    c2.fillRect(0, 0, w, h);
    drawLogo(c2, w * 0.08, h * 0.08, w * 0.84, h * 0.56);
    c2.fillStyle = "#000";
    c2.fillRect(0, h * 0.74, w, h * 0.26);
    say("ELECTRICAL CONTRACTOR   (323) 642-8509", w / 2, h * 0.875, w * 0.9, "700 40px " + bold, "#fff");
  });
  inside(spots.boards[1], (w, h) => {
    const g = c2.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#ff5fa2");
    g.addColorStop(1, "#ff9ac4");
    c2.fillStyle = g;
    c2.fillRect(0, 0, w, h);
    say("LIGHTNING LARRY", w / 2, h * 0.33, w * 0.9, "italic 900 92px " + bold, "#ffe94a");
    say("HALF PRICE. DOUBLE SPARKS.", w / 2, h * 0.66, w * 0.86, "700 50px " + bold, "#fff");
    say("unlicensed and unbothered", w / 2, h * 0.86, w * 0.7, "italic 700 28px " + serif, "#7a1040");
  });
  inside(spots.boards[2], (w, h) => {
    const g = c2.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#241a46");
    g.addColorStop(0.7, "#c2456b");
    g.addColorStop(1, "#f39a4a");
    c2.fillStyle = g;
    c2.fillRect(0, 0, w, h);
    c2.fillStyle = "#140f26";
    for (let i = 0; i < 26; i++) {
      const q = 30 + Math.abs(Math.sin(i * 7.3)) * 78;
      c2.fillRect(i * 20, h - q, 17, q);
    }
    say("NIGHT SHIFT LA", w / 2, h * 0.34, w * 0.88, "900 92px " + bold, "#fff");
    say("THE LIGHTS ARE OUT. YOU ARE UP.", w / 2, h * 0.6, w * 0.8, "700 34px " + bold, "#ffd98a");
  });
  inside(spots.boards[3], (w, h) => {
    c2.fillStyle = "#ffd400";
    c2.fillRect(0, 0, w, h);
    c2.fillStyle = "#14181f";
    c2.fillRect(0, h * 0.7, w, h * 0.3);
    say("SLIPPED ON A TACO?", w / 2, h * 0.24, w * 0.9, "900 74px " + bold, "#14181f");
    say("IT WASN\u2019T YOUR FAULT.", w / 2, h * 0.52, w * 0.8, "900 50px " + bold, "#c0261c");
    say("CALL CHIP. HE WON\u2019T PICK UP.", w / 2, h * 0.855, w * 0.9, "700 42px " + bold, "#fff");
  });
  const palm = (x, y, k, col) => {
    c2.strokeStyle = c2.fillStyle = col;
    c2.lineWidth = 7 * k;
    c2.beginPath();
    c2.moveTo(x, y);
    c2.quadraticCurveTo(x + 16 * k, y - 90 * k, x + 6 * k, y - 180 * k);
    c2.stroke();
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (i / 8) * 1.16 + 0.25;
      c2.lineWidth = 11 * k;
      c2.beginPath();
      c2.moveTo(x + 6 * k, y - 180 * k);
      c2.quadraticCurveTo(x + 6 * k + Math.cos(a) * 42 * k, y - 180 * k + Math.sin(a) * 48 * k - 10 * k, x + 6 * k + Math.cos(a) * 78 * k, y - 180 * k + Math.sin(a) * 46 * k + 26 * k);
      c2.stroke();
    }
  };
  inside(spots.murals[0], (w, h) => {
    ["#2b2350", "#5a2a68", "#a8396e", "#e2615a", "#f79a4b", "#ffd071"].forEach((q, i) => {
      c2.fillStyle = q;
      c2.fillRect(0, i * h / 6, w, h / 6 + 1);
    });
    c2.fillStyle = "#fff0b8";
    c2.beginPath();
    c2.arc(w * 0.5, h * 0.7, 86, 0, 7);
    c2.fill();
    for (let i = 0; i < 4; i++) {
      c2.fillStyle = "#e2615a";
      c2.fillRect(w * 0.5 - 90, h * 0.66 + i * 20, 180, 6 + i * 2);
    }
    for (const [x, k] of [[70, 1.5], [150, 1.1], [380, 1.2], [452, 1.6]]) palm(x, h, k, "#1c1838");
  });
  inside(spots.murals[1], (w, h) => {
    c2.fillStyle = "#2f8f9d";
    c2.fillRect(0, 0, w, h);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) {
      const a = -1.15 + i * 0.17, l = (150 - j * 42) * (1 - 0.028 * i);
      c2.strokeStyle = ["#ffffff", "#ffd7a8", "#ff9f8a"][j];
      c2.lineWidth = 15 - j * 2;
      c2.lineCap = "round";
      c2.beginPath();
      c2.moveTo(w / 2 + s * 22, h * 0.42 + i * 9);
      c2.quadraticCurveTo(w / 2 + s * (40 + l * 0.6), h * 0.42 + i * 9 + Math.sin(a) * l * 0.9, w / 2 + s * (30 + l * Math.cos(a) * 1.15), h * 0.44 + i * 12 + Math.sin(a) * l);
      c2.stroke();
    }
  });
  inside(spots.murals[2], (w, h) => {
    c2.fillStyle = "#f3d9b1";
    c2.fillRect(0, 0, w, h);
    let q = 5;
    const r = () => (q = q * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 15; i++) {
      const x = r() * w, y = r() * h, s = 36 + r() * 56, cols = ["#e4572e", "#17a398", "#f3a712", "#a8c686", "#669bbc", "#d1495b"];
      c2.fillStyle = cols[i % 6];
      for (let k = 0; k < 7; k++) {
        const a = k * 0.8976;
        c2.beginPath();
        c2.ellipse(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.5, s * 0.27, a, 0, 7);
        c2.fill();
      }
      c2.fillStyle = "#fff4d6";
      c2.beginPath();
      c2.arc(x, y, s * 0.26, 0, 7);
      c2.fill();
    }
  });
  inside(spots.murals[3], (w, h) => {
    const g = c2.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#1d6fa5");
    g.addColorStop(0.5, "#59b9c4");
    g.addColorStop(1, "#f7c59f");
    c2.fillStyle = g;
    c2.fillRect(0, 0, w, h);
    c2.strokeStyle = "#ffffff55";
    c2.lineWidth = 16;
    for (let i = 0; i < 9; i++) {
      c2.beginPath();
      c2.arc(w * 0.5, h * 1.1, 70 + i * 46, Math.PI, 0);
      c2.stroke();
    }
    say("LOS", w / 2, h * 0.32, w * 0.8, "900 150px " + bold, "#fff");
    say("ANGELES", w / 2, h * 0.68, w * 0.9, "900 150px " + bold, "#12233a");
  });
  inside(plate, (w, h) => {
    c2.fillStyle = "#f6f6f4";
    c2.fillRect(0, 0, w, h);
    say("(323) 642-8509   LIC. 994593", w / 2, h / 2 + 3, w - 16, "700 50px " + bold, "#23262b");
  });
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// app/games/day-shift/town/look.ts
var v = (...n) => new Vector3(...n);
var c = (r, g, b) => new Vector3(r, g, b);
var sunDir = v(-0.8, 0.8, 0.56).normalize();
var shared = {
  uSun: { value: sunDir },
  uSunC: { value: c(2.5, 2.02, 1.42) },
  uSkyC: { value: c(0.4, 0.53, 0.74) },
  uDirtC: { value: c(0.42, 0.33, 0.26) },
  uZen: { value: c(0.1, 0.33, 0.78) },
  uHor: { value: c(1.1, 0.82, 0.56) },
  uCool: { value: c(0.62, 0.76, 0.92) },
  uGlow: { value: c(1.15, 0.62, 0.3) },
  uDay: { value: 1 },
  uTime: { value: 0 },
  uFog: { value: 1 / 270 },
  uGrain: { value: null },
  uPlan: { value: null },
  uPlanBox: { value: new Vector4() },
  uArt: { value: null },
  uShade: { value: null },
  uShadeM: { value: new Matrix4() },
  uShadePx: { value: 1 / 2048 },
  uTown: { value: 0 },
  uFocus: { value: new Vector3() },
  uLamps: { value: null }
};
var day = { sun: c(2.95, 2.06, 1.2), sky: c(0.32, 0.45, 0.7), dirt: c(0.42, 0.32, 0.24), zen: c(0.1, 0.33, 0.78), hor: c(1.1, 0.82, 0.56), cool: c(0.62, 0.76, 0.92), glow: c(1.25, 0.64, 0.28), fog: 1 / 290 };
var night = { sun: c(0.2, 0.27, 0.48), sky: c(0.13, 0.15, 0.3), dirt: c(0.11, 0.08, 0.12), zen: c(0.018, 0.026, 0.085), hor: c(0.26, 0.15, 0.26), cool: c(0.14, 0.12, 0.28), glow: c(0.1, 0.12, 0.2), fog: 1 / 230 };
var dusk = { sun: c(2.15, 0.98, 0.4), sky: c(0.33, 0.31, 0.54), dirt: c(0.36, 0.22, 0.21), zen: c(0.085, 0.13, 0.42), hor: c(1.3, 0.5, 0.23), cool: c(0.5, 0.34, 0.56), glow: c(1.7, 0.6, 0.2), fog: 1 / 255 };
function setDay(k) {
  const s = shared, low = k < 0.5, from = low ? night : dusk, to = low ? dusk : day, f = low ? k * 2 : k * 2 - 1, m = (o2, n) => o2.value.lerpVectors(from[n], to[n], f);
  m(s.uSunC, "sun");
  m(s.uSkyC, "sky");
  m(s.uDirtC, "dirt");
  m(s.uZen, "zen");
  m(s.uHor, "hor");
  m(s.uCool, "cool");
  m(s.uGlow, "glow");
  s.uDay.value = low ? k * 0.8 : 0.4 + (k - 0.5) * 1.2;
  s.uFog.value = from.fog + (to.fog - from.fog) * f;
}
function daylight(hour) {
  const h = (hour % 24 + 24) % 24, ramp = (a, b) => {
    const t = Math.max(0, Math.min(1, (h - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  if (h >= 7.4 && h < 16.6) return 1;
  if (h >= 16.6 && h < 18.3) return 1 - ramp(16.6, 18.3) * 0.5;
  if (h >= 18.3 && h < 19.6) return 0.5 - ramp(18.3, 19.6) * 0.5;
  if (h >= 5.4 && h < 6.4) return ramp(5.4, 6.4) * 0.5;
  if (h >= 6.4 && h < 7.4) return 0.5 + ramp(6.4, 7.4) * 0.5;
  return 0;
}
function grain() {
  const n = 256, px = new Uint8Array(n * n * 4), hash = (x, y, k) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1442695041);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  const soft2 = (x, y, f2, k) => {
    const u = x * f2 / n, w = y * f2 / n, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, p2 = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (dx, dy) => hash((i + dx) % f2, (j + dy) % f2, k);
    return (h(0, 0) * (1 - p2) + h(1, 0) * p2) * (1 - q) + (h(0, 1) * (1 - p2) + h(1, 1) * p2) * q;
  };
  const f = 24, seeds = Array.from({ length: f * f }, (_, i) => [(i % f + hash(i % f, Math.floor(i / f), 7)) / f * n, (Math.floor(i / f) + hash(i % f, Math.floor(i / f), 8)) / f * n, hash(i % f, Math.floor(i / f), 9)]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const cloud = (soft2(x, y, 4, 1) * 8 + soft2(x, y, 8, 2) * 4 + soft2(x, y, 16, 3) * 2 + soft2(x, y, 32, 4)) / 15, fine = soft2(x, y, 128, 5) * 0.5 + hash(x, y, 6) * 0.5;
    let d = 1e9, e = 1e9, t2 = 0;
    const ci = Math.floor(x / n * f), cj = Math.floor(y / n * f);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const s = seeds[(ci + i + f) % f + (cj + j + f) % f * f];
      let dx = Math.abs(s[0] - x), dy = Math.abs(s[1] - y);
      dx = Math.min(dx, n - dx);
      dy = Math.min(dy, n - dy);
      const q = dx * dx + dy * dy;
      if (q < d) {
        e = d;
        d = q;
        t2 = s[2];
      } else if (q < e) e = q;
    }
    const leaf = Math.min(1, (Math.sqrt(e) - Math.sqrt(d)) / 7) * 0.6 + t2 * 0.4, ridge = 1 - Math.min(1, Math.abs(soft2(x, y, 6, 11) * 0.6 + soft2(x, y, 12, 12) * 0.3 + soft2(x, y, 40, 13) * 0.1 - 0.5) * 9), k = (y * n + x) * 4;
    px[k] = cloud * 255;
    px[k + 1] = fine * 255;
    px[k + 2] = leaf * 255;
    px[k + 3] = ridge * 255;
  }
  const t = new DataTexture(px, n, n);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
var slow = { shade: false };
var taps = `#ifdef RAW_SHADE
uniform highp sampler2D uShade;
float sunTap(vec3 q){vec2 s=q.xy/uShadePx-.5,f=fract(s);ivec2 i=ivec2(floor(s));vec4 k=step(vec4(q.z),vec4(texelFetch(uShade,i,0).r,texelFetch(uShade,i+ivec2(1,0),0).r,texelFetch(uShade,i+ivec2(0,1),0).r,texelFetch(uShade,i+ivec2(1,1),0).r));return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
#else
uniform highp sampler2DShadow uShade;
float sunTap(vec3 q){return texture(uShade,q);}
#endif
`;
var how = () => slow.shade ? { RAW_SHADE: "" } : {};
var air = `
uniform vec3 uSun,uSunC,uSkyC,uDirtC,uZen,uHor,uCool,uGlow;uniform float uDay,uTime,uFog,uShadePx;uniform sampler2D uGrain;
${taps}uniform mat4 uShadeM;uniform sampler2D uLamps;uniform vec4 uPlanBox;
/** Pools of light under the street lamps and in front of the shops. */
vec3 lampLight(vec3 w,float up){
 if(uDay>.985)return vec3(0.);vec3 l=texture2D(uLamps,(w.xz-uPlanBox.xy)*uPlanBox.zw).rgb;return l*l*1.55*(1.-uDay)*smoothstep(6.4,2.4,w.y)*(.40+.60*max(up,0.));
}
vec3 heaven(vec3 d){
 float h=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);
 float side=.5+.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz));side*=side;
 vec3 low=mix(uCool,uHor,side),k=mix(low,uZen,1.-pow(1.-h,4.6));k=mix(k,uZen*.70,smoothstep(.40,1.,h));
 return k+uGlow*(.34*pow(s,6.)+.42*pow(s,40.))*(1.-.5*h);
}
vec3 haze(vec3 k,vec3 toEye,float D){
 vec3 d=-toEye;d.y=max(d.y,0.)*.6+.015;float f=1.-exp(-pow(D*uFog,1.45));
 return mix(k,heaven(normalize(d))*mix(1.,.94,uDay),clamp(f,0.,1.));
}
float townShade(vec3 w){
 vec3 q=(uShadeM*vec4(w,1.)).xyz;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998||q.z>.999)return 1.;
 vec2 e=vec2(uShadePx*1.15,uShadePx*.55);
 #ifdef RAW_SHADE
 return .5*(sunTap(vec3(q.xy+e*.6,q.z))+sunTap(vec3(q.xy-e*.6,q.z)));
 #else
 float s=sunTap(q)*2.;s+=sunTap(vec3(q.xy+e.xy,q.z))+sunTap(vec3(q.xy-e.xy,q.z))+sunTap(vec3(q.xy+vec2(-e.y,e.x),q.z))+sunTap(vec3(q.xy+vec2(e.y,-e.x),q.z));
 return s/6.;
 #endif
}`;
var moving = `
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
float walkers(){
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vec3 q=vDirectionalShadowCoord[0].xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;q.z+=directionalLightShadows[0].shadowBias;
 vec2 size=directionalLightShadows[0].shadowMapSize,t=q.xy*size-.5,i=floor(t),f=t-i;float s=0.;
 for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){
  float a=x==-1?1.-f.x:x==2?f.x:1.,b=y==-1?1.-f.y:y==2?f.y:1.;
  s+=a*b*texture2DCompare(directionalShadowMap[0],(i+vec2(float(x),float(y))+.5)/size,q.z);
 }
 vec2 edge=min(q.xy,1.-q.xy);return mix(1.,s/9.,smoothstep(.01,.08,min(edge.x,edge.y)));
 #else
 return 1.;
 #endif
}`;
var vert = `
attribute vec4 face;attribute vec4 tone;attribute vec4 trait;
varying vec3 vW,vN;varying vec4 vC;varying vec2 vU;flat varying vec4 vS;flat varying int vK;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
 mat4 I=modelMatrix;
 #ifdef USE_INSTANCING
 I=modelMatrix*instanceMatrix;
 #endif
 vec4 w=I*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(I)*(face.xyz-128.)/127.);vK=int(face.w+.5);vC=vec4(pow(tone.rgb,vec3(2.2)),tone.a);vU=uv;vS=trait;
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(vW+vN*.03,1.);
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;
}`;
var frag = `
varying vec3 vW,vN;varying vec4 vC;varying vec2 vU;flat varying vec4 vS;flat varying int vK;
uniform sampler2D uPlan,uArt;
#include <common>
${air}${moving}
float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
float inside(vec2 p,vec2 h,vec2 px){vec2 d=(h-abs(p))/px+.5;return clamp(min(d.x,d.y),0.,1.);}
float line(float d,float w,float px){return 1.-smoothstep(w,w+px,abs(d));}
vec4 speck(vec2 p){return texture2D(uGrain,p);}

/** What the glass shows: the sky, a skyline and now and then the sun. */
vec3 mirror(vec3 N,vec3 V,float seed){
 vec3 R=reflect(-V,normalize(N+.018*(vec3(hash(vec2(seed,1.7)),hash(vec2(seed,4.1)),hash(vec2(seed,9.3)))-.5)));R.y=abs(R.y);
 float at=atan(R.x,R.z),roofs=.10+.045*sin(at*7.+1.)+.035*sin(at*17.+2.6)+.03*step(.2,sin(at*31.));
 vec3 k=mix(mix(uDirtC,uHor,.35)*.50,heaven(R),smoothstep(roofs-.02,roofs+.02,R.y));
 return k+uSunC*5.*pow(max(dot(R,uSun),0.),900.);
}
/** A furnished room behind a flat pane. p is on the glass, k is how far the view shifts per unit of depth. */
vec3 room(vec2 p,vec2 k,vec2 h,float depth,float seed,bool shop,out float lit){
 vec2 t=(h*sign(k)-p)/(k+1e-4*sign(k+1e-6));t=max(t,0.);float d=min(depth,min(t.x,t.y));vec2 q=p+k*d;float back=step(depth-.001,d),side=(1.-back)*step(t.x,t.y);
 vec3 wall=mix(vec3(.62,.52,.40),vec3(.45,.52,.55),hash(vec2(seed,3.1)));if(shop)wall=mix(wall,vec3(.75,.70,.62),.6);
 vec3 k3=wall*(back>.5?.62:side>.5?.42:q.y>0.?.75:.30);
 if(shop){
  if(back>.5||side>.5){float kind=hash(vec2(seed,2.2)),wide=kind<.4?7.5:kind<.75?4.6:2.6;vec2 g=vec2((back>.5?q.x:d)*wide,(q.y+h.y)*(kind<.75?2.5:1.25));vec2 i=floor(g),f=fract(g);float r=hash(i+seed);vec3 stuff=.5+.45*cos(6.283*(vec3(0.,.33,.67)+hash(vec2(seed,7.1))+r*(kind<.4?.45:.22)));stuff=mix(stuff,vec3(.60,.52,.42),.50+.3*hash(i.yx));float tall=.30+.52*hash(i.yx+seed),on=step(.12,r)*step(f.y,tall)*step(.06,f.x)*step(f.x,.94)*step(q.y,h.y*.5);k3=mix(k3,stuff*stuff*(.45+.35*f.y/tall),on);k3*=mix(1.,.40,step(.94,f.y));}
  else if(q.y>0.){k3+=vec3(1.6,1.45,1.15)*step(.72,fract(q.x*.9+.3))*step(.2,fract(d*.8));}
 }else{
  float n=hash(vec2(seed,8.8));if(back>.5){k3=mix(k3,vec3(.32,.20,.13),step(abs(q.x-h.x*(n-.5)),h.x*.42)*step(q.y,-h.y*.15));k3=mix(k3,.5+.5*cos(6.283*(vec3(0.,.33,.67)+n)),step(abs(q.x+h.x*.35),h.x*.22)*step(abs(q.y-h.y*.35),h.y*.25)*.8);}
 }
 lit=step(shop?.12:.52,hash(vec2(seed,5.5)));
 return k3*mix(1.,.45,d/depth);
}

void main(){
 vec3 N=normalize(vN),toEye=cameraPosition-vW;float D=length(toEye);vec3 V=toEye/D;
 vec3 a=vC.rgb,emit=vec3(0.),shine=vec3(0.);float ao=vC.a,gloss=0.,hard=24.,night=1.-uDay,shadeUp=.10;
 float near=1.-smoothstep(26.,64.,D);

 #ifdef GROUND
 {
  // The ground. A plan of the whole city says how far each point is from a curb, a wall, a lawn and water.
  vec2 p=vW.xz,uv=(p-uPlanBox.xy)*uPlanBox.zw;vec4 t=texture2D(uPlan,uv);float r=(t.r-.5)*8.,b=(t.g-.5)*8.,lawn=1.-t.b,wet=(t.a-.5)*8.;
  vec4 g1=speck(p*.021),g2=speck(p*.17),g3=speck(p*1.1);float px=max(fwidth(p.x),fwidth(p.y));
  ao=mix(.50,1.,smoothstep(-.1,1.9,b));
  if(vK==8){
   if(r<0.||wet<0.)discard;
   vec3 stone=vec3(.375,.335,.285)*(.80+.40*g1.r)*(.92+.16*g3.g);
   float joint=max(line(r-.20,.010,px),line(r-1.86,.014,px));
   vec3 walk=stone;walk*=1.-.45*joint*near;walk*=1.-.30*smoothstep(.62,.9,g2.r)*(1.-.4*g1.r);walk=mix(walk,walk*1.12,step(r,.2));
   // Past the sidewalk: grass, swept dirt and pavement, with ragged edges between them.
   float edge=lawn+(g2.r-.5)*.34+(g3.b-.5)*.10,grass=smoothstep(.44,.56,edge),bare=smoothstep(.30,.42,edge)*(1.-grass);
   vec3 lush=mix(vec3(.120,.185,.050),vec3(.270,.295,.095),g1.r*.7+g2.r*.45);lush*=.72+.55*g3.b;lush=mix(lush,vec3(.40,.35,.15),.5*smoothstep(.62,.85,g1.a*.35+g2.r*.65));
   vec3 dirt=mix(vec3(.40,.30,.19),vec3(.52,.41,.28),g2.r)*(.85+.3*g3.g);
   vec2 pq=p*.31;float big=max(line((fract(pq.x)-.5)/.31,.012,px),line((fract(pq.y)-.5)/.31,.012,px));
   vec3 yard=stone*vec3(.98,.95,.90)*(1.-.35*big*near)*(.90+.2*hash(floor(pq)));yard=mix(yard,yard*.72,smoothstep(.55,.85,g2.r)*.6);
   yard=mix(yard,dirt,bare);yard=mix(yard,lush,grass);
   a=mix(walk,yard,smoothstep(1.86,1.86+px+.02,r));
   a=mix(a,vec3(.42,.39,.35)*(.85+.3*g2.r),1.-smoothstep(.0,.45,wet)); // stone rim at the water
   N=normalize(vec3((g3.r-.5)*.16*near+(g3.b-.5)*.5*grass*near*step(1.86,r),1.,(g3.g-.5)*.16*near));
   ao*=mix(1.,.86,1.-smoothstep(.0,.10,r));
  }else{
   if(r>0.){
    if(wet<0.)discard;
    // Seen from the street, this is the face of the curb.
    a=vec3(.40,.375,.335)*(.8+.35*g2.r);N=vec3(0.,.35,0.);ao*=mix(.45,.9,smoothstep(0.,.12,r));shadeUp=.16;
   }else{
    float inner=-r;
    a=vec3(.088,.086,.092)*(.80+.42*g1.r)*(.78+.44*g3.g);
    a*=1.-.26*smoothstep(.55,.0,abs(inner-1.75)-.35)*(.5+.5*g2.r); // where the tires go
    float patchy=smoothstep(.56,.575,speck(p*.0121+.37).r);a=mix(a,vec3(.060,.060,.066)*(.9+.2*g3.g),patchy*.75);
    float crack=smoothstep(.86,.97,speck(p*.047).a)*smoothstep(.42,.6,g1.r);a=mix(a,vec3(.018,.018,.021),crack*.85*near);
    a=mix(a,vec3(.03,.028,.03),smoothstep(.70,.86,speck(p*.083+.6).r)*smoothstep(.3,.0,abs(inner-1.7)-.2)*.7); // oil
    float gutter=smoothstep(.44+px,.44,inner);a=mix(a,vec3(.33,.31,.28)*(.75+.4*g2.r)*(1.-.4*line((fract((p.x+p.y)*.22)-.5)/.22,.012,px)*near),gutter);
    a*=1.-.45*smoothstep(.10,.0,inner);ao*=mix(.62,1.,smoothstep(0.,.35,inner));
    N=normalize(vec3((g3.g-.5)*.34*near,1.,(g3.r-.5)*.34*near));gloss=.20*(1.-gutter);hard=10.;
   }
  }
 }
 #else
 if(vK==1){
  a*=.86;
  // Walls: stucco, brick, siding or panels, with real depth in every window.
  vec3 G=N,R=vec3(N.z,0.,-N.x);vec2 size=vS.xy/16.,m=vU*size,px=max(fwidth(m),vec2(.0005));float design=floor(vS.z/8.),skin=vS.z-design*8.,seed=vS.w;
  vec4 g=speck(m*.13+seed*.17),h=speck(m*.9+seed*.31);float fine=1.-smoothstep(.05,.22,px.y);
  if(skin<.5){a*=.93+.14*g.r;a*=1.+(h.g-.5)*.16*fine;N=normalize(N+(R*(h.r-.5)+vec3(0.,h.b-.5,0.))*.14*fine);}
  else if(skin<1.5){vec2 k=vec2(m.x/.46,m.y/.17);float row=floor(k.y);k.x+=.5*mod(row,2.);vec2 i=vec2(floor(k.x),row),f=fract(k)-.5;float mortar=max(line(abs(f.x)*.46-.23,.010,px.x),line(abs(f.y)*.17-.085,.010,px.y));a*=.78+.44*hash(i+seed);a=mix(a,vec3(.42,.38,.33),mortar*.8*fine);a*=.9+.2*h.g;}
  else if(skin<2.5){float k=fract(m.y/.24);a*=.96+.08*g.r;a*=1.-.42*smoothstep(.86,.97,k)*fine;a*=1.+.08*k*fine;N=normalize(N+vec3(0.,-.18*fine,0.));}
  else{vec2 k=vec2(m.x/1.6,m.y/1.2);a*=1.-.20*max(line((fract(k.x+.5)-.5)*1.6,.010,px.x),line((fract(k.y+.5)-.5)*1.2,.010,px.y))*fine;a*=.95+.1*hash(floor(k+.5)+seed);}
  // Dust climbs the bottom yard of every wall. Rain leaves faint streaks.
  a*=1.-.24*smoothstep(1.1,0.,vW.y)*(.6+.6*g.r)-.10*smoothstep(.60,.9,speck(vec2(m.x*.6,m.y*.045)+seed).r);
  ao*=mix(.66,1.,smoothstep(0.,1.5,vW.y));
  if(design>.5){
   vec2 cell=floor(vU),q=(fract(vU)-.5)*size;float id=seed+cell.x*7.13+cell.y*31.7,trimW=.075,depth=.13;vec2 half2=min(vec2(.56,.62),size*.36),off=vec2(0.,.08),bars=vec2(2.,2.);vec3 trim=vec3(.82,.79,.72);bool shop=false,arch=false,tower=false;
   if(design<1.5){}
   else if(design<2.5){half2=min(vec2(1.0,.58),size*vec2(.40,.34));bars=vec2(2.,1.);trim=vec3(.55,.56,.57);trimW=.05;}
   else if(design<3.5){half2=size*vec2(.40,.37);bars=vec2(4.,3.);trim=vec3(.10,.11,.12);depth=.22;trimW=.05;off.y=0.;}
   else if(design<4.5){half2=size*vec2(.485,.27);bars=vec2(3.,1.);trim=vec3(.62,.60,.56);depth=.20;off.y=.05;}
   else if(design<5.5){half2=size*vec2(.47,.40);bars=vec2(1.,1.);trim=vec3(.16,.18,.20);depth=.06;trimW=.02;off.y=.04;tower=true;}
   else if(design<6.5){half2=vec2(size.x*.46,min(size.y*.40,1.25));off.y=-size.y*.5+half2.y+.34;bars=vec2(max(1.,floor(size.x/1.5)),1.);trim=vec3(.12,.13,.14);depth=.16;shop=true;}
   else if(design<7.5){half2=min(vec2(.50,.78),size*vec2(.34,.38));bars=vec2(2.,3.);trim=vec3(.20,.13,.09);depth=.26;arch=true;trimW=.03;}
   else if(design<8.5){half2=min(vec2(.52,1.04),size*.45);off.y=-size.y*.5+half2.y;}
   else if(design<9.5){half2=min(vec2(1.25,1.06),size*vec2(.45,.45));off.y=-size.y*.5+half2.y;}
   else{half2=min(vec2(.46,.95),size*vec2(.30,.40));bars=vec2(2.,4.);trim=vec3(.30,.33,.30);depth=.24;off.y=0.;}
   vec2 w=q-off;float open=inside(w,half2,px),border=inside(w,half2+trimW,px);
   if(arch){float top=half2.y-half2.x;float d=w.y>top?length(vec2(w.x,w.y-top))-half2.x:abs(w.x)-half2.x;d=max(d,-half2.y-w.y);open=clamp(.5-d/px.x,0.,1.);border=clamp(.5-(d-.09)/px.x,0.,1.);trim=vC.rgb*1.12;}
   // Far away a window is smaller than a pixel. Let it melt into the wall instead of sparkling.
   float melt=smoothstep(.30,.9,max(px.x/half2.x,px.y/half2.y));
   vec3 dir=-V;float into=max(dot(dir,-G),.12);vec2 k=vec2(dot(dir,R),dir.y)/into;
   if(design>7.5&&design<9.5){
    // Doors stay shut until somebody with a job knocks.
    vec3 paintc=.5+.5*cos(6.283*(vec3(.02,.36,.62)+hash(vec2(seed,2.))));paintc=mix(paintc*paintc*.6,vec3(.70,.66,.58),design>8.5?.85:.15);vec2 u=w/half2;
    float groove=design>8.5?line((fract(w.y/.48+.5)-.5)*.48,.018,px.y):max(line(abs(u.x)*half2.x-half2.x*.62,.014,px.x)*step(abs(u.y),.82),line(abs(abs(u.y)-.42)*half2.y-half2.y*.36,.014,px.y)*step(abs(u.x),.62));
    a=mix(a,mix(vec3(.80,.77,.70),paintc*(1.-.5*groove),open),border);ao*=mix(1.,.8,open*smoothstep(half2.y-.35,half2.y,w.y));
   }else{
    float sill=inside(w+vec2(0.,half2.y+trimW+.05),vec2(half2.x+trimW+.07,.045),px)*(tower||shop?0.:1.),under=inside(w+vec2(0.,half2.y+trimW+.17),vec2(half2.x+trimW+.05,.075),px)*(tower||shop?0.:1.);
    a*=1.-.34*under*(1.-melt);a=mix(a,trim,max(border*step(.001,trimW),sill)*(tower?1.:.96));
    vec2 e=w+k*depth;float pane=arch?open*inside(w+k*depth*.8,half2,px):open*inside(e,half2-.01,px);
    vec3 jamb=(arch?vC.rgb:trim)*(e.y>half2.y?.30:e.y<-half2.y?.95:.52);a=mix(a,jamb,open*(1.-pane)*(1.-melt));
    vec2 g2=(e/half2*.5+.5)*bars,near2=abs(fract(g2+.5)-.5)/bars*2.*half2;float mull=max(bars.x>1.5?line(near2.x,.020,px.x):0.,bars.y>1.5?line(near2.y,.018,px.y):0.);
    float litUp=0.;vec3 insideC;float curtain=0.;
    if(tower){insideC=vec3(.035,.045,.055);litUp=step(.55,hash(vec2(id,5.5)));if(litUp>.5)insideC=vec3(.8,.66,.42);insideC*=mix(1.,.5,step(.8,fract(vU.y)));}
    else{insideC=room(e,k,half2*vec2(1.15,1.05),shop?3.2:2.1,id,shop,litUp);
     if(!shop){float n=hash(vec2(id,1.1)),drop=n<.35?1.:n<.75?(n-.35)*2.:0.;vec3 cloth=mix(vec3(.78,.72,.60),.5+.5*cos(6.283*(vec3(0.,.33,.67)+hash(vec2(id,6.)))),.25);
      if(n<.75){curtain=step(half2.y-2.*half2.y*drop,e.y);cloth*=.86+.14*step(.5,fract(e.y*11.));}else{curtain=step(half2.x*(.35+.5*(n-.75)*2.),abs(e.x));cloth*=.75+.25*sin(e.x*46.);}
      insideC=mix(insideC*.8,cloth*.62,curtain);}}
    float fres=.07+.80*pow(1.-max(dot(G,V),0.),4.);if(tower)fres=max(fres,.42);
    vec3 glow=insideC*(shop?.55:.42)*uDay+insideC*night*(litUp>.5?(shop?vec3(2.7,2.25,1.6):vec3(2.6,1.75,.85)*mix(1.,.65,curtain)):vec3(.10,.12,.18));
    vec3 pic=glow+mirror(G,V,id)*fres*(tower?vec3(.72,.86,1.):vec3(1.));
    pic=mix(pic,trim*(uSkyC+uSunC*.25),mull*(1.-melt)*(tower?0.:1.));
    // Glass brings its own light, so it skips the paint below.
    vec3 lit=pic*mix(.55,1.,smoothstep(half2.y,half2.y-.35,e.y));
    if(melt>.0){vec3 avg=mirror(G,V,seed)*fres*.8+vec3(.05,.06,.07)*uDay+night*vec3(1.1,.75,.36)*litUp;lit=mix(lit,avg,melt);}
    float cover=pane;a*=1.-cover;emit+=lit*cover;gloss=0.;
   }
  }
 }else if(vK==${2}||vK==${3}){
  // Roofs. The tile runs down the slope on its own, whichever way the house faces.
  vec3 R=normalize(cross(vec3(0.,1.,0.),N)),U=cross(N,R);vec2 p=vec2(dot(vW,R),dot(vW,U));float px=max(fwidth(p.x),fwidth(p.y)),fine=1.-smoothstep(.07,.26,px);
  vec4 g=speck(p*.09);
  if(vK==2){vec2 k=p/vec2(.36,.50),i=floor(k),f=fract(k);float bump=cos(6.283*(f.x-.5)),r=hash(i);a*=mix(1.,.72+.50*r,fine*.9);a=mix(a,a*vec3(.72,.62,.62),step(.86,r)*fine);a*=.88+.24*g.r;a*=1.-fine*(.50*smoothstep(.30,-.9,bump)+.40*smoothstep(.16,.0,f.y));N=normalize(N-R*sin(6.283*(f.x-.5))*.62*fine+U*.10*fine);}
  else{vec2 k=p/vec2(.42,.27);k.x+=.5*mod(floor(k.y),2.);vec2 i=floor(k),f=fract(k);a*=mix(1.,.74+.46*hash(i),fine);a*=.85+.3*g.r;a*=1.-fine*(.45*smoothstep(.16,.0,f.y)+.25*step(f.x,.05));}
 }else if(vK==${4}){
  vec4 g=speck(vW.xz*.06),h=speck(vW.xz*.8);a*=(.80+.36*g.r)*(.93+.14*h.g);a*=1.-.30*near*line((fract(vW.x*.33)-.5)/.33,.03,fwidth(vW.x));a*=1.-.25*smoothstep(.62,.85,speck(vW.xz*.11+.4).r);
 }else if(vK==${5}){
  float f=.20+.78*pow(1.-max(dot(N,V),0.),3.);emit+=mirror(N,V,vS.w)*f*mix(.35,1.,uDay)+a*.30*(uSkyC*.8+.05);a*=.12;
 }else if(vK==${6}){
  float f=.05+.65*pow(1.-max(dot(N,V),0.),4.);emit+=heaven(reflect(-V,N))*f*.75*ao;gloss=.9;hard=70.;
 }else if(vK==${7}){
  emit+=a*mix(3.2,.55,uDay);a*=uDay;
 }else if(vK==${10}){
  // Road paint, worn where the tires cross it.
  vec4 g=speck(vW.xz*.21),h=speck(vW.xz*1.3);float worn=smoothstep(.50,.80,g.r*.55+h.g*.55);a=mix(a*(.82+.25*h.g),vec3(.10,.10,.105),worn*.75);shadeUp=.16;
 }else if(vK==${11}){
  a=texture2D(uArt,vU).rgb;emit+=a*night*vC.a*1.5;ao=1.;
 }else if(vK==${12}){
  vec3 o=abs(vN);vec2 p=o.y>max(o.x,o.z)?vW.xz:o.x>o.z?vW.zy:vW.xy;vec4 g=speck(p*.21),h=speck(p*.62);a*=.55+.95*h.b;a*=.8+.4*g.r;N=normalize(N+(vec3(g.g,h.r,h.g)-.5)*.9*near);emit+=a*uSunC*.10*max(dot(-V,uSun),0.);
 }else if(vK==${13}){
  vec2 p=vW.xz;vec4 g=speck(p*.045+vec2(uTime*.010,uTime*.006)),h=speck(p*.13-vec2(uTime*.018,-uTime*.011)),q=speck(p*.34+vec2(-uTime*.03,uTime*.024));vec3 n2=normalize(vec3((g.r-.5)*.5+(h.r-.5)*.42+(q.r-.5)*.22,1.,(h.g-.5)*.10+(h.r-g.r)*.5+(q.r-h.r)*.24));
  float f=.06+.86*pow(1.-max(dot(n2,V),0.),3.2);vec3 R=reflect(-V,n2);R.y=abs(R.y)+.02;float web=1.-smoothstep(.0,.07,abs(h.r-q.r*.5-g.r*.5+.02));emit+=heaven(normalize(R))*f+uSunC*3.2*pow(max(dot(R,uSun),0.),180.);a*=.42+.5*g.r;a+=vec3(.10,.17,.15)*web*near;N=n2;
 }else if(vK==16){
  // Chaparral on the hills.
  vec2 p=vW.xz+vW.y*vec2(.6,.4);vec4 g=speck(p*.006),h=speck(p*.021);a=mix(a*vec3(1.16,1.05,.82),a*vec3(.62,.74,.58),smoothstep(.40,.62,h.r*.6+g.r*.4));a*=.8+.4*g.r;
 }else if(vK==${14}){
  float k=vU.x*vS.x*.25;vec4 g=speck(vec2(k*.9,vU.y*.07)+vS.w*.11);a*=.70+.5*g.r;
 }else if(vK==${15}){
  if(vS.x>199.){
   // A traffic light. y is which lens, z is which way it faces, w is its own clock. Same rule as light() in streetlife.ts.
   float c=mod(uTime+vS.w*4.+vS.z*12.,24.),on=vS.y<.5?step(c,8.):vS.y<1.5?step(8.,c)*step(c,10.):step(10.,c);emit+=a*mix(6.,1.9,uDay)*on;a*=mix(.13,.5*uDay,on);
  }else{emit+=a*mix(6.,.35,uDay);a*=uDay;}
 }else{
  vec4 g=speck((vW.xz+vW.y*.7)*.35);a*=.90+.2*g.r;
 }
 #endif

 float nl=max(dot(N,uSun),0.),sh=0.;if(nl>.001)sh=min(townShade(vW+normalize(vN+vec3(0.,.001,0.))*shadeUp),walkers());
 vec3 amb=mix(uDirtC,uSkyC,clamp(N.y*.5+.5,0.,1.))*ao;
 // Light bounces off a sunny street and warms the shady side of the block.
 amb+=uSunC*.075*vec3(1.,.80,.60)*(1.-abs(N.y))*uDay*ao;
 amb+=lampLight(vW,N.y)*ao;
 vec3 k=a*(uSunC*nl*sh+amb)+emit;
 if(gloss>.0){vec3 H=normalize(V+uSun);k+=uSunC*gloss*pow(max(dot(N,H),0.),hard)*sh*(.25+.75*pow(1.-max(dot(H,V),0.),3.));}
 gl_FragColor=vec4(haze(k,V,D),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
function townMaterial(ground) {
  const m = new ShaderMaterial({ uniforms: UniformsUtils.clone(UniformsLib.lights), vertexShader: vert, fragmentShader: frag, lights: true, defines: { ...how(), ...ground ? { GROUND: "" } : {} } });
  Object.assign(m.uniforms, shared);
  m.name = ground ? "ground" : "town";
  return m;
}
var town2 = null;
var earth = null;
var townSkin = () => town2 ?? (town2 = townMaterial(false));
var groundSkin = () => earth ?? (earth = townMaterial(true));
function leafMaterial(kind) {
  const m = new ShaderMaterial({ uniforms: UniformsUtils.clone(UniformsLib.lights), lights: true, side: kind === "crown" ? FrontSide : DoubleSide, defines: { ...how(), [kind.toUpperCase()]: "" }, vertexShader: `
attribute float sway;attribute vec3 tint;
varying vec3 vW,vN,vC;varying vec2 vU;varying float vTop;
uniform float uTime;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
 mat4 I=modelMatrix;
 #ifdef USE_INSTANCING
 I=modelMatrix*instanceMatrix;
 #endif
 vec4 w=I*vec4(position,1.);vN=normalize(mat3(I)*normal);
 vec2 root=I[3].xz;float gust=.55+.45*sin(uTime*.41+root.x*.045+root.y*.06),beat=sin(uTime*1.7+root.x*.9+root.y*.7+position.x*.8+position.z*.6)*gust;
 w.xz+=vec2(.92,.40)*sway*(.10*beat+.16*gust);w.y+=sway*.07*beat;
 vW=w.xyz;vU=uv;vTop=sway;vC=tint;
 #ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
 #endif
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(vW+vN*.05,1.);
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;
}`, fragmentShader: `
varying vec3 vW,vN,vC;varying vec2 vU;varying float vTop;uniform vec3 uFocus;
#include <common>
${air}${moving}
void main(){
 vec3 toEye=cameraPosition-vW;float D=length(toEye);vec3 V=toEye/D,N=normalize(vN),a=vC;float ao=1.,thin=.5;
 {vec3 e=cameraPosition-uFocus;float l=length(e),t=dot(vW-uFocus,e)/max(l*l,.01);if(t>.08&&t<1.2){float gone=1.-smoothstep(.35,1.0,length(vW-uFocus-e*t));vec2 g=floor(gl_FragCoord.xy);if(fract(g.x*.25+g.y*.5625)<gone*.92)discard;}}
 #ifdef PALM
  // Fronds are cut into leaflets, wide at the stem and gone at the tip.
  if(vU.y>1.5){float ring=fract(vW.y*3.4);a*=.62+.55*texture2D(uGrain,vec2(vU.x*1.5,vW.y*.35)).r;a*=1.-.26*smoothstep(.6,1.,ring)*(1.-smoothstep(12.,34.,D));thin=0.;}
  else{float side=abs(vU.x*2.-1.),teeth=abs(fract(vU.y*15.-side*.55)-.5)*2.,far=smoothstep(26.,70.,D);if(side>.07&&teeth<mix(.10+.62*side*side+.12*vU.y,.0,far*.7))discard;a*=.70+.45*teeth;a*=mix(1.15,.82,side);a=mix(a,a*vec3(1.5,1.18,.55),smoothstep(.72,1.,vU.y)*.55);if(!gl_FrontFacing)N=-N;}
 #endif
 #ifdef CROWN
  vec3 o=abs(vN);vec2 p=o.y>max(o.x,o.z)?vW.xz:o.x>o.z?vW.zy:vW.xy;vec4 g=texture2D(uGrain,p*.13),h=texture2D(uGrain,p*.30);
  float rim=dot(N,V);if(rim<.12+.34*h.b*(1.-smoothstep(45.,110.,D)))discard;
  a*=.50+.95*h.b;a*=.82+.36*g.r;N=normalize(N+(vec3(h.r,g.r,h.g)-.5)*.95);ao=mix(.50,1.,smoothstep(-.7,.5,vN.y))*mix(.78,1.,h.b);
 #endif
 #ifdef BLADE
  a*=mix(.45,1.15,vTop);ao=mix(.6,1.,vTop);N=vec3(0.,1.,0.);thin=.35;
 #endif
 float sun=dot(N,uSun),sh=min(townShade(vW+uSun*.35),walkers());
 vec3 k=a*(uSunC*sh*(max(sun,0.)*.85+max(-sun,0.)*thin*.55+.10)+mix(uDirtC,uSkyC,N.y*.5+.5)*ao);
 k+=a*lampLight(vW,.4);k+=a*vec3(1.3,1.25,.55)*uSunC*thin*.42*sh*pow(max(dot(-V,uSun),0.),3.);
 gl_FragColor=vec4(haze(k,V,D),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  Object.assign(m.uniforms, shared);
  m.name = "leaf-" + kind;
  return m;
}
function shaded(m) {
  if (m.userData.shaded || !(m instanceof MeshStandardMaterial || m instanceof MeshLambertMaterial)) return;
  m.userData.shaded = true;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r);
    Object.assign(sh.uniforms, { uLamps: shared.uLamps, uPlanBox: shared.uPlanBox, uDay: shared.uDay, uShade: shared.uShade, uShadeM: shared.uShadeM, uShadePx: shared.uShadePx, uTown: shared.uTown });
    sh.vertexShader = "varying vec3 vTownAt;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
   vec4 townAt=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   townAt=instanceMatrix*townAt;
   #endif
   vTownAt=(modelMatrix*townAt).xyz;`);
    sh.fragmentShader = (slow.shade ? "#define RAW_SHADE\n" : "") + "varying vec3 vTownAt;uniform mat4 uShadeM;uniform sampler2D uLamps;uniform vec4 uPlanBox;uniform float uShadePx,uTown,uDay;\n" + taps + sh.fragmentShader.replace("#include <lights_fragment_begin>", ShaderChunk.lights_fragment_begin.replace(/getDirectionalLightInfo\(\s*directionalLight,\s*directLight\s*\);/, `getDirectionalLightInfo(directionalLight,directLight);
   if(uTown>.5){vec3 tq=(uShadeM*vec4(vTownAt+vec3(-.12,.16,.08),1.)).xyz;if(tq.x>.002&&tq.y>.002&&tq.x<.998&&tq.y<.998&&tq.z<.999){float ts=0.;for(int ti=0;ti<4;ti++)ts+=sunTap(vec3(tq.xy+uShadePx*vec2(ti<2?-.8:.8,ti==0||ti==2?-.8:.8),tq.z));directLight.color*=mix(.04,1.,ts*.25);}}`) + `
   if(uTown>.5&&uDay<.985){vec3 pool=texture2D(uLamps,(vTownAt.xz-uPlanBox.xy)*uPlanBox.zw).rgb;reflectedLight.directDiffuse+=diffuseColor.rgb*pool*pool*(1.-uDay)*1.1;}`);
  };
  m.customProgramCacheKey = () => "shaded" + key.call(m);
  m.needsUpdate = true;
}

// app/games/day-shift/town/bake.ts
var EDGE = 46;
var quad = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
function plan(r, yards) {
  const w = 2 * (HALF_W + EDGE), h = 2 * (HALF_H + EDGE), k = Math.min(2.6, r.capabilities.maxTextureSize / w), W3 = Math.round(w * k), H2 = Math.round(h * k), half4 = r.extensions.has("EXT_color_buffer_float") || r.extensions.has("EXT_color_buffer_half_float");
  const rt = new WebGLRenderTarget(W3, H2, { type: half4 ? HalfFloatType : UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: Math.min(8, r.capabilities.getMaxAnisotropy()) });
  const a = [], b = [], c2 = [];
  const add = (p2, q, e) => {
    a.push(...p2);
    b.push(...q);
    c2.push(...e);
  };
  for (const road of roads) for (let i = 1; i < road.points.length; i++) {
    const [x0, z0] = road.points[i - 1], [x1, z1] = road.points[i];
    add([x0, z0, x1, z1], [road.width / 2, 0, 0, 0], [0, 0, 0, 0]);
  }
  for (let i = 1; i < river.length; i++) {
    const [x0, z0] = river[i - 1], [x1, z1] = river[i];
    add([x0, z0, x1, z1], [3.55, 0, 0, 0], [0, 3, 0, 0]);
  }
  {
    const [x0, z0] = river[0], n = river.length - 1, [x1, z1] = river[n], [x2, z2] = river[n - 1], l = Math.hypot(x1 - x2, z1 - z2);
    add([x0, z0, x0, z0 - 60], [3.55, 0, 0, 0], [0, 3, 0, 0]);
    add([x1, z1, x1 + (x1 - x2) / l * 60, z1 + (z1 - z2) / l * 60], [3.55, 0, 0, 0], [0, 3, 0, 0]);
  }
  for (const q of lakes) add([q.x, q.z, q.rx, q.rz], [0, 0, 0, 0], [2, 3, 0, 0]);
  for (const q of parks) add([q.x, q.z, q.rx + 0.6, q.rz + 0.6], [1, 0, 0, 0], [2, 2, 0, 0]);
  for (const p2 of places) add([p2.x, p2.z, 6, 4.5], [0, 1, 0, 0], [1, 1, 0, 0]);
  for (const y of yards) {
    if (y.wall) add([y.x, y.z, y.w / 2, y.d / 2], [Math.sin(y.turn), Math.cos(y.turn), 0, 0], [1, 1, 0, 0]);
    if (y.lawn > 0) add([y.x, y.z, y.w / 2 + 2.3, y.d / 2 + 2.7], [Math.sin(y.turn), Math.cos(y.turn), 0, 0], [1, 2, y.lawn, 0]);
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(quad, 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("a", new InstancedBufferAttribute(new Float32Array(a), 4));
  g.setAttribute("b", new InstancedBufferAttribute(new Float32Array(b), 4));
  g.setAttribute("c", new InstancedBufferAttribute(new Float32Array(c2), 4));
  g.instanceCount = a.length / 4;
  const m = new ShaderMaterial({ uniforms: { half2: { value: new Vector2(w / 2, h / 2) } }, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, blending: CustomBlending, blendEquation: MinEquation, blendSrc: OneFactor, blendDst: OneFactor, vertexShader: `
attribute vec4 a,b,c;varying vec2 p;flat varying vec4 A,B,C;uniform vec2 half2;
void main(){A=a;B=b;C=c;vec2 lo,hi;float m=4.2;
 if(c.x<.5){lo=min(a.xy,a.zw)-b.x-m;hi=max(a.xy,a.zw)+b.x+m;}
 else{float r=c.x<1.5?length(a.zw):0.;vec2 e=c.x<1.5?vec2(r):a.zw;lo=a.xy-e-m;hi=a.xy+e+m;}
 p=mix(lo,hi,position.xy*.5+.5);gl_Position=vec4(p/half2,0.,1.);}`, fragmentShader: `
varying vec2 p;flat varying vec4 A,B,C;
void main(){float d=9.;
 if(C.x<.5){vec2 q=p-A.xy,e=A.zw-A.xy;float t=clamp(dot(q,e)/max(dot(e,e),1e-4),0.,1.);d=length(q-e*t)-B.x;}
 else if(C.x<1.5){vec2 q=p-A.xy;q=abs(vec2(q.x*B.y-q.y*B.x,q.x*B.x+q.y*B.y))-A.zw;d=length(max(q,0.))+min(max(q.x,q.y),0.);}
 else{vec2 q=p-A.xy;float k=length(q/A.zw);d=(k-1.)*k/max(length(q/(A.zw*A.zw)),1e-4);}
 float v=clamp(d/8.+.5,0.,1.),lawn=1.-(C.x>1.5?1.:C.z)*smoothstep(.9,-.9,d);
 gl_FragColor=C.y<.5?vec4(v,1.,1.,1.):C.y<1.5?vec4(1.,v,1.,1.):C.y<2.5?vec4(1.,1.,lawn,1.):vec4(1.,1.,1.,v);}` });
  const s = new Scene(), mesh = new Mesh(g, m), old = r.getRenderTarget(), clear2 = r.getClearColor(new Color()), alpha = r.getClearAlpha();
  mesh.frustumCulled = false;
  s.add(mesh);
  r.setRenderTarget(rt);
  r.setClearColor(16777215, 1);
  r.clear();
  r.render(s, new Camera());
  r.setRenderTarget(old);
  r.setClearColor(clear2, alpha);
  g.dispose();
  m.dispose();
  shared.uPlan.value = rt.texture;
  shared.uPlanBox.value.set(-w / 2, -h / 2, 1 / w, 1 / h);
  return rt;
}
function lamps2(r, list) {
  const w = 2 * (HALF_W + EDGE), h = 2 * (HALF_H + EDGE), W3 = 640, H2 = Math.round(W3 * h / w), rt = new WebGLRenderTarget(W3, H2, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter }), g = new InstancedBufferGeometry(), c2 = new Color();
  g.setAttribute("position", new Float32BufferAttribute(quad, 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("a", new InstancedBufferAttribute(new Float32Array(list.flatMap((l) => [l.x, l.z, l.r])), 3));
  g.setAttribute("b", new InstancedBufferAttribute(new Float32Array(list.flatMap((l) => {
    c2.setHex(l.c);
    return [c2.r, c2.g, c2.b];
  })), 3));
  g.instanceCount = list.length;
  const m = new ShaderMaterial({ uniforms: { half2: { value: new Vector2(w / 2, h / 2) } }, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, vertexShader: "attribute vec3 a,b;varying vec2 p;varying vec3 k;uniform vec2 half2;void main(){p=position.xy;k=b;gl_Position=vec4((a.xy+position.xy*a.z)/half2,0.,1.);}", fragmentShader: "varying vec2 p;varying vec3 k;void main(){float d=max(0.,1.-length(p));gl_FragColor=vec4(k*sqrt(d*d*(3.-2.*d))*.8,1.);}" });
  const s = new Scene(), mesh = new Mesh(g, m), old = r.getRenderTarget(), clear2 = r.getClearColor(new Color()), alpha = r.getClearAlpha();
  mesh.frustumCulled = false;
  s.add(mesh);
  r.setRenderTarget(rt);
  r.setClearColor(0, 1);
  r.clear();
  r.render(s, new Camera());
  r.setRenderTarget(old);
  r.setClearColor(clear2, alpha);
  g.dispose();
  m.dispose();
  shared.uLamps.value = rt.texture;
  return rt;
}
var solid = `#include <common>
void main(){vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;}`;
var leafy = `varying vec2 vU;
void main(){vU=uv;vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;}`;
function compares(r) {
  const g = r.getContext(), made3 = [];
  let good = false;
  try {
    const program = (f) => {
      const p2 = g.createProgram();
      made3.push(() => g.deleteProgram(p2));
      for (const [t, s] of [[g.VERTEX_SHADER, "uniform vec2 xr;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(mix(xr.x,xr.y,q.x),q.y*2.-1.,0.,1.);}"], [g.FRAGMENT_SHADER, f]]) {
        const h = g.createShader(t);
        g.shaderSource(h, "#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n" + s);
        g.compileShader(h);
        g.attachShader(p2, h);
        g.deleteShader(h);
      }
      g.linkProgram(p2);
      return p2;
    };
    const texture = (format) => {
      const t = g.createTexture();
      made3.push(() => g.deleteTexture(t));
      g.bindTexture(g.TEXTURE_2D, t);
      g.texStorage2D(g.TEXTURE_2D, 1, format, 8, 8);
      for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, format === g.DEPTH_COMPONENT16 ? g.LINEAR : g.NEAREST);
      return t;
    };
    const frame = (color2, depth2) => {
      const f = g.createFramebuffer();
      made3.push(() => g.deleteFramebuffer(f));
      g.bindFramebuffer(g.FRAMEBUFFER, f);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, color2, 0);
      if (depth2) g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, depth2, 0);
      return f;
    };
    g.activeTexture(g.TEXTURE0);
    const va = g.createVertexArray();
    made3.push(() => g.deleteVertexArray(va));
    g.bindVertexArray(va);
    for (const k of [g.BLEND, g.CULL_FACE, g.SCISSOR_TEST, g.STENCIL_TEST]) g.disable(k);
    const depth = texture(g.DEPTH_COMPONENT16);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL);
    frame(texture(g.RGBA8), depth);
    g.viewport(0, 0, 8, 8);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    g.depthMask(true);
    g.colorMask(true, true, true, true);
    g.clearDepth(1);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const fill = program("out vec4 o;void main(){o=vec4(1.);}");
    g.useProgram(fill);
    g.uniform2f(g.getUniformLocation(fill, "xr"), -1, 0);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.disable(g.DEPTH_TEST);
    frame(texture(g.RGBA8), null);
    const look = program("uniform sampler2DShadow t;out vec4 o;void main(){o=vec4(texture(t,vec3(.25,.5,.3)),texture(t,vec3(.25,.5,.7)),texture(t,vec3(.75,.5,.7)),1.);}");
    g.useProgram(look);
    g.bindTexture(g.TEXTURE_2D, depth);
    g.uniform1i(g.getUniformLocation(look, "t"), 0);
    g.uniform2f(g.getUniformLocation(look, "xr"), -1, 1);
    g.viewport(0, 0, 1, 1);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    const px = new Uint8Array(4);
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    good = px[0] > 200 && px[1] < 50 && px[2] > 200;
  } catch {
    good = false;
  }
  for (const f of made3) try {
    f();
  } catch {
  }
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  r.resetState();
  return good;
}
var Shade = class {
  constructor(r, size) {
    this.r = r;
    this.cam = new OrthographicCamera(-1, 1, 1, -1, 1, 900);
    this.a = new ShaderMaterial({ vertexShader: solid, fragmentShader: "void main(){gl_FragColor=vec4(1.);}", side: DoubleSide });
    this.b = new ShaderMaterial({ vertexShader: leafy, fragmentShader: "varying vec2 vU;void main(){if(vU.y<1.5){float s=abs(vU.x*2.-1.);if(s>.1&&abs(fract(vU.y*7.-s*.55)-.5)*2.<.25+.5*s*s)discard;}gl_FragColor=vec4(1.);}", side: DoubleSide });
    const depth = new DepthTexture(size, size, UnsignedShortType);
    if (slow.shade) depth.minFilter = depth.magFilter = NearestFilter;
    else {
      depth.compareFunction = LessEqualCompare;
      depth.minFilter = depth.magFilter = LinearFilter;
    }
    this.rt = new WebGLRenderTarget(size, size, { format: RedFormat, type: UnsignedByteType, depthTexture: depth, depthBuffer: true, minFilter: NearestFilter, magFilter: NearestFilter });
    shared.uShade.value = depth;
    shared.uShadePx.value = 1 / size;
    this.cam.layers.disableAll();
  }
  bake(scene) {
    const c2 = this.cam, r = this.r;
    c2.position.copy(sunDir).multiplyScalar(420);
    c2.up.set(0, 1, 0);
    c2.lookAt(0, 0, 0);
    c2.updateMatrixWorld();
    const box = new Box3(), q = new Vector3();
    for (const x of [-HALF_W - 6, HALF_W + 6]) for (const z of [-HALF_H - 6, HALF_H + 6]) for (const y of [-2, 24]) box.expandByPoint(q.set(x, y, z).applyMatrix4(c2.matrixWorldInverse));
    Object.assign(c2, { left: box.min.x, right: box.max.x, bottom: box.min.y, top: box.max.y, near: Math.max(1, -box.max.z - 30), far: -box.min.z + 10 });
    c2.updateProjectionMatrix();
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, world = new Scene(), home = scene.parent;
    r.shadowMap.autoUpdate = false;
    world.add(scene);
    world.updateMatrixWorld(true);
    const was = r.autoClear;
    r.setRenderTarget(this.rt);
    r.autoClear = false;
    r.clear();
    world.overrideMaterial = this.a;
    c2.layers.set(1);
    r.render(world, c2);
    world.overrideMaterial = this.b;
    c2.layers.set(2);
    r.render(world, c2);
    r.autoClear = was;
    r.setRenderTarget(old);
    r.shadowMap.autoUpdate = auto;
    if (home) home.add(scene);
    shared.uShadeM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5 - 9e-4, 0, 0, 0, 1).multiply(c2.projectionMatrix).multiply(c2.matrixWorldInverse);
  }
};

// app/games/day-shift/town/mason.ts
var M = { plain: 0, wall: 1, tile: 2, shingle: 3, flat: 4, glass: 5, metal: 6, glow: 7, land: 8, road: 9, paint: 10, art: 11, leaf: 12, water: 13, wood: 14, lamp: 15, hill: 16 };
var W = { blank: 0, sash: 1, slider: 2, loft: 3, ribbon: 4, tower: 5, store: 6, arch: 7, door: 8, garage: 9, deco: 10 };
var S = { stucco: 0, brick: 1, siding: 2, panel: 3 };
var byte = (v2) => Math.max(0, Math.min(255, Math.round(v2)));
var Mason = class {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.u = [];
    this.s = [];
    this.i = [];
    this.ox = 0;
    this.oy = 0;
    this.oz = 0;
    this.cs = 1;
    this.sn = 0;
  }
  get empty() {
    return !this.i.length;
  }
  /** Work in local space: +z is the front, turned to face the street. */
  at(x, z, turn3 = 0, y = 0) {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.cs = Math.cos(turn3);
    this.sn = Math.sin(turn3);
    return this;
  }
  put(x, y, z, nx, ny, nz, col, ao, kind, u, v2, s) {
    this.p.push(this.ox + x * this.cs + z * this.sn, this.oy + y, this.oz - x * this.sn + z * this.cs);
    this.n.push(byte((nx * this.cs + nz * this.sn) * 127 + 128), byte(ny * 127 + 128), byte((-nx * this.sn + nz * this.cs) * 127 + 128), kind);
    this.c.push(col >> 16 & 255, col >> 8 & 255, col & 255, byte(ao * 255));
    this.u.push(u, v2);
    this.s.push(s[0], s[1], s[2], s[3]);
  }
  /** Four corners, counterclockwise from outside. */
  quad(a, b, c2, d, col, kind = 0, e = {}) {
    let n = e.n;
    if (!n) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const l = Math.hypot(...n) || 1;
      n = [n[0] / l, n[1] / l, n[2] / l];
    }
    const k = this.p.length / 3, u = e.u ?? [0, 0, 1, 0, 1, 1, 0, 1], s = e.s ?? [0, 0, 0, 0], o2 = e.ao ?? 1, ao = typeof o2 === "number" ? [o2, o2, o2, o2] : o2;
    [a, b, c2, d].forEach((q, i) => this.put(q[0], q[1], q[2], n[0], n[1], n[2], col, ao[i], kind, u[i * 2], u[i * 2 + 1], s));
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  tri(a, b, c2, col, kind = 0, ao = 1) {
    this.quad(a, b, c2, c2, col, kind, { ao });
    this.i.length -= 3;
  }
  /** A box standing on y. `skip` leaves out faces nobody can see: b bottom, t top, l, r, f, k (back). */
  box(x, y, z, w, h, d, col, o2 = {}) {
    const a = x - w / 2, b = x + w / 2, l = z - d / 2, r = z + d / 2, t = y + h, k = o2.kind ?? 0, no = o2.skip ?? "b", e = { ao: o2.ao ?? 1 };
    if (!no.includes("f")) this.quad([a, y, r], [b, y, r], [b, t, r], [a, t, r], col, k, e);
    if (!no.includes("k")) this.quad([b, y, l], [a, y, l], [a, t, l], [b, t, l], col, k, e);
    if (!no.includes("r")) this.quad([b, y, r], [b, y, l], [b, t, l], [b, t, r], col, k, e);
    if (!no.includes("l")) this.quad([a, y, l], [a, y, r], [a, t, r], [a, t, l], col, k, e);
    if (!no.includes("t")) this.quad([a, t, r], [b, t, r], [b, t, l], [a, t, l], o2.top ?? col, o2.topKind ?? k, e);
    if (!no.includes("b")) this.quad([a, y, l], [b, y, l], [b, y, r], [a, y, r], col, k, { ao: 0.5 });
  }
  /** A round post or cone with smooth sides. */
  drum(x, y, z, r0, r1, h, n, col, o2 = {}) {
    const k = o2.kind ?? 0, s = [0, 0, 0, 0], slope = (r0 - r1) / Math.max(1e-3, h), len = Math.hypot(1, slope), at2 = this.p.length / 3, ao = o2.ao ?? 1;
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2 + (o2.turn ?? 0), c2 = Math.cos(a), q = Math.sin(a);
      this.put(x + c2 * r0, y, z + q * r0, c2 / len, slope / len, q / len, col, ao, k, i / n, 0, s);
      this.put(x + c2 * r1, y + h, z + q * r1, c2 / len, slope / len, q / len, col, ao, k, i / n, 1, s);
    }
    for (let i = 0; i < n; i++) {
      const a = at2 + i * 2;
      this.i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
    if (o2.cap !== false && r1 > 1e-3) {
      const c2 = this.p.length / 3;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + (o2.turn ?? 0);
        this.put(x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1, 0, 1, 0, o2.cap ?? col, ao, k, 0, 0, s);
      }
      for (let i = 2; i < n; i++) this.i.push(c2, c2 + i, c2 + i - 1);
    }
  }
  /** A lump with soft shading: shrubs, stones, lamp globes. */
  blob(x, y, z, rx, ry, rz, col, o2 = {}) {
    const n = o2.n ?? 7, m = Math.max(3, Math.round(n * 0.6)), at2 = this.p.length / 3, s = [0, 0, 0, 0], ao = o2.ao ?? 1;
    for (let j = 0; j <= m; j++) {
      const b = j / m * Math.PI, sb = Math.sin(b), cb = Math.cos(b);
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI * 2, c2 = Math.cos(a) * sb, q = Math.sin(a) * sb, l = Math.hypot(c2 / rx, cb / ry, q / rz) || 1;
        this.put(x + c2 * rx, y + cb * ry, z + q * rz, c2 / rx / l, cb / ry / l, q / rz / l, col, ao * (0.72 + 0.28 * (cb * 0.5 + 0.5)), o2.kind ?? 0, i / n, j / m, s);
      }
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const a = at2 + j * (n + 1) + i, b = a + n + 1;
      if (j) this.i.push(a, a + 1, b);
      if (j < m - 1) this.i.push(a + 1, b + 1, b);
    }
  }
  /** A straight round bar between two points. */
  rod(a, b, r, col, o2 = {}) {
    const n = o2.n ?? 5, d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(d.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0), v2 = new Vector3().crossVectors(d, u).normalize();
    u.crossVectors(v2, d);
    const at2 = this.p.length / 3, s = [0, 0, 0, 0];
    for (let i = 0; i <= n; i++) {
      const t = i / n * Math.PI * 2, c2 = Math.cos(t), q = Math.sin(t), nx = u.x * c2 + v2.x * q, ny = u.y * c2 + v2.y * q, nz = u.z * c2 + v2.z * q;
      for (const e of [a, b]) this.put(e[0] + nx * r, e[1] + ny * r, e[2] + nz * r, nx, ny, nz, col, 1, o2.kind ?? 0, i / n, 0, s);
    }
    for (let i = 0; i < n; i++) {
      const k = at2 + i * 2;
      this.i.push(k, k + 2, k + 1, k + 2, k + 3, k + 1);
    }
  }
  /** A smooth sheet through rows of points. Rows run front to back, points run up and over. */
  sheet(rows, col, kind = 0, o2 = {}) {
    const at2 = this.p.length / 3, n = rows[0].length, s = [0, 0, 0, o2.seed ?? 0];
    rows.forEach((row, i) => row.forEach((q, j) => {
      const a = row[Math.max(0, j - 1)], b = row[Math.min(n - 1, j + 1)], c2 = rows[Math.max(0, i - 1)][j], d = rows[Math.min(rows.length - 1, i + 1)][j], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c2[0], vy = d[1] - c2[1], vz = d[2] - c2[2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
      this.put(q[0], q[1], q[2], x / l, y / l, z / l, col, (o2.ao ?? 1) * (y / l < -0.3 ? 0.4 : 1), kind, j / (n - 1), i / (rows.length - 1), s);
    }));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
      const a = at2 + i * n + j;
      this.i.push(a, a + 1, a + n + 1, a, a + n + 1, a + n);
    }
  }
  mesh(mat, name) {
    const g = new BufferGeometry(), count = this.p.length / 3;
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute("face", new BufferAttribute(new Uint8Array(this.n), 4));
    g.setAttribute("tone", new BufferAttribute(new Uint8Array(this.c), 4, true));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(this.u), 2));
    g.setAttribute("trait", new BufferAttribute(new Uint8Array(this.s), 4));
    g.setIndex(new BufferAttribute(count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    g.computeBoundingSphere();
    const m = new Mesh(g, mat);
    m.name = name;
    m.matrixAutoUpdate = false;
    this.p = [];
    this.n = [];
    this.c = [];
    this.u = [];
    this.s = [];
    this.i = [];
    return m;
  }
};
function dice(seed) {
  let s = seed * 2654435761 + 101 >>> 0;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
}

// app/games/day-shift/town/houses.ts
var stucco = [15852749, 15715238, 15051151, 12834496, 15783573, 16052196, 13994594, 11848659, 12042142, 14464655, 15254461, 15985366];
var board = [9413530, 7309972, 14272415, 11032127, 8359786, 15327954, 6122872, 13212251];
var bricks = [10243898, 9061942, 11102026, 12159592, 8211004];
var clay = 12870204;
var slate = [6973024, 8088152, 6055012, 9075302];
var white = 15920352;
var iron = 2303531;
var concrete = 12169378;
var wood = 9067066;
function wall(b, x0, z0, x1, z1, y0, y1, col, pat = [0, 1, 1, 0], seed = 0, ao = [1, 1, 1, 1]) {
  const [design, cols, floors, skin] = pat, len = Math.hypot(x1 - x0, z1 - z0);
  b.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], col, M.wall, { u: [0, 0, cols, 0, cols, floors, 0, floors], s: [Math.min(255, Math.round(len / cols * 16)), Math.min(255, Math.round((y1 - y0) / floors * 16)), design * 8 + (skin ?? 0), seed & 255], ao });
}
function shell(b, x0, x1, z0, z1, y0, y1, col, s, seed, skip = "") {
  const no = [0, 1, 1, 0];
  if (!skip.includes("f")) wall(b, x0, z1, x1, z1, y0, y1, col, s.f ?? no, seed);
  if (!skip.includes("r")) wall(b, x1, z1, x1, z0, y0, y1, col, s.r ?? no, seed + 31);
  if (!skip.includes("k")) wall(b, x1, z0, x0, z0, y0, y1, col, s.k ?? no, seed + 67);
  if (!skip.includes("l")) wall(b, x0, z0, x0, z1, y0, y1, col, s.l ?? no, seed + 97);
}
function gable(b, x0, x1, z0, z1, y, rise, along, over, col, kind, end, skin = S.stucco, seed = 0) {
  const t = 0.13, q = (a, c2, d, e, k, kd, ao = 1) => b.quad(a, c2, d, e, k, kd, { ao });
  if (along === "x") {
    const m = (z0 + z1) / 2, half4 = (z1 - z0) / 2, s = rise / half4, yo = y - over * s, a = x0 - over * 0.7, c2 = x1 + over * 0.7, top = y + rise;
    q([a, yo + t, z1 + over], [c2, yo + t, z1 + over], [c2, top + t, m], [a, top + t, m], col, kind);
    q([c2, yo + t, z0 - over], [a, yo + t, z0 - over], [a, top + t, m], [c2, top + t, m], col, kind);
    q([a, yo, z1 + over], [c2, yo, z1 + over], [c2, yo + t, z1 + over], [a, yo + t, z1 + over], white, 0);
    q([c2, yo, z0 - over], [a, yo, z0 - over], [a, yo + t, z0 - over], [c2, yo + t, z0 - over], white, 0);
    q([c2, yo, z1 + over], [a, yo, z1 + over], [a, top, m], [c2, top, m], 10129280, 0, 0.45);
    q([a, yo, z0 - over], [c2, yo, z0 - over], [c2, top, m], [a, top, m], 10129280, 0, 0.45);
    for (const [x, n] of [[a, -1], [c2, 1]]) {
      const f = (z, yy) => [x, yy, z];
      if (n > 0) {
        q(f(z1 + over, yo), f(m, top), f(m, top + t), f(z1 + over, yo + t), white, 0);
        q(f(m, top), f(z0 - over, yo), f(z0 - over, yo + t), f(m, top + t), white, 0);
      } else {
        q(f(m, top), f(z1 + over, yo), f(z1 + over, yo + t), f(m, top + t), white, 0);
        q(f(z0 - over, yo), f(m, top), f(m, top + t), f(z0 - over, yo + t), white, 0);
      }
    }
    const g = (x, n) => {
      const s4 = [Math.round((z1 - z0) * 16) & 255, Math.round(rise * 16), skin, seed & 255];
      b.quad(n > 0 ? [x, y, z1] : [x, y, z0], n > 0 ? [x, y, z0] : [x, y, z1], [x, top, m], [x, top, m], end, M.wall, { u: [0, 0, 1, 0, 0.5, 1, 0.5, 1], s: s4, n: [n, 0, 0] });
    };
    g(x0, -1);
    g(x1, 1);
  } else {
    const m = (x0 + x1) / 2, half4 = (x1 - x0) / 2, s = rise / half4, yo = y - over * s, a = z0 - over * 0.7, c2 = z1 + over * 0.7, top = y + rise;
    q([x1 + over, yo + t, c2], [x1 + over, yo + t, a], [m, top + t, a], [m, top + t, c2], col, kind);
    q([x0 - over, yo + t, a], [x0 - over, yo + t, c2], [m, top + t, c2], [m, top + t, a], col, kind);
    q([x1 + over, yo, c2], [x1 + over, yo, a], [x1 + over, yo + t, a], [x1 + over, yo + t, c2], white, 0);
    q([x0 - over, yo, a], [x0 - over, yo, c2], [x0 - over, yo + t, c2], [x0 - over, yo + t, a], white, 0);
    q([x1 + over, yo, a], [x1 + over, yo, c2], [m, top, c2], [m, top, a], 10129280, 0, 0.45);
    q([x0 - over, yo, c2], [x0 - over, yo, a], [m, top, a], [m, top, c2], 10129280, 0, 0.45);
    q([x0 - over, yo, c2], [m, top, c2], [m, top + t * 1.6, c2], [x0 - over, yo + t * 1.6, c2], white, 0);
    q([m, top, c2], [x1 + over, yo, c2], [x1 + over, yo + t * 1.6, c2], [m, top + t * 1.6, c2], white, 0);
    q([m, top, a], [x0 - over, yo, a], [x0 - over, yo + t * 1.6, a], [m, top + t * 1.6, a], white, 0);
    q([x1 + over, yo, a], [m, top, a], [m, top + t * 1.6, a], [x1 + over, yo + t * 1.6, a], white, 0);
    const g = (z, n) => {
      const s4 = [Math.round((x1 - x0) * 16) & 255, Math.round(rise * 16), skin, seed & 255];
      b.quad(n > 0 ? [x0, y, z] : [x1, y, z], n > 0 ? [x1, y, z] : [x0, y, z], [m, top, z], [m, top, z], end, M.wall, { u: [0, 0, 1, 0, 0.5, 1, 0.5, 1], s: s4, n: [0, 0, n] });
    };
    g(z0, -1);
    g(z1, 1);
  }
}
function hip(b, x0, x1, z0, z1, y, rise, over, col, kind) {
  const w = x1 - x0, d = z1 - z0, t = 0.13, wide = w > d, h = (wide ? d : w) / 2, s = rise / h, yo = y - over * s, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, r = Math.max(0.02, Math.abs(w - d) / 2), A = wide ? [mx - r, y + rise + t, mz] : [mx, y + rise + t, mz - r], B = wide ? [mx + r, y + rise + t, mz] : [mx, y + rise + t, mz + r], a = x0 - over, c2 = x1 + over, e = z0 - over, f = z1 + over, Y = yo + t;
  if (wide) {
    b.quad([a, Y, f], [c2, Y, f], B, A, col, kind);
    b.quad([c2, Y, e], [a, Y, e], A, B, col, kind);
    b.tri([c2, Y, f], [c2, Y, e], B, col, kind);
    b.tri([a, Y, e], [a, Y, f], A, col, kind);
  } else {
    b.tri([a, Y, f], [c2, Y, f], B, col, kind);
    b.tri([c2, Y, e], [a, Y, e], A, col, kind);
    b.quad([c2, Y, f], [c2, Y, e], A, B, col, kind);
    b.quad([a, Y, e], [a, Y, f], B, A, col, kind);
  }
  for (const [p2, q] of [[[a, f], [c2, f]], [[c2, f], [c2, e]], [[c2, e], [a, e]], [[a, e], [a, f]]]) b.quad([p2[0], yo, p2[1]], [q[0], yo, q[1]], [q[0], Y, q[1]], [p2[0], Y, p2[1]], white);
  b.quad([a, yo, e], [c2, yo, e], [c2, yo, f], [a, yo, f], 10129280, 0, { ao: 0.4 });
}
function lid(b, x0, x1, z0, z1, y, rim2, col, cap2, roof = 13222066) {
  const t = 0.2, top = y + rim2;
  b.quad([x0 + t, y, z1 - t], [x1 - t, y, z1 - t], [x1 - t, y, z0 + t], [x0 + t, y, z0 + t], roof, M.flat, { ao: 0.86 });
  for (const [p2, q] of [[[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]], [[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]]]) {
    const n = (v2, c2) => v2 === (c2 ? x1 : x0) ? 0 : 0;
    void n;
    const ix = (v2) => v2 === x0 ? x0 + t : x1 - t, iz = (v2) => v2 === z0 ? z0 + t : z1 - t;
    b.quad([ix(p2[0]), y, iz(p2[1])], [ix(q[0]), y, iz(q[1])], [ix(q[0]), top, iz(q[1])], [ix(p2[0]), top, iz(p2[1])], col, 0, { ao: 0.7 });
    b.quad([q[0], top, q[1]], [p2[0], top, p2[1]], [ix(p2[0]), top, iz(p2[1])], [ix(q[0]), top, iz(q[1])], cap2);
  }
}
var panel = (b, a, c2, d, e, p2, glow = 1) => b.quad(a, c2, d, e, 16777215, M.art, { u: [p2[0], p2[1], p2[2], p2[1], p2[2], p2[3], p2[0], p2[3]], ao: glow });
var board3 = panel;
var start = (l) => {
  const r = dice(l.seed * 7 + l.style + Math.round(l.x * 3 + l.z * 5));
  return { r, W: l.w, D: l.d, h: l.h, body: stucco[Math.floor(r() * stucco.length)], trim: [white, 7162678, 3103331, 8141615, 15260866][Math.floor(r() * 5)] };
};
function housePlan(l) {
  const p2 = start(l), type = l.style % 5, floors = l.h > 5.6 ? 2 : 1;
  return { ...p2, type, floors, y: floors * 2.55 + 0.25, front: p2.D / 2 - (type === 3 ? 0.9 : 1.45), door: (p2.r() < 0.5 ? -1 : 1) * (p2.W * 0.5 - 1.7) * p2.r() * 0.7, roof: slate[Math.floor(p2.r() * 4)] };
}
function house(l, b) {
  const p2 = housePlan(l), { W: w, D: d, y, front: f, type, door: door2, r } = p2, x = w / 2, k = l.seed, skin = type === 1 || type === 4 ? S.siding : S.stucco, col = skin === S.siding ? board[Math.floor(r() * board.length)] : p2.body, win = type === 0 || type === 2 ? W.arch : type === 3 ? W.slider : W.sash, cols = (n2) => Math.max(1, Math.round(n2 / 2.3));
  b.box(0, 0, (f + d / 2) / 2, w, 0.16, d / 2 - f, concrete, { ao: 0.9 });
  const dl = door2 - 0.85, dr = door2 + 0.85;
  shell(b, -x, x, -d / 2, f, 0, y, col, { k: [win, cols(w), p2.floors, skin], l: [win, cols(f + d / 2), p2.floors, skin], r: [win, cols(f + d / 2), p2.floors, skin] }, k, "f");
  if (dl + x > 0.4) wall(b, -x, f, dl, f, 0, y, col, [win, cols(dl + x), p2.floors, skin], k);
  if (x - dr > 0.4) wall(b, dr, f, x, f, 0, y, col, [win, cols(x - dr), p2.floors, skin], k + 9);
  wall(b, dl, f, dr, f, 0, 2.7, col, [W.door, 1, 1, skin], k);
  if (y > 2.75) wall(b, dl, f, dr, f, 2.7, y, col, [p2.floors > 1 ? win : 0, 1, 1, skin], k);
  if (type === 0) {
    hip(b, -x, x, -d / 2, d / 2, y, 1.05 + w * 0.05, 0.42, clay, M.tile);
  } else if (type === 1) {
    gable(b, -x, x, -d / 2, d / 2, y, w * 0.23, "z", 0.55, p2.roof, M.shingle, col, skin, k);
  } else if (type === 2) {
    gable(b, -x, x, -d / 2, d / 2 - 0.25, y, d * 0.2, "x", 0.38, clay, M.tile, col, skin, k);
  } else if (type === 3) {
    b.box(0, y, -0.05, w + 0.9, 0.24, d + 0.7, 15327954, { topKind: M.flat, top: 14077888, skip: "" });
    b.box(-x * 0.3, y + 0.24, -d * 0.16, w * 0.42, 0.75, d * 0.42, col, { topKind: M.flat });
  } else {
    gable(b, -x, x, -d / 2, d / 2, y, d * 0.21, "x", 0.5, p2.roof, M.shingle, col, skin, k);
  }
  const n = type === 1 ? 2 : type === 3 ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const px = -x + 0.32 + (w - 0.64) * i / (n - 1);
    if (Math.abs(px - door2) < 0.75) continue;
    if (type === 1) {
      b.box(px, 0.16, d / 2 - 0.34, 0.5, 1.02, 0.5, 10194818, { kind: M.wall });
      b.drum(px, 1.16, d / 2 - 0.34, 0.21, 0.14, y - 1.2, 4, white, { turn: Math.PI / 4, cap: false });
    } else if (type === 3) b.rod([px, 0, d / 2 - 0.1], [px, y, d / 2 - 0.1], 0.045, iron);
    else {
      b.drum(px, 0.16, d / 2 - 0.35, 0.19, 0.15, y - 0.16 - (type === 2 ? 0 : 0.05), 9, type === 0 ? p2.body : white, { cap: false });
      b.box(px, 0.16, d / 2 - 0.35, 0.5, 0.2, 0.5, p2.body);
    }
  }
  if (type !== 3) {
    const cx = (door2 > 0 ? -1 : 1) * (x - 0.75), top = y + (type === 1 ? w * 0.23 : d * 0.2) + 0.9;
    b.box(cx, y - 0.4, -d * 0.12, 0.62, top - y + 0.4, 0.7, type === 0 || type === 2 ? p2.body : 10246724, { kind: M.wall });
    b.box(cx, top, -d * 0.12, 0.8, 0.14, 0.88, type === 0 || type === 2 ? clay : 8013366);
  }
}
function houseTrim(l, b) {
  const p2 = housePlan(l), { D: d, front: f, door: door2, y, type, r } = p2;
  b.box(door2, 0, d / 2 + 0.22, 1.5, 0.09, 0.44, concrete);
  b.box(door2, 0.16, f + 0.42, 0.86, 0.025, 0.5, 7031347);
  b.box(door2 + 1.02, 1.72, f + 0.05, 0.13, 0.26, 0.12, iron);
  b.box(door2 + 1.02, 1.76, f + 0.12, 0.09, 0.17, 0.03, 16767392, { kind: M.lamp });
  b.drum(door2 + 0.38, 1.1, f + 0.03, 0.035, 0.035, 0.035, 6, 14267484, { kind: M.metal });
  const pot = (x2, z, k) => {
    b.drum(x2, 0.16, z, 0.15 * k, 0.22 * k, 0.34 * k, 9, clay);
    b.blob(x2, 0.16 + 0.56 * k, z, 0.3 * k, 0.32 * k, 0.3 * k, r() < 0.5 ? 6064714 : 8034876, { kind: M.leaf, n: 8 });
    if (r() < 0.5) for (let i = 0; i < 4; i++) b.blob(x2 + (r() - 0.5) * 0.4 * k, 0.16 + (0.6 + 0.25 * r()) * k, z + (r() - 0.5) * 0.4 * k, 0.07, 0.07, 0.07, [15751802, 16762938, 16777215, 11561680][Math.floor(r() * 4)], { n: 5 });
  };
  pot(door2 - 1.15, f + 0.45, 1);
  if (r() < 0.6) pot(door2 + 1.3, f + 0.75, 0.8);
  if (r() < 0.5) {
    const x2 = (door2 > 0 ? -1 : 1) * (p2.W / 2 - 1.5);
    b.box(x2, 0.5, f + 0.55, 1.3, 0.07, 0.46, wood, { kind: M.wood });
    b.box(x2, 0.57, f + 0.34, 1.3, 0.46, 0.06, wood);
    for (const s of [-1, 1]) b.box(x2 + s * 0.55, 0.16, f + 0.55, 0.07, 0.34, 0.4, wood);
  }
  if (type === 1) {
    b.box(0, y + 0.1, d / 2 + 0.42, p2.W * 0.5, 0.1, 0.1, white);
    for (let i = -3; i <= 3; i++) b.box(i * 0.5, y + 0.2, d / 2 + 0.42, 0.05, Math.max(0.1, p2.W * 0.2 - Math.abs(i) * 0.24), 0.05, white);
  }
  const side = door2 > 0 ? -1 : 1, x = side * (p2.W / 2 + 0.06);
  b.box(x, 1, -0.6, 0.12, 0.62, 0.42, 10133925, { kind: M.metal });
  b.rod([x, 1.62, -0.6], [x, y + 0.55, -0.6], 0.035, 10133925, { kind: M.metal });
  b.drum(x, 1.72, -0.95, 0, 0, 0.01, 3, iron);
  b.box(x, 1.1, -1.15, 0.13, 0.34, 0.26, 12107200, { kind: M.metal });
  b.rod([side * (p2.W / 2 + 0.05), 0, f - 0.1], [side * (p2.W / 2 + 0.05), y, f - 0.1], 0.045, white);
}
function flatsPlan(l) {
  const p2 = start(l), floors = Math.max(2, Math.round(l.h / 2.75)), up2 = l.style % 2 === 0 && p2.D > 6;
  return { ...p2, floors, up: up2, fh: p2.h / floors, back: up2 ? p2.D / 2 - 2.5 : p2.D / 2, accent: [3108728, 14184508, 8077142, 14856508, 3820643, 10467488][Math.floor(p2.r() * 6)] };
}
function flats(l, b) {
  const p2 = flatsPlan(l), { W: w, D: d, h, fh, floors, up: up2, back } = p2, x = w / 2, k = l.seed, c2 = (n) => Math.max(2, Math.round(n / 2.5)), win = l.style % 3 === 0 ? W.sash : W.slider;
  if (up2) {
    shell(b, -x, x, -d / 2, back, 0, fh, p2.body, { f: [W.garage, Math.max(1, Math.round(w / 3.2)), 1, 0], k: [win, c2(w), 1, 0], l: [win, c2(back + d / 2), 1, 0], r: [win, c2(back + d / 2), 1, 0] }, k);
    b.quad([-x, fh, back], [x, fh, back], [x, fh, d / 2], [-x, fh, d / 2], 14274496, 0, { ao: 0.4, n: [0, -1, 0] });
    b.quad([-x, fh, d / 2], [x, fh, d / 2], [x, fh, back], [-x, fh, back], 14274496, 0, { ao: 0.4, n: [0, -1, 0] });
    shell(b, -x, x, -d / 2, d / 2, fh, h, p2.body, { f: [win, Math.max(1, Math.round(w / 4.4)), floors - 1, 0], k: [win, c2(w), floors - 1, 0], l: [win, c2(d), floors - 1, 0], r: [win, c2(d), floors - 1, 0] }, k + 3);
    const n = Math.max(2, Math.round(w / 3.2));
    for (let i = 0; i <= n; i++) b.drum(-x + 0.2 + (w - 0.4) * i / n, 0, d / 2 - 0.22, 0.075, 0.075, fh, 7, p2.accent, { cap: false, kind: M.metal });
    b.box(0, -0.01, (back + d / 2) / 2, w - 0.3, 0.02, d / 2 - back, 9407108, { topKind: M.flat });
  } else {
    shell(b, -x, x, -d / 2, d / 2, 0, h, p2.body, { f: [win, c2(w), floors, 0], k: [win, c2(w), floors, 0], l: [win, c2(d), floors, 0], r: [win, c2(d), floors, 0] }, k);
    wall(b, -0.75, d / 2 + 0.03, 0.75, d / 2 + 0.03, 0, 2.5, p2.body, [W.door, 1, 1, 0], k);
  }
  lid(b, -x, x, -d / 2, d / 2, h - 0.34, 0.34, p2.body, white);
}
function flatsTrim(l, b) {
  const p2 = flatsPlan(l), { W: w, D: d, h, fh, up: up2, r } = p2, x = w / 2, z = d / 2;
  const y = up2 ? fh + 0.42 : h - 1.15, s = art.names[l.seed % art.names.length], sw = Math.min(w * 0.62, 3.6), sx = (r() < 0.5 ? -1 : 1) * (x - sw / 2 - 0.35);
  panel(b, [sx - sw / 2, y, z + 0.06], [sx + sw / 2, y, z + 0.06], [sx + sw / 2, y + sw * 0.25, z + 0.06], [sx - sw / 2, y + sw * 0.25, z + 0.06], s, 0.6);
  const cx = -Math.sign(sx) * (x - 1), cy = up2 ? fh + (h - fh) * 0.62 : h - 1.5;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 8, q = i % 2 ? 0.36 : 0.62;
    b.rod([cx - Math.cos(a) * q, cy - Math.sin(a) * q, z + 0.1], [cx + Math.cos(a) * q, cy + Math.sin(a) * q, z + 0.1], 0.022, p2.accent, { kind: M.metal, n: 4 });
  }
  b.blob(cx, cy, z + 0.12, 0.12, 0.12, 0.08, 16175738, { kind: M.lamp, n: 7 });
  b.box(0, h - 0.02, 0, w + 0.16, 0.1, d + 0.16, p2.accent, { skip: "b" });
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) if (r() < 0.62) {
    const f = Math.floor(r() * p2.floors), zz = -z + 1.4 + r() * (d - 2.8);
    b.box(q * (x + 0.2), f * fh + 0.85, zz, 0.42, 0.42, 0.62, 14210251, { ao: 0.95 });
    b.box(q * (x + 0.42), f * fh + 0.9, zz, 0.02, 0.32, 0.5, 7303282);
  }
  b.rod([x + 0.05, 0, -z + 0.5], [x + 0.05, h + 0.4, -z + 0.5], 0.05, 13223098);
  for (let i = 0; i < 3; i++) b.drum((r() - 0.5) * w * 0.7, h - 0.34, (r() - 0.5) * d * 0.7, 0.09, 0.09, 0.6, 6, 10133925, { kind: M.metal });
  b.box(x * 0.35, h - 0.3, -z * 0.3, 1.3, 0.8, 1.1, 12172734, { kind: M.metal });
  b.drum(x * 0.35, h + 0.5, -z * 0.3, 0.4, 0.4, 0.05, 10, iron);
  if (!up2) {
    b.box(0, 2.55, z + 0.55, 2.1, 0.12, 1.2, p2.accent, { skip: "" });
    for (const q of [-0.9, 0.9]) b.rod([q, 0, z + 1.05], [q, 2.55, z + 1.05], 0.04, iron);
    b.box(0, 0, z + 0.4, 1.8, 0.1, 0.8, concrete);
    for (let f = 1; f < p2.floors; f++) {
      const by = f * fh + 0.28;
      for (const q of [-1, 1]) {
        const bx = q * w * 0.27;
        b.box(bx, by - 0.1, z + 0.42, 1.9, 0.1, 0.9, concrete, { skip: "" });
        b.box(bx, by + 0.82, z + 0.85, 1.9, 0.05, 0.05, iron);
        for (let i = 0; i <= 9; i++) b.box(bx - 0.92 + i * 0.204, by, z + 0.85, 0.025, 0.84, 0.025, iron);
        for (const e of [-1, 1]) b.box(bx + e * 0.93, by + 0.82, z + 0.44, 0.05, 0.05, 0.85, iron);
        if (r() < 0.5) b.blob(bx + (r() - 0.5) * 1.3, by + 0.3, z + 0.5, 0.26, 0.34, 0.24, 6064714, { kind: M.leaf, n: 7 });
      }
    }
  }
}
function shopPlan(l) {
  const p2 = start(l), two = l.h > 5.6, skin = l.style === 4 || l.style === 1 ? S.brick : l.style === 5 ? S.panel : S.stucco, body = skin === S.brick ? bricks[Math.floor(p2.r() * bricks.length)] : p2.body, cols = Math.max(1, Math.round(p2.W / 3.1));
  return { ...p2, body, skin, two, cols, name: (l.seed * 7 + l.style * 3) % art.shops.length, awn: p2.r() < 0.62, rim: 0.45 + p2.r() * 0.5 };
}
function shop(l, b) {
  const p2 = shopPlan(l), { W: w, D: d, h, skin, two, cols } = p2, x = w / 2, z = d / 2, k = l.seed, g = 3.15, win = skin === S.brick ? W.deco : W.sash;
  wall(b, -x, z, x, z, 0, g, p2.body, [W.store, cols, 1, skin], k);
  wall(b, -x, z, x, z, g, h, p2.body, [two ? win : 0, Math.max(2, Math.round(w / 2)), 1, skin], k + 5);
  shell(b, -x, x, -z, z, 0, h, p2.body, { r: [two ? win : 0, Math.max(1, Math.round(d / 3)), 2, skin], l: [two ? win : 0, Math.max(1, Math.round(d / 3)), 2, skin], k: [W.sash, Math.max(1, Math.round(w / 3)), two ? 2 : 1, skin] }, k, "f");
  lid(b, -x, x, -z, z, h - 0.2, 0.2 + p2.rim, p2.body, skin === S.brick ? 13286824 : white);
  wall(b, -x, z, x, z, h, h + p2.rim, p2.body, [0, 1, 1, skin], k);
  wall(b, x, z, x, -z, h, h + p2.rim, p2.body, [0, 1, 1, skin], k);
  wall(b, -x, -z, -x, z, h, h + p2.rim, p2.body, [0, 1, 1, skin], k);
  wall(b, x, -z, -x, -z, h, h + p2.rim, p2.body, [0, 1, 1, skin], k);
  const y = two ? g + 0.02 : Math.min(h - 0.35, 3.3), sw = Math.min(w * 0.74, 5.4), sh = Math.min(sw * 0.2, two ? 0.62 : h + p2.rim - y - 0.12);
  b.box(0, y - 0.05, z + 0.09, sw + 0.16, sh + 0.1, 0.14, 2763824, { skip: "k" });
  panel(b, [-sw / 2, y, z + 0.17], [sw / 2, y, z + 0.17], [sw / 2, y + sh, z + 0.17], [-sw / 2, y + sh, z + 0.17], art.shops[p2.name]);
  if (l.style === 3 || l.style === 0) {
    b.box(0, h + p2.rim, z - 0.12, w * 0.42, 0.5, 0.26, p2.body);
    b.box(0, h + p2.rim + 0.5, z - 0.12, w * 0.45, 0.08, 0.34, white);
  }
}
function shopTrim(l, b) {
  const p2 = shopPlan(l), { W: w, D: d, h, r, cols } = p2, x = w / 2, z = d / 2, c1 = [13189172, 2850749, 3112795, 14715436, 3882822, 10174307][l.seed % 6], pitch = w / cols;
  if (p2.awn) for (let i = 0; i < cols; i++) {
    const m2 = -x + pitch * (i + 0.5), n = 8, a = pitch * 0.92;
    for (let j = 0; j < n; j++) {
      const u0 = m2 - a / 2 + a * j / n, u1 = u0 + a / n, k = j % 2 ? 16249316 : c1;
      b.quad([u0, 2.42, z + 1], [u1, 2.42, z + 1], [u1, 2.95, z + 0.04], [u0, 2.95, z + 0.04], k);
      b.quad([u1, 2.4, z + 1], [u0, 2.4, z + 1], [u0, 2.93, z + 0.04], [u1, 2.93, z + 0.04], k, 0, { ao: 0.45 });
      b.quad([u0, 2.2, z + 1], [u1, 2.2, z + 1], [u1, 2.42, z + 1], [u0, 2.42, z + 1], k);
    }
  }
  else b.box(0, 2.86, z + 0.38, w * 0.96, 0.12, 0.76, 3816770, { skip: "" });
  const m = -x + pitch * (Math.floor(cols / 2) + 0.5);
  b.box(m - 0.55, 0, z + 0.05, 0.08, 2.25, 0.1, 1908514);
  b.box(m + 0.55, 0, z + 0.05, 0.08, 2.25, 0.1, 1908514);
  b.box(m, 2.2, z + 0.05, 1.18, 0.08, 0.1, 1908514);
  b.rod([m + 0.38, 0.8, z + 0.13], [m + 0.38, 1.4, z + 0.13], 0.022, 14014940, { kind: M.metal });
  b.box(m, 0, z + 0.35, 1.3, 0.02, 0.6, 4866104);
  if (r() < 0.6) {
    const q = m + (r() < 0.5 ? -1 : 1) * 1.5;
    b.quad([q - 0.28, 0.02, z + 1.02], [q + 0.28, 0.02, z + 1.02], [q + 0.28, 0.92, z + 0.86], [q - 0.28, 0.92, z + 0.86], 2500909);
    b.quad([q + 0.28, 0.02, z + 0.62], [q - 0.28, 0.02, z + 0.62], [q - 0.28, 0.92, z + 0.8], [q + 0.28, 0.92, z + 0.8], 2500909);
    b.quad([q - 0.22, 0.3, z + 0.978], [q + 0.22, 0.3, z + 0.978], [q + 0.22, 0.8, z + 0.892], [q - 0.22, 0.8, z + 0.892], 16051417);
  }
  for (const e of [-1, 1]) if (r() < 0.55) {
    const q = e * (x - 0.42);
    b.box(q, 0, z + 0.36, 0.52, 0.46, 0.52, 7035466);
    b.blob(q, 0.78, z + 0.36, 0.34, 0.42, 0.34, [5013317, 8955968, 3107663][Math.floor(r() * 3)], { kind: M.leaf, n: 8 });
  }
  for (let i = -1; i <= 1; i++) {
    const q = i * w * 0.27, y = Math.min(h - 0.05, 4.2);
    b.rod([q, y, z], [q, y + 0.12, z + 0.5], 0.02, iron);
    b.drum(q, y, z + 0.5, 0.12, 0.05, 0.12, 8, iron);
    b.box(q, y - 0.02, z + 0.5, 0.12, 0.02, 0.12, 16769710, { kind: M.lamp, skip: "" });
  }
  b.box(x * 0.3, h - 0.18, -z * 0.25, 1.5, 0.85, 1.2, 11844027, { kind: M.metal });
  b.drum(x * 0.3, h + 0.67, -z * 0.25, 0.45, 0.45, 0.05, 12, iron);
  b.box(x * 0.3, h - 0.18, -z * 0.25 + 0.62, 1.2, 0.5, 0.02, 7304053);
  b.drum(-x * 0.45, h - 0.2, z * 0.2, 0.13, 0.13, 0.7, 8, 10133925, { kind: M.metal });
  b.box(-x * 0.45, h - 0.18, -z * 0.4, 0.7, 0.4, 0.7, 11117720);
  for (const e of [-1, 1]) {
    b.rod([e * (x + 0.05), 0.2, -z * 0.55], [e * (x + 0.05), h, -z * 0.55], 0.04, 10725546, { kind: M.metal });
    b.box(e * (x + 0.09), 1.1, -z * 0.55, 0.16, 0.6, 0.42, 9410459, { kind: M.metal });
  }
}
function loftPlan(l) {
  const p2 = start(l), floors = Math.max(2, Math.round((l.h - 3.4) / 2.7));
  return { ...p2, floors, body: l.style % 3 === 2 ? 13350810 : bricks[Math.floor(p2.r() * bricks.length)], skin: l.style % 3 === 2 ? S.panel : S.brick, g: 3.5, name: (l.seed * 5 + 3) % art.shops.length };
}
function loft(l, b) {
  const p2 = loftPlan(l), { W: w, D: d, h, g, floors, skin } = p2, x = w / 2, z = d / 2, k = l.seed, c2 = (n) => Math.max(2, Math.round(n / 2.3)), win = l.style % 2 ? W.loft : W.deco;
  shell(b, -x, x, -z, z, 0, g, skin === S.brick ? 12167052 : p2.body, { f: [W.store, Math.max(1, Math.round(w / 3.2)), 1, S.panel], r: [W.store, Math.max(1, Math.round(d / 3.6)), 1, S.panel] }, k);
  b.box(0, g - 0.12, 0, w + 0.24, 0.24, d + 0.24, 13483942, { skip: "b" });
  shell(b, -x, x, -z, z, g + 0.1, h, p2.body, { f: [win, c2(w), floors, skin], r: [win, c2(d), floors, skin], k: [W.sash, c2(w), floors, skin], l: [win, c2(d), floors, skin] }, k + 3);
  b.box(0, h - 0.1, 0, w + 0.5, 0.26, d + 0.5, 13483942, { skip: "" });
  b.box(0, h + 0.16, 0, w + 0.26, 0.16, d + 0.26, 12102031, { skip: "b", topKind: M.flat, top: 12038050 });
  b.box(-x * 0.3, h + 0.3, -z * 0.2, w * 0.3, 1.5, d * 0.34, p2.body, { kind: M.wall, topKind: M.flat });
  if (l.style % 2) {
    const tx = x * 0.42, tz = z * 0.2;
    for (const a of [-1, 1]) for (const e of [-1, 1]) b.rod([tx + a * 0.6, h + 0.3, tz + e * 0.6], [tx + a * 0.5, h + 1.9, tz + e * 0.5], 0.06, 4866104);
    b.drum(tx, h + 1.9, tz, 0.95, 0.95, 1.7, 12, 9071178, { kind: M.wood, cap: false });
    b.drum(tx, h + 3.6, tz, 1.05, 0.05, 0.7, 12, 5917244, { cap: false });
  }
  const sw = Math.min(w * 0.6, 4.6);
  panel(b, [-sw / 2, g - 0.86, z + 0.1], [sw / 2, g - 0.86, z + 0.1], [sw / 2, g - 0.86 + sw * 0.17, z + 0.1], [-sw / 2, g - 0.86 + sw * 0.17, z + 0.1], art.shops[p2.name]);
}
function loftTrim(l, b) {
  const p2 = loftPlan(l), { W: w, D: d, h, g, floors, r } = p2, x = w / 2, z = d / 2, fh = (h - g - 0.1) / floors, ex = (r() < 0.5 ? -1 : 1) * w * 0.22;
  for (let i = 0; i < w / 0.55; i++) b.box(-x + 0.28 + i * 0.55, h - 0.34, z + 0.16, 0.2, 0.24, 0.22, 13483942);
  for (let f = 1; f <= floors - 1; f++) {
    const y = g + 0.1 + f * fh + 0.12;
    b.box(ex, y, z + 0.55, 2.5, 0.05, 1, iron, { skip: "" });
    for (const q of [0.45, 0.9]) b.box(ex, y + q, z + 1.03, 2.5, 0.035, 0.035, iron);
    for (let i = 0; i <= 8; i++) b.box(ex - 1.23 + i * 0.3075, y, z + 1.03, 0.025, 0.92, 0.025, iron);
    for (const e of [-1, 1]) b.box(ex + e * 1.23, y + 0.9, z + 0.55, 0.035, 0.035, 1, iron);
    if (f < floors - 1 || f === 1) {
      const s = f % 2 ? 1 : -1, y2 = f === 1 ? g + 0.2 : y - fh;
      if (f > 1) for (const q of [0.35, 0.75]) b.rod([ex + s * 1, y, z + q], [ex - s * 0.7, y2 + 0.05, z + q], 0.03, iron, { n: 4 });
      if (f > 1) for (let i = 1; i < 7; i++) {
        const t = i / 7;
        b.box(ex + s * (1 - 1.7 * t), y + (y2 + 0.05 - y) * t, z + 0.55, 0.24, 0.03, 0.42, iron, { skip: "" });
      }
    }
  }
  for (const q of [-1, 1]) b.rod([ex + q * 0.2, g + fh + 0.2, z + 0.95], [ex + q * 0.2, 2.9, z + 0.95], 0.022, iron, { n: 4 });
  for (let i = 0; i < 9; i++) b.rod([ex - 0.2, 3 + i * 0.36, z + 0.95], [ex + 0.2, 3 + i * 0.36, z + 0.95], 0.016, iron, { n: 4 });
  b.box(0, 2.72, z + 0.5, w * 0.5, 0.12, 1, 2763824, { skip: "" });
  for (let i = 0; i < 4; i++) b.box(x + 0.18, g + 0.6 + Math.floor(r() * floors) * fh, (r() - 0.5) * (d - 2), 0.36, 0.4, 0.6, 14210251);
}
function tower(l, b) {
  const p2 = start(l), { W: w, D: d, h } = p2, x = w / 2, z = d / 2, k = l.seed, tone2 = [4150627, 5595242, 7035468, 3756124][l.style % 4], g = 4.2, c2 = (n) => Math.max(3, Math.round(n / 1.35)), fl = (n) => Math.max(2, Math.round(n / 1.55)), i = 0.55, ribbon = l.style % 3 === 1, design = ribbon ? W.ribbon : W.tower, skin = ribbon ? 13616306 : tone2, mid = g + (h - g) * (0.62 + 0.2 * p2.r());
  shell(b, -x, x, -z, z, 0, g, 13221806, { f: [W.store, Math.max(2, Math.round(w / 3)), 1, S.panel], r: [W.store, Math.max(2, Math.round(d / 3)), 1, S.panel], l: [W.store, Math.max(2, Math.round(d / 3)), 1, S.panel] }, k);
  b.box(0, g, 0, w + 0.2, 0.3, d + 0.2, 12103325, { skip: "b", topKind: M.flat });
  const part = (e, y0, y1) => shell(b, -x + e, x - e, -z + e, z - e, y0, y1, skin, { f: [design, c2(w - 2 * e), fl(y1 - y0), S.panel], r: [design, c2(d - 2 * e), fl(y1 - y0), S.panel], k: [design, c2(w - 2 * e), fl(y1 - y0), S.panel], l: [design, c2(d - 2 * e), fl(y1 - y0), S.panel] }, k + Math.round(y0));
  part(i, g + 0.3, mid);
  b.box(0, mid, 0, w - 2 * i, 0.2, d - 2 * i, 12103325, { skip: "b", topKind: M.flat });
  part(i + 0.9, mid + 0.2, h);
  b.box(0, h, 0, w - 2 * i - 1.5, 0.5, d - 2 * i - 1.5, 14209216, { topKind: M.flat });
  b.box(0, h + 0.5, 0, w * 0.42, 1.3, d * 0.36, 10133925);
  b.box(0, h + 0.52, 0, w - 2 * i - 1.4, 0.1, d - 2 * i - 1.4, 16769184, { kind: M.glow });
  if (l.style % 2) {
    b.rod([w * 0.12, h + 1.8, 0], [w * 0.12, h + 6.4, 0], 0.07, 14278112);
    b.blob(w * 0.12, h + 6.5, 0, 0.16, 0.16, 0.16, 16730682, { kind: M.lamp, n: 6 });
  }
}
function raise(l, b) {
  b.at(l.x, l.z, l.turn);
  ({ house, flats, shop, loft, tower })[l.kind](l, b);
}
function finish(l, b) {
  b.at(l.x, l.z, l.turn);
  ({ house: houseTrim, flats: flatsTrim, shop: shopTrim, loft: loftTrim, tower: () => {
  } })[l.kind](l, b);
}

// app/games/day-shift/town/plants.ts
var fresh = () => ({ p: [], n: [], u: [], s: [], t: [], i: [] });
function geometry(b) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(b.p, 3));
  g.setAttribute("normal", new Float32BufferAttribute(b.n, 3));
  g.setAttribute("uv", new Float32BufferAttribute(b.u, 2));
  g.setAttribute("sway", new Float32BufferAttribute(b.s, 1));
  g.setAttribute("tint", new Float32BufferAttribute(b.t, 3));
  g.setIndex(b.i);
  return g;
}
var lin = (h) => {
  const c2 = new Color(h);
  return [c2.r, c2.g, c2.b];
};
function frond(b, turn3, lift, long, droop, wide, col, seg) {
  const c2 = Math.cos(turn3), s = Math.sin(turn3), at2 = b.p.length / 3, up2 = new Vector3(), q = (t) => [Math.cos(lift) * long * t * (1 - 0.12 * t * t), Math.sin(lift) * long * t - droop * t * t * long];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, [r, y] = q(t), [r2, y2] = q(t + 0.04), l = Math.hypot(r2 - r, y2 - y) || 1, nx = -(y2 - y) / l, ny = (r2 - r) / l, w = wide * Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * Math.pow(t, 0.72))) * (t < 0.08 ? 0.35 : 1) + 0.02;
    for (const e of [-1, 0, 1]) {
      const fall = e ? w * 0.42 : 0;
      b.p.push(c2 * (r + nx * 0) - s * e * w, y - fall, s * r + c2 * e * w);
      up2.set(c2 * nx - s * e * 0.55, ny + 0.25, s * nx + c2 * e * 0.55).normalize();
      b.n.push(up2.x, up2.y, up2.z);
      b.u.push((e + 1) / 2, t);
      b.s.push(0.25 + t * 1.1);
      b.t.push(...col);
    }
    if (i < seg) for (const e of [0, 1]) {
      const a = at2 + i * 3 + e, d = a + 3;
      b.i.push(a, a + 1, d, a + 1, d + 1, d);
    }
  }
}
function palmCrown(near) {
  const b = fresh(), r = dice(41), green = lin(6130228), young = lin(8824894), dry = lin(11045454), n = near ? 19 : 9, seg = near ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const k = i / n, a = i * 2.399963 + r() * 0.3, lift = 1.18 - k * 1.65;
    frond(b, a, lift, 2 + 0.5 * Math.sin(k * Math.PI) + r() * 0.25, 0.3 + 0.42 * k, near ? 0.4 : 0.56, k < 0.25 ? young : k > 0.86 ? dry : green, seg);
  }
  if (near) for (let i = 0; i < 9; i++) frond(b, i * 0.7 + 0.2, -1.05 - r() * 0.25, 1.15 + r() * 0.4, 0.02, 0.26, dry, 2);
  return geometry(b);
}
function trunk(sides4) {
  const b = fresh(), c2 = lin(9272426);
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= sides4; i++) {
    const a = i / sides4 * Math.PI * 2, r = j ? 0.085 : 0.165;
    b.p.push(Math.cos(a) * r, j, Math.sin(a) * r);
    b.n.push(Math.cos(a), 0, Math.sin(a));
    b.u.push(i / sides4, 2 + j);
    b.s.push(j * 0.12);
    b.t.push(...c2);
  }
  for (let i = 0; i < sides4; i++) {
    const a = i, d = i + sides4 + 1;
    b.i.push(a, d, a + 1, a + 1, d, d + 1);
  }
  return geometry(b);
}
function lump(b, x, y, z, rx, ry, n, m, seed) {
  const at2 = b.p.length / 3, r = dice(seed), wob = Array.from({ length: (n + 1) * (m + 1) }, () => 0.9 + 0.22 * r());
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const q = j / m * Math.PI, a = i / n * Math.PI * 2, k = j === 0 || j === m ? 1 : wob[j * (n + 1) + i % n], c2 = Math.cos(a) * Math.sin(q), s = Math.sin(a) * Math.sin(q), u = Math.cos(q);
    b.p.push(x + c2 * rx * k, y + u * ry * k, z + s * rx * k);
    const l = Math.hypot(c2 / rx, u / ry, s / rx);
    b.n.push(c2 / rx / l, u / ry / l, s / rx / l);
    b.u.push(i / n, 0);
    b.s.push(0.1 + 0.1 * (y + u * ry));
    b.t.push(1, 1, 1);
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = at2 + j * (n + 1) + i, d = a + n + 1;
    if (j) b.i.push(a, a + 1, d);
    if (j < m - 1) b.i.push(a + 1, d + 1, d);
  }
}
function canopy(near) {
  const b = fresh();
  if (near) {
    lump(b, 0, 0.02, 0, 0.62, 0.46, 12, 8, 3);
    lump(b, 0.42, -0.1, 0.16, 0.44, 0.34, 10, 7, 5);
    lump(b, -0.36, -0.06, 0.3, 0.46, 0.36, 10, 7, 7);
    lump(b, -0.1, -0.1, -0.44, 0.46, 0.34, 10, 7, 9);
    lump(b, 0.14, 0.26, -0.04, 0.4, 0.3, 10, 7, 11);
  } else {
    lump(b, 0, 0, 0, 0.8, 0.5, 7, 5, 3);
    lump(b, 0.1, 0.22, 0, 0.44, 0.32, 6, 4, 5);
  }
  return geometry(b);
}
var Plants = class {
  constructor(trees, range = 62) {
    this.range = range;
    this.group = new Group();
    this.sets = [];
    this.lx = 1e9;
    this.lz = 1e9;
    const palm = leafMaterial("palm"), crown = leafMaterial("crown"), palms = trees.filter((t) => t.kind === "palm"), rest = trees.filter((t) => t.kind === "tree"), o2 = new Object3D(), jac = [10125270, 9203916], leafy2 = [5209395, 6261304, 7180106, 4156986, 8034888, 8820830];
    const pose = (t, f) => {
      const r = dice(t.seed + 3);
      o2.rotation.set(0, r() * 6.28, 0);
      o2.scale.set(1, 1, 1);
      o2.position.set(t.x, 0, t.z);
      f(r);
      o2.updateMatrix();
      return o2.matrix.clone();
    };
    const lean = (t) => {
      const r = dice(t.seed + 9);
      return [(r() - 0.5) * 0.1, (r() - 0.5) * 0.1];
    };
    this.add(trunk(8), trunk(4), palm, palms.map((t) => ({ x: t.x, z: t.z, c: new Color(1, 1, 1), m: pose(t, () => {
      const [a, b] = lean(t);
      o2.rotation.set(a, o2.rotation.y, b, "YXZ");
      o2.scale.set(1 + (t.h - 6) * 0.06, t.h, 1 + (t.h - 6) * 0.06);
    }) })), 999, 1);
    this.add(palmCrown(true), palmCrown(false), palm, palms.map((t) => ({ x: t.x, z: t.z, c: new Color().setScalar(0.82 + dice(t.seed)() * 0.36), m: pose(t, (r) => {
      const [a, b] = lean(t), y = o2.rotation.y, e = new Euler(a, y, b, "YXZ"), top = new Vector3(0, t.h, 0).applyEuler(e);
      o2.position.set(t.x + top.x, top.y, t.z + top.z);
      o2.rotation.set(a * 2, y, b * 2, "YXZ");
      o2.scale.setScalar(0.86 + r() * 0.32 + (t.h - 6) * 0.03);
    }) })), range, 2);
    this.add(canopy(true), canopy(false), crown, rest.map((t) => {
      const r = dice(t.seed + 1), q = r();
      return { x: t.x, z: t.z, c: new Color(q < 0.3 ? jac[Math.floor(r() * 2)] : leafy2[Math.floor(r() * leafy2.length)]).multiplyScalar(q < 0.3 ? 1.15 : 1), m: pose(t, (k) => {
        o2.position.y = t.h * 0.74;
        const s = t.h * (0.5 + k() * 0.12);
        o2.scale.set(s, s * (0.86 + k() * 0.25), s);
      }) };
    }), range, 1);
  }
  add(near, far, mat, list, reach, layer) {
    const make = (g) => {
      const m = new InstancedMesh(g, mat, Math.max(1, list.length));
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(DynamicDrawUsage);
      m.setColorAt(0, new Color(1, 1, 1));
      this.group.add(m);
      return m;
    };
    const s = { near: make(near), far: make(far), list, reach };
    s.near.layers.enable(layer);
    this.sets.push(s);
    this.all();
  }
  /** Everything at full detail, for the one picture the sun takes. */
  all() {
    for (const s of this.sets) {
      s.list.forEach((t, i) => {
        s.near.setMatrixAt(i, t.m);
        s.near.setColorAt(i, t.c);
      });
      s.near.count = s.list.length;
      s.far.count = 0;
      s.near.instanceMatrix.needsUpdate = true;
      s.near.instanceColor.needsUpdate = true;
    }
    this.lx = 1e9;
  }
  look(x, z) {
    if (Math.hypot(x - this.lx, z - this.lz) < 7) return;
    this.lx = x;
    this.lz = z;
    for (const s of this.sets) {
      let a = 0, b = 0;
      for (const t of s.list) {
        const close = Math.hypot(t.x - x, t.z - z) < Math.min(s.reach, this.range);
        const m = close ? s.near : s.far, i = close ? a++ : b++;
        m.setMatrixAt(i, t.m);
        m.setColorAt(i, t.c);
      }
      for (const [m, n] of [[s.near, a], [s.far, b]]) {
        m.count = n;
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
    }
  }
};
var Turf = class {
  constructor(lawn, n = 1500, far = 15) {
    this.lawn = lawn;
    this.n = n;
    this.far = far;
    this.x = 1e9;
    this.z = 1e9;
    const b = fresh(), r = dice(7);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.35, x = (r() - 0.5) * 0.26, z = (r() - 0.5) * 0.26, h = 0.1 + r() * 0.11, w = 0.016, c2 = Math.cos(a), s = Math.sin(a), at2 = b.p.length / 3;
      b.p.push(x - c2 * w, 0, z - s * w, x + c2 * w, 0, z + s * w, x + c2 * h * 0.35, h, z + s * h * 0.35);
      for (let i = 0; i < 3; i++) {
        b.n.push(0, 1, 0);
        b.u.push(0, 0);
        b.s.push(i === 2 ? 0.9 : 0);
        b.t.push(1, 1, 1);
      }
      b.i.push(at2, at2 + 1, at2 + 2);
    }
    this.mesh = new InstancedMesh(geometry(b), leafMaterial("blade"), n);
    this.mesh.frustumCulled = false;
    this.mesh.setColorAt(0, new Color());
    this.mesh.count = 0;
  }
  look(x, z) {
    if (Math.hypot(x - this.x, z - this.z) < 2.2) return;
    this.x = x;
    this.z = z;
    const m = new Matrix4(), q = new Quaternion(), up2 = new Vector3(0, 1, 0), c2 = new Color(), s = new Vector3(), p2 = new Vector3();
    let k = 0;
    const g = 0.62, R = this.far;
    for (let i = Math.floor((x - R) / g); i <= (x + R) / g && k < this.n; i++) for (let j = Math.floor((z - R) / g); j <= (z + R) / g && k < this.n; j++) {
      const r = dice(Math.imul(i, 73856093) ^ Math.imul(j, 19349663)), u = i * g + r() * g, v2 = j * g + r() * g, d = Math.hypot(u - x, v2 - z);
      if (d > R || r() < d / R * 0.55 || !this.lawn(u, v2)) continue;
      const e = (1 - Math.max(0, d - R * 0.7) / (R * 0.3)) * (0.7 + r() * 0.8);
      m.compose(p2.set(u, -0.01, v2), q.setFromAxisAngle(up2, r() * 6.3), s.set(1.1, e, 1.1));
      this.mesh.setMatrixAt(k, m);
      const w = r();
      this.mesh.setColorAt(k++, w < 0.035 ? c2.setHex([16777215, 16107834, 12159968][Math.floor(w * 85)]) : c2.setRGB(0.15 + r() * 0.14, 0.23 + r() * 0.12, 0.06 + r() * 0.04));
    }
    this.mesh.count = k;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
  }
};

// app/games/day-shift/town/sky.ts
var W2 = 1536;
var H = 224;
var TOP = 0.66;
function clouds() {
  const edge = new Float32Array(W2 * H).fill(-1), z = new Float32Array(W2 * H), px = new Uint8Array(W2 * H * 4), r = dice(77), kx = W2 / (Math.PI * 2), ky = H / TOP;
  const puff = (a, e, s, base, tall, lift) => {
    const x0 = Math.floor((a - s * 1.2) * kx), x1 = Math.ceil((a + s * 1.2) * kx), y0 = Math.max(0, Math.floor((e - s * 1.2) * ky)), y1 = Math.min(H - 1, Math.ceil((e + s * 1.2) * ky));
    for (let y = y0; y <= y1; y++) {
      const v2 = (y + 0.5) / ky, dv = (v2 - e) / s;
      for (let x = x0; x <= x1; x++) {
        const du = ((x + 0.5) / kx - a) / s, d = Math.sqrt(du * du + dv * dv), i = y * W2 + (x % W2 + W2) % W2;
        const inside = Math.min((1 - d) * s, (v2 - base) * 1.5 + 2e-3 * Math.sin(x * 0.21));
        if (inside > edge[i]) edge[i] = inside;
        if (d < 1 && v2 > base - 0.012) {
          const t2 = lift + s * Math.sqrt(1 - d * d);
          if (t2 > z[i]) {
            z[i] = t2;
            const o2 = i * 4;
            px[o2] = 128 + du * 122;
            px[o2 + 1] = 128 + dv * 122;
            px[o2 + 2] = Math.min(255, Math.max(0, (v2 - base) / tall * 255));
          }
        }
      }
    }
  };
  const cloud = (a, base, w, h) => {
    const n = Math.max(4, Math.round(w / h * 1.9)), peak = (r() - 0.5) * 0.9;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1, far = Math.min(1, Math.abs(u - peak) / (1 + Math.abs(peak) * 0.6)), s = h * (0.2 + 0.62 * Math.pow(1 - far * far, 1.4)) * (0.82 + r() * 0.36), x = a + u * w * 0.5, y = base + s * (0.3 + r() * 0.45);
      puff(x, y, s, base, h * 1.4, 0);
      for (let k = 0; k < 5; k++) {
        const q = 0.35 + k / 4 * 2.44 + (r() - 0.5) * 0.7, m = s * (0.3 + r() * 0.36);
        puff(x + Math.cos(q) * s * 0.78, y + Math.sin(q) * s * 0.78, m, base, h * 1.4, s * 0.3);
      }
    }
  };
  for (let i = 0; i < 13; i++) {
    const a = (i + 0.2 + r() * 0.6) / 13 * Math.PI * 2, h = 0.05 + r() * 0.055;
    cloud(a, 0.075 + r() * 0.11, h * (3 + r() * 2.4), h);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i + r() * 0.8) / 9 * Math.PI * 2, h = 0.024 + r() * 0.022;
    cloud(a, 0.29 + r() * 0.2, h * (3.4 + r() * 2.6), h);
  }
  for (let pass2 = 0; pass2 < 2; pass2++) {
    const q = px.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 0; x < W2; x++) {
      const i = y * W2 + x;
      if (edge[i] < -4e-3) continue;
      const l = y * W2 + (x + W2 - 1) % W2, m = y * W2 + (x + 1) % W2;
      for (let k = 0; k < 3; k++) {
        let sum = 0, n = 0;
        for (const j of [i, i, l, m, i - W2, i + W2]) if (z[j] > 0) {
          sum += q[j * 4 + k];
          n++;
        }
        if (n) px[i * 4 + k] = sum / n;
      }
    }
  }
  for (let i = 0; i < W2 * H; i++) px[i * 4 + 3] = Math.max(0, Math.min(255, 128 + edge[i] * 5200));
  const t = new DataTexture(px, W2, H);
  t.wrapS = RepeatWrapping;
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}
function sky() {
  const m = new ShaderMaterial({ side: BackSide, depthWrite: false, defines: slow.shade ? { RAW_SHADE: "" } : {}, uniforms: {}, vertexShader: "varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}", fragmentShader: `
varying vec3 ray;uniform sampler2D uClouds;${air}
void main(){
 vec3 d=normalize(ray),k=heaven(d);float s=max(dot(d,uSun),0.);
 k+=uSunC*mix(1.5,14.,uDay)*smoothstep(mix(.9994,.99955,uDay),mix(.99955,.9998,uDay),dot(d,uSun));
 if(uDay<.6&&d.y>.02){vec2 g=d.xz/(d.y+.7)*150.;vec2 i=floor(g);float h=fract(sin(dot(i,vec2(13.1,73.7)))*413.29);k+=vec3(.9,.95,1.)*step(.972,h)*(1.-smoothstep(.0,.16,length(fract(g)-.5)))*(1.-uDay)*smoothstep(.02,.4,d.y)*(.6+.4*sin(uTime*2.+h*90.));}
 // High, thin streaks behind everything.
 if(d.y>.05){vec2 p=d.xz/(d.y+.22);float a=texture2D(uGrain,p*vec2(.05,.13)+uTime*.0003).r*.6+texture2D(uGrain,p*vec2(.16,.34)).r*.4;k=mix(k,uHor*.42+uSunC*.30+uSkyC*.25,smoothstep(.50,.78,a)*smoothstep(.05,.3,d.y)*mix(.12,.42,uDay));}
 float el=asin(clamp(d.y,-1.,1.));
 if(el>.0&&el<${TOP}){
  vec4 c=texture2D(uClouds,vec2(atan(d.x,-d.z)/6.28318+uTime*.00009,el/${TOP}));float a=smoothstep(.40,.62,c.a);
  if(a>.003){
   vec3 n=vec3(c.rg*2.-1.,0.);n.z=sqrt(max(.03,1.-dot(n.xy,n.xy)));vec2 f=normalize(d.xz+1e-5);vec3 l=vec3(uSun.z*f.x-uSun.x*f.y,uSun.y,-dot(uSun.xz,f));l.x=-l.x;
   float lit=smoothstep(-.25,.95,dot(n,l)),up=c.b;vec3 dim=mix(uSkyC*1.02+uHor*.10,uHor*.74+uCool*.10,(1.-up)*.55),bright=uSunC*.40+uSkyC*.52+uHor*.10;
   vec3 q=mix(dim,bright,lit*(.45+.55*up))+uGlow*(pow(s,14.)*.55+pow(s,3.)*.10)*(1.-smoothstep(.55,.95,c.a));
   k=mix(k,mix(heaven(d),q,smoothstep(.0,.17,el)*.94),a*mix(.62,.98,uDay));
  }
 }
 gl_FragColor=vec4(k,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  Object.assign(m.uniforms, shared, { uClouds: { value: clouds() } });
  const o2 = new Mesh(new SphereGeometry(10, 32, 18), m);
  o2.frustumCulled = false;
  o2.renderOrder = -50;
  o2.name = "sky";
  return o2;
}

// app/games/day-shift/town/vehicles.ts
var black = 1776928;
var rubber = 2105893;
var chrome = 13225682;
var glassy = 2306106;
var sides = [-1, 1];
function slice(c2, lean) {
  const { z, y0, y1, w } = c2, t = c2.t ?? w * 0.93, b = c2.b ?? 0.12, q = (x, y) => [x, y, z + (lean?.(y) ?? 0)], half4 = [q(w * 0.9, y0), q(w * 0.985, y0 + 0.05), q(w, y0 + (y1 - y0) * 0.45), q(t + (w - t) * 0.25, y1 - b * 1.5), q(t - b * 0.12, y1 - b * 0.55), q(t - b * 0.55, y1 - b * 0.12), q(t - b * 1.3, y1)];
  return [...half4, q(0, y1 + 0.02), ...half4.slice().reverse().map(([x, y, e]) => [-x, y, e])];
}
function cap(b, row, front, col, kind) {
  const c2 = row.reduce((a, p2) => [a[0] + p2[0] / row.length, a[1] + p2[1] / row.length, a[2] + p2[2] / row.length], [0, 0, 0]);
  for (let i = 0; i < row.length; i++) {
    const p2 = row[i], q = row[(i + 1) % row.length];
    if (front) b.tri(c2, p2, q, col, kind);
    else b.tri(c2, q, p2, col, kind);
  }
}
function wheel(b, x, y, z, r, s, steel2 = false) {
  const n = 16, w = r * 0.62, c2 = (a, k, o2) => [x + s * o2, y + Math.sin(a) * k, z + Math.cos(a) * k], ring = (r0, o0, r1, o1, col, kind = 0) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, d = (i + 1) / n * Math.PI * 2;
      const q = [c2(a, r0, o0), c2(d, r0, o0), c2(d, r1, o1), c2(a, r1, o1)];
      if (s > 0) b.quad(q[0], q[3], q[2], q[1], col, kind);
      else b.quad(q[0], q[1], q[2], q[3], col, kind);
    }
  };
  ring(r * 0.04, -w / 2, r * 0.97, -w / 2, 1513498);
  ring(r * 0.97, -w / 2, r, -w / 2 + 0.03, rubber);
  ring(r, -w / 2 + 0.03, r, w / 2 - 0.03, rubber);
  ring(r, w / 2 - 0.03, r * 0.93, w / 2, rubber);
  ring(r * 0.93, w / 2, r * 0.68, w / 2 + 5e-3, 2763824);
  ring(r * 0.68, w / 2 + 5e-3, r * 0.6, w / 2 - 0.03, chrome, M.metal);
  ring(r * 0.6, w / 2 - 0.03, r * 0.24, w / 2 - 0.045, steel2 ? 11844287 : 9212568, M.metal);
  ring(r * 0.24, w / 2 - 0.045, 0, w / 2 - 0.02, chrome, M.metal);
  for (let i = 0; i < (steel2 ? 8 : 5); i++) {
    const a = i / (steel2 ? 8 : 5) * Math.PI * 2, k = steel2 ? 0.13 : 0.26, o2 = w / 2 - 0.028;
    const q = [c2(a - k, r * 0.56, o2), c2(a + k, r * 0.56, o2), c2(a + k * 0.6, r * 0.34, o2 - 0.01), c2(a - k * 0.6, r * 0.34, o2 - 0.01)];
    if (s > 0) b.quad(q[0], q[3], q[2], q[1], 1711135);
    else b.quad(q[0], q[1], q[2], q[3], 1711135);
  }
}
function arch(b, x, y, z, r, s) {
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = -0.28 + i / n * (Math.PI + 0.56), d = -0.28 + (i + 1) / n * (Math.PI + 0.56), p2 = (k) => [x, y + Math.sin(k) * r, z + Math.cos(k) * r];
    if (s > 0) b.tri([x, y, z], p2(d), p2(a), 1052947, 0);
    else b.tri([x, y, z], p2(a), p2(d), 1052947, 0);
  }
}
var face2 = (b, s, a, c2, d, e, col, kind = 0, seed = 0) => s > 0 ? b.quad(a, c2, d, e, col, kind, { s: [0, 0, 0, seed] }) : b.quad(c2, a, e, d, col, kind, { s: [0, 0, 0, seed] });
var badge = (b, z, x, y, w, h, col, kind = 0, tilt = 0) => {
  const f = Math.sign(z);
  if (f > 0) b.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z - tilt], [x - w / 2, y + h / 2, z - tilt], col, kind);
  else b.quad([x + w / 2, y - h / 2, z], [x - w / 2, y - h / 2, z], [x - w / 2, y + h / 2, z + tilt], [x + w / 2, y + h / 2, z + tilt], col, kind);
};
function vanBody(b) {
  const paint3 = 13883097, lean = (y) => Math.min(0, 1.24 - y) * 1.02;
  const box = [{ z: -2.15, y0: 0.42, y1: 1.9, w: 0.95, b: 0.2 }, { z: -2.1, y0: 0.37, y1: 1.96, w: 0.985, b: 0.21 }, { z: -1.2, y0: 0.36, y1: 1.98, w: 0.99, b: 0.21 }, { z: 0, y0: 0.36, y1: 1.98, w: 0.99, b: 0.21 }].map((c2) => slice({ ...c2, t: c2.w * 0.9 }));
  const tip = slice({ z: 1.5, y0: 0.36, y1: 1.97, w: 0.985, t: 0.875, b: 0.2 }, lean), mid = slice({ z: 0.8, y0: 0.36, y1: 1.98, w: 0.99, t: 0.89, b: 0.21 }, (y) => lean(y) * 0.45);
  b.sheet([...box, mid, tip], paint3, M.metal);
  cap(b, box[0], false, paint3, M.metal);
  b.quad([-0.94, 0.36, -2.12], [0.94, 0.36, -2.12], [0.94, 0.36, 2.04], [-0.94, 0.36, 2.04], 2763824);
  const nose = [{ z: 1.3, y0: 0.36, y1: 1.3, w: 0.982 }, { z: 1.52, y0: 0.36, y1: 1.27, w: 0.98 }, { z: 1.86, y0: 0.37, y1: 1.15, w: 0.965 }, { z: 2.06, y0: 0.4, y1: 1.04, w: 0.93 }, { z: 2.15, y0: 0.46, y1: 0.9, w: 0.87 }].map((c2) => slice({ ...c2, t: c2.w * 0.9, b: 0.13 }));
  b.sheet(nose, paint3, M.metal);
  cap(b, nose[nose.length - 1], true, black, 0);
  const g = (x, y) => [x, y, 1.515 + lean(y)];
  b.quad(g(-0.86, 1.28), g(0.86, 1.28), g(0.755, 1.86), g(-0.755, 1.86), glassy, M.glass, { s: [0, 0, 0, 9] });
  b.quad([-0.9, 1.265, 1.53], [0.9, 1.265, 1.53], [0.9, 1.3, 1.5], [-0.9, 1.3, 1.5], black);
  for (const s of sides) {
    const x = (y) => s * (0.992 - Math.max(0, y - 1.05) * 0.075), q = (z, y, o2 = 4e-3) => [x(y) + s * o2, y, z];
    face2(b, s, q(1.22, 1.27), q(0.44, 1.27), q(0.44, 1.78), q(0.8, 1.78), black);
    face2(b, s, q(1.16, 1.3, 8e-3), q(0.48, 1.3, 8e-3), q(0.48, 1.75, 8e-3), q(0.8, 1.75, 8e-3), glassy, M.glass, s > 0 ? 20 : 60);
    for (const [z0, y0, y1] of [[0.38, 0.42, 1.86], [1.4, 0.8, 1.22], [-0.92, 0.42, 1.86]]) face2(b, s, q(z0 + 8e-3, y0), q(z0 - 8e-3, y0), q(z0 - 8e-3, y1), q(z0 + 8e-3, y1), 9278102);
    if (s > 0) face2(b, s, q(0.36, 1.16), q(-1.9, 1.16), q(-1.9, 1.175), q(0.36, 1.175), 10330790);
    b.box(s * 1, 1.1, 0.5, 0.03, 0.045, 0.17, black);
    b.box(s * 1, 1.1, 0.24, 0.03, 0.17, 0.045, black);
    b.rod([s * 0.96, 1.32, 1.14], [s * 1.14, 1.36, 1.18], 0.025, black);
    b.box(s * 1.19, 1.24, 1.18, 0.14, 0.31, 0.09, black);
    b.quad([s * 1.19 + 0.055, 1.27, 1.133], [s * 1.19 - 0.055, 1.27, 1.133], [s * 1.19 - 0.055, 1.52, 1.133], [s * 1.19 + 0.055, 1.52, 1.133], 10466496, M.glass);
    arch(b, s * 0.996, 0.37, 1.44, 0.435, s);
    arch(b, s * 0.996, 0.37, -1.3, 0.435, s);
    b.box(s * 0.46, 0.34, 2.1, 0.94, 0.32, 0.2, black);
    b.box(s * 0.9, 0.34, 1.98, 0.16, 0.32, 0.32, black);
    b.box(s * 0.46, 0.38, -2.18, 0.94, 0.22, 0.16, black);
    b.box(s * 0.9, 0.38, -2.06, 0.15, 0.22, 0.24, black);
    badge(b, 2.163, s * 0.66, 0.9, 0.3, 0.2, 16774364, M.lamp);
    badge(b, 2.16, s * 0.7, 0.755, 0.3, 0.07, 16751150, M.lamp);
    b.box(s * 0.855, 0.8, 2.045, 0.06, 0.3, 0.17, 16751150, { kind: M.lamp });
    b.box(s * 0.93, 0.96, -2.13, 0.09, 0.52, 0.1, 12855842, { kind: M.lamp });
    b.box(s * 0.93, 0.84, -2.13, 0.09, 0.12, 0.1, 15920612);
    badge(b, -2.163, s * 0.42, 1.5, 0.62, 0.46, black);
    badge(b, -2.168, s * 0.42, 1.5, 0.56, 0.4, glassy, M.glass);
    badge(b, -2.165, s * 0.052, 1.05, 0.045, 0.17, black);
    b.box(s * 0.79, 0.33, 0.07, 0.06, 0.1, 1.9, 3816769);
  }
  for (let i = 0; i < 4; i++) badge(b, 2.158, 0, 0.8 + i * 0.062, 0.92, 0.028, 7041141, M.metal);
  badge(b, 2.17, 0, 0.9, 0.2, 0.075, 14201418, M.metal);
  badge(b, 2.206, 0, 0.5, 0.34, 0.15, 16052712);
  badge(b, -2.163, 0, 1.12, 0.014, 1.42, 9278102);
  badge(b, -2.166, 0, 0.72, 0.36, 0.17, 16052712);
  badge(b, -2.155, 0, 1.87, 0.34, 0.05, 12855842, M.lamp);
  {
    const p2 = art.van, z = -2.167, y = 0.9;
    b.quad([0.56, y, z], [-0.56, y, z], [-0.56, y + 0.135, z], [0.56, y + 0.135, z], 16777215, M.art, { u: [p2[0], p2[1], p2[2], p2[1], p2[2], p2[3], p2[0], p2[3]], ao: 0.1 });
  }
  for (const z of [-1.5, -0.3]) {
    b.box(0, 2.09, z, 1.62, 0.05, 0.09, 4869973);
    for (const s of sides) b.box(s * 0.74, 1.97, z, 0.08, 0.13, 0.09, 4869973);
  }
  for (const [x, c2] of [[0.3, 14080734], [0.42, 14080734], [0.36, 15264750]]) b.rod([x, c2 === 15264750 ? 2.27 : 2.19, -1.9], [x, c2 === 15264750 ? 2.27 : 2.19, 0.55], 0.052, c2, { kind: M.metal, n: 7 });
  for (const x of [-0.62, -0.24]) b.box(x, 2.14, -0.62, 0.05, 0.09, 2.5, 15043116);
  for (let i = 0; i < 9; i++) b.box(-0.43, 2.16, -1.72 + i * 0.275, 0.36, 0.05, 0.05, 14278112, { kind: M.metal });
}
function van() {
  const root = new Group(), body = new Group(), skin = townSkin(), b = new Mason();
  root.add(body);
  vanBody(b);
  const shell2 = b.mesh(skin, "Shaffer van");
  shell2.matrixAutoUpdate = true;
  shell2.castShadow = true;
  body.add(shell2);
  for (const s of sides) {
    const d = logoDecal(1.72, { px: 1024, rough: 0.35 });
    d.position.set(s * 0.976, 1.555, -0.72);
    d.rotation.set(0, s * Math.PI / 2, 0);
    d.rotateX(-0.075);
    body.add(d);
  }
  const wheels = [];
  for (const s of sides) for (const z of [1.44, -1.3]) {
    const w = new Mason();
    wheel(w, 0, 0, 0, 0.37, s, true);
    const hub = w.mesh(skin, "wheel"), pivot = new Group();
    hub.matrixAutoUpdate = true;
    hub.castShadow = true;
    pivot.position.set(s * 0.895, 0.37, z);
    pivot.add(hub);
    root.add(pivot);
    wheels.push({ pivot, hub, front: z > 0 });
  }
  let last = 0, spin2 = 0, lean = 0, dive = 0, was = 0, bob = 0, sag = 0, drop = 0;
  return {
    root,
    /** The springs take the hit. */
    bounce(k) {
      drop -= k * 2.4;
    },
    animate(t, speed, steer, yaw = steer * speed * 0.13, slip = 0, air2 = false) {
      const dt = Math.min(0.09, Math.max(0, t - last));
      last = t;
      spin2 = (spin2 + speed * dt / 0.37) % (Math.PI * 2);
      for (const w of wheels) {
        if (w.front) w.pivot.rotation.y = steer * 0.45;
        w.hub.rotation.x = spin2;
      }
      const go = Math.min(1, Math.abs(speed) * 0.095), push = dt > 0 ? (speed - was) / dt : 0;
      was = speed;
      lean += (Math.max(-0.13, Math.min(0.13, speed * yaw * 88e-4 * (1 + slip * 0.5))) - lean) * (1 - Math.exp(-dt * 7));
      dive += (Math.max(-0.06, Math.min(0.06, -push * 38e-4)) - dive) * (1 - Math.exp(-dt * 5));
      bob += dt * (4 + Math.abs(speed) * 1.4);
      for (let i = 0; i < 2; i++) {
        drop += (-(sag - (air2 ? 0.13 : 0)) * 210 - drop * 13) * dt / 2;
        sag = Math.max(-0.17, Math.min(0.17, sag + drop * dt / 2));
      }
      body.rotation.z = lean;
      body.rotation.x = -dive;
      body.position.y = sag + (air2 ? 0 : 0.01 * go * Math.sin(bob * 2.1) + 6e-3 * go * Math.sin(bob * 3.7));
      for (const w of wheels) w.pivot.position.y = 0.37 - (air2 ? Math.max(0, sag) * 0.6 : 0);
    }
  };
}
var paints = [15922163, 2303531, 10133927, 6122360, 11744556, 3104655, 4156247, 14272936, 14722618, 7094098];
function carBody(b, n, still = false) {
  const r = dice(n * 31 + 7), kind = n % 16 === 7 ? 5 : [0, 2, 1, 3, 0, 2, 1, 0, 4, 2][n % 10], col = kind === 4 ? [8373440, 14178122, 15784352][n % 3] : paints[Math.floor(r() * paints.length)], R = kind === 2 || kind === 3 ? 0.35 : 0.31;
  if (kind === 5) {
    const c2 = n % 32 === 7 ? 14706220 : 3112858, rows2 = [-2.9, -2.84, 0, 2.8, 2.9].map((z, i) => slice({ z, y0: 0.36, y1: i % 4 ? 2.62 : 2.54, w: i % 4 ? 1.02 : 0.97, t: i % 4 ? 0.98 : 0.93, b: 0.14 }));
    b.sheet(rows2, 15987178, M.metal);
    cap(b, rows2[0], false, 15987178, M.metal);
    cap(b, rows2[4], true, 15987178, M.metal);
    for (const s of sides) {
      face2(b, s, [s * 1.026, 0.4, 2.8], [s * 1.026, 0.4, -2.8], [s * 1.026, 1.15, -2.8], [s * 1.026, 1.15, 2.8], c2, M.metal);
      for (let i = 0; i < 6; i++) {
        const z = 2.62 - i * 0.91;
        face2(b, s, [s * 1.03, 1.3, z], [s * 1.03, 1.3, z - 0.8], [s * 1.022, 2.22, z - 0.8], [s * 1.022, 2.22, z], glassy, M.glass, i * 20);
      }
      for (const z of [1.75, -1.8]) {
        arch(b, s * 1.031, 0.37, z, 0.46, s);
        wheel(b, s * 0.92, 0.37, z, 0.37, s, true);
      }
      badge(b, 2.908, s * 0.72, 0.7, 0.3, 0.16, 16774364, M.lamp);
      badge(b, -2.908, s * 0.78, 0.8, 0.18, 0.4, 12855842, M.lamp);
    }
    badge(b, 2.905, 0, 1.72, 1.72, 0.95, glassy, M.glass);
    badge(b, 2.91, 0, 2.36, 1.2, 0.2, 16758062, M.lamp);
    badge(b, 2.905, 0, 0.95, 1.9, 0.5, c2, M.metal);
    badge(b, -2.905, 0, 1.8, 1.4, 0.7, glassy, M.glass);
    b.box(0, 2.62, -0.6, 1.3, 0.16, 2.4, 13225682, { kind: M.metal });
    return;
  }
  const tall = kind === 2 ? 0.1 : kind === 3 ? 0.08 : 0, w = 0.84, belt = 0.9 + tall, L = kind === 4 ? 2.02 : 1.84;
  const cuts = kind === 3 ? [{ z: -L, y0: 0.4, y1: belt - 0.02, w: 0.78 }, { z: -L + 0.08, y0: 0.34, y1: belt, w }, { z: -0.35, y0: 0.32, y1: belt, w }, { z: 0.75, y0: 0.32, y1: belt - 0.01, w }, { z: 1.35, y0: 0.32, y1: belt - 0.06, w: 0.83 }, { z: L - 0.12, y0: 0.36, y1: belt - 0.12, w: 0.8 }, { z: L, y0: 0.44, y1: belt - 0.24, w: 0.72 }] : [{ z: -L, y0: 0.4, y1: belt - 0.12, w: 0.72 }, { z: -L + 0.1, y0: 0.32, y1: belt - 0.02, w: 0.8 }, { z: -1.1, y0: 0.28 + tall * 0.4, y1: belt, w }, { z: 0.65, y0: 0.28 + tall * 0.4, y1: belt - 0.01, w }, { z: 1.25, y0: 0.28 + tall * 0.4, y1: belt - 0.1, w: 0.83 }, { z: L - 0.12, y0: 0.32, y1: belt - 0.2, w: 0.79 }, { z: L, y0: 0.4, y1: belt - 0.32, w: 0.7 }];
  b.quad([-0.76, 0.31, -L + 0.1], [0.76, 0.31, -L + 0.1], [0.76, 0.31, L - 0.12], [-0.76, 0.31, L - 0.12], 1842721);
  const rows = cuts.map((c2) => slice({ ...c2, t: c2.w * 0.9, b: 0.09 }));
  b.sheet(rows, col, M.metal);
  cap(b, rows[0], false, col, M.metal);
  cap(b, rows[rows.length - 1], true, col, M.metal);
  const top = belt + (kind === 2 ? 0.52 : kind === 4 ? 0.3 : 0.46), [zb, zf, tb, tf] = kind === 0 ? [-1.22, 0.86, -0.74, 0.22] : kind === 1 ? [-1.62, 0.9, -1.22, 0.24] : kind === 2 ? [-1.66, 0.82, -1.48, 0.3] : kind === 3 ? [-0.3, 0.86, -0.18, 0.28] : [-0.1, 0.78, 0.3, 0.4], wb = 0.755, wt = 0.6, y = belt - 0.03;
  if (kind !== 4) {
    b.quad([-wb, y, zf], [wb, y, zf], [wt, top, tf], [-wt, top, tf], glassy, M.glass, { s: [0, 0, 0, n & 255] });
    b.quad([wb, y, zb], [-wb, y, zb], [-wt, top, tb], [wt, top, tb], glassy, M.glass, { s: [0, 0, 0, n & 255] });
    for (const s of sides) {
      face2(b, s, [s * wb, y, zf], [s * wb, y, zb], [s * wt, top, tb], [s * wt, top, tf], glassy, M.glass, n * 7 & 255);
      const post2 = (a, t0, k = 0.05) => face2(b, s, [s * (wb + 6e-3), y, a + k], [s * (wb + 6e-3), y, a - k], [s * (wt + 6e-3), top, t0 - k], [s * (wt + 6e-3), top, t0 + k], col, M.metal);
      post2(zf - 0.05, tf - 0.05);
      post2(zb + 0.05, tb + 0.05, kind === 0 ? 0.09 : 0.06);
      post2((zf + zb) / 2 - 0.05, (tf + tb) / 2 - 0.02, 0.03);
    }
    const roof = [[tb - 0.03, 0], [tb + 0.12, 0.045], [tf - 0.12, 0.045], [tf + 0.03, 0]].map(([z, u]) => slice({ z, y0: top - 0.02, y1: top + 0.02 + u, w: wt + 0.015, t: wt - 0.02, b: 0.03 }));
    b.sheet(roof, kind === 2 && n % 3 === 0 ? black : col, M.metal);
  } else {
    b.quad([-wb, y, zf], [wb, y, zf], [wt + 0.05, top, tf], [-wt - 0.05, top, tf], glassy, M.glass);
    b.quad([wb, y, zf - 0.02], [-wb, y, zf - 0.02], [-wt - 0.05, top, tf - 0.02], [wt + 0.05, top, tf - 0.02], glassy, M.glass);
    b.box(0, belt - 0.05, -0.3, 1.36, 0.1, 1.5, 7024424);
    for (const s of sides) b.box(s * 0.36, belt - 0.02, -0.45, 0.56, 0.32, 0.16, 15985366);
  }
  if (kind === 3) {
    b.box(0, belt - 0.06, -1.08, 1.44, 0.05, 1.36, 3816769);
    b.quad([0.7, belt - 0.015, -0.36], [-0.7, belt - 0.015, -0.36], [-0.7, belt - 0.015, -1.78], [0.7, belt - 0.015, -1.78], 2369066, 0, { n: [0, 1, 0] });
    if (n % 4 === 1) {
      b.box(0.2, belt, -1.1, 0.7, 0.3, 0.9, 14266938);
      b.box(-0.45, belt, -0.9, 0.3, 0.42, 0.5, 9068351);
    }
  }
  if (kind === 2) for (const s of sides) b.box(s * 0.5, top + 0.06, -0.55, 0.035, 0.05, 1.4, black);
  if (n % 9 === 4) {
    b.box(0, top + 0.05, -0.2, 0.5, 0.13, 0.24, 16762938, { kind: M.lamp });
  }
  for (const s of sides) {
    const f = L + 4e-3;
    badge(b, f, s * 0.52, belt - 0.36, 0.26, 0.1, 16774364, M.lamp, 0.02);
    badge(b, -f, s * 0.54, belt - 0.26, 0.26, 0.12, 12855842, M.lamp, 0.02);
    b.box(s * 0.8, belt - 0.33, L - 0.19, 0.03, 0.09, 0.2, 16774364, { kind: M.lamp });
    b.box(s * 0.81, belt - 0.22, -L + 0.17, 0.03, 0.1, 0.18, 12855842, { kind: M.lamp });
    b.box(s * 0.4, 0.32, L - 0.02, 0.72, 0.13, 0.1, black);
    b.box(s * 0.4, 0.34, -L + 0.02, 0.72, 0.13, 0.1, black);
    if (kind !== 4) b.box(s * 0.9, belt + 0.02, zf - 0.3, 0.15, 0.11, 0.09, col, { kind: M.metal });
    for (const z of [1.14, -1.12]) {
      arch(b, s * (w + 0.012), R, z, R + 0.075, s);
      if (still || true) wheel(b, s * (w - 0.072), R, z, R, s);
    }
    for (const z of [0.52, -0.35]) face2(b, s, [s * (w + 4e-3), 0.42, z + 6e-3], [s * (w + 4e-3), 0.42, z - 6e-3], [s * (w - 0.03), belt - 0.1, z - 6e-3], [s * (w - 0.03), belt - 0.1, z + 6e-3], 1447963);
    for (const z of [0.12, -0.75]) b.box(s * (w - 0.01), belt - 0.2, z, 0.03, 0.03, 0.14, chrome, { kind: M.metal });
  }
  badge(b, L + 6e-3, 0, belt - 0.37, 0.62, 0.12, black);
  badge(b, -L - 6e-3, 0, belt - 0.34, 0.32, 0.13, 16052712);
}
var made = /* @__PURE__ */ new Map();
function car(n) {
  let g = made.get(n);
  if (!g) {
    const b = new Mason();
    carBody(b, n);
    const m2 = b.mesh(townSkin(), "car");
    g = m2.geometry;
    made.set(n, g);
  }
  const m = new Mesh(g, townSkin()), root = new Group();
  m.castShadow = true;
  root.add(m);
  return root;
}

// app/games/day-shift/town/streetlife.ts
var { hypot, min, max, abs, atan2, sqrt, floor, random } = Math;
var wrap = (a) => atan2(Math.sin(a), Math.cos(a));
function survey() {
  const corners2 = [], edges2 = [], corner = (x, z) => {
    let c2 = corners2.find((c3) => hypot(c3.x - x, c3.z - z) < 1.4);
    if (!c2) corners2.push(c2 = { x, z, out: [], g: { clock: 0, lit: false, turn: null } });
    return c2;
  };
  const segs = roads.flatMap((r) => r.points.slice(1).map((q, i) => ({ p: r.points[i], q, half: r.width / 2, cuts: [0, 1] })));
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const a = segs[i], b = segs[j], ax = a.q[0] - a.p[0], az = a.q[1] - a.p[1], bx = b.q[0] - b.p[0], bz = b.q[1] - b.p[1], d = ax * bz - az * bx;
    if (abs(d) < 1e-6) continue;
    const ox = b.p[0] - a.p[0], oz = b.p[1] - a.p[1], t = (ox * bz - oz * bx) / d, u = (ox * az - oz * ax) / d, la = hypot(ax, az), lb = hypot(bx, bz), e = 1.3;
    if (t * la < -e || t * la > la + e || u * lb < -e || u * lb > lb + e) continue;
    if (t * la > e && t * la < la - e) a.cuts.push(t);
    if (u * lb > e && u * lb < lb - e) b.cuts.push(u);
  }
  for (const s of segs) {
    const cuts = s.cuts.sort((a, b) => a - b), at2 = (t) => corner(s.p[0] + (s.q[0] - s.p[0]) * t, s.p[1] + (s.q[1] - s.p[1]) * t);
    for (let i = 1; i < cuts.length; i++) {
      const a = at2(cuts[i - 1]), b = at2(cuts[i]);
      if (a === b || a.out.some((e) => e.b === b)) continue;
      const len = hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, axis2 = abs(dx) > abs(dz) ? 1 : 0, go = { a, b, len, dx, dz, half: s.half, ra: 0, rb: 0, axis: axis2, posts: [] }, back = { a: b, b: a, len, dx: -dx, dz: -dz, half: s.half, ra: 0, rb: 0, axis: axis2, posts: [] };
      go.back = back;
      back.back = go;
      a.out.push(go);
      b.out.push(back);
      edges2.push(go, back);
    }
  }
  for (const c2 of corners2) for (const e of c2.out) {
    let r = 1.4;
    for (const f of c2.out) if (f !== e) {
      const s = abs(e.dx * f.dz - e.dz * f.dx);
      if (s > 0.34) r = max(r, f.half / s + 1.2);
    }
    e.ra = min(r, e.len * 0.42, 9.5);
    e.back.rb = e.ra;
  }
  const solids = skateSolids(), busy = corners2.filter((c2) => c2.out.length > 2);
  let n = 0;
  for (let pass2 = 0; pass2 < 4; pass2++) for (const c2 of busy) for (const q of busy) if (c2.g !== q.g && hypot(c2.x - q.x, c2.z - q.z) < 11.5) q.g = c2.g;
  for (const c2 of busy) if (!c2.g.lit && solids.some((s) => s.kind === "signal" && hypot(s.x - c2.x, s.z - c2.z) < 11)) {
    c2.g.lit = true;
    c2.g.clock = n++ % 4;
  }
  for (const e of edges2) for (const s of solids) {
    const x = s.x - e.a.x, z = s.z - e.a.z, u = x * e.dx + z * e.dz, v2 = z * e.dx - x * e.dz;
    if (u > 0 && u < e.len && v2 > e.half && v2 < e.half + 2.4) e.posts.push({ s: u, v: v2 - e.half, r: s.radius });
  }
  return { corners: corners2, edges: edges2 };
}
var map = null;
var streetMap = () => map ?? (map = survey());
function clockAt(x, z) {
  let best = 0, d = 14;
  for (const c2 of streetMap().corners) if (c2.g.lit) {
    const q = hypot(c2.x - x, c2.z - z);
    if (q < d) {
      d = q;
      best = c2.g.clock;
    }
  }
  return best;
}
function light(c2, axis2, t) {
  const k = (t + c2.g.clock * 4 + axis2 * 12) % 24;
  return k < 8 ? 0 : k < 10 ? 1 : 2;
}
var turn = (e, f) => atan2(e.dx * f.dz - e.dz * f.dx, e.dx * f.dx + e.dz * f.dz);
var StreetLife = class {
  constructor(cars, people, long) {
    this.long = long;
    /** Somebody leaned on the horn. */
    this.honks = [];
    const e = streetMap().edges[0];
    this.cars = Array.from({ length: cars }, (_, id) => ({ x: 0, z: 0, yaw: 0, v: 0, half: long(id), shown: 0, on: false, id, pitch: 0.86 + id * 37 % 19 / 40, e, s: 0, next: null, bend: null, top: 7, wait: 0, push: 0, sore: 0, px: 0, pz: 0, stuckOn: "" }));
    this.people = Array.from({ length: people }, (_, id) => ({ x: 0, z: 0, yaw: 0, v: 0, on: false, shown: 0, id, pace: 1.15 + id * 29 % 13 / 26, e, s: 0, off: 1.68, side: 0, leg: null, wait: 0, blocked: 0, hold: false }));
  }
  clear() {
    for (const c2 of this.cars) c2.on = false;
    for (const p2 of this.people) p2.on = false;
  }
  lane(e, s) {
    const o2 = e.half * 0.5;
    return [e.a.x + e.dx * s - e.dz * o2, e.a.z + e.dz * s + e.dx * o2];
  }
  walk(e, s, off) {
    const o2 = e.half + off;
    return [e.a.x + e.dx * s - e.dz * o2, e.a.z + e.dz * s + e.dx * o2];
  }
  /** A place out of sight, but not for long. */
  somewhere(you, near, far, ok) {
    const { edges: edges2 } = streetMap(), v2 = hypot(you.vx, you.vz);
    for (let i = 0; i < 14; i++) {
      const e = edges2[floor(random() * edges2.length)], lo = e.ra, hi = e.len - e.rb;
      if (hi - lo < 2) continue;
      const s = lo + random() * (hi - lo), q = ok(e, s);
      if (!q) continue;
      const dx = q[0] - you.x, dz = q[1] - you.z, d = hypot(dx, dz);
      if (d < near || d > far) continue;
      if (v2 > 5 && (dx * you.vx + dz * you.vz) / d / v2 < 0.1 && i < 9) continue;
      return { e, s, x: q[0], z: q[1] };
    }
    return null;
  }
  /** The van ran into somebody. Returns who, if anybody was there. */
  bump(x, z, k, dx, dz) {
    let hit = null, d = 4.2;
    for (const c2 of this.cars) if (c2.on) {
      const q = hypot(c2.x + c2.px - x, c2.z + c2.pz - z);
      if (q < d) {
        d = q;
        hit = c2;
      }
    }
    if (!hit) return null;
    const l = hypot(dx, dz) || 1, m = min(0.75, k * 1.3);
    hit.px = max(-1.1, min(1.1, hit.px + dx / l * m));
    hit.pz = max(-1.1, min(1.1, hit.pz + dz / l * m));
    hit.v = 0;
    hit.sore = 2.6;
    hit.wait = 0;
    this.honks.push(hit);
    return hit;
  }
  pick(e) {
    const ways = e.b.out.filter((f) => f !== e.back);
    if (!ways.length) return null;
    let sum = 0;
    const w = ways.map((f) => {
      const a = abs(turn(e, f));
      const k = a < 0.5 ? 5 : turn(e, f) > 0 ? 3 : 2;
      sum += k;
      return k;
    });
    let q = random() * sum;
    for (let i = 0; i < ways.length; i++) if ((q -= w[i]) <= 0) return ways[i];
    return ways[0];
  }
  /** `blocks` is everybody else a car should not run over. `first` fills the street right away. */
  step(dt, t, you, blocks, first = false) {
    if (dt > 0.1) dt = 0.1;
    for (const c2 of this.cars) this.drive(c2, dt, t, you, blocks, first);
    for (const p2 of this.people) this.stroll(p2, dt, t, you, blocks, first);
  }
  drive(c2, dt, t, you, blocks, first) {
    if (c2.on && hypot(c2.x - you.x, c2.z - you.z) > 88) c2.on = false;
    if (!c2.on) {
      if (!first && random() > dt * 3) return;
      const q = this.somewhere(you, first ? 9 : 46, first ? 74 : 78, (e, s) => {
        const p2 = this.lane(e, s);
        return this.cars.some((o2) => o2.on && hypot(o2.x - p2[0], o2.z - p2[1]) < 10) || blocks.some((b) => hypot(b.x - p2[0], b.z - p2[1]) < 6) ? null : p2;
      });
      if (!q) return;
      Object.assign(c2, { on: true, shown: first ? 1 : 0, e: q.e, s: q.s, x: q.x, z: q.z, yaw: atan2(q.e.dx, q.e.dz), bend: null, next: this.pick(q.e), top: 6.2 + random() * 3.4, v: 5, wait: 0, push: 0, sore: 0, px: 0, pz: 0, stuckOn: "" });
    }
    c2.shown = min(1, c2.shown + dt * 3);
    if (c2.px || c2.pz) {
      const k = c2.sore > 1.2 ? 1 : Math.exp(-dt * 1.1);
      c2.px *= k;
      c2.pz *= k;
      if (abs(c2.px) + abs(c2.pz) < 0.02) c2.px = c2.pz = 0;
    }
    const hx = Math.sin(c2.yaw), hz = Math.cos(c2.yaw);
    let room = 99, why = "", want2 = c2.sore > 1.2 && (c2.px || c2.pz) ? 0 : c2.top;
    if (!c2.bend) {
      const r = c2.e.len - c2.e.rb - c2.s, line = r - c2.half - 0.25, b = c2.e.b, g = b.g, inner = c2.e.a.g === g;
      if (inner) {
      } else if (b.g.lit && line > -1.3) {
        const k = light(b, c2.e.axis, t);
        if (k === 2 || k === 1 && line > c2.v * c2.v / 12) {
          room = line;
          why = "light";
        }
      }
      if (c2.next && abs(turn(c2.e, c2.next)) > 0.5 && r < 11) want2 = min(want2, 4.1 + max(0, r) * 0.35);
      if (!c2.next) want2 = min(want2, 5);
      if (inner) {
      } else if (b.out.length > 2 && !g.lit) {
        const h = g.turn;
        if (h && (!h.on || !(h.bend ? h.bend.at.g === g : h.e.b.g === g))) g.turn = null;
        if (!g.turn && line < 3) g.turn = c2;
        if (g.turn !== c2 && line < 10 && line > -1.3 && line < room) {
          room = line;
          why = "car";
        }
      } else if (g.lit && c2.next && line < 8 && line > -1.3 && turn(c2.e, c2.next) < -0.5 && light(b, c2.e.axis, t) === 0 && this.cars.some((o2) => o2.on && o2 !== c2 && (o2.bend ? o2.bend.at.g === g && o2.bend.u < 0.8 : o2.e.b.g === g && o2.e.len - o2.e.rb - o2.s < 13 && o2.v > 1) && abs(wrap(atan2(o2.e.dx, o2.e.dz) - atan2(c2.e.dx, c2.e.dz))) > 2.4)) {
        if (line < room) {
          room = line;
          why = "car";
        }
      }
    } else if (c2.next && abs(turn(c2.e, c2.next)) > 0.5) want2 = min(want2, 4.4);
    for (const o2 of this.cars) {
      if (o2 === c2 || !o2.on) continue;
      const dx = o2.x - c2.x, dz = o2.z - c2.z, u = dx * hx + dz * hz;
      if (u <= 0 || u > 17) continue;
      const v2 = abs(dx * hz - dz * hx), face3 = Math.cos(o2.yaw - c2.yaw);
      if (c2.id > o2.id && dx * dx + dz * dz < 3.4 && hypot(c2.x - you.x, c2.z - you.z) > 26) {
        c2.on = false;
        return;
      }
      if (c2.push > 0 && face3 < 0.8 || c2.id < o2.id && (c2.bend && o2.bend && face3 < 0.8 || dx * dx + dz * dz < 5.5)) continue;
      if (v2 > (face3 < -0.4 ? 1.15 : 1.75) || face3 < -0.4 && !c2.bend && !o2.bend) continue;
      const g = u - c2.half - o2.half * max(0.45, abs(face3)) - 1.1;
      if (g < room) {
        room = g;
        why = "car";
      }
    }
    const see = (x, z, r, mine) => {
      const dx = x - c2.x, dz = z - c2.z, u = dx * hx + dz * hz;
      if (u <= 0.2 || u > 15) return;
      if (abs(dx * hz - dz * hx) > 1.12 + r) return;
      const g = u - c2.half - r - 1.3;
      if (g < room) {
        room = g;
        why = mine ? "you" : "car";
      }
    };
    see(you.x, you.z, you.van ? 1.5 : 0.4, true);
    for (const b of blocks) see(b.x, b.z, b.r, false);
    for (const p2 of this.people) if (p2.on && p2.leg?.cross) see(p2.x, p2.z, 0.45, false);
    const go = room < 98 ? min(want2, sqrt(11 * max(0, room))) : want2;
    c2.v += max(-9 * dt, min(3.4 * dt, go - c2.v));
    if (c2.v < 0.02 && go < 0.05) c2.v = 0;
    c2.stuckOn = c2.v < 0.3 ? why : "";
    c2.wait = c2.v < 0.3 && why && why !== "light" ? c2.wait + dt : 0;
    c2.push = max(0, c2.push - dt);
    c2.sore = max(0, c2.sore - dt);
    if (c2.stuckOn === "you" && c2.wait > 1.9 && c2.sore <= 0) {
      c2.sore = 3.4 + random() * 4;
      this.honks.push(c2);
    }
    if (c2.stuckOn === "car" && c2.wait > 5 + c2.id % 5) {
      if (hypot(c2.x - you.x, c2.z - you.z) > 24) {
        c2.on = false;
        return;
      }
      c2.push = 1.5;
      c2.wait = 0;
    }
    let step2 = c2.v * dt;
    if (!c2.bend) {
      c2.s += step2;
      const end = c2.e.len - c2.e.rb;
      if (c2.s >= end) {
        if (!c2.next) {
          if (c2.s >= c2.e.len - 1.2) {
            c2.on = false;
            return;
          }
        } else {
          step2 = c2.s - end;
          const f = c2.next, [x0, z0] = this.lane(c2.e, end), [x3, z3] = this.lane(f, f.ra), h = hypot(x3 - x0, z3 - z0) * 0.42;
          const b = { x0, z0, x1: x0 + c2.e.dx * h, z1: z0 + c2.e.dz * h, x2: x3 - f.dx * h, z2: z3 - f.dz * h, x3, z3, len: 0, u: 0, at: c2.e.b };
          let px = x0, pz = z0;
          for (let i = 1; i <= 8; i++) {
            const [x, z] = bez(b, i / 8);
            b.len += hypot(x - px, z - pz);
            px = x;
            pz = z;
          }
          b.len = max(0.5, b.len);
          c2.bend = b;
          c2.s = 0;
          c2.bend.u = step2 / b.len;
        }
      }
    } else c2.bend.u += step2 / c2.bend.len;
    if (c2.bend && c2.bend.u >= 1) {
      const over = (c2.bend.u - 1) * c2.bend.len;
      c2.e = c2.next;
      c2.s = c2.e.ra + over;
      c2.bend = null;
      c2.next = this.pick(c2.e);
    }
    if (c2.bend) {
      const [x, z] = bez(c2.bend, c2.bend.u), [x2, z2] = bez(c2.bend, min(1, c2.bend.u + 0.04));
      c2.x = x;
      c2.z = z;
      if (hypot(x2 - x, z2 - z) > 1e-4) c2.yaw = atan2(x2 - x, z2 - z);
    } else {
      [c2.x, c2.z] = this.lane(c2.e, c2.s);
      c2.yaw = atan2(c2.e.dx, c2.e.dz);
    }
  }
  stroll(p2, dt, t, you, blocks, first) {
    const far = hypot(p2.x - you.x, p2.z - you.z);
    if (p2.on && far > 66) p2.on = false;
    if (!p2.on) {
      if (!first && random() > dt * 4) return;
      const q = this.somewhere(you, first ? 7 : 34, first ? 54 : 60, (e, s) => {
        const w = this.walk(e, s, 1.68);
        return this.people.some((o2) => o2.on && hypot(o2.x - w[0], o2.z - w[1]) < 3) || blocks.some((b) => hypot(b.x - w[0], b.z - w[1]) < b.r + 0.8) ? null : w;
      });
      if (!q) return;
      Object.assign(p2, { on: true, shown: first ? 1 : 0, e: q.e, s: q.s, x: q.x, z: q.z, yaw: atan2(q.e.dx, q.e.dz), off: 1.68, side: 0, leg: null, wait: 0, blocked: 0, hold: false, v: p2.pace });
    }
    p2.shown = min(1, p2.shown + dt * 3);
    if (p2.hold) {
      p2.v = 0;
      return;
    }
    let want2 = p2.pace, aim = 1.68;
    const L = p2.leg, hx = Math.sin(p2.yaw), hz = Math.cos(p2.yaw);
    const ahead = (x, z, r) => {
      const dx = x - p2.x, dz = z - p2.z, u = dx * hx + dz * hz, v2 = dz * hx - dx * hz;
      return u > -0.1 && u < 1.9 + r && abs(v2) < r + 0.36 ? { u, v: v2 } : null;
    };
    const me2 = ahead(you.x, you.z, you.van ? 1.4 : 0.36);
    if (me2 && me2.u < (you.van ? 2.6 : 1.15)) {
      want2 = 0;
      p2.blocked += dt;
    } else p2.blocked = max(0, p2.blocked - dt * 2);
    if (!L) {
      if (me2 && p2.blocked > 0.5 && !you.van) {
        aim = me2.v > 0 ? 0.55 : 1.95;
        want2 = p2.pace * 0.6;
      }
      for (const b of blocks) {
        const h = ahead(b.x, b.z, b.r);
        if (h) aim = h.v > 0 ? max(0.3, p2.off + h.v - b.r - 0.4) : min(2.2, p2.off + h.v + b.r + 0.4);
      }
      for (const q of p2.e.posts) {
        const u = q.s - p2.s;
        if (u > -0.3 && u < 1.7 && abs(q.v - aim) < q.r + 0.27) aim = q.v > 1.45 ? q.v - q.r - 0.3 : q.v + q.r + 0.3;
      }
      p2.off += max(-1.1 * dt, min(1.1 * dt, aim - p2.off));
      p2.v += max(-7 * dt, min(4 * dt, want2 - p2.v));
      p2.s += p2.v * dt;
      const end = p2.e.len - p2.e.rb + 0.35;
      if (p2.s >= end) {
        p2.s = end;
        const ways = p2.e.b.out.filter((f2) => f2 !== p2.e.back).map((f2) => ({ f: f2, a: turn(p2.e, f2) })).sort((a, b) => b.a - a.a);
        if (!ways.length) {
          p2.on = false;
          return;
        }
        const right = ways[0], ahead2 = ways.find((w) => abs(w.a) < 0.6), cross = right.a > 0.6 && !!ahead2 && (p2.id * 7 + floor(p2.e.len * 3)) % 5 < 2, f = cross ? ahead2.f : right.f;
        const [x0, z0] = this.walk(p2.e, end, p2.off), [x1, z1] = this.walk(f, f.ra - 0.35, 1.68);
        p2.leg = { x0, z0, x1, z1, len: max(0.2, hypot(x1 - x0, z1 - z0)), u: 0, next: f, cross: false };
        if (cross) p2.wait = 0.01;
      }
      [p2.x, p2.z] = this.walk(p2.e, p2.s, p2.off);
      p2.yaw = wrap(p2.yaw + wrap(atan2(p2.e.dx, p2.e.dz) - p2.yaw) * (1 - Math.exp(-dt * 6)));
    } else {
      const f = L.next, dirx = (L.x1 - L.x0) / L.len, dirz = (L.z1 - L.z0) / L.len;
      if (p2.wait > 0) {
        p2.wait += dt;
        p2.v = 0;
        const c2 = p2.e.b, need = L.len / p2.pace;
        let ok;
        if (c2.g.lit) {
          const k = (t + c2.g.clock * 4 + f.axis * 12) % 24;
          ok = k < 8 && k + need < 10.6;
        } else ok = p2.wait > 1 && !this.cars.some((o2) => o2.on && o2.v > 0.6 && hypot(o2.x - (L.x0 + L.x1) / 2, o2.z - (L.z0 + L.z1) / 2) < 12) || p2.wait > 9;
        p2.yaw = wrap(p2.yaw + wrap(atan2(dirx, dirz) - p2.yaw) * (1 - Math.exp(-dt * 6)));
        if (ok) {
          p2.wait = 0;
          L.cross = true;
        }
        return;
      }
      const pace = L.cross ? p2.pace * 1.25 : p2.pace;
      p2.v += max(-7 * dt, min(4 * dt, (want2 ? pace : 0) - p2.v));
      L.u += p2.v * dt / L.len;
      const u = min(1, L.u);
      p2.x = L.x0 + (L.x1 - L.x0) * u;
      p2.z = L.z0 + (L.z1 - L.z0) * u;
      p2.yaw = wrap(p2.yaw + wrap(atan2(dirx, dirz) - p2.yaw) * (1 - Math.exp(-dt * 6)));
      if (L.u >= 1) {
        p2.e = f;
        p2.s = f.ra - 0.35;
        p2.off = 1.68;
        p2.leg = null;
      }
    }
  }
};
var bez = (b, u) => {
  const v2 = 1 - u, a = v2 * v2 * v2, c2 = 3 * v2 * v2 * u, d = 3 * v2 * u * u, e = u * u * u;
  return [a * b.x0 + c2 * b.x1 + d * b.x2 + e * b.x3, a * b.z0 + c2 * b.z1 + d * b.z2 + e * b.z3];
};
function ranRed(t, x, z, vx, vz, last) {
  const axis2 = abs(vx) > abs(vz) ? 1 : 0;
  for (const c2 of streetMap().corners) if (c2.g.lit && hypot(c2.x - x, c2.z - z) < 4.4) {
    if (last.c?.g === c2.g) return false;
    last.c = c2;
    return light(c2, axis2, t) === 2;
  }
  if (last.c && hypot(last.c.x - x, last.c.z - z) > 12) last.c = null;
  return false;
}

// app/games/day-shift/town/streetside.ts
var DIP = 0.1;
var white2 = 15854816;
var yellow = 15315770;
var steel = 6252397;
var iron2 = 2830132;
var flat = (b, a, c2, d, e, col, kind = M.paint) => b.quad(a, c2, d, e, col, kind, { n: [0, 1, 0] });
function band(b, l, u, end, v2, wide, y, col, kind = M.paint) {
  flat(b, at(l, u, v2 + wide, y), at(l, end, v2 + wide, y), at(l, end, v2, y), at(l, u, v2, y), col, kind);
}
function markings(pick) {
  const y = -DIP + 0.012;
  for (const l of streetLines) {
    const { len, half: half4, road } = l, [mx, , mz] = at(l, len / 2, 0, 0), b = pick(mx, mz).at(0, 0);
    const run = (test, v2, draw) => {
      let from = -1;
      for (let u = 0; u <= len + 0.79; u += 0.8) {
        const [x, , z] = at(l, Math.min(u, len), v2, 0), ok = u < len && test(x, z);
        if (ok && from < 0) from = u;
        if (!ok && from >= 0) {
          draw(from, Math.min(u, len));
          from = -1;
        }
      }
    };
    run((x, z) => streetDistance(x, z, road) > 2.4, 0, (a, e) => {
      for (const s of [-1, 1]) band(b, l, a, e, 0.105 * s - 0.035, 0.07, y, yellow);
    });
    for (const s of [-1, 1]) {
      if (half4 >= 4.2) run((x, z) => streetDistance(x, z, road) > 2.6, s * half4 * 0.5, (a, e) => {
        for (let u = a; u < e - 1.2; u += 4.2) band(b, l, u, Math.min(e, u + 1.5), s * half4 * 0.5 - 0.045, 0.09, y, white2);
      });
      run((x, z) => streetDistance(x, z, road) > 1.2, s * (half4 - 0.5), (a, e) => {
        if (e - a > 3) band(b, l, a, e, s * (half4 - 0.52) - 0.035, 0.07, y, white2);
      });
    }
    for (const v2 of crosswalks.get(l) ?? []) {
      for (let i = -half4 + 0.55; i < half4 - 0.4; i += 0.78) band(b, l, v2 - 0.62, v2 + 0.62, i, 0.4, y + 2e-3, white2);
      for (const s of [-1, 1]) band(b, l, v2 - s * 1.15 - 0.13, v2 - s * 1.15 + 0.13, s > 0 ? 0.2 : -half4 + 0.5, half4 - 0.7, y, white2);
    }
    for (const s of [-1, 1]) for (let u = 2.8; u < len - 1; u += 17.75) {
      const [x, , z] = at(l, u, s * (half4 - 1.6), 0);
      if (streetDistance(x, z, road) < 1.85 || onWater(x, z, 0.7)) continue;
      if ((road + Math.floor(u) + s) % 3) {
        for (let i = 0; i < 7; i++) band(b, l, u - 0.45 + i * 0.14, u - 0.38 + i * 0.14, s * (half4 - 0.24) - 0.17, 0.34, y, 1447706, M.metal);
      } else {
        b.drum(x, -DIP, z, 0.4, 0.4, 0.014, 14, 3948614, { kind: M.metal, cap: 4869716 });
        b.drum(x, -DIP, z, 0.31, 0.31, 0.018, 14, 3356476, { kind: M.metal, cap: 4080456 });
      }
    }
  }
}
function riverbed(b) {
  b.at(0, 0);
  const pts = channel.map((c2) => [c2.ax, c2.az]), last = channel[channel.length - 1];
  pts.push([last.ax + last.dx * last.len, last.az + last.dz * last.len]);
  const [a0, a1] = [pts[0], pts[1]], l0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
  pts.unshift([a0[0] - (a1[0] - a0[0]) / l0 * 55, a0[1] - (a1[1] - a0[1]) / l0 * 55]);
  pts.push([last.ax + last.dx * (last.len + 55), last.az + last.dz * (last.len + 55)]);
  const side = pts.map((p2, i) => {
    const a = pts[Math.max(0, i - 1)], c2 = pts[Math.min(pts.length - 1, i + 1)], norm = (q, r) => {
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
      return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l];
    }, m = i ? norm(a, p2) : norm(p2, c2), n = i < pts.length - 1 ? norm(p2, c2) : m, x = m[0] + n[0], z = m[1] + n[1], k = 2 / Math.max(0.6, x * x + z * z);
    return [x * k, z * k];
  });
  const cut = [[-3.62, 0], [-2.05, -1.55], [-1.35, -1.62], [1.35, -1.62], [2.05, -1.55], [3.62, 0]];
  for (let i = 1; i < pts.length; i++) {
    const steps = Math.max(1, Math.round(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / 9)), mix = (k, v2, y) => {
      const t = k / steps;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t + (side[i - 1][0] * (1 - t) + side[i][0] * t) * v2, y, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t + (side[i - 1][1] * (1 - t) + side[i][1] * t) * v2];
    };
    for (let s = 0; s < steps; s++) for (let j = 1; j < cut.length; j++) {
      const [v0, y0] = cut[j - 1], [v1, y1] = cut[j];
      b.quad(mix(s, v1, y1), mix(s + 1, v1, y1), mix(s + 1, v0, y0), mix(s, v0, y0), j === 3 ? 2058868 : 11774619, j === 3 ? M.water : 0, { ao: j === 3 ? 1 : [y1 < -1 ? 0.55 : 1, y1 < -1 ? 0.55 : 1, y0 < -1 ? 0.55 : 1, y0 < -1 ? 0.55 : 1] });
    }
  }
}
function ponds(b) {
  for (const l of lakes) {
    b.at(l.x, l.z);
    const n = 40;
    for (let i = 0; i < n; i++) {
      const p2 = (k, q) => [Math.cos(k / n * Math.PI * 2) * (l.rx + 0.3) * q, -0.13, Math.sin(k / n * Math.PI * 2) * (l.rz + 0.3) * q];
      b.quad(p2(i + 1, 0), p2(i + 1, 0.72), p2(i, 0.72), p2(i, 0), 1400688, M.water, { n: [0, 1, 0] });
      b.quad(p2(i + 1, 0.72), p2(i + 1, 1), p2(i, 1), p2(i, 0.72), 2061440, M.water, { n: [0, 1, 0] });
    }
  }
  const v2 = lakes[1];
  b.at(0, 0);
  for (let i = 0; i < 34; i++) {
    const a = 3.4 + i * 0.034, r = 0.84 + 0.1 * Math.cos(i * 17), x = v2.x + r * v2.rx * Math.cos(a), z = v2.z + r * v2.rz * Math.sin(a);
    b.drum(x, -0.125, z, 0.17, 0.17, 0.02, 9, i % 3 ? 5016140 : 7315530);
    if (i % 4 === 1) {
      b.blob(x, -0.03, z, 0.1, 0.09, 0.1, 15764136, { n: 6 });
    }
  }
}
function furniture(b, s) {
  const { x, z, kind } = s;
  if (kind === "lamp") {
    const side = Math.sign(s.v), [ex, , ez] = at(s.lane, s.u, s.v - side * 1.15, 0);
    b.at(0, 0);
    b.drum(x, 0, z, 0.15, 0.12, 0.55, 8, 8093560, { cap: false });
    b.drum(x, 0.5, z, 0.085, 0.055, 3.75, 7, 8817540, { cap: false, kind: M.metal });
    b.rod([x, 4.2, z], [(x + ex) / 2, 4.52, (z + ez) / 2], 0.04, 8817540, { kind: M.metal });
    b.rod([(x + ex) / 2, 4.52, (z + ez) / 2], [ex, 4.5, ez], 0.04, 8817540, { kind: M.metal });
    b.blob(ex, 4.47, ez, 0.24, 0.09, 0.24, 10133658, { n: 8, kind: M.metal });
    b.box(ex, 4.375, ez, 0.24, 0.03, 0.24, 16769712, { kind: M.lamp, skip: "t" });
  } else if (kind === "signal") {
    const clock = clockAt(x, z);
    b.at(x, z);
    b.drum(0, 0, 0, 0.16, 0.13, 0.4, 8, 8093560);
    b.drum(0, 0.38, 0, 0.07, 0.06, 3.2, 7, 8093560, { cap: false, kind: M.metal });
    b.box(0, 2.52, 0, 0.38, 1.16, 0.38, iron2);
    for (let q = 0; q < 4; q++) {
      b.at(x, z, q * Math.PI / 2);
      for (let i = 0; i < 3; i++) {
        const y = 2.72 + i * 0.37, col = [4185210, 16761402, 16726830][i], lens = { n: [0, 0, 1], s: [200, i, q % 2, clock] }, k = 0.115, e = k * 0.414, f = 0.197;
        b.quad([-e, y - k, f], [e, y - k, f], [e, y + k, f], [-e, y + k, f], col, M.lamp, lens);
        b.quad([e, y - k, f], [k, y - e, f], [k, y + e, f], [e, y + k, f], col, M.lamp, lens);
        b.quad([-k, y - e, f], [-e, y - k, f], [-e, y + k, f], [-k, y + e, f], col, M.lamp, lens);
        b.box(0, y + 0.12, 0.26, 0.28, 0.025, 0.15, iron2, { skip: "" });
      }
    }
    b.at(x, z);
    b.box(0, 1.15, 0.13, 0.16, 0.26, 0.08, 14266938);
  } else if (kind === "sign") {
    const { lane: l, u, v: v2 } = s, p2 = art.streets[l.road];
    b.at(0, 0);
    b.drum(x, 0, z, 0.055, 0.05, 3.35, 6, 9146774, { kind: M.metal });
    for (const q of [-1, 1]) {
      const w = 1.42, tip = (k, y) => at(l, u + k * q, v2 + 0.075 * q, y);
      b.quad(tip(-w, 2.52), tip(w, 2.52), tip(w, 3.22), tip(-w, 3.22), 16777215, M.art, { u: [p2[0], p2[1], p2[2], p2[1], p2[2], p2[3], p2[0], p2[3]], ao: 0.5 });
    }
  } else if (kind === "hydrant") {
    b.at(x, z);
    const c2 = 14725166;
    b.drum(0, 0, 0, 0.19, 0.19, 0.07, 9, c2);
    b.drum(0, 0.07, 0, 0.135, 0.125, 0.44, 9, c2, { cap: false });
    b.blob(0, 0.52, 0, 0.15, 0.13, 0.15, c2, { n: 9 });
    b.drum(0, 0.62, 0, 0.05, 0.05, 0.07, 6, 9409689, { kind: M.metal });
    b.rod([-0.24, 0.36, 0], [0.24, 0.36, 0], 0.065, 9409689, { kind: M.metal, n: 7 });
    b.rod([0, 0.33, 0], [0, 0.33, 0.22], 0.08, 9409689, { kind: M.metal, n: 7 });
  }
}
function trunk2(b, x, z, h) {
  b.at(x, z);
  b.drum(0, -0.02, 0, 0.24, 0.12, h * 0.52, 7, 8019784, { kind: M.wood, cap: false });
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + x;
    b.rod([0, h * 0.46, 0], [Math.cos(a) * h * 0.17, h * 0.72, Math.sin(a) * h * 0.17], 0.07, 8019784, { kind: M.wood });
  }
}
function flowers(b, x, z, pink2) {
  const r = dice(Math.round(x * 7 + z * 13));
  b.at(x, z, r() * 3);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26, q = 0.25 + r() * 0.35;
    b.blob(Math.cos(a) * q, 0.13, Math.sin(a) * q * 0.7, 0.3, 0.22 + 0.1 * r(), 0.28, [5210176, 7181376, 4157512][i % 3], { kind: M.leaf, n: 7 });
  }
  for (let i = 0; i < 12; i++) {
    const a = r() * 6.28, q = r() * 0.62;
    b.blob(Math.cos(a) * q, 0.28 + r() * 0.12, Math.sin(a) * q * 0.7, 0.065, 0.055, 0.065, pink2 ? [15753354, 16754880, 16777215][i % 3] : [16758062, 16742958, 16773296][i % 3], { n: 5 });
  }
}
function poleTop(b, p2, list, wires) {
  const h = 7.6;
  b.at(p2.x, p2.z, p2.turn);
  if (!wires) {
    b.drum(0, 0, 0, 0.15, 0.1, h, 7, 7231042, { kind: M.wood });
    b.box(0, h - 0.62, 0, 2.1, 0.12, 0.12, 7231042, { skip: "" });
    b.box(0, h - 1.35, 0, 1.5, 0.1, 0.1, 7231042, { skip: "" });
    for (const q2 of [-0.95, -0.35, 0.95]) b.drum(q2, h - 0.5, 0, 0.05, 0.035, 0.16, 6, 10467240);
    if (p2.next % 3 === 0) {
      b.drum(0.34, h - 2.35, 0, 0.22, 0.22, 0.75, 9, 10133925, { kind: M.metal });
      b.box(0.17, h - 2.1, 0, 0.2, 0.08, 0.08, steel);
    }
    return;
  }
  const q = list[p2.next];
  if (!q) return;
  b.at(0, 0);
  const c2 = Math.cos(p2.turn), s = Math.sin(p2.turn), d = Math.cos(q.turn), e = Math.sin(q.turn);
  for (const [o2, y, sag, r] of [[-0.95, h - 0.36, 0.34, 0.014], [-0.35, h - 0.36, 0.38, 0.014], [0.95, h - 0.36, 0.32, 0.014], [-0.6, h - 1.25, 0.5, 0.03], [0.5, h - 1.75, 0.55, 0.022]]) {
    let a = [p2.x + c2 * o2, y, p2.z - s * o2];
    const n = 5;
    for (let i = 1; i <= n; i++) {
      const t = i / n, k = [p2.x + c2 * o2 + (q.x + d * o2 - p2.x - c2 * o2) * t, y - sag * 4 * t * (1 - t), p2.z - s * o2 + (q.z - e * o2 - p2.z + s * o2) * t];
      b.rod(a, k, r, 1776671, { n: 3 });
      a = k;
    }
  }
}
function yard(b, l, open) {
  const r = dice(l.seed * 11 + 5), w = l.w / 2, d = l.d / 2, c2 = Math.cos(l.turn), s = Math.sin(l.turn), out = (u, v2) => [l.x + u * c2 + v2 * s, l.z - u * s + v2 * c2], free = (u, v2, q) => {
    const [x, z] = out(u, v2);
    return open(x, z, q);
  };
  b.at(l.x, l.z, l.turn);
  if (l.kind === "house") {
    let far = 0;
    for (let v2 = d; v2 < d + 7; v2 += 0.3) {
      const [x, z] = out(0, v2);
      if (streetDistance(x, z) < 1.95) break;
      far = v2 - d;
    }
    if (far > 6.5) far = 1.6;
    flat(b, [-0.55, 0.012, d + far + 0.25], [0.55, 0.012, d + far + 0.25], [0.55, 0.012, d], [-0.55, 0.012, d], 13024427, 0);
    const green = [4156213, 5603900, 7311178, 8219290][l.seed % 4], hedge = l.seed % 5 < 2;
    for (let i = 0; i < 7; i++) {
      const u = -w + 0.5 + (2 * w - 1) * i / 6;
      if (Math.abs(u) < 0.9 || r() < 0.25) continue;
      const k = 0.3 + r() * 0.22;
      b.blob(u, k * 0.6, d + 0.42 + r() * 0.12, k, k * 0.95, k, r() < 0.2 ? 12077178 : green, { kind: M.leaf, n: 8 });
    }
    if (far > 1.3 && hedge) for (const e of [-1, 1]) {
      const x0 = e * 0.95, x1 = e * (w + 0.3);
      if (free((x0 + x1) / 2, d + far, 0.3)) b.box((x0 + x1) / 2, 0, d + far - 0.12, Math.abs(x1 - x0), 0.62, 0.44, green, { kind: M.leaf });
    }
    else if (far > 1.3 && l.seed % 5 < 4) for (const e of [-1, 1]) {
      const n = Math.floor((w - 0.7) / 0.24), col = l.seed % 2 ? 15854816 : 8018498;
      for (let i = 0; i <= n; i++) {
        const u = e * (0.85 + i * 0.24);
        b.box(u, 0, d + far - 0.1, 0.1, 0.66 + (l.seed % 2 ? 0.04 * Math.sin(i * 2) : 0), 0.03, col, { skip: "b" });
      }
      for (const y of [0.2, 0.5]) b.box(e * (0.85 + n * 0.12), y, d + far - 0.13, n * 0.24, 0.06, 0.03, col, { skip: "" });
    }
    if (far > 1.2) {
      b.box(0.95, 0, d + far + 0.05, 0.07, 0.86, 0.07, 7162678);
      b.box(0.95, 0.86, d + far + 0.05, 0.18, 0.16, 0.36, [2850749, 13189172, 3882822][l.seed % 3], { kind: M.metal });
    }
  }
  const back = (q) => free(q * (w + 0.55), -d * 0.4, 0.35);
  for (const q of [-1, 1]) if (back(q) && r() < 0.6) {
    const cols = [3095365, 3107647, 2842528];
    for (let i = 0; i < (l.kind === "house" ? 2 : 3); i++) {
      const z = -d * 0.4 + i * 0.62;
      b.box(q * (w + 0.38), 0.06, z, 0.5, 0.82, 0.5, cols[i], { skip: "b" });
      b.box(q * (w + 0.38), 0.88, z, 0.54, 0.06, 0.56, cols[i]);
    }
    break;
  }
  if (l.kind === "shop" || l.kind === "loft") {
    for (const q of [-1, 1]) if (free(q * (w + 1), -d + 1.2, 0.6) && r() < 0.5) {
      b.box(q * (w + 0.72), 0.12, -d + 1.2, 1.15, 1.05, 1.9, [3103304, 3820643, 7028527][l.seed % 3]);
      b.box(q * (w + 0.72), 1.17, -d + 1.2, 1.2, 0.07, 1.95, 2303531);
      break;
    }
  }
}
function edges(b) {
  for (const p2 of places) {
    b.at(p2.x, p2.z);
    if (p2.id === "hollywood") for (let i = 0; i < 9; i++) {
      const x = -5.6 + i * 1.4, star = (a, k) => [x + Math.sin(a * Math.PI / 5) * k, 0.03, 5.75 - Math.cos(a * Math.PI / 5) * k];
      b.quad([x - 0.62, 0.018, 6.6], [x + 0.62, 0.018, 6.6], [x + 0.62, 0.018, 4.9], [x - 0.62, 0.018, 4.9], 2761776, M.metal, { n: [0, 1, 0] });
      for (let j = 0; j < 10; j++) {
        const k = j % 2 ? 0.24 : 0.5, q = j % 2 ? 0.5 : 0.24;
        b.tri([x, 0.03, 5.75], star(j + 1, q), star(j, k), 15768224, 0);
      }
      b.drum(x, 0.03, 5.75, 0.11, 0.11, 0.012, 8, 14856508, { kind: M.metal });
    }
    if (p2.id === "echo" || p2.id === "lake") for (let i = 0; i < 30; i++) {
      const x = -6.2 + i * 0.43;
      b.box(x, -0.02, 5.75, 0.4, 0.05, 2.4, i % 3 ? 10122064 : 9135686, { kind: M.wood });
    }
    if (p2.id === "station" || p2.id === "griffith" || p2.id === "downtown") for (let i = 0; i < 9; i++) {
      const x = -5.6 + i * 1.4, c2 = i % 2 ? 12080442 : 3112838;
      b.quad([x, 0.02, 6.35], [x + 0.42, 0.02, 5.75], [x, 0.02, 5.15], [x - 0.42, 0.02, 5.75], c2, 0, { n: [0, 1, 0] });
    }
    if (p2.id === "shop") {
      const q = garageCurb, x = q.x - p2.x, z = q.z - p2.z;
      for (const e of [-1, 1]) {
        flat(b, [x - 3, 0.02, z + e * 1.55 + 0.05], [x + 3, 0.02, z + e * 1.55 + 0.05], [x + 3, 0.02, z + e * 1.55 - 0.05], [x - 3, 0.02, z + e * 1.55 - 0.05], white2);
        flat(b, [x + e * 3 - 0.05, 0.02, z + 1.55], [x + e * 3 + 0.05, 0.02, z + 1.55], [x + e * 3 + 0.05, 0.02, z - 1.55], [x + e * 3 - 0.05, 0.02, z - 1.55], white2);
      }
      for (let i = 0; i < 6; i++) flat(b, [-1.2 + i * 0.42, 0.02, 6.9], [-0.95 + i * 0.42, 0.02, 6.9], [-0.7 + i * 0.42, 0.02, 6.45], [-0.95 + i * 0.42, 0.02, 6.45], yellow);
    }
  }
}

// app/games/day-shift/town/index.ts
var EDGE2 = 44;
var CELL = 26;
var REACH = 58;
function beyond(b, far) {
  const r = dice(77), rim2 = (a, m) => {
    const c2 = Math.cos(a), s = Math.sin(a), k = Math.pow(c2 ** 8 + s ** 8, -1 / 8);
    return [(HALF_W + m) * c2 * k, (HALF_H + m) * s * k];
  };
  far.at(0, 0);
  for (let layer = 0; layer < 3; layer++) {
    const n = 72, out = EDGE2 + 20 + (2 - layer) * 36, top = [], mid = [], foot = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + layer * 0.04, north = Math.max(0, -Math.sin(a)), h = 5 + (2 - layer) * 5 + north * (17 + (2 - layer) * 13) + Math.sin(a * 5 + layer) * 3.5 + Math.cos(a * 13) * 3 + r() * 4, [x, z] = rim2(a, out + 10), [u, v2] = rim2(a, out - 6), [p2, q] = rim2(a, out - 30);
      top.push([x, h, z]);
      mid.push([u, h * (0.42 + 0.16 * r()), v2]);
      foot.push([p2, -1.5, q]);
    }
    const c2 = [9077864, 8356441, 7633231][layer], soft2 = (p2) => {
      const l = Math.hypot(p2[0], p2[2]);
      return [-p2[0] / l * 0.62, 0.78, -p2[2] / l * 0.62];
    };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      far.quad(foot[i], foot[j], mid[j], mid[i], c2, M.hill, { n: soft2(foot[i]) });
      far.quad(mid[i], mid[j], top[j], top[i], c2, M.hill, { n: soft2(mid[i]) });
    }
  }
  const [sx, sz] = fromLatLng(34.1341, -118.3215), g = { H: "101101111101101", O: "111101101101111", L: "100100100100111", Y: "101101010010010", W: "1000110001101011010101010", D: "110101101101110" };
  for (let i = 0; i < 5; i++) far.blob(sx + (i - 2) * 15, -2, sz - 17 + Math.abs(i - 2) * 2.5, 19, 24 - Math.abs(i - 2) * 3.4 + r() * 2, 13, [9144165, 8356441][i % 2], { kind: M.hill, n: 11 });
  let left = sx - 17.1;
  for (const letter of "HOLLYWOOD") {
    const cells = g[letter], w = cells.length / 5;
    for (let j = 0; j < cells.length; j++) if (cells[j] === "1") {
      const x = left + j % w * 0.92, y = 17.4 + (4 - Math.floor(j / w)) * 1.12 - Math.abs(x - sx) * 0.09;
      far.box(x, y, sz - 4.4 - (x - sx) ** 2 * 0.012, 0.93, 1.13, 0.3, 16777215);
    }
    left += 0.92 * (w + 1);
  }
  for (const dx of [-4, 3]) {
    far.rod([sx + dx, 22, sz - 17], [sx + dx, 36 + dx, sz - 17], 0.28, 13219758, { n: 4 });
    far.rod([sx + dx, 36 + dx, sz - 17], [sx + dx, 41 + dx, sz - 17], 0.12, 14178122, { n: 4 });
  }
  const hall = byId.downtown, ends = roads.flatMap((q) => [[q.points[0], q.points[1]], [q.points[q.points.length - 1], q.points[q.points.length - 2]]]).filter(([p2]) => Math.abs(p2[0]) > HALF_W - 8 || Math.abs(p2[1]) > HALF_H - 8);
  for (let j = 0; j < 250; j++) {
    const e = j % 4, f = (Math.floor(j / 4) + r() * 0.6) / 62 * 2 - 1, m = 7 + r() * (EDGE2 - 14), x = e % 2 ? f * HALF_W * 1.05 : (e === 0 ? -1 : 1) * (HALF_W + m), z = e % 2 ? (e === 1 ? -1 : 1) * (HALF_H + m) : f * HALF_H * 1.05;
    if (e === 1 && x < 60 && x > -150) continue;
    const w = 5.5 + r() * 5, d = 5 + r() * 5;
    if (ends.some(([p3, q]) => {
      const l = Math.hypot(p3[0] - q[0], p3[1] - q[1]);
      return segment(x, z, [p3[0], p3[1]], [p3[0] + (p3[0] - q[0]) / l * 80, p3[1] + (p3[1] - q[1]) / l * 80]) < w * 0.8 + 5;
    })) continue;
    if ([0, river.length - 1].some((i) => Math.hypot(river[i][0] - x, river[i][1] - z) < EDGE2 && Math.abs(river[i][0] - x) < 14)) continue;
    const near = Math.max(0, 1 - Math.hypot(x - hall.x, z - hall.z) / 105), h = 3.2 + r() * 5 + near * near * (10 + r() * 44), tall = h > 11, y1 = h;
    far.at(x, z, Math.floor(r() * 4) * Math.PI / 2);
    const c2 = tall ? [4874093, 599e4, 8088154, 12168602][j % 4] : [15326404, 14266508, 13209462, 12174516, 15126428][j % 5], p2 = (n) => [tall ? j % 4 === 3 ? W.ribbon : W.tower : h > 6 ? W.sash : j % 3 ? W.sash : 0, Math.max(2, Math.round(n / (tall ? 1.6 : 2.4))), Math.max(1, Math.round(h / (tall ? 1.7 : 2.7))), S.stucco], s = Math.floor(r() * 250);
    wall(far, -w / 2, d / 2, w / 2, d / 2, 0, y1, c2, p2(w), s);
    wall(far, w / 2, d / 2, w / 2, -d / 2, 0, y1, c2, p2(d), s + 3);
    wall(far, w / 2, -d / 2, -w / 2, -d / 2, 0, y1, c2, p2(w), s + 5);
    wall(far, -w / 2, -d / 2, -w / 2, d / 2, 0, y1, c2, p2(d), s + 7);
    far.box(0, y1 - 0.02, 0, w, 0.06, d, 12169378, { skip: "b", topKind: M.flat });
    if (tall) far.box(0, y1, 0, w * 0.5, 1.4, d * 0.5, 9410459);
  }
  void b;
}
function billboard(b, l, n) {
  b.at(l.x, l.z, l.turn);
  const y = l.h + 0.1, w = 5.6, z = 0.2;
  for (const q of [-1, 1]) {
    b.rod([q * 1.7, l.h - 0.4, z], [q * 1.7, y + 1.2, z], 0.09, 4869973);
    b.rod([q * 1.7, l.h - 0.2, z - 1.1], [q * 1.7, y + 2.6, z - 0.1], 0.06, 4869973);
  }
  b.box(0, y + 0.9, z, w + 0.24, w / 2 + 0.24, 0.22, 2830132, { skip: "" });
  const p2 = art.boards[n % 4];
  board3(b, [-w / 2, y + 1.02, z + 0.13], [w / 2, y + 1.02, z + 0.13], [w / 2, y + 1.02 + w / 2, z + 0.13], [-w / 2, y + 1.02 + w / 2, z + 0.13], p2);
  b.box(0, y + 0.8, z + 0.45, w + 0.2, 0.06, 0.7, 4869973, { skip: "" });
  for (const q of [-1.6, 0, 1.6]) b.box(q, y + 0.9, z + 0.95, 0.2, 0.1, 0.2, 16770740, { kind: M.lamp });
}
function streets(scene, r) {
  var _a, _b;
  const group = new Group();
  group.name = "Los Angeles streets";
  const skin = townSkin();
  (_a = shared.uGrain).value ?? (_a.value = grain());
  (_b = shared.uArt).value ?? (_b.value = paintArt());
  const yards = town.map((l) => ({ x: l.x, z: l.z, w: l.w, d: l.d, turn: l.turn, wall: true, lawn: l.kind === "house" ? 1 : l.kind === "flats" ? 0.72 : 0 }));
  plan(r, yards);
  const glows = [];
  for (const q of skateSolids()) if (q.kind === "lamp") {
    const [x, , z] = at(q.lane, q.u, q.v - Math.sign(q.v) * 1.15, 0);
    glows.push({ x, z, r: 9.5, c: 16758629 });
  }
  for (const l of town) if (l.kind === "shop" || l.kind === "loft") {
    const k = l.d / 2 + 1.4;
    glows.push({ x: l.x + Math.sin(l.turn) * k, z: l.z + Math.cos(l.turn) * k, r: l.w * 0.62 + 2.4, c: [16764820, 16748456, 8837631, 16767392, 16754268][l.seed % 5] });
  }
  for (const q of places) glows.push({ x: q.x, z: q.z + 6.4, r: 12, c: 16761466 }, { x: q.x - 4, z: q.z + 6, r: 6, c: 16747162 }, { x: q.x + 4, z: q.z + 6, r: 6, c: 9427199 });
  lamps2(r, glows);
  const batches = /* @__PURE__ */ new Map(), pick = (x, z) => {
    const k = Math.floor((x + HALF_W) / 92) * 16 + Math.floor((z + HALF_H) / 78);
    let b = batches.get(k);
    if (!b) batches.set(k, b = new Mason());
    return b;
  };
  const earth2 = new Mason(), ground = new Mason();
  earth2.at(0, 0);
  const gx = HALF_W + EDGE2, gz = HALF_H + EDGE2, nx = 16, nz = 14;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x0 = -gx + 2 * gx * i / nx, x1 = x0 + 2 * gx / nx, z0 = -gz + 2 * gz * j / nz, z1 = z0 + 2 * gz / nz;
    earth2.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], 16777215, M.land);
    earth2.quad([x0, -DIP, z1], [x1, -DIP, z1], [x1, -DIP, z0], [x0, -DIP, z0], 16777215, M.road);
  }
  const far = new Mason();
  beyond(ground, far);
  far.at(0, 0);
  far.quad([-420, -1.9, 380], [420, -1.9, 380], [420, -1.9, -380], [-420, -1.9, -380], 11049072, M.flat);
  for (const l of town) raise(l, pick(l.x, l.z));
  markings(pick);
  riverbed(ground);
  ponds(ground);
  edges(ground);
  for (const s of skateSolids()) if (s.kind !== "palm" && s.kind !== "tree" && s.kind !== "hydrant") furniture(pick(s.x, s.z), s);
  const trees = skateSolids().filter((s) => s.kind === "palm" || s.kind === "tree").map((s, i) => s.kind === "palm" && i * 7919 % 10 > 2 ? { x: s.x, z: s.z, h: s.height * 1.28 + (i % 7 === 0 ? 2.4 : 0), kind: "palm", seed: i } : { x: s.x, z: s.z, h: s.kind === "palm" ? 4.4 + i % 5 * 0.4 : s.height * 1.12, kind: "tree", seed: i });
  for (const t of trees) if (t.kind === "tree") trunk2(pick(t.x, t.z), t.x, t.z, t.h);
  for (const p2 of poles) poleTop(pick(p2.x, p2.z), p2, poles, false);
  const signs2 = town.filter((l) => l.kind === "shop" && l.busy && l.w > 6.5 && l.h < 5.4).filter((_, i) => i % 5 === 0);
  signs2.forEach((l, i) => billboard(pick(l.x, l.z), l, i));
  for (const c2 of parked) carBody(pick(c2.x, c2.z).at(c2.x, c2.z, c2.turn), c2.seed, true);
  let mural = 0;
  for (const l of town) if (l.kind === "shop" && l.h >= 3.6 && l.d > 7 && l.seed % 3 === 0) {
    const b = pick(l.x, l.z).at(l.x, l.z, l.turn), q = l.seed % 2 ? 1 : -1, x = q * (l.w / 2 + 0.02), h = Math.min(l.h - 0.5, 4.2), w = h * 4 / 3, p2 = art.murals[mural++ % 4], z = q * w / 2;
    board3(b, [x, 0.35, z], [x, 0.35, -z], [x, 0.35 + h - 0.4, -z], [x, 0.35 + h - 0.4, z], p2, 0.25);
  }
  const solid2 = (b, name) => {
    const m = b.mesh(skin, name);
    m.receiveShadow = true;
    m.layers.enable(1);
    group.add(m);
    return m;
  };
  for (const [k, b] of batches) if (!b.empty) solid2(b, "Block " + k);
  const base = ground.mesh(skin, "River, lakes and doorsteps"), floor2 = earth2.mesh(groundSkin(), "Ground");
  for (const m of [base, floor2]) {
    m.receiveShadow = true;
    group.add(m);
  }
  floor2.renderOrder = 2;
  const rest = far.mesh(skin, "Hills and skyline");
  group.add(rest);
  const plants = new Plants(trees);
  group.add(plants.group);
  const inside = (l, x, z, e) => {
    const c2 = Math.cos(l.turn), s = Math.sin(l.turn), dx = x - l.x, dz = z - l.z;
    return Math.abs(dx * c2 - dz * s) < l.w / 2 + e && Math.abs(dx * s + dz * c2) < l.d / 2 + e;
  };
  const turf = new Turf((x, z) => {
    if (streetDistance(x, z) < 2) return false;
    if (lakes.some((l) => ((x - l.x) / (l.rx + 0.5)) ** 2 + ((z - l.z) / (l.rz + 0.5)) ** 2 < 1) || places.some((q) => Math.abs(q.x - x) < 6.4 && Math.abs(q.z - z) < 5.2)) return false;
    if (parks.some((q) => ((x - q.x) / (q.rx - 0.3)) ** 2 + ((z - q.z) / (q.rz - 0.3)) ** 2 < 1)) return true;
    return town.some((l) => Math.abs(l.x - x) < 14 && Math.abs(l.z - z) < 14 && l.kind === "house" && inside(l, x, z, 1.7) && !inside(l, x, z, 0.1));
  });
  group.add(turf.mesh);
  group.add(sky());
  scene.add(group);
  const phone = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, shade = new Shade(r, Math.min(r.capabilities.maxTextureSize, phone ? 3072 : 4096));
  const casters = () => {
    plants.all();
    shade.bake(group);
    plants.look(1e8, 1e8);
  };
  group.updateMatrixWorld(true);
  const cells = /* @__PURE__ */ new Map(), cell = (x, z) => {
    const i = Math.floor((x + HALF_W) / CELL), j = Math.floor((z + HALF_H) / CELL), k = i * 64 + j;
    let c2 = cells.get(k);
    if (!c2) cells.set(k, c2 = { sites: [], solids: [], beds: [], poles: [], slabs: [], mesh: null, x: (i + 0.5) * CELL - HALF_W, z: (j + 0.5) * CELL - HALF_H });
    return c2;
  };
  for (const l of town) cell(l.x, l.z).sites.push(l);
  for (const s of skateSolids()) if (s.kind === "hydrant") cell(s.x, s.z).solids.push(s);
  for (const f of flowerBeds) if (clear(f.x, f.z, 0.6)) cell(f.x, f.z).beds.push(f);
  poles.forEach((p2, i) => cell(p2.x, p2.z).poles.push(i));
  for (const l of streetLines) for (const side of [-1, 1]) for (let u = 0.8; u < l.len; u += 1.62) {
    const [x, , z] = at(l, u, side * (l.half + 1), 0);
    if (streetDistance(x, z, l.road) < 1.05) continue;
    cell(x, z).slabs.push([x, z, -l.dz, l.dx, side]);
  }
  const make = (c2) => {
    const b = new Mason();
    for (const l of c2.sites) {
      finish(l, b);
      yard(b, l, (x, z, q) => clear(x, z, q));
    }
    for (const s of c2.solids) furniture(b, s);
    for (const f of c2.beds) flowers(b, f.x, f.z, f.pink);
    for (const i of c2.poles) poleTop(b, poles[i], poles, true);
    b.at(0, 0);
    for (const [x, z, dx, dz] of c2.slabs) {
      const a = 0.8, w = 0.011;
      b.quad([x - dx * a + dz * w, 4e-3, z - dz * a - dx * w], [x - dx * a - dz * w, 4e-3, z - dz * a + dx * w], [x + dx * a - dz * w, 4e-3, z + dz * a + dx * w], [x + dx * a + dz * w, 4e-3, z + dz * a - dx * w], 7300956, 0, { n: [0, 1, 0] });
    }
    if (b.empty) return new Mesh();
    const m = b.mesh(skin, "Close up");
    m.receiveShadow = true;
    group.add(m);
    m.updateMatrixWorld(true);
    return m;
  };
  const near = (x, z, all = false) => {
    let best = null, d = REACH;
    for (const c2 of cells.values()) {
      const q = Math.hypot(c2.x - x, c2.z - z);
      if (c2.mesh && q > REACH * 1.6) {
        c2.mesh.removeFromParent();
        c2.mesh.geometry.dispose();
        c2.mesh = null;
      } else if (!c2.mesh && q < (all ? REACH : d)) {
        if (all) c2.mesh = make(c2);
        else {
          best = c2;
          d = q;
        }
      }
    }
    if (best) best.mesh = make(best);
  };
  let first = true;
  const still = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  return {
    group,
    /** Call every frame with where the player is. */
    step(x, z, t) {
      if (first) {
        casters();
        first = false;
        near(x, z, true);
      } else near(x, z);
      plants.look(x, z);
      turf.look(x, z);
      shared.uFocus.value.set(x, 1.25, z);
      shared.uTime.value = still ? 0 : t;
      shared.uTown.value = 1;
    }
  };
}

// app/games/day-shift/nightLights.ts
var color = {
  street: 12034740,
  sky: 4403295,
  horizon: 15570854,
  glow: 16752998,
  moon: 16773071,
  window: 16763511,
  bright: 16773282,
  ice: 7987199,
  pink: 16734097,
  mint: 6225871,
  metal: 4014174,
  indigo: 8943034
};
var palette = [color.bright, color.pink, color.mint, color.ice, color.window];
function nightLights(scene) {
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const party = new Group();
  party.name = "City lights";
  party.visible = false;
  const lights2 = [], rgb = [], kinds2 = [], leads = [];
  function lamp(x, y, z, radius, tint2, kind = 0, phase = 0) {
    lights2.push(x, y, z, radius);
    rgb.push((tint2 >> 16) / 255, (tint2 >> 8 & 255) / 255, (tint2 & 255) / 255);
    kinds2.push(kind, phase);
  }
  const focus = new Vector2();
  for (const q of skateSolids()) if (q.kind === "lamp") {
    const [x, , z] = at(q.lane, q.u, q.v - Math.sign(q.v) * 1.15, 0);
    lamp(x, 4.36, z, 1.5, color.window);
  }
  for (const site of places) {
    const z = site.z + 5.38;
    for (const d of [-1, 1]) {
      const x = site.x + d * 5.29;
      leads.push(x, 0.02, z, x, 4.28, z);
      lamp(x, 4.28, z, 0.65, color.window);
    }
    let px = site.x - 5.29, py = 4.28;
    for (let i = 1; i <= 18; i++) {
      const t = i / 18, x = site.x + (t - 0.5) * 10.58, y = 4.28 - 3.29 * t * (1 - t);
      leads.push(px, py, z, x, y, z);
      if (i < 18) {
        leads.push(x, y, z, x, y - 0.115, z);
        lamp(x, y - 0.125, z, 0.44, palette[i % palette.length], 0, i * 0.48);
      }
      px = x;
      py = y;
    }
    lamp(site.x, 0.053, z, 3.9, color.glow, 1);
  }
  const wire = new BufferGeometry();
  wire.setAttribute("position", new Float32BufferAttribute(leads, 3));
  const cable = new LineBasicMaterial({ color: color.metal });
  cable.onBeforeCompile = (shader) => {
    shader.uniforms.focus = { value: focus };
    shader.vertexShader = "varying vec3 wirePoint;\n" + shader.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      wirePoint=position;
    `);
    shader.fragmentShader = "varying vec3 wirePoint; uniform vec2 focus;\n" + shader.fragmentShader.replace("#include <clipping_planes_fragment>", `
      #include <clipping_planes_fragment>
      vec3 target=vec3(focus.x,1.2,focus.y);
      vec3 eye=cameraPosition-target;
      float t=clamp(dot(wirePoint-target,eye)/max(.01,dot(eye,eye)),0.,1.);
      if(length(wirePoint-target-eye*t)<1.67)discard;
    `);
  };
  party.add(new LineSegments(wire, cable));
  if (!reduced) {
    const hall = byId.downtown;
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4;
      const x = hall.x + Math.cos(angle) * (i < 2 ? 8.4 : 11);
      const y = i === 4 ? 21 : 4 + i * 0.78;
      const z = hall.z + (i === 4 ? -1 : Math.sin(angle) * 2.26 + 2.5);
      for (let j = 0; j < 40; j++) lamp(x, y, z, 0.26, palette[i], 2 + j, i * 0.3);
    }
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("lamp", new InstancedBufferAttribute(new Float32Array(lights2), 4));
  g.setAttribute("shade", new InstancedBufferAttribute(new Float32Array(rgb), 3));
  g.setAttribute("kind", new InstancedBufferAttribute(new Float32Array(kinds2), 2));
  g.instanceCount = lights2.length / 4;
  const mat = new ShaderMaterial({
    uniforms: { clock: { value: 0 }, reach: { value: 1 }, focus: { value: focus }, salute: { value: 1 } },
    side: DoubleSide,
    forceSinglePass: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    vertexShader: `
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
    fragmentShader: `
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
    `
  });
  const mesh = new Mesh(g, mat);
  mesh.frustumCulled = false;
  party.add(mesh);
  scene.add(party);
  return (t, enabled, finale = true, reach = 1, x = 0, z = 0) => {
    focus.set(x, z);
    mat.uniforms.reach.value = reach;
    mat.uniforms.salute.value = finale ? 1 : 0;
    if (party.visible !== enabled) {
      party.visible = enabled;
    }
    if (enabled && !reduced) mat.uniforms.clock.value = t;
  };
}

// app/games/day-shift/landmarks.ts
var p = {
  plaster: 16770493,
  ivory: 16774359,
  sandstone: 15052935,
  shade: 11764857,
  concrete: 10132139,
  saffron: 16756018,
  brass: 16764508,
  bulb: 16775342,
  orange: 15624493,
  chili: 14235715,
  brick: 11947070,
  tile: 14708037,
  rose: 16738202,
  wood: 10048573,
  timber: 6897208,
  green: 3119475,
  cactus: 3241828,
  lime: 9749847,
  pine: 1140061,
  patina: 3577236,
  foam: 11007461,
  lagoon: 3917764,
  water: 2589599,
  cobalt: 2380963,
  blue: 2850749,
  glass: 2576487,
  sky: 7392489,
  metal: 6713741,
  night: 2106435,
  ink: 1578540,
  plum: 6827609,
  velvet: 9708354,
  violet: 8475823,
  brown: 5911613
};
var made2 = /* @__PURE__ */ new Map([[p.glass, M.glass], [p.water, M.glass], [p.metal, M.metal], [p.brass, M.metal], [p.bulb, M.lamp], [p.wood, M.wood], [p.timber, M.wood], [p.tile, M.plain], [p.green, M.leaf], [p.lime, M.leaf]]);
var tau = Math.PI * 2;
var half2 = Math.PI / 2;
var css = (n) => "#" + n.toString(16).padStart(6, "0");
var sides2 = [-1, 1];
function lettering2(c2, text, x, y, w, h, color2, font = "Arial", italic = false) {
  c2.font = (italic ? "italic " : "") + "900 " + h + "px " + font + ", sans-serif";
  c2.fillStyle = css(color2);
  c2.textAlign = "center";
  c2.textBaseline = "middle";
  c2.save();
  c2.translate(x, y);
  c2.scale(w / Math.max(1, c2.measureText(text).width), 1);
  c2.fillText(text, 0, 0);
  c2.restore();
}
function badge2(c2, x, y, size, color2) {
  c2.fillStyle = css(color2);
  c2.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = tau * k / 10 - half2, r = (k % 2 ? 0.43 : 1) * size;
    c2.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  c2.closePath();
  c2.fill();
}
function label(title, sub, background, text, accent, italic = false) {
  return (c2, w, h) => {
    c2.fillStyle = css(background);
    c2.fillRect(0, 0, w, h);
    c2.lineWidth = h * 0.034;
    c2.strokeStyle = css(accent);
    c2.strokeRect(h * 0.09, h * 0.09, w - h * 0.18, h * 0.82);
    if (sub) {
      lettering2(c2, title, w * 0.5, h * 0.39, w * 0.84, h * 0.51, text, "Arial", italic);
      lettering2(c2, sub, w * 0.5, h * 0.738, w * 0.59, h * 0.196, accent);
      badge2(c2, 0.11 * w, 0.73 * h, 0.081 * h, accent);
      badge2(c2, 0.89 * w, 0.73 * h, 0.081 * h, accent);
    } else lettering2(c2, title, w * 0.5, h * 0.537, w * 0.864, h * 0.696, text, "Arial", italic);
  };
}
var Atlas = class {
  constructor() {
    this.next = 0;
    const board2 = document.createElement("canvas");
    board2.width = board2.height = 2048;
    this.c = board2.getContext("2d");
    const map2 = new CanvasTexture(board2);
    map2.colorSpace = SRGBColorSpace;
    map2.anisotropy = 4;
    this.material = new MeshBasicMaterial({ map: map2, alphaTest: 0.45, side: DoubleSide, toneMapped: false });
  }
  print(w, h, art2) {
    const n = this.next++, u = n % 4 * 512, v2 = Math.floor(n / 4) * 256;
    if (v2 >= 2048) throw new Error("Landmark art atlas is full");
    const c2 = this.c, height = 256, width = height * w / h;
    c2.save();
    c2.translate(u + 3, v2 + 3);
    c2.scale(506 / width, 250 / height);
    c2.beginPath();
    c2.rect(0, 0, width, height);
    c2.clip();
    art2(c2, width, height);
    c2.restore();
    const a = (u + 4) / 2048, b = (u + 508) / 2048, top = 1 - (v2 + 4) / 2048, bottom = 1 - (v2 + 252) / 2048;
    return [a, bottom, b, bottom, b, top, a, top];
  }
};
var cube = new BoxGeometry();
var corners = cube.getAttribute("position");
var faces = cube.getAttribute("normal");
var paletteColor = new Color();
var Lot = class {
  constructor(atlas) {
    this.atlas = atlas;
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.indices = [];
    this.signs = [];
    this.uv = [];
    this.quads = [];
  }
  add(g, color2, x, y, z) {
    const n = this.positions.length / 3;
    const pos2 = g.getAttribute("position"), normals = g.getAttribute("normal");
    const c2 = new Color(color2);
    for (let i = 0; i < pos2.count; i++) {
      this.positions.push(x + pos2.getX(i), y + pos2.getY(i), z + pos2.getZ(i));
      this.normals.push(normals.getX(i), normals.getY(i), normals.getZ(i));
      this.colors.push(c2.r, c2.g, c2.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.indices.push(n + g.index.getX(i));
    else for (let i = 0; i < pos2.count; i++) this.indices.push(n + i);
    g.dispose();
  }
  box(c2, x, y, z, w, h, d, roll = 0, pitch = 0, yaw = 0) {
    if (!(roll || pitch || yaw)) {
      const offset = this.positions.length / 3, tint2 = paletteColor.setHex(c2);
      for (let i = 0; i < corners.count; i++) {
        this.positions.push(x + w * corners.getX(i), y + h * corners.getY(i), z + d * corners.getZ(i));
        this.normals.push(faces.getX(i), faces.getY(i), faces.getZ(i));
        this.colors.push(tint2.r, tint2.g, tint2.b);
      }
      for (let i = 0; i < cube.index.count; i++) this.indices.push(offset + cube.index.getX(i));
      return;
    }
    const g = new BoxGeometry(w, h, d);
    if (roll) g.rotateZ(roll);
    if (pitch) g.rotateX(pitch);
    if (yaw) g.rotateY(yaw);
    this.add(g, c2, x, y, z);
  }
  cylinder(c2, x, y, z, r, h, top = r, axis2 = "y", n = 12) {
    const g = new CylinderGeometry(top, r, h, n);
    if (axis2 === "x") g.rotateZ(half2);
    if (axis2 === "z") g.rotateX(half2);
    this.add(g, c2, x, y, z);
  }
  oval(c2, x, y, z, rx, ry, rz) {
    this.add(new SphereGeometry(1, 12, 8).scale(rx, ry, rz), c2, x, y, z);
  }
  tube(c2, a, b, r) {
    const v2 = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), v2.clone().normalize());
    const g = new CylinderGeometry(r, r, v2.length(), 7).applyQuaternion(q);
    this.add(g, c2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  sign(x, y, z, w, h, art2, yaw = 0) {
    const n = this.signs.length / 3, dx = Math.cos(yaw) * w / 2, dz = -Math.sin(yaw) * w / 2;
    this.signs.push(x - dx, y - h / 2, z - dz, x + dx, y - h / 2, z + dz, x + dx, y + h / 2, z + dz, x - dx, y + h / 2, z - dz);
    this.quads.push(n, n + 1, n + 2, n, n + 2, n + 3);
    this.uv.push(...this.atlas.print(w, h, art2));
  }
  arch(x, y, z, w, h, c2, trim) {
    const r = w / 2, top = y + h - r;
    this.box(c2, x, y + (h - r) / 2, z, w, h - r, 0.112);
    const arch3 = new CircleGeometry(r, 16, 0, Math.PI);
    this.add(arch3, c2, x, top, z + 0.054);
    this.add(new RingGeometry(r, r + 0.147, 16, 1, 0, Math.PI), trim, x, top, z + 0.065);
    for (const s of sides2) this.box(trim, x + s * (r + 0.067), y + (h - r) / 2, z, 0.146, h - r, 0.16);
    this.box(trim, x, top, z + 0.085, w, 0.071, 0.048);
  }
  glass(x, y, z, w, h, n, trim = p.metal) {
    this.box(trim, x, y, z, w + 0.14, h + 0.14, 0.17);
    this.box(p.glass, x, y, z + 0.097, w, h, 0.064);
    this.box(p.water, x, y + h * 0.265, z + 0.131, w, h * 0.42, 0.022);
    for (let i = 1; i < n; i++) this.box(trim, x - w / 2 + i * w / n, y, z + 0.153, 0.069, h, 0.054);
    this.box(trim, x, y + h * 0.115, z + 0.147, w, 0.064, 0.051);
  }
  canopy(x, y, z, w, n, a, b) {
    for (let i = 0; i < n; i++) {
      const dx = x - w / 2 + (i + 0.5) * w / n, c2 = i % 2 ? a : b;
      this.box(c2, dx, y, z + 0.61, w / n, 0.094, 1.394, 0, 0.311);
      this.box(c2, dx, y - 0.317, z + 1.262, w / n, 0.244, 0.089);
    }
  }
  pot(x, z, scale = 1) {
    this.cylinder(p.tile, x, 0.334 * scale, z, 0.324 * scale, 0.598 * scale, 0.447 * scale, "y", 8);
    this.cylinder(p.brick, x, 0.582 * scale, z, 0.461 * scale, 0.106 * scale, 0.461 * scale, "y", 8);
    for (let i = 0; i < 7; i++) {
      const a = i * tau / 7;
      const spire = new ConeGeometry(0.148 * scale, 0.9 * scale, 5).rotateZ(0.645).rotateY(a);
      this.add(spire, i % 2 ? p.green : p.lime, x - 0.232 * scale * Math.cos(a), 0.895 * scale, z + 0.232 * scale * Math.sin(a));
    }
  }
  finish(scene, id, x, z) {
    const place = new Group();
    place.name = "landmark-" + id;
    place.userData.place = id;
    place.position.set(x, 0, z);
    const g = new BufferGeometry(), n = this.positions.length / 3, face3 = new Uint8Array(n * 4), tone2 = new Uint8Array(n * 4), c2 = new Color();
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) face3[i * 4 + k] = Math.round(this.normals[i * 3 + k] * 127 + 128);
      const hex = c2.setRGB(this.colors[i * 3], this.colors[i * 3 + 1], this.colors[i * 3 + 2]).getHex();
      face3[i * 4 + 3] = made2.get(hex) ?? 0;
      tone2[i * 4] = (hex >> 16 & 255) * 0.9;
      tone2[i * 4 + 1] = (hex >> 8 & 255) * 0.89;
      tone2[i * 4 + 2] = (hex & 255) * 0.88;
      tone2[i * 4 + 3] = 255;
    }
    g.setAttribute("position", new Float32BufferAttribute(this.positions, 3));
    g.setAttribute("face", new BufferAttribute(face3, 4));
    g.setAttribute("tone", new BufferAttribute(tone2, 4, true));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(n * 2), 2));
    g.setAttribute("trait", new BufferAttribute(new Uint8Array(n * 4).fill(40), 4));
    g.setIndex(this.indices);
    const building = new Mesh(g, townSkin());
    building.receiveShadow = true;
    building.layers.enable(1);
    place.add(building);
    if (this.signs.length) {
      const art2 = new BufferGeometry();
      art2.setAttribute("position", new Float32BufferAttribute(this.signs, 3));
      art2.setAttribute("uv", new Float32BufferAttribute(this.uv, 2));
      art2.setIndex(this.quads);
      place.add(new Mesh(art2, this.atlas.material));
    }
    scene.add(place);
  }
};
function plaza(l, c2 = p.sandstone) {
  l.box(c2, 0, 0.063, 0, 11.97, 0.132, 8.965);
  for (let j = 0; j < 3; j++) l.box(p.plaster, 0, 0.18 + 0.104 * j, 3.89 - j * 0.37, 5.2 - j * 0.22, 0.174, 0.46);
}
function sideWindows(l, halfWidth, front, depth, y, n, h = 1.4) {
  for (const side of sides2) for (let i = 0; i < n; i++) {
    const z = front - depth * (i + 0.5) / n;
    l.box(p.glass, side * halfWidth, y, z, 0.058, h, depth * 0.63 / n);
    l.box(p.sandstone, side * halfWidth, y - h / 2, z, 0.166, 0.094, depth * 0.69 / n);
    l.box(p.water, side * (halfWidth + 0.034), y + 0.293 * h, z, 0.03, 0.311 * h, depth * 0.548 / n);
  }
}
function shop2(l) {
  l.box(p.concrete, 0, 0.071, 0, 11.97, 0.141, 8.94);
  l.box(p.plaster, 0, 2.489, -2.532, 11.46, 4.75, 3.45);
  for (const x of [-3.593, 3.733]) {
    const w = x < 0 ? 4.274 : 3.994;
    l.box(p.plaster, x, 2.489, 0.88, w, 4.75, 3.36);
    l.box(p.blue, x, 0.728, 0.882, w + 0.053, 1.221, 3.384);
  }
  l.box(p.plaster, 0, 3.942, 0.876, 11.46, 1.84, 3.37);
  l.sign(0, 3.532, -4.283, 9.215, 1.865, (c2, w, h) => {
    c2.fillStyle = "#ffffff";
    c2.fillRect(0, 0, w, h);
    drawLogo(c2, w * 0.05, h * 0.1, w * 0.9, h * 0.8);
  }, Math.PI);
  l.box(p.night, 0.14, 1.56, -0.74, 3.21, 2.95, 0.14);
  l.box(p.night, 0.14, 2.985, 0.82, 3.2, 0.089, 3.44);
  l.box(p.bulb, 0.14, 2.88, 1.78, 2.31, 0.082, 0.344);
  l.box(p.concrete, 0.14, 0.146, 0.81, 3.2, 0.07, 3.42);
  l.box(p.chili, 0.31, 0.651, 0.815, 1.94, 0.916, 0.864);
  l.box(p.ink, 0.31, 1.177, 0.815, 2.146, 0.132, 1.011);
  for (let j = 0; j < 3; j++) l.box(p.ivory, 0.31, 0.43 + j * 0.253, 1.259, 1.52, 0.041, 0.071);
  l.sign(0.11, 2.211, -0.648, 2.432, 0.658, label("TOOL ROOM", "", p.night, p.ivory, p.saffron));
  for (let j = 0; j < 6; j++) {
    l.box(j % 2 ? p.saffron : p.orange, -0.52 + j * 0.31, 1.387, 0.86, 0.225, 0.329, 0.455);
    l.box(p.concrete, 0.14, 2.427 + j * 0.097, 2.561, 3.18, 0.076, 0.086);
  }
  for (const x of [-1.48, 1.745]) {
    l.box(p.night, x, 1.581, 2.613, 0.177, 2.938, 0.186);
    for (let j = 0; j < 7; j++) l.box(p.brass, x, 0.433 + j * 0.377, 2.717, 0.174, 0.144, 0.051);
    l.cylinder(p.saffron, x, 0.49, 3.166, 0.106, 0.722);
  }
  l.box(p.night, 0, 4.933, -0.842, 11.749, 0.251, 7.091);
  l.box(p.blue, 0, 3.904, 2.629, 11.46, 1.681, 0.191);
  l.box(p.ivory, 0, 3.153, 2.764, 11.46, 0.099, 0.143);
  l.box(p.ivory, 0, 3.957, 2.735, 11.1, 1.56, 0.06);
  l.sign(0, 3.957, 2.771, 10.96, 1.45, (c2, w, h) => {
    c2.fillStyle = "#ffffff";
    c2.fillRect(0, 0, w, h);
    drawLogo(c2, w * 0.02, h * 0.1, w * 0.5, h * 0.8);
    lettering2(c2, "ELECTRICAL CONTRACTOR", 0.765 * w, 0.29 * h, 0.42 * w, 0.25 * h, 0);
    lettering2(c2, "(323) 642-8509", 0.765 * w, 0.54 * h, 0.36 * w, 0.27 * h, 2850749);
    lettering2(c2, "LICENSE 994593", 0.765 * w, 0.78 * h, 0.27 * w, 0.19 * h, 0);
  });
  for (const x of [-3.64]) {
    l.box(p.night, x, 1.521, 2.649, 3.55, 2.865, 0.23);
    l.box(p.metal, x, 1.551, 2.78, 3.244, 2.56, 0.06);
    for (let j = 0; j < 9; j++) l.box(p.concrete, x, 0.383 + j * 0.281, 2.827, 3.222, 0.056, 0.052);
    for (let j = -1; j <= 1; j++) l.box(p.glass, x + j * 0.99, 2.045, 2.879, 0.816, 0.397, 0.061);
    for (const s of sides2) l.cylinder(p.saffron, x + 1.7 * s, 0.496, 3.207, 0.112, 0.746);
  }
  l.glass(3.728, 1.565, 2.641, 2.58, 2.664, 3, p.night);
  l.sign(3.72, 1.694, 2.842, 1.324, 0.427, label("DISPATCH", "", p.saffron, p.ink, p.ivory));
  l.pot(5.143, 3.272);
  for (let i = -1; i <= 1; i++) {
    l.box(p.metal, i * 3.25, 5.598, -0.81, 3.052, 0.17, 3.17, 0, 0.299);
    for (let u = -1; u <= 1; u++) for (let v2 = -2; v2 <= 2; v2++)
      l.box(p.glass, i * 3.25 + u * 0.963, 5.71 - 0.185 * v2, -0.81 + 0.598 * v2, 0.91, 0.049, 0.581, 0, 0.299);
  }
  {
    const x = -4.65;
    l.cylinder(p.ink, x, 0.685, 3.67, 0.456, 0.624, 0.456, "z");
    for (const z of [3.33, 4.02]) l.cylinder(p.wood, x, 0.685, z, 0.537, 0.084, 0.537, "z");
    l.cylinder(p.sandstone, x, 0.685, 4.067, 0.401, 0.039, 0.401, "z");
    l.cylinder(p.night, x, 0.685, 4.089, 0.138, 0.028, 0.138, "z");
    for (const a of [0, half2, Math.PI, 3 * half2]) l.cylinder(p.metal, x + 0.273 * Math.sin(a), 0.685 + 0.273 * Math.cos(a), 4.089, 0.048, 0.026, 0.048, "z", 6);
  }
  for (const x of [-2.97, 2.197]) {
    l.box(p.ink, x, 0.203, 3.921, 0.527, 0.115, 0.48);
    l.cylinder(p.orange, x, 0.552, 3.921, 0.211, 0.609, 0.065);
    l.cylinder(p.ivory, x, 0.545, 3.921, 0.161, 0.124, 0.128);
  }
  for (const x of [-4.892, 1.104, 4.872]) {
    l.box(p.night, x, 5.05, 2.909, 0.076, 0.265, 0.621);
    l.box(p.night, x, 4.951, 3.158, 0.493, 0.144, 0.262, 0, 0.114);
    l.box(p.bulb, x, 4.858, 3.158, 0.412, 0.048, 0.218, 0, 0.114);
  }
  l.box(p.blue, 0.146, 1.873, 0.476, 2.11, 0.928, 0.085);
  for (let j = -2; j <= 2; j++) {
    const x = 0.148 + j * 0.37;
    l.box(p.night, x, 1.953, 0.561, 0.164, 0.451, 0.035, 0, 0.136);
    l.box(p.ivory, x, 1.971, 0.587, 0.059, 0.367, 0.02, 0, 0.136);
    l.cylinder(j % 2 ? p.saffron : p.concrete, x - 0.019, 2.112, 0.604, 0.104, 0.024, 0.104, "z", 6);
  }
  sideWindows(l, 5.73, 2.561, 6.7, 2.253, 4);
}
function griffith(l) {
  plaza(l);
  l.box(p.plaster, 0, 1.58, -0.968, 10.68, 2.824, 5.926);
  l.box(p.ivory, 0, 3.036, -0.946, 10.85, 0.21, 6.073);
  for (const s of sides2) {
    for (let j = 0; j < 4; j++) l.glass(s * (2.086 + j * 0.696), 1.853, 2.004, 0.41, 1.644, 1, p.sandstone);
  }
  for (const x of [-4.444, 0, 4.444]) {
    const main = x === 0, r = main ? 2.386 : 1.355, z = main ? -0.713 : 1.413;
    const h = main ? 5.317 : 3.696;
    l.cylinder(p.ivory, x, (h + 0.24) / 2, z, r, h - 0.24, r, "y", 24);
    for (const [level, col] of [[h - 0.44, p.sandstone], [h - 0.19, p.ivory], [h, p.pine]]) {
      l.cylinder(col, x, level, z, r + 0.109, 0.156, r + 0.109, "y", 24);
    }
    for (let j = 0; j < 20; j++) {
      const a = j * tau / 20;
      l.box(p.glass, x + Math.sin(a) * r, h - 0.938, z + Math.cos(a) * r, r * 0.146, 0.624, 0.08, 0, 0, a);
      l.box(p.sandstone, x + Math.sin(a) * r, 0.564, z + Math.cos(a) * r, r * 0.311, 0.533, 0.116, 0, 0, a);
    }
    l.add(new SphereGeometry(r, 24, 8, 0, tau, 0, half2), p.patina, x, h, z);
    for (let j = 0; j < 8; j++) {
      const g = new TorusGeometry(r, 0.023, 4, 18, Math.PI).rotateY(j * Math.PI / 8);
      l.add(g, p.pine, x, h, z);
    }
    if (!main) {
      l.add(new TorusGeometry(r, 0.192, 6, 18, Math.PI).rotateY(half2), p.glass, x, h, z);
      for (const s of sides2) l.add(new TorusGeometry(r, 0.082, 6, 18, Math.PI).rotateY(half2), p.metal, x + s * 0.172, h, z);
    }
    l.cylinder(p.brass, x, h + r + 0.07, z, 0.128, 0.181, 0.058);
  }
  l.box(p.plaster, 0, 2.236, 2.069, 3.71, 3.622, 1.778);
  l.box(p.sandstone, 0, 3.18, 2.905, 3.64, 0.195, 0.309);
  l.glass(0, 1.684, 2.986, 2.612, 2.431, 4, p.glass);
  for (const x of [-1.642, -0.803, 0.803, 1.642]) l.box(p.ivory, x, 1.891, 3.134, 0.281, 2.974, 0.415);
  l.sign(0, 3.653, 2.976, 3.511, 0.547, label("GRIFFITH OBSERVATORY", "", p.plaster, p.pine, p.sandstone));
  l.box(p.ivory, 0, 4.063, 2.069, 3.942, 0.139, 2.063);
  for (const x of [-3.13, 3.13]) {
    l.cylinder(p.brass, x, 1.16, 3.38, 0.066, 2.156);
    l.oval(p.bulb, x, 2.343, 3.38, 0.18, 0.242, 0.18);
    l.pot(x * 1.564, 3.667, 0.82);
  }
}
function cinema(l) {
  l.box(p.brown, 0, 0.074, 0, 11.998, 0.154, 8.945);
  l.box(p.velvet, 0, 3.21, -0.789, 10.86, 6.116, 6.509);
  l.box(p.plum, 0, 6.259, -0.786, 11.184, 0.27, 6.793);
  l.box(p.night, 0, 5.266, 0, 3.645, 10.019, 5.33);
  l.box(p.chili, 0, 10.266, -0.024, 2.251, 1.228, 5.047);
  for (const s of sides2) {
    for (let j = 0; j < 3; j++) {
      const h = 9.681 - 0.726 * j;
      l.box(p.brass, s * (1.361 + 0.339 * j), h * 0.5, 2.683, 0.174, h, 0.271);
      l.box(p.rose, s * (1.521 + 0.339 * j), h * 0.5, 2.628, 0.069, h - 0.19, 0.153);
    }
    l.box(p.night, s * 4.707, 3.384, 2.616, 1.387, 6.595, 0.541);
    for (let i = -1; i <= 1; i++) l.box(p.brass, s * 4.717 + i * 0.335, 4.474, 2.906, 0.135, 4.531 - Math.abs(i) * 0.786, 0.237);
    l.box(p.chili, s * 4.716, 1.579, 2.91, 1.412, 2.513, 0.114);
    l.sign(s * 4.716, 1.57, 2.99, 1.232, 2.156, (c2, w, h) => {
      c2.fillStyle = css(s > 0 ? p.violet : p.blue);
      c2.fillRect(0, 0, w, h);
      c2.fillStyle = css(p.saffron);
      c2.beginPath();
      c2.arc(0.5 * w, 0.392 * h, 0.374 * w, 0, tau);
      c2.fill();
      c2.fillStyle = css(p.night);
      for (let j = 0; j < 9; j++) c2.fillRect(j * w / 9, h * (0.409 + 0.217 * Math.sin(3 * j) ** 2), w * 0.128, h);
      lettering2(c2, s > 0 ? "NIGHT" : "SUNSET", 0.5 * w, 0.779 * h, 0.892 * w, 0.136 * h, p.ivory);
      lettering2(c2, s > 0 ? "SHIFT" : "SKIES", 0.5 * w, 0.896 * h, 0.798 * w, 0.103 * h, p.rose);
    });
    l.glass(s * 1.88, 1.589, 2.534, 3.408, 2.868, 4, p.brass);
    for (let j = 0; j < 3; j++) {
      l.cylinder(p.brass, s * 1.543, 0.601, 2.933 + j * 0.629, 0.043, 0.884);
      l.cylinder(p.brass, s * 1.543, 0.204, 2.933 + j * 0.629, 0.173, 0.084);
      if (j < 2) l.box(p.chili, s * 1.543, 0.949, 3.24 + j * 0.629, 0.067, 0.066, 0.629);
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = j * tau / 12;
    l.box(p.saffron, 0.858 * Math.cos(a), 10.308 + 0.858 * Math.sin(a), 2.986, j % 2 ? 0.45 : 0.859, 0.083, 0.125, 0 + a);
  }
  l.cylinder(p.brass, 0, 10.308, 3.048, 0.63, 0.137, 0.63, "z", 20);
  l.cylinder(p.rose, 0, 10.308, 3.139, 0.449, 0.09, 0.449, "z", 20);
  l.sign(0, 7.014, 2.716, 2.521, 3.911, (c2, w, h) => {
    for (const [i, s] of [..."SUNSET"].entries()) lettering2(c2, s, 0.5 * w, (i + 0.5) * h / 6, w * 0.339, h * 0.183, p.bulb);
  });
  l.box(p.saffron, 0, 3.692, 3.309, 8.595, 1.715, 2.01);
  l.box(p.chili, 0, 3.692, 4.124, 8.504, 1.529, 0.381);
  l.sign(0, 3.683, 4.343, 8.058, 1.184, label("NIGHT SHIFT L.A.", "NOW PLAYING    \u2022    SUNSET CINEMA", p.ivory, p.ink, p.chili));
  for (let i = 0; i < 25; i++) for (const y of [2.949, 4.396])
    l.cylinder(p.bulb, -3.98 + i * 0.333, y, 4.354, 0.06, 0.08, 0.06, "z", 6);
  l.box(p.chili, 0, 0.169, 3.486, 2.78, 0.033, 1.978);
  sideWindows(l, 5.43, 2.102, 5.897, 4.231, 4, 1.63);
}
function table(l, x, z, c2) {
  l.cylinder(p.night, x, 1.29, z, 0.043, 2.352);
  l.cylinder(c2, x, 2.322, z, 0.954, 0.398, 0.146, "y", 8);
  l.cylinder(p.ivory, x, 2.541, z, 0.129, 0.132, 0.048, "y", 8);
  l.cylinder(p.wood, x, 0.967, z, 0.57, 0.107);
  for (const s of sides2) {
    l.cylinder(p.night, x + s * 0.792, 0.391, z, 0.069, 0.556);
    l.cylinder(c2, x + s * 0.792, 0.648, z, 0.204, 0.133);
  }
}
function coffee(l) {
  for (let i = 0; i < 19; i++) l.box(i % 2 ? p.wood : p.timber, 0, 0.109, -4.167 + i * 0.46, 11.988, 0.222, 0.454);
  l.box(p.pine, 0, 1.964, -1.286, 9.976, 3.487, 5.689);
  l.glass(-0.372, 1.862, 1.619, 9.498, 2.804, 9, p.ivory);
  l.box(p.wood, -2.83, 0.728, 1.895, 4.565, 0.961, 0.184);
  for (let j = 0; j < 13; j++) l.box(p.sandstone, -4.962 + 0.351 * j, 0.723, 2.013, 0.102, 0.911, 0.08);
  l.box(p.plaster, -2.83, 1.23, 1.93, 4.774, 0.127, 0.583);
  for (let i = 0; i < 4; i++) l.cylinder(i % 2 ? p.ivory : p.sky, -4.337 + i * 0.482, 1.469, 2.119, 0.106, 0.353, 0.14, "y", 8);
  for (const s of sides2) {
    l.box(p.ivory, 2.768 * s, 4.23, -0.846, 5.935, 0.352, 6.947, 0 + s * 0.245);
    l.box(p.patina, 2.768 * s, 4.429, -0.846, 5.936, 0.14, 6.949, 0 + s * 0.245);
    l.box(p.tile, s * 5.104, 2.431, 2.347, 0.183, 4.417, 0.221);
  }
  l.box(p.pine, -0.644, 3.565, 2.865, 6.753, 1.129, 0.359);
  l.sign(-0.644, 3.565, 3.068, 6.7, 1.089, label("RESERVOIR", "COFFEE   /   SILVER LAKE", p.pine, p.ivory, p.brass, true));
  l.cylinder(p.ivory, 3.722, 4.43, 2.704, 0.971, 0.196, 0.971, "z", 28);
  l.sign(3.722, 4.43, 2.829, 1.82, 1.82, (c2, w, h) => {
    c2.fillStyle = css(p.orange);
    c2.beginPath();
    c2.arc(w / 2, h / 2, w * 0.47, 0, tau);
    c2.fill();
    c2.lineWidth = w * 0.054;
    c2.strokeStyle = css(p.ivory);
    c2.beginPath();
    c2.arc(0.704 * w, 0.534 * h, 0.106 * w, 0, tau);
    c2.stroke();
    c2.fillStyle = css(p.ivory);
    c2.fillRect(0.251 * w, 0.404 * h, 0.425 * w, 0.253 * h);
    c2.fillRect(0.21 * w, 0.689 * h, 0.549 * w, 0.047 * h);
    for (let i = 0; i < 3; i++) c2.fillRect((0.313 + i * 0.108) * w, 0.224 * h, 0.041 * w, 0.117 * h);
  });
  table(l, -4.673, 3.355, p.orange);
  table(l, 4.572, 3.366, p.lagoon);
  l.pot(1.916, 2.697, 1.169);
  sideWindows(l, 4.998, 1.465, 5.526, 1.822, 3);
}
function tacos(l) {
  l.box(p.tile, 0, 0.071, 0, 11.934, 0.134, 8.878);
  l.box(p.brass, 0, 2.098, -1.181, 8.84, 3.957, 5.432);
  l.box(p.orange, 0, 0.71, -1.18, 8.906, 1.171, 5.477);
  l.box(p.chili, 0, 4.053, -1.183, 9.266, 0.268, 5.867);
  l.box(p.green, 0, 3.384, 1.648, 8.645, 0.809, 0.296);
  l.box(p.brown, 0, 1.987, 1.61, 7.974, 1.942, 0.132);
  l.box(p.ivory, 0, 1.197, 1.785, 8.331, 0.186, 0.655);
  l.sign(0, 3.382, 1.812, 8.594, 0.792, label("TAQUER\xCDA  \u2022  LOS \xC1NGELES", "", p.pine, p.ivory, p.saffron, true));
  for (const s of sides2) {
    l.sign(s * 2.59, 2.019, 1.703, 2.316, 1.211, (c2, w, h) => {
      c2.fillStyle = css(p.ink);
      c2.fillRect(0, 0, w, h);
      for (const [i, text] of (s < 0 ? ["TACOS", "BURRITOS", "TOSTADAS"] : ["HORCHATA", "JAMAICA", "LIM\xD3N"]).entries())
        lettering2(c2, text, w * 0.495, (0.201 + i * 0.318) * h, w * 0.736, h * 0.23, i === 1 ? p.bulb : p.ivory);
    });
    table(l, s * 4.75, 3.167, s < 0 ? p.chili : p.green);
    l.pot(s * 5.126, 0.782, 1.145);
  }
  for (let i = -2; i <= 2; i++) {
    l.cylinder(i % 2 ? p.chili : p.green, i * 0.34, 1.467, 1.889, 0.111, 0.398);
    l.cylinder(p.ivory, i * 0.34, 1.714, 1.889, 0.083, 0.131, 0.039);
  }
  l.add(new CylinderGeometry(2.08, 2.08, 0.966, 24, 1, false, -half2, Math.PI).rotateX(-half2), p.saffron, 0, 4.213, -0.461);
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (i + 0.5) / 11;
    l.oval(i % 2 ? p.lime : p.green, 1.992 * Math.cos(a), 4.178 + 1.991 * Math.sin(a), -0.137, 0.354, 0.352, 0.305);
    if (i % 2 === 0) l.oval(p.chili, 1.934 * Math.cos(a), 4.215 + 2.006 * Math.sin(a), 0.021, 0.216, 0.242, 0.249);
  }
  l.add(new CircleGeometry(2.028, 24, 0, Math.PI), p.brass, 0, 4.223, 0.254);
  l.sign(0, 4.976, 0.289, 2.815, 0.975, (c2, w, h) => lettering2(c2, "TACOS", w * 0.5, h * 0.516, w * 0.963, h * 0.815, p.chili, "Arial", true));
  for (let i = -5; i <= 5; i++) {
    l.cylinder(p.ink, i * 0.678, 0.474, 2.69, 0.07, 0.625);
    l.cylinder(i % 2 ? p.green : p.chili, i * 0.678, 0.814, 2.69, 0.235, 0.124);
  }
  for (const s of sides2) l.cylinder(p.wood, s * 5.499, 2.842, 2.478, 0.068, 5.4);
  for (let j = 0; j < 17; j++) {
    const x = (j - 8) * 0.64, y = 4.499 + x * x * 0.036;
    l.box(p.brown, x, y, 2.478, 0.721, 0.036, 0.056, Math.atan(0.072 * x));
    l.add(new ConeGeometry(0.339, 0.411, 3).rotateX(Math.PI), [p.rose, p.foam, p.saffron, p.chili][j % 4], x, y - 0.223, 2.478);
  }
}
function echo(l) {
  l.box(p.water, 0, 0.101, 0, 11.963, 0.219, 8.929);
  for (let i = 0; i < 39; i++) l.box(i % 3 ? p.lagoon : p.foam, Math.sin(5.83 * i) * 5.366, 0.212, Math.cos(2.18 * i) * 4.194, 0.415 + i % 4 * 0.21, 0.024, 0.086);
  for (let i = 0; i < 9; i++) l.box(i % 2 ? p.wood : p.timber, 0, 0.333, -4.18 + i * 0.452, 11.823, 0.258, 0.436);
  for (let i = 0; i < 10; i++) l.box(i % 2 ? p.timber : p.wood, 0, 0.333, -0.159 + i * 0.448, 2.583, 0.258, 0.436);
  for (const x of [-5.622, -3, -1.314, 1.314, 3, 5.622]) {
    l.cylinder(p.timber, x, 0.617, -0.508, 0.124, 0.906);
    l.cylinder(p.ivory, x, 1.092, -0.508, 0.123, 0.115);
  }
  l.box(p.patina, 0, 1.936, -2.775, 6.707, 3.105, 2.762);
  l.glass(0, 1.974, -1.371, 5.964, 2.065, 6, p.ivory);
  l.box(p.saffron, 0, 1.232, -1.09, 5.941, 0.174, 0.621);
  for (const s of sides2) l.box(p.tile, 0, 3.788, -2.388 + s * 0.928, 7.285, 0.219, 2.124, 0, s * 0.421);
  l.box(p.blue, 0, 3.083, -0.244, 5.446, 1.043, 0.263);
  l.sign(0, 3.083, -0.085, 5.422, 1.015, label("SWAN BOATS", "ECHO PARK LAKE", p.blue, p.ivory, p.brass));
  for (const s of sides2) {
    const x = s * 3.598;
    l.oval(p.ivory, x, 0.696, 1.945, 1.272, 0.544, 1.588);
    l.oval(p.patina, x, 1.107, 1.839, 0.92, 0.126, 0.996);
    l.box(p.blue, x, 1.467, 1.102, 1.488, 0.982, 0.216);
    for (const a of sides2) {
      l.oval(p.ivory, x + a * 0.971, 1.143, 1.823, 0.395, 0.618, 1.259);
      for (let j = 0; j < 3; j++) l.oval(p.plaster, x + a * (1.201 + j * 0.043), 1.467 - j * 0.19, 1.798 + j * 0.131, 0.109, 0.152, 0.695);
    }
    const neck = new CatmullRomCurve3([[x, 0.877, 2.824], [x, 1.557, 3.112], [x, 2.28, 2.728], [x, 2.944, 2.776], [x - 0.296 * s, 3.179, 3.132]].map((v2) => new Vector3(...v2)));
    l.add(new TubeGeometry(neck, 14, 0.248, 8), p.ivory, 0, 0, 0);
    const head = x - 0.289 * s;
    l.oval(p.ivory, head, 3.092, 3.238, 0.453, 0.391, 0.493);
    l.oval(p.ink, head, 3.051, 3.639, 0.32, 0.185, 0.137);
    l.oval(p.orange, head, 2.966, 3.836, 0.291, 0.132, 0.394);
    for (const a of sides2) l.oval(p.ink, head + a * 0.238, 3.19, 3.614, 0.055, 0.067, 0.056);
  }
}
function river2(l) {
  l.box(p.concrete, 0, 0.084, -1.14, 11.964, 0.172, 6.696);
  l.box(p.shade, 0, 2.211, -4.183, 11.968, 4.259, 0.419);
  l.sign(0, 2.208, -3.952, 11.93, 4.227, (c2, w, h) => {
    c2.fillStyle = css(p.cobalt);
    c2.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      c2.fillStyle = css([p.sky, p.lagoon, p.rose, p.violet][i % 4]);
      c2.beginPath();
      c2.arc(i * w / 15, h * (0.463 + 0.357 * Math.sin(i)), h * 0.491, 0, tau);
      c2.fill();
      c2.fillRect(i * w / 15, h * 0.363, 9, h * (i % 5) / 6);
    }
    c2.rotate(-0.034);
    lettering2(c2, "FROGTOWN", 0.488 * w, 0.441 * h, 0.694 * w, 0.536 * h, p.ink, "Arial", true);
    lettering2(c2, "FROGTOWN", 0.482 * w, 0.414 * h, 0.689 * w, 0.531 * h, p.bulb, "Arial", true);
    for (let j = 0; j < 5; j++) badge2(c2, 0.192 * w + j * 0.14 * w, h * 0.792, h * 0.056, p.ivory);
  });
  for (const s of sides2) {
    const r = 2.24;
    for (let i = 0; i < 12; i++) {
      const a = (i + 0.5) * half2 / 12, x = 1.808 + Math.sin(a) * r, y = 0.223 + r * (1 - Math.cos(a));
      l.box(i % 3 ? p.sandstone : p.plaster, s * x, y, -0.652, 0.309, 0.182, 5.455, s * a);
    }
    l.box(p.wood, s * 4.996, 1.306, -0.648, 1.717, 2.377, 5.561);
    l.box(p.plaster, s * 4.96, 2.497, -0.646, 1.799, 0.126, 5.578);
    l.cylinder(p.metal, 4.03 * s, 2.508, -0.641, 0.072, 5.55, 0.072, "z");
    for (let j = 0; j < 4; j++) l.box(p.timber, s * 4.997, 1.024 + j * 0.414, 2.151, 1.722, 0.085, 0.063);
    for (const z of [-3.36, -0.704, 2.048]) l.cylinder(p.night, s * 5.716, 2.991, z, 0.051, 1.019);
    l.cylinder(p.night, s * 5.716, 3.431, -0.649, 0.058, 5.566, 0.058, "z");
    l.sign(4.972 * s, 1.358, 2.213, 1.582, 0.773, label("RIVER", "SKATE SPOT", p.chili, p.ivory, p.brass, true));
  }
  l.box(p.sandstone, 0, 0.226, -0.65, 3.736, 0.171, 5.465);
}
function stadium(l) {
  l.box(p.concrete, 0, 0.097, 0, 11.972, 0.216, 8.994);
  l.box(p.plaster, 0, 1.784, -1.431, 11.674, 3.155, 5.827);
  for (const s of sides2) {
    for (let i = 0; i < 3; i++) {
      const x = s * (1.843 + i * 1.492);
      l.arch(x, 0.214, 1.512, 1.128, 2.684, p.night, p.sandstone);
      for (let j = -1; j <= 1; j++) l.box(p.blue, x + j * 0.357, 1.027, 1.608, 0.086, 1.698, 0.11);
      l.box(p.blue, x, 2.024, 1.612, 1.017, 0.389, 0.177);
    }
    for (const x of [4.048, 4.889]) l.tube(p.metal, [x * s, 3.043, -3.346], [(4.48 + (x - 4.48) * 0.61) * s, 8.977, -3.346], 0.086);
    for (let i = 0; i < 4; i++) l.box(p.metal, s * 4.486, 6.576 + i * 0.636, -3.346, 0.798, 0.066, 0.116);
    l.box(p.night, s * 4.516, 9.526, -3.329, 2.599, 1.693, 0.322, 0, 0.12);
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++)
      l.cylinder(i === 0 && j === 1 ? p.brass : p.bulb, s * 4.514 + i * 0.497, 9.524 + j * 0.498, -3.11 + j * 0.039, 0.191, 0.219, 0.237, "z", 8);
    l.cylinder(p.ivory, s * 2.779, 7.266, -1.182, 0.042, 2.277);
    l.box(p.rose, s * 2.779 + 0.494, 7.997, -1.182, 0.971, 0.512, 0.084);
  }
  for (let i = 0; i < 3; i++) {
    const y = 3.5 + i * 1.277, z = 2.1 - i * 1.528;
    l.box(p.blue, 0, y, (z - 4.296) * 0.5, 11.827, 0.327, z + 4.296);
    l.box(p.ivory, 0, y + 0.187, (z - 4.296) * 0.5, 11.936, 0.115, z + 4.356);
    if (i === 2) continue;
    for (let j = -10; j <= 10; j++) {
      l.box(i ? p.orange : p.saffron, j * 0.557, y + 0.615, z - 0.879, 0.448, 0.741, 0.158, 0, -0.174);
      l.box(i ? p.orange : p.saffron, j * 0.557, y + 0.378, z - 0.584, 0.459, 0.124, 0.607);
    }
  }
  l.box(p.cobalt, 0, 3.576, 2.231, 8.495, 1.601, 0.281);
  l.sign(0, 3.576, 2.391, 8.445, 1.556, label("BALLPARK", "ELYSIAN PARK    /    LOS ANGELES", p.cobalt, p.ivory, p.brass, true));
  l.glass(0, 1.394, 1.547, 1.848, 2.065, 2, p.ink);
  l.oval(p.ivory, 0, 5.534, 1.806, 1.212, 1.212, 1.212);
  for (const s of sides2) {
    for (let i = -5; i <= 5; i++) {
      const y = i * 0.171, x = (0.482 + 0.386 * y * y) * s;
      const z = Math.sqrt(1.22 * 1.22 - x * x - y * y);
      l.box(p.chili, x, y + 5.534, 1.806 + z, 0.207, 0.081, 0.105, 0.46 * s, 0, 0.68 * s);
    }
  }
  sideWindows(l, 5.839, 1.45, 5.688, 1.799, 4);
}
function hip2(l, x, z, y, w, d, h, top, c2) {
  const g = new CylinderGeometry(top, 1, h, 4).rotateY(Math.PI / 4).scale(w / Math.SQRT2, 1, d / Math.SQRT2);
  l.add(g, c2, x, y + h / 2, z);
}
function cityHall(l) {
  plaza(l);
  l.box(p.plaster, 0, 2.921, -0.908, 10.953, 5.471, 6.081);
  l.box(p.sandstone, 0, 0.616, -0.934, 11.066, 0.831, 6.276);
  l.box(p.ivory, 0, 5.697, -0.927, 11.414, 0.373, 6.42);
  for (let j = 0; j < 3; j++) sideWindows(l, 5.487, 2.117, 5.974, 1.699 + j * 1.328, 7, 0.869);
  for (const s of sides2) {
    for (let i = 0; i < 4; i++) {
      const x = s * (2.595 + 0.719 * i);
      for (let j = 0; j < 3; j++) l.box(p.glass, x, 1.699 + j * 1.328, 2.156, 0.366, 0.875, 0.082);
      l.box(p.ivory, x + s * 0.369, 3.122, 2.232, 0.15, 4.927, 0.23);
    }
    l.pot(s * 4.533, 3.33, 1.14);
  }
  l.box(p.ivory, 0, 3.338, 2.322, 4.414, 5.956, 1.411);
  for (const i of [-1, 0, 1]) {
    l.arch(i * 1.316, 0.447, 3.058, 0.994, 3.777, p.brown, p.sandstone);
    l.glass(i * 1.316, 1.524, 3.125, 0.817, 2.058, 2, p.wood);
  }
  l.sign(0, 5.142, 3.053, 4.147, 0.904, label("CITY HALL", "LOS ANGELES", p.ivory, p.brown, p.shade));
  for (let i = 0; i < 3; i++) l.box(i === 1 ? p.sandstone : p.ivory, 0, 6.027 + 0.322 * i, -0.816, 7.826 - i * 1.197, 0.396, 5.916 - i * 0.463);
  l.box(p.plaster, 0, 10.815, -0.815, 4.465, 8.032, 4.014);
  for (const s of sides2) {
    for (let j = -2; j <= 2; j++) {
      l.box(p.shade, j * 0.687, 10.789, -0.815 + s * 2.013, 0.426, 7.699, 0.068);
      l.box(p.shade, 2.247 * s, 10.789, -0.815 + j * 0.644, 0.067, 7.699, 0.412);
      for (let k = 0; k < 7; k++) {
        const y = 7.546 + k * 1.106;
        l.box(p.glass, j * 0.687, y, -0.815 + s * 2.054, 0.37, 0.804, 0.065);
        l.box(p.glass, 2.294 * s, y, -0.815 + j * 0.644, 0.069, 0.804, 0.377);
      }
    }
    for (const a of sides2) l.box(p.ivory, s * 2.096, 10.944, -0.815 + a * 1.942, 0.475, 8.567, 0.421);
  }
  for (let j = 0; j < 5; j++) l.box(j % 2 ? p.plaster : p.ivory, 0, 14.9 + j * 0.246, -0.814, 4.963 - j * 0.312, 0.281, 4.807 - j * 0.325);
  l.box(p.glass, 0, 16.769, -0.814, 3.122, 1.438, 3.027);
  for (const s of sides2) for (let j = -2; j <= 2; j++) {
    l.box(p.ivory, j * 0.817, 16.773, -0.815 + s * 1.507, 0.23, 1.58, 0.282);
    l.box(p.ivory, s * 1.628, 16.773, -0.815 + j * 0.743, 0.23, 1.58, 0.254);
  }
  l.box(p.plaster, 0, 17.591, -0.814, 3.961, 0.291, 3.871);
  hip2(l, 0, -0.814, 17.738, 3.691, 3.655, 1.882, 0.236, p.sandstone);
  l.box(p.ivory, 0, 19.677, -0.814, 1.031, 0.182, 1.001);
  l.cylinder(p.brass, 0, 20.192, -0.814, 0.057, 0.875, 0.037);
}
function market(l) {
  l.box(p.shade, 0, 0.067, 0, 11.994, 0.152, 8.964);
  l.box(p.brick, 0, 3.477, -1.151, 11.56, 6.732, 6.155);
  for (const y of [3.222, 6.782, 7.125]) l.box(y > 7 ? p.tile : p.plaster, 0, y, -1.126, 11.881, 0.269, 6.455);
  for (let j = -3; j <= 3; j++) {
    const x = j * 1.56;
    l.arch(x, 3.647, 2.008, 1.159, 2.738, p.glass, p.plaster);
    l.box(p.sandstone, x, 3.692, 2.112, 1.436, 0.221, 0.208);
    l.box(p.sandstone, x, 4.723, 2.092, 0.083, 2.059, 0.079);
    l.box(p.brown, x, 1.613, 1.962, 1.419, 2.887, 0.132);
  }
  l.canopy(0, 3.021, 2.067, 11.464, 23, p.ivory, p.green);
  l.box(p.velvet, 0, 4.193, 2.564, 8.917, 1.342, 0.398);
  l.sign(0, 4.193, 2.778, 8.806, 1.27, label("GRAND CENTRAL MARKET", "B R O A D W A Y    \u2022    D O W N T O W N", p.chili, p.ivory, p.bulb));
  for (const s of sides2) {
    const cx = s * 3.283;
    l.box(p.wood, cx, 0.608, 2.831, 3.856, 0.859, 1.264);
    l.sign(cx, 0.591, 3.481, 3.635, 0.584, label(s > 0 ? "FRESH  FRUIT" : "FLOWERS", "", p.pine, p.ivory, p.saffron));
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * 0.733;
      l.box(p.sandstone, x, 1.021, 2.941, 0.712, 0.249, 0.992);
      for (let u = 0; u < 4; u++) {
        const hue = (s > 0 ? [p.orange, p.chili, p.lime, p.saffron, p.green] : [p.rose, p.brass, p.lagoon, p.ivory, p.chili])[i + 2];
        l.add(new IcosahedronGeometry(0.192, 0), hue, x + (u % 2 - 0.5) * 0.337, 1.245 + (u > 1 ? 0.112 : 0), 2.971 + Math.floor(u / 2) * 0.385);
      }
    }
  }
  for (const y of [1.729, 4.874]) sideWindows(l, 5.788, 1.896, 6.028, y, 5, 1.896);
  for (let i = -3; i <= 3; i++) {
    l.cylinder(p.night, i * 1.553, 2.497, 2.362, 0.044, 0.597);
    l.cylinder(p.brass, i * 1.553, 2.255, 2.362, 0.221, 0.17, 0.08);
    l.oval(p.bulb, i * 1.553, 2.11, 2.362, 0.108, 0.14, 0.108);
  }
}
function station(l) {
  plaza(l);
  l.box(p.ivory, 0, 2.526, -1.248, 11.256, 4.676, 5.49);
  hip2(l, 0, -1.238, 4.738, 11.739, 5.95, 1.376, 0.475, p.tile);
  l.box(p.brick, 0, 4.648, -1.194, 11.63, 0.224, 5.807);
  for (let j = -3; j <= 3; j++) {
    l.arch(j * 1.548, 0.263, 1.546, 1.193, 3.637, p.brown, p.sandstone);
    l.glass(j * 1.548, 1.648, 1.617, 0.961, 2.455, 2, p.wood);
  }
  l.box(p.ivory, -0.962, 3.467, 2.052, 4.453, 6.055, 1.645);
  l.arch(-0.962, 0.435, 2.983, 3.471, 4.19, p.glass, p.sandstone);
  l.glass(-0.962, 1.613, 3.109, 3.472, 2.336, 5, p.timber);
  l.sign(-0.962, 5.322, 2.924, 4.23, 0.925, label("UNION STATION", "LOS ANGELES", p.ivory, p.wood, p.shade));
  hip2(l, -0.962, 2.024, 6.362, 4.852, 2.311, 0.954, 0.356, p.tile);
  const x = 3.41, z = -0.514;
  l.box(p.plaster, x, 5.292, z, 2.306, 10.337, 2.237);
  l.box(p.ivory, x, 9.28, z, 2.574, 3.4, 2.508);
  for (const y of [7.55, 10.966]) l.box(p.shade, x, y, z, 2.832, 0.147, 2.771);
  for (let j = -1; j <= 1; j++) l.box(p.wood, x + j * 0.491, 7.001, z + 1.136, 0.157, 1.017, 0.117);
  hip2(l, x, z, 11.061, 3.227, 3.189, 1.317, 0.047, p.tile);
  const clock = (c2, w, h) => {
    c2.fillStyle = css(p.night);
    c2.beginPath();
    c2.arc(w / 2, h / 2, w * 0.491, 0, tau);
    c2.fill();
    c2.fillStyle = css(p.ivory);
    c2.beginPath();
    c2.arc(w / 2, h / 2, w * 0.439, 0, tau);
    c2.fill();
    c2.save();
    c2.translate(w / 2, h / 2);
    c2.fillStyle = css(p.timber);
    for (let i = 0; i < 12; i++) {
      c2.fillRect(-w * 0.017, -h * 0.413, w * 0.034, h * 0.087);
      c2.rotate(tau / 12);
    }
    c2.rotate(0.901);
    c2.fillRect(-w * 0.022, -h * 0.312, w * 0.044, h * 0.35);
    c2.rotate(-1.904);
    c2.fillRect(-w * 0.029, -h * 0.258, w * 0.058, h * 0.311);
    c2.restore();
  };
  for (let i = 0; i < 4; i++) {
    const a = i * half2;
    l.sign(x + Math.sin(a) * 1.319, 9.336, z + Math.cos(a) * 1.299, 2.09, 2.09, clock, a);
  }
  l.cylinder(p.timber, x, 12.639, z, 0.057, 0.714, 0.039);
  for (const side of sides2) l.pot(side * 4.44, 2.913, 1.455);
  sideWindows(l, 5.641, 1.434, 5.066, 2.353, 4, 2.631);
}
var builders = {
  shop: shop2,
  griffith,
  hollywood: cinema,
  lake: coffee,
  tacos,
  echo,
  river: river2,
  stadium,
  downtown: cityHall,
  market,
  station
};
function landmarks(scene) {
  const atlas = new Atlas();
  for (const place of places) {
    const build = builders[place.id];
    if (!build) continue;
    const lot = new Lot(atlas);
    build(lot);
    lot.finish(scene, place.id, place.x, place.z);
  }
}

// app/games/day-shift/motion.ts
var pi = Math.PI;
var half3 = pi / 2;
var sides3 = [-1, 1];
var coal = 1646389;
var white3 = 16447473;
var silver = 14412276;
var blue = 1200555;
var sky2 = 2534380;
var gold = 16759848;
var pink = 16014996;
var unit = new BoxGeometry();
var ball = new SphereGeometry(0.5, 9, 6);
var circle = new CylinderGeometry(0.5, 0.5, 1, 16).rotateZ(half3);
var arch2 = new CylinderGeometry(0.449, 0.449, 1, 12, 1, false, 0, pi).rotateZ(half3);
var rounded = /* @__PURE__ */ new Map();
var paint2 = new MeshLambertMaterial({ vertexColors: true });
var Rig = class {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.colors = [];
    this.indexes = [];
    this.weights = [];
    this.joints = [];
    this.bones = [];
    this.offset = new Vector3();
    this.current = 0;
    this.root = new Group();
  }
  bone(parent, x = 0, y = 0, z = 0) {
    const b = new Bone();
    b.position.set(x, y, z);
    (parent ?? this.root).add(b);
    this.bones.push(b);
    this.use(b);
    return b;
  }
  use(b) {
    this.current = this.bones.indexOf(b);
    b.getWorldPosition(this.offset);
  }
  add(c2, g, x, y, z, w = 1, h = 1, d = 1, roll = 0, pitch = 0, yaw = 0) {
    const q = new Quaternion().setFromEuler(new Euler(pitch, yaw, roll, "YXZ"));
    const color2 = new Color(c2);
    const p2 = g.getAttribute("position"), n = g.getAttribute("normal");
    const base = this.pos.length / 3;
    const v2 = new Vector3();
    for (let i = 0; i < p2.count; i++) {
      v2.set(p2.getX(i) * w, p2.getY(i) * h, p2.getZ(i) * d).applyQuaternion(q).add(this.offset);
      this.pos.push(v2.x + x, v2.y + y, v2.z + z);
      v2.set(n.getX(i) / w, n.getY(i) / h, n.getZ(i) / d).normalize().applyQuaternion(q);
      this.nrm.push(v2.x, v2.y, v2.z);
      this.colors.push(color2.r, color2.g, color2.b);
      this.joints.push(this.current, 0, 0, 0);
      this.weights.push(255, 0, 0, 0);
    }
    for (let i = 0; i < (g.index?.count ?? p2.count); i++) this.indexes.push(base + (g.index ? g.index.getX(i) : i));
  }
  box(c2, x, y, z, w, h, d, r = 0, roll = 0, pitch = 0, yaw = 0) {
    if (!r) this.add(c2, unit, x, y, z, w, h, d, roll, pitch, yaw);
    else {
      const key = [w, h, d, r].join("/");
      let g = rounded.get(key);
      if (!g) {
        g = new RoundedBoxGeometry(w, h, d, 1, r);
        rounded.set(key, g);
      }
      this.add(c2, g, x, y, z, 1, 1, 1, roll, pitch, yaw);
    }
  }
  oval(c2, x, y, z, w, h, d, roll = 0, pitch = 0) {
    this.add(c2, ball, x, y, z, w, h, d, roll, pitch);
  }
  axle(c2, x, y, z, r, d) {
    this.add(c2, circle, x, y, z, d, r * 2, r * 2);
  }
  finish() {
    const g = new BufferGeometry();
    g.setIndex(this.indexes);
    g.setAttribute("position", new Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(this.nrm, 3));
    g.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    g.computeBoundingSphere();
    if (this.bones.length) {
      g.setAttribute("skinIndex", new Uint8BufferAttribute(this.joints, 4));
      g.setAttribute("skinWeight", new Uint8BufferAttribute(this.weights, 4, true));
      const mesh = new SkinnedMesh(g, paint2);
      this.root.add(mesh);
      this.root.updateMatrixWorld(true);
      const skeleton = new Skeleton(this.bones);
      mesh.bind(skeleton);
      mesh.boundingSphere = g.boundingSphere.clone();
      mesh.boundingSphere.radius += 0.7;
      g.addEventListener("dispose", () => skeleton.dispose());
    } else this.root.add(new Mesh(g, paint2));
    return this.root;
  }
};
var bolt = new ShapeGeometry(new Shape([
  new Vector2(0.025, 0.5),
  new Vector2(0.31, 0.5),
  new Vector2(0.04, 0.09),
  new Vector2(0.29, 0.09),
  new Vector2(-0.18, -0.53),
  new Vector2(-0.055, -0.055),
  new Vector2(-0.33, -0.055)
]));
function puppy() {
  const ginger = 14448962, dark = 8797228, cream = 16772037;
  const a = new Rig(), body = a.bone(null, 0, 0.324, 0);
  a.oval(ginger, 0, 2e-3, 0, 0.458, 0.451, 0.733);
  a.oval(cream, 0, -0.064, 0.155, 0.438, 0.369, 0.479);
  a.oval(sky2, 0, 0.098, 0.202, 0.436, 0.172, 0.394);
  a.oval(gold, 0, -0.015, 0.394, 0.112, 0.139, 0.045);
  a.add(blue, bolt, 0, -0.015, 0.42, 0.111, 0.102);
  const tail = a.bone(body, 0, 0.046, -0.286);
  a.oval(ginger, 0, 0.056, -0.119, 0.145, 0.161, 0.373, 0, 0.495);
  a.oval(cream, 0, 0.163, -0.255, 0.148, 0.144, 0.201, 0, 0.855);
  const head = a.bone(body, 0, 0.176, 0.234);
  a.oval(ginger, 0, 0.082, 0.023, 0.589, 0.503, 0.482);
  a.oval(cream, 0, 0.111, 0.061, 0.112, 0.467, 0.432);
  a.oval(dark, -0.119, 0.095, 0.195, 0.204, 0.202, 0.105);
  a.oval(coal, 0, -0.033, 0.218, 0.174, 0.144, 0.123);
  for (const s of sides3) {
    a.oval(cream, s * 0.074, 9e-3, 0.237, 0.203, 0.148, 0.169);
    a.oval(cream, s * 0.126, 0.192, 0.211, 0.078, 0.029, 0.04, s * 0.221);
  }
  a.oval(coal, 0, 0.061, 0.309, 0.115, 0.08, 0.087);
  a.oval(silver, -0.019, 0.078, 0.346, 0.025, 0.014, 0.013);
  const tongue = a.bone(head, 0, -0.06, 0.269);
  a.oval(pink, 0, -0.035, 8e-3, 0.092, 0.131, 0.06);
  const eyes = a.bone(head, 0, 0.109, 0.228);
  for (const s of sides3) {
    a.oval(coal, s * 0.118, 0, 6e-3, 0.085, 0.107, 0.061);
    a.oval(white3, s * 0.118 - 0.016, 0.017, 0.036, 0.029, 0.031, 0.012);
  }
  const ears = sides3.map((s) => {
    const ear = a.bone(head, s * 0.194, 0.206, -0.019);
    if (s > 0) {
      a.oval(dark, 0.058, 0.069, 0, 0.188, 0.293, 0.174, -0.503);
      a.oval(14125687, 0.058, 0.069, 0.06, 0.101, 0.19, 0.081, -0.503);
    } else {
      a.oval(dark, -0.061, -0.044, 0, 0.197, 0.354, 0.219, 0.335);
      a.oval(dark, -0.106, -0.16, 0.016, 0.184, 0.174, 0.229);
    }
    return ear;
  });
  const paws = [];
  for (const s of sides3) for (const d of sides3) {
    const leg = a.bone(body, s * 0.139, -0.039, d * 0.185);
    a.oval(ginger, 0, -0.088, 0, 0.155, 0.243, 0.157);
    a.oval(cream, 0, -0.213, 0.023, 0.161, 0.144, 0.216);
    paws.push({ leg, side: s * d });
  }
  const root = a.finish();
  function animate(t, walking) {
    const stride = walking ? Math.sin(t * 13) : 0;
    body.position.y = 0.324 + 0.022 * stride * stride;
    for (const { leg, side } of paws) leg.rotation.x = side * 0.68 * stride;
    head.rotation.y = Math.sin(t * 2.64) * 0.25;
    head.rotation.z = Math.sin(t * 1.64) * 0.188;
    head.rotation.x = -0.237 + 0.061 * Math.sin(t * 4.85);
    tail.rotation.y = 0.881 * Math.sin(t * 13);
    tail.rotation.x = 0.193 + 0.044 * Math.sin(t * 15);
    ears[0].rotation.x = 0.279 * stride;
    ears[1].rotation.z = 0.116 * Math.sin(t * 5);
    eyes.scale.y = Math.min(1, 0.09 + Math.abs(t % 3.11 - 1.71) * 15);
    tongue.scale.y = 0.924 + 0.228 * Math.sin(t * 15);
  }
  animate(0, false);
  return { root, animate };
}

// app/games/day-shift/town/clutter.ts
var kinds = {
  cone: { h: 0.62, r: 0.17, m: 0.6, bounce: 0.38, build: (b) => {
    b.box(0, -0.31, 0, 0.4, 0.04, 0.4, 2303531, { skip: "" });
    b.drum(0, -0.27, 0, 0.155, 0.03, 0.58, 10, 15755306);
    b.drum(0, -0.1, 0, 0.122, 0.088, 0.13, 10, 16052712, { cap: false });
    b.drum(0, 0.1, 0, 0.079, 0.055, 0.09, 10, 16052712, { cap: false });
  } },
  can: { h: 0.86, r: 0.27, m: 1.3, bounce: 0.3, build: (b) => {
    b.drum(0, -0.43, 0, 0.23, 0.28, 0.74, 12, 5204572, { kind: M.metal, cap: 2369578 });
    for (let i = 0; i < 3; i++) b.drum(0, -0.3 + i * 0.24, 0, 0.255 + i * 0.012, 0.258 + i * 0.012, 0.03, 12, 4150858, { kind: M.metal, cap: false });
    b.drum(0, 0.31, 0, 0.3, 0.29, 0.05, 12, 8227462, { kind: M.metal });
    b.blob(0, 0.37, 0, 0.27, 0.07, 0.27, 8227462, { kind: M.metal, n: 12 });
    b.box(0, 0.42, 0, 0.16, 0.03, 0.04, 2830132);
  } },
  box: { h: 0.46, r: 0.25, m: 0.5, bounce: 0.2, build: (b) => {
    b.box(0, -0.23, 0, 0.5, 0.46, 0.42, 12159574, { skip: "" });
    b.box(0, 0.2305, 0, 0.09, 4e-3, 0.42, 14271386);
    b.box(0, -0.05, 0.2105, 0.2, 0.14, 4e-3, 15854297, { skip: "k" });
  } },
  ball: { h: 0.36, r: 0.18, m: 0.35, bounce: 0.72, build: (b) => {
    b.blob(0, 0, 0, 0.18, 0.18, 0.18, 15987178, { n: 14 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05, y = i % 2 ? 0.09 : -0.09, q = Math.sqrt(0.0324 - y * y);
      b.blob(Math.cos(a) * q * 0.93, y * 0.93, Math.sin(a) * q * 0.93, 0.055, 0.055, 0.055, i % 2 ? 13189172 : 2850749, { n: 7 });
    }
  } },
  flamingo: { h: 0.92, r: 0.16, m: 0.3, bounce: 0.35, build: (b) => {
    for (const s of [-1, 1]) b.rod([s * 0.05, -0.46, 0], [s * 0.04, 0.02, 0], 0.012, 3816769, { n: 4 });
    b.blob(0, 0.12, -0.02, 0.13, 0.13, 0.23, 15753359, { n: 10 });
    b.blob(0, 0.15, -0.24, 0.05, 0.06, 0.1, 14697594, { n: 7 });
    b.rod([0, 0.18, 0.16], [0, 0.36, 0.24], 0.032, 15753359);
    b.rod([0, 0.36, 0.24], [0, 0.44, 0.17], 0.03, 15753359);
    b.blob(0, 0.45, 0.18, 0.055, 0.055, 0.07, 15753359, { n: 8 });
    b.rod([0, 0.44, 0.24], [0, 0.38, 0.29], 0.018, 2303531);
  } },
  gnome: { h: 0.52, r: 0.15, m: 0.7, bounce: 0.25, build: (b) => {
    b.drum(0, -0.26, 0, 0.15, 0.12, 0.22, 9, 3104655);
    b.blob(0, -0.02, 0, 0.105, 0.1, 0.1, 15250570, { n: 9 });
    b.blob(0, -0.09, 0.05, 0.1, 0.12, 0.08, 16052712, { n: 8 });
    b.drum(0, 0.02, 0, 0.13, 0, 0.26, 9, 12596523);
    b.blob(0, -0.01, 0.1, 0.025, 0.025, 0.025, 14717040, { n: 5 });
  } }
};
var names = Object.keys(kinds);
var o = { d: 9, nx: 0, nz: 1 };
var up = new Vector3();
var want = new Vector3();
var turn2 = new Quaternion();
var spin = new Quaternion();
var m4 = new Matrix4();
var one = new Vector3(1, 1, 1);
var pos = new Vector3();
var axis = new Vector3();
var Clutter = class {
  constructor(floor2) {
    this.floor = floor2;
    this.group = new Group();
    this.all = [];
    this.meshes = {};
    this.shown = {};
    this.lx = 1e9;
    this.lz = 1e9;
    this.knocks = [];
    const put = (k, x, z, yaw = 0) => {
      if (Math.abs(x) > HALF_W - 3 || Math.abs(z) > HALF_H - 4 || onWater(x, z, 0.6) || !clear(x, z, 0.3) || footing(x, z, o).d < 0.32 || this.all.some((a) => Math.abs(a.x0 - x) < 0.42 && Math.abs(a.z0 - z) < 0.42)) return;
      this.all.push({ k, x0: x, z0: z, yaw, x, y: 0, z, vx: 0, vy: 0, vz: 0, q: new Quaternion(), w: new Vector3(), live: false, still: 0, hit: false, slot: -1 });
    };
    for (const l of town) {
      const r2 = dice(l.seed * 13 + Math.round(l.x)), c2 = Math.cos(l.turn), s = Math.sin(l.turn), w = l.w / 2, d = l.d / 2, here = (k, u, v2, yaw = l.turn) => put(k, l.x + u * c2 + v2 * s, l.z - u * s + v2 * c2, yaw);
      if (l.kind === "house") {
        const q = r2(), e = r2() < 0.5 ? -1 : 1;
        if (q < 0.3) {
          here("flamingo", e * (w - 0.9), d + 1.35, l.turn + 0.5);
          here("flamingo", e * (w - 1.6), d + 1.75, l.turn - 0.6);
          if (q < 0.12) here("flamingo", e * (w - 1), d + 2.1, l.turn + 2);
        } else if (q < 0.52) here("gnome", e * 1.35, d + 1.1);
        if (r2() < 0.28) here("ball", -e * (w - 1.2), d + 1.6);
        if (r2() < 0.5) {
          here("can", -e * (w - 0.4), d + 2.2);
          if (r2() < 0.5) here("can", -e * (w - 1.1), d + 2.25);
        }
      } else if (l.kind === "shop") {
        const e = r2() < 0.5 ? -1 : 1;
        if (r2() < 0.55) {
          here("box", e * (w - 0.4), d + 0.85);
          here("box", e * (w - 1), d + 0.95, l.turn + 0.3);
          if (r2() < 0.5) here("box", e * (w - 0.55), d + 1.4, l.turn - 0.4);
        }
        if (r2() < 0.4) here("can", -e * (w - 0.3), d + 1.05);
        if (r2() < 0.25) for (let i = 0; i < 3; i++) here("cone", -e * (w - 1.4 - i * 0.9), d + 1.3);
      } else {
        const e = r2() < 0.5 ? -1 : 1;
        if (r2() < 0.6) {
          here("can", e * (w - 0.5), d + 0.8);
          here("can", e * (w - 1.2), d + 0.8);
        }
        if (r2() < 0.3) here("ball", 0, d + 1.2);
        if (r2() < 0.35) here("box", -e * (w - 0.6), d + 0.7, l.turn + 0.5);
      }
    }
    for (const p2 of parks) {
      const r2 = dice(Math.round(p2.x * 3 + p2.z));
      for (let i = 0; i < 4; i++) {
        const a = r2() * 6.28, k = 0.25 + r2() * 0.45;
        put("ball", p2.x + Math.cos(a) * p2.rx * k, p2.z + Math.sin(a) * p2.rz * k);
      }
    }
    const r = dice(5150);
    for (const l of streetLines) {
      if (l.len < 26 || r() < 0.42) continue;
      const side = r() < 0.5 ? -1 : 1, u0 = 8 + r() * (l.len - 22);
      for (let i = 0; i < 7; i++) {
        const [x, , z] = at(l, u0 + i * 1.7, side * (l.half - 0.75), 0);
        if (streetDistance(x, z, l.road) > 1.2 && !places.some((q) => Math.hypot(q.x - x, q.z - z) < 9)) put("cone", x, z);
      }
    }
    this.group.userData.all = this.all;
    for (const k of names) {
      const b = new Mason();
      kinds[k].build(b);
      const g = b.mesh(townSkin(), k).geometry, m = new InstancedMesh(g, townSkin(), 48);
      m.frustumCulled = false;
      m.castShadow = true;
      m.count = 0;
      m.name = "loose " + k;
      this.meshes[k] = m;
      this.shown[k] = [];
      this.group.add(m);
    }
  }
  stand(t) {
    t.x = t.x0;
    t.z = t.z0;
    t.y = kinds[t.k].h / 2;
    t.vx = t.vy = t.vz = 0;
    t.w.set(0, 0, 0);
    t.q.setFromAxisAngle(up.set(0, 1, 0), t.yaw);
    t.live = false;
    t.still = 0;
    t.gone = false;
  }
  place(t) {
    pos.set(t.x, t.y + this.floor(t.x, t.z), t.z);
    const m = this.meshes[t.k];
    m.setMatrixAt(t.slot, m4.compose(pos, t.q, one));
    m.instanceMatrix.needsUpdate = true;
  }
  look(x, z) {
    if (Math.hypot(x - this.lx, z - this.lz) < 6) return;
    this.lx = x;
    this.lz = z;
    for (const k of names) {
      const list = this.shown[k];
      list.length = 0;
      for (const t of this.all) if (t.k === k) {
        const d = Math.hypot(t.x - x, t.z - z);
        if (t.slot < 0 || d > 58) this.stand(t);
        t.slot = -1;
        if (Math.hypot(t.x - x, t.z - z) < 46 && list.length < 48) {
          t.slot = list.length;
          list.push(t);
        }
      }
      this.meshes[k].count = list.length;
      for (const t of list) this.place(t);
    }
  }
  step(dt, p2) {
    this.look(p2.x, p2.z);
    this.knocks.length = 0;
    dt = Math.min(dt, 0.05);
    const pace = Math.hypot(p2.vx, p2.vz), bc = p2.box ? Math.cos(p2.box.angle) : 1, bs = p2.box ? Math.sin(p2.box.angle) : 0;
    for (const k of names) for (const t of this.shown[k]) {
      const { h, r, m, bounce } = kinds[k], dx = t.x - p2.x, dz = t.z - p2.z;
      if (Math.abs(dx) < 4 && Math.abs(dz) < 4 && p2.air < t.y + h * 0.4) {
        let nx = 0, nz = 0, deep = 0;
        if (p2.box) {
          const u = dx * bc - dz * bs, v2 = dx * bs + dz * bc, a = p2.box.w / 2 + r - Math.abs(u), b = p2.box.d / 2 + r - Math.abs(v2);
          if (a > 0 && b > 0) {
            const su = Math.sign(u) || 1, sv = Math.sign(v2) || 1;
            if (a < b) {
              nx = su * bc;
              nz = -su * bs;
              deep = a;
            } else {
              nx = sv * bs;
              nz = sv * bc;
              deep = b;
            }
          }
        } else {
          const d = Math.hypot(dx, dz) || 1, e = p2.r + r - d;
          if (e > 0) {
            nx = dx / d;
            nz = dz / d;
            deep = e;
          }
        }
        if (deep > 0) {
          const into = Math.max(0, (p2.vx - t.vx) * nx + (p2.vz - t.vz) * nz);
          t.x += nx * deep;
          t.z += nz * deep;
          if (into > 0.25 || pace < 0.3) {
            const kick = into * (1.15 + 0.35 / (0.5 + m)), lift = Math.min(5.2, into * (p2.box ? 0.42 : 0.3) / (0.6 + m * 0.5));
            t.vx += nx * kick + p2.vx * 0.18;
            t.vz += nz * kick + p2.vz * 0.18;
            t.vy = Math.max(t.vy, lift * (k === "ball" ? 0.8 : 1));
            t.w.set(nz * into * 2.4 / (0.4 + h), (Math.random() - 0.5) * into * 1.6, -nx * into * 2.4 / (0.4 + h));
            if (!t.live || into > 2.2) this.knocks.push({ kind: k, force: Math.min(1, into / 9), first: !t.hit && into > 1.4 });
            if (into > 1.4) t.hit = true;
            t.live = true;
            t.still = 0;
          }
        }
      }
      if (!t.live) continue;
      t.vy -= 15 * dt;
      t.x += t.vx * dt;
      t.z += t.vz * dt;
      t.y += t.vy * dt;
      up.set(0, 1, 0).applyQuaternion(t.q);
      const lie = k === "ball" ? 1 : Math.abs(up.y), rest = k === "ball" ? r : h / 2 * lie + r * Math.sqrt(1 - lie * lie);
      if (t.y < rest) {
        const hit = -t.vy;
        t.y = rest;
        if (hit > 0.9) {
          t.vy = hit * bounce;
          t.w.multiplyScalar(0.72);
          if (hit > 2.4) this.knocks.push({ kind: k, force: Math.min(0.6, hit / 16), first: false });
        } else t.vy = 0;
        const drag = k === "ball" ? 0.55 : 3.6;
        t.vx *= Math.exp(-drag * dt);
        t.vz *= Math.exp(-drag * dt);
        if (k === "ball") t.w.set(t.vz / r, 0, -t.vx / r);
        else t.w.multiplyScalar(Math.exp(-3.2 * dt));
      }
      const wall2 = footing(t.x, t.z, o, Math.max(0, t.y - r));
      if (wall2.d < r) {
        t.x += wall2.nx * (r - wall2.d);
        t.z += wall2.nz * (r - wall2.d);
        const v2 = t.vx * wall2.nx + t.vz * wall2.nz;
        if (v2 < 0) {
          t.vx -= wall2.nx * v2 * (1 + bounce);
          t.vz -= wall2.nz * v2 * (1 + bounce);
        }
      }
      const w = t.w.length();
      if (w > 1e-3) {
        spin.setFromAxisAngle(axis.copy(t.w).multiplyScalar(1 / w), w * dt);
        t.q.premultiply(spin);
      }
      const slow2 = Math.hypot(t.vx, t.vz) < 0.35 && Math.abs(t.vy) < 0.3 && t.y < rest + 0.02;
      if (slow2 && k !== "ball") {
        up.set(0, 1, 0).applyQuaternion(t.q);
        if (up.y > 0.72) want.set(0, 1, 0);
        else want.set(up.x, 0, up.z).normalize();
        turn2.setFromUnitVectors(up, want);
        spin.identity().slerp(turn2, 1 - Math.exp(-9 * dt));
        t.q.premultiply(spin);
        t.w.multiplyScalar(Math.exp(-10 * dt));
      }
      if (k === "ball" && !t.gone && Math.hypot(t.x - t.x0, t.z - t.z0) > 13) {
        t.gone = true;
        this.knocks.push({ kind: k, force: 0.05, first: false, far: true });
      }
      t.still = slow2 ? t.still + dt : 0;
      if (t.still > 0.9) t.live = false;
      this.place(t);
    }
  }
};

// app/games/day-shift/town/skids.ts
var MAX = 220;
var Skids = class {
  constructor() {
    this.at = 0;
    this.last = [null, null];
    this.o = new Object3D();
    this.n = 0;
    const g = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.mesh = new InstancedMesh(g, new MeshBasicMaterial({ color: 1118740, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }
  /** A tire is sliding here. Pass null when it lets go. */
  lay(i, x, z, y, on) {
    const q = this.last[i];
    if (!on) {
      this.last[i] = null;
      return;
    }
    if (!q) {
      this.last[i] = { x, z };
      return;
    }
    const d = Math.hypot(x - q.x, z - q.z);
    if (d < 0.22) return;
    if (d > 2.5) {
      this.last[i] = { x, z };
      return;
    }
    this.o.position.set((x + q.x) / 2, y + 0.012, (z + q.z) / 2);
    this.o.rotation.set(0, Math.atan2(x - q.x, z - q.z), 0);
    this.o.scale.set(0.21, 1, d + 0.05);
    this.o.updateMatrix();
    this.mesh.setMatrixAt(this.at, this.o.matrix);
    this.at = (this.at + 1) % MAX;
    this.n = Math.min(MAX, this.n + 1);
    this.mesh.count = this.n;
    this.mesh.visible = true;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.last[i] = { x, z };
  }
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
};

// app/games/day-shift/deck.ts
var tint = new Color();
function ply(y, color2, down = false) {
  const nz = 34, nx = 8, pos2 = [], idx = [], col = [];
  tint.setHex(color2);
  for (let i = 0; i <= nz; i++) {
    const z = (i / nz * 2 - 1) * 0.655, a = Math.abs(z), end = Math.max(0, (a - 0.45) / 0.205), w = 0.197 * Math.sqrt(Math.max(0, 1 - end ** 2.4)) + 2e-3, kick = a > 0.44 ? (a - 0.44) * 0.34 + Math.max(0, a - 0.5) ** 2 * 0.9 : 0;
    for (let j = 0; j <= nx; j++) {
      const k = j / nx * 2 - 1;
      pos2.push(k * w, y + kick + 0.013 * k * k * (1 - end * 0.7), z);
      col.push(tint.r, tint.g, tint.b);
    }
  }
  for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) {
    const a = i * (nx + 1) + j, b = a + nx + 1;
    if (down) idx.push(a, a + 1, b, b, a + 1, b + 1);
    else idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos2, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function rim(low, high, color2) {
  const pos2 = [], idx = [], col = [], n = 34;
  tint.setHex(color2);
  const at2 = (z) => {
    const a = Math.abs(z), end = Math.max(0, (a - 0.45) / 0.205);
    return { w: 0.197 * Math.sqrt(Math.max(0, 1 - end ** 2.4)) + 2e-3, k: a > 0.44 ? (a - 0.44) * 0.34 + Math.max(0, a - 0.5) ** 2 * 0.9 : 0, c: 0.013 * (1 - end * 0.7) };
  };
  for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {
    const z = (i / n * 2 - 1) * 0.655, q = at2(z);
    for (const y of [low, high]) {
      pos2.push(s * q.w, y + q.k + q.c, z);
      col.push(tint.r, tint.g, tint.b);
    }
  }
  for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) {
    const a = s * (n + 1) * 2 + i * 2;
    if (s) idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    else idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos2, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function makeDeck() {
  const root = new Group(), wood2 = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: DoubleSide }), grip = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const paint3 = new MeshStandardMaterial({ color: 2850749, emissive: 2850749, emissiveIntensity: 0.34, roughness: 0.32 });
  const under = ply(0.146, 16777215, true);
  const art2 = logoDecal(0.66, { ink: inks.white, px: 512, rough: 0.35 });
  art2.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  art2.position.set(0, 0.142, 0);
  const gear = new Batch();
  for (const s of [-1, 1]) {
    gear.box(13028562, 0, 0.128, 0.393 * s, 0.13, 0.024, 0.2, { f: "metal", r: 8e-3 });
    gear.box(11186874, 0, 0.1, 0.393 * s, 0.075, 0.05, 0.09, { f: "metal", r: 0.012 });
    gear.rod(13028562, 0, 0.073, 0.393 * s, 0.021, 0.33, { rz: Math.PI / 2, f: "metal", n: 10 });
    for (const k of [-1, 1]) {
      gear.rod(16184038, 0.168 * k, 0.069, 0.393 * s, 0.066, 0.075, { rz: Math.PI / 2, f: "gloss", n: 20 });
      gear.rod(2829876, 0.207 * k, 0.069, 0.393 * s, 0.026, 6e-3, { rz: Math.PI / 2, n: 12 });
      for (const z of [0.34, 0.44]) gear.rod(14212578, 0.045 * k, 0.1855, z * s, 9e-3, 4e-3, { f: "metal", n: 8 });
    }
  }
  root.add(new Mesh(ply(0.182, 2369067), grip), new Mesh(rim(0.146, 0.182, 14067818), wood2), new Mesh(under, paint3), art2, gear.build());
  root.traverse((o2) => {
    if (o2 instanceof Mesh && o2 !== art2) o2.castShadow = o2.receiveShadow = true;
  });
  return Object.assign(root, { paint: (c2) => {
    paint3.color.setHex(c2);
    paint3.emissive.setHex(c2);
  } });
}
function rampArt(scene) {
  const b = new Batch(), n = 12, out = new Group();
  for (const r of ramps) {
    const pos2 = [], idx = [], w = r.w / 2, at2 = (k) => [(k - 0.5) * r.len, face(r, k)];
    const quad2 = (p2) => {
      const o2 = pos2.length / 3;
      for (const q of p2) pos2.push(...q);
      idx.push(o2, o2 + 1, o2 + 2, o2, o2 + 2, o2 + 3);
    };
    for (let i = 0; i < n; i++) {
      const [z0, y0] = at2(i / n), [z1, y1] = at2((i + 1) / n);
      quad2([[-w, y0 + 0.02, z0], [w, y0 + 0.02, z0], [w, y1 + 0.02, z1], [-w, y1 + 0.02, z1]].reverse());
      for (const s of [-1, 1]) {
        const p2 = [[s * w, 0, z0], [s * w, y0 + 0.02, z0], [s * w, y1 + 0.02, z1], [s * w, 0, z1]];
        quad2(s > 0 ? p2 : p2.reverse());
      }
    }
    quad2([[-w, 0, r.len / 2], [w, 0, r.len / 2], [w, r.h + 0.02, r.len / 2], [-w, r.h + 0.02, r.len / 2]]);
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos2, 3));
    g.setIndex(idx);
    const flat2 = g.toNonIndexed();
    flat2.computeVertexNormals();
    b.at(r.x, 0, r.z, r.angle, () => {
      b.add(flat2, 13212259, 0, 0, 0);
      for (let i = 1; i < 6; i++) {
        const [z, y] = at2(i / 6);
        b.box(10252352, 0, y + 0.022, z, r.w, 4e-3, 0.02, { r: 0, rx: -Math.atan2(at2(i / 6 + 0.02)[1] - at2(i / 6 - 0.02)[1], 0.04 * r.len) });
      }
      b.rod(13620956, 0, r.h + 0.018, r.len / 2 - 0.01, 0.03, r.w + 0.02, { rz: Math.PI / 2, f: "metal" });
      for (const s of [-1, 1]) {
        b.box(16777215, s * (w - 0.12), 0.032, -r.len / 2 + 0.16, 0.1, 0.012, 0.3, { r: 0 });
      }
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(2850749, s * 0.2, 0.012, -r.len / 2 - 0.7 - i * 0.62, 0.5, 6e-3, 0.13, { r: 0, ry: s * 0.62 });
    });
    for (const s of [-1, 1]) {
      const d = logoDecal(1.3, { bg: "#ffffff", px: 512 });
      d.position.set(r.x + Math.cos(r.angle) * s * (w + 0.026) + Math.sin(r.angle) * 0.72, 0.27, r.z - Math.sin(r.angle) * s * (w + 0.026) + Math.cos(r.angle) * 0.72);
      d.rotation.y = r.angle + s * Math.PI / 2;
      out.add(d);
    }
  }
  if (ramps.length) out.add(b.build());
  scene.add(out);
  return out;
}
function bubble(text) {
  const c2 = document.createElement("canvas"), g = c2.getContext("2d"), font = "800 46px Manrope,Arial,sans-serif";
  g.font = font;
  const words = text.split(" "), lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? line + " " + w : w;
    if (g.measureText(next).width > 430 && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  lines.push(line);
  const W3 = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + 64, H2 = lines.length * 56 + 44;
  c2.width = W3;
  c2.height = H2 + 26;
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(0, 0, W3, H2, 34);
  g.fill();
  g.beginPath();
  g.moveTo(W3 / 2 - 20, H2 - 2);
  g.lineTo(W3 / 2 + 20, H2 - 2);
  g.lineTo(W3 / 2, H2 + 26);
  g.fill();
  g.font = font;
  g.fillStyle = "#000000";
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, W3 / 2, 50 + i * 56));
  const map2 = new CanvasTexture(c2);
  map2.colorSpace = SRGBColorSpace;
  const s = new Sprite(new SpriteMaterial({ map: map2, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  s.center.set(0.5, 0);
  s.renderOrder = 20;
  s.scale.set(W3 / 170, (H2 + 26) / 170, 1);
  s.userData.base = [W3 / 170, (H2 + 26) / 170];
  return s;
}
function pinSprite() {
  const c2 = document.createElement("canvas");
  c2.width = 192;
  c2.height = 256;
  const g = c2.getContext("2d");
  g.shadowColor = "rgba(0,0,0,.4)";
  g.shadowBlur = 12;
  g.shadowOffsetY = 5;
  g.fillStyle = "#2b7fbd";
  g.beginPath();
  g.moveTo(96, 240);
  g.bezierCurveTo(74, 190, 18, 150, 18, 92);
  g.arc(96, 92, 78, Math.PI, 0);
  g.bezierCurveTo(174, 150, 118, 190, 96, 240);
  g.fill();
  g.shadowColor = "transparent";
  g.lineWidth = 9;
  g.strokeStyle = "#ffffff";
  g.stroke();
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.moveTo(108, 38);
  g.lineTo(62, 102);
  g.lineTo(92, 102);
  g.lineTo(82, 148);
  g.lineTo(131, 80);
  g.lineTo(99, 80);
  g.closePath();
  g.fill();
  const map2 = new CanvasTexture(c2);
  map2.colorSpace = SRGBColorSpace;
  const s = new Sprite(new SpriteMaterial({ map: map2, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  s.center.set(0.5, 0.04);
  s.renderOrder = 6;
  return s;
}

// node_modules/three/examples/jsm/postprocessing/Pass.js
var _camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
var FullscreenTriangleGeometry = class extends BufferGeometry {
  constructor() {
    super();
    this.setAttribute("position", new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
    this.setAttribute("uv", new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
  }
};
var _geometry = new FullscreenTriangleGeometry();
var FullScreenQuad = class {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(material) {
    this._mesh = new Mesh(_geometry, material);
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the instance is no longer used in your app.
   */
  dispose() {
    this._mesh.geometry.dispose();
  }
  /**
   * Renders the full screen quad.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   */
  render(renderer) {
    renderer.render(this._mesh, _camera);
  }
  /**
   * The quad's material.
   *
   * @type {?Material}
   */
  get material() {
    return this._mesh.material;
  }
  set material(value) {
    this._mesh.material = value;
  }
};

// app/games/day-shift/film.ts
var pass = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
var depths = `
 uniform highp sampler2D tDepth;uniform mat4 uInv;uniform vec2 uNear;
 float far(float d){return uNear.x*uNear.y/(uNear.y-d*(uNear.y-uNear.x));}
 vec3 at(vec2 uv){float d=texture2D(tDepth,uv).r;vec4 p=uInv*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}`;
var shadeCode = `precision highp float;varying vec2 vUv;${depths}
 uniform vec2 uTexel;uniform float uReach,uZoom;
 void main(){
  float d=texture2D(tDepth,vUv).r;
  if(d>.99999){gl_FragColor=vec4(1.,1000.,0.,1.);return;}
  vec3 p=at(vUv);
  vec3 r=at(vUv+vec2(uTexel.x,0.))-p,l=p-at(vUv-vec2(uTexel.x,0.)),u=at(vUv+vec2(0.,uTexel.y))-p,b=p-at(vUv-vec2(0.,uTexel.y));
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
  float size=min(.16,uZoom*uReach/-p.z),turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),shut=0.;
  for(int i=0;i<10;i++){
   float k=(float(i)+.5)/10.,a=turn+k*21.9911;
   vec3 q=at(vUv+vec2(cos(a)*uTexel.x/uTexel.y,sin(a))*size*k)-p;
   float s=dot(q,q),near=max(0.,1.-s/(uReach*uReach));
   shut+=max(0.,dot(q,n)/sqrt(s+1e-5)-.10)*near;
  }
  gl_FragColor=vec4(clamp(1.-shut*.34,0.,1.),-p.z,0.,1.);
 }`;
var smoothCode = `precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uStep;
 void main(){
  vec4 c=texture2D(tMap,vUv);float sum=c.r,w=1.;
  for(int i=1;i<4;i++){float f=float(i);for(int s=-1;s<2;s+=2){
   vec4 q=texture2D(tMap,vUv+uStep*f*float(s));float k=exp(-f*f*.12)*max(0.,1.-abs(q.g-c.g)*(6./(1.+c.g*.25)));sum+=q.r*k;w+=k;}}
  gl_FragColor=vec4(sum/w,c.g,0.,1.);
 }`;
var softCode = `precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uTexel;uniform vec3 uFocus;${depths}
 void main(){
  vec3 sum=vec3(0.);float w=0.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
   vec2 uv=vUv+vec2(float(x),float(y))*uTexel*1.4;float k=.02+smoothstep(uFocus.x,uFocus.y,far(texture2D(tDepth,uv).r));
   sum+=min(texture2D(tMap,uv).rgb,vec3(6.))*k;w+=k;}
  gl_FragColor=vec4(sum/w,1.);
 }`;
var brightCode = `precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uTexel;
 vec3 lit(vec2 o){vec3 c=min(texture2D(tMap,vUv+o*uTexel).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b)),k=clamp(l-1.0,0.,.7);return c*max(k*k*.6,l-1.70)/max(l,1e-4);}
 void main(){gl_FragColor=vec4((lit(vec2(-1.,-1.))+lit(vec2(1.,-1.))+lit(vec2(-1.,1.))+lit(vec2(1.,1.)))*.25,1.);}`;
var blurCode = `precision highp float;varying vec2 vUv;uniform sampler2D tMap;uniform vec2 uStep;
 void main(){
  vec3 c=texture2D(tMap,vUv).rgb*.2270270;
  c+=(texture2D(tMap,vUv+uStep*1.3846154).rgb+texture2D(tMap,vUv-uStep*1.3846154).rgb)*.3162162;
  c+=(texture2D(tMap,vUv+uStep*3.2307692).rgb+texture2D(tMap,vUv-uStep*3.2307692).rgb)*.0702703;
  gl_FragColor=vec4(c,1.);
 }`;
var finalCode = `varying vec2 vUv;${depths}
 uniform sampler2D tMap,tShade,tSoft,tGlowA,tGlowB,tGlowC;uniform vec3 uFocus;uniform float uAo,uGlow,uWarm,uRich,uEdge,uAspect,uSeed;
 void main(){
  vec3 c=texture2D(tMap,vUv).rgb;
  #if LEVEL>1
   float z=far(texture2D(tDepth,vUv).r);
  #endif
  #if LEVEL>2
   float s=mix(1.,texture2D(tShade,vUv).r,uAo*(1.-smoothstep(28.,70.,z)));c*=mix(vec3(.30,.17,.15),vec3(1.),s);
  #endif
  #if LEVEL>1
   c=mix(c,texture2D(tSoft,vUv).rgb,uFocus.z*smoothstep(uFocus.x,uFocus.y,z));
   c+=(texture2D(tGlowA,vUv).rgb*.50+texture2D(tGlowB,vUv).rgb*.42+texture2D(tGlowC,vUv).rgb*.40)*uGlow;
  #endif
  vec2 q=(vUv-.5)*vec2(min(1.,uAspect),min(1.,1./uAspect))*2.;c*=1.-uEdge*smoothstep(.35,1.5,dot(q,q));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.2126,.7152,.0722));
  g=mix(vec3(l),g,1.+uRich);g=mix(g,g*g*(3.-2.*g),.16);
  g+=uWarm*(vec3(.050,.018,-.034)*smoothstep(.42,1.,l)+vec3(-.016,-.002,.030)*(1.-smoothstep(0.,.42,l)));
  gl_FragColor=vec4(g+(fract(sin(dot(gl_FragCoord.xy+uSeed,vec2(12.9898,78.233)))*43758.5453)-.5)/200.,1.);
 }`;
var Film = class {
  constructor(r) {
    this.r = r;
    /** 3 has everything. 2 drops contact shade, 1 keeps only the color. A slow phone steps down by itself. */
    this.level = 3;
    this.w = 0;
    this.h = 0;
    this.seed = 0;
    this.last = 0;
    this.ready = r.extensions.has("EXT_color_buffer_float") || r.extensions.has("EXT_color_buffer_half_float");
    const rt = (o2 = {}) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, ...o2 });
    const depth = new DepthTexture(4, 4, UnsignedIntType);
    this.main = rt({ depthBuffer: true, samples: 4, depthTexture: depth });
    this.half = [rt(), rt()];
    this.soft = [rt(), rt()];
    this.glow = [0, 1, 2].map(() => [rt(), rt()]);
    const make = (code, uniforms, defines = {}, toneMapped = false) => {
      const m = new ShaderMaterial({ vertexShader: pass, fragmentShader: code, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), defines, depthTest: false, depthWrite: false, toneMapped });
      return { q: new FullScreenQuad(m), m };
    };
    const eye = () => ({ tDepth: depth, uInv: new Matrix4(), uNear: new Vector2() }), v2 = () => new Vector2();
    this.quads = {
      shade: make(shadeCode, { ...eye(), uTexel: v2(), uReach: 0.4, uZoom: 1 }),
      smooth: make(smoothCode, { tMap: null, uStep: v2() }),
      soft: make(softCode, { ...eye(), tMap: null, uTexel: v2(), uFocus: new Vector3() }),
      bright: make(brightCode, { tMap: null, uTexel: v2() }),
      blur: make(blurCode, { tMap: null, uStep: v2() }),
      final: make(finalCode, {
        ...eye(),
        tMap: this.main.texture,
        tShade: this.half[0].texture,
        tSoft: this.soft[0].texture,
        tGlowA: this.glow[0][0].texture,
        tGlowB: this.glow[1][0].texture,
        tGlowC: this.glow[2][0].texture,
        uFocus: new Vector3(),
        uAo: 1,
        uGlow: 1,
        uWarm: 1,
        uRich: 0.1,
        uEdge: 0.3,
        uAspect: 1,
        uSeed: 0
      }, { LEVEL: 3 }, true)
    };
    if (this.ready) this.check(depth);
  }
  /** Some drivers accept all of this and then hand back black. Draw one known color at one known distance and look. */
  check(depth) {
    const r = this.r, out = new WebGLRenderTarget(4, 4, { depthBuffer: false }), px = new Uint8Array(64), cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), s = new Scene();
    const card = new Mesh(new PlaneGeometry(4, 4), new MeshBasicMaterial({ color: new Color(0.5, 0.25, 0.75) }));
    card.position.z = -0.25;
    s.add(card);
    const m = new ShaderMaterial({ vertexShader: pass, fragmentShader: "varying vec2 vUv;uniform sampler2D tMap;uniform highp sampler2D tDepth;void main(){gl_FragColor=vec4(texture2D(tMap,vUv).rgb,texture2D(tDepth,vUv).r);}", uniforms: { tMap: { value: this.main.texture }, tDepth: { value: depth } }, depthTest: false, depthWrite: false, toneMapped: false }), q = new FullScreenQuad(m);
    try {
      r.setRenderTarget(this.main);
      r.render(s, cam);
      r.setRenderTarget(out);
      q.render(r);
      r.readRenderTargetPixels(out, 0, 0, 4, 4, px);
      const near = (i, v2) => Math.abs(px[20 + i] - v2) < 9;
      if (!near(0, 128) || !near(1, 64) || !near(2, 191)) this.ready = false;
      else if (!near(3, 64)) this.level = 1;
    } catch {
      this.ready = false;
    }
    r.setRenderTarget(null);
    out.dispose();
    q.dispose();
    m.dispose();
    card.geometry.dispose();
    card.material.dispose();
  }
  size() {
    const d = this.r.getDrawingBufferSize(new Vector2());
    if (d.x === this.w && d.y === this.h) return;
    this.w = d.x;
    this.h = d.y;
    const f = (n, k) => Math.max(2, Math.round(n / k));
    this.main.setSize(d.x, d.y);
    for (const t of this.half) t.setSize(f(d.x, 2), f(d.y, 2));
    for (const t of this.soft) t.setSize(f(d.x, 4), f(d.y, 4));
    this.glow.forEach((p2, i) => p2.forEach((t) => t.setSize(f(d.x, 4 << i), f(d.y, 4 << i))));
  }
  run(name, to, set = {}) {
    const { q, m } = this.quads[name];
    for (const [k, x] of Object.entries(set)) m.uniforms[k].value = x;
    this.r.setRenderTarget(to);
    q.render(this.r);
  }
  /** Have the graphics driver get every material ready off to the side, so the first frame does not freeze. */
  async warm(scene, camera) {
    const r = this.r;
    try {
      if (this.ready) {
        this.size();
        r.setRenderTarget(this.main);
      }
      const done = r.compileAsync(scene, camera);
      r.setRenderTarget(null);
      await done;
    } catch {
      r.setRenderTarget(null);
    }
  }
  render(scene, camera, look) {
    const r = this.r;
    if (!this.ready) {
      r.setRenderTarget(null);
      r.render(scene, camera);
      return;
    }
    this.size();
    r.setRenderTarget(this.main);
    r.render(scene, camera);
    const px = (t) => new Vector2(1 / t.width, 1 / t.height), near = new Vector2(camera.near, camera.far), inv = camera.projectionMatrixInverse, L = this.level, focus = new Vector3(...look.focus ?? [90, 170, 0]);
    if (L > 2 && look.ao > 0) {
      const [a, b] = this.half;
      this.run("shade", a, { uInv: inv, uNear: near, uTexel: px(a), uReach: look.reach, uZoom: camera.projectionMatrix.elements[5] * 0.5 });
      this.run("smooth", b, { tMap: a.texture, uStep: new Vector2(1 / a.width, 0) });
      this.run("smooth", a, { tMap: b.texture, uStep: new Vector2(0, 1 / a.height) });
    }
    if (L > 1) {
      if (focus.z > 0) {
        const [a, b] = this.soft;
        this.run("soft", a, { tMap: this.main.texture, uTexel: px(a), uFocus: focus, uInv: inv, uNear: near });
        for (const k of [1, 1.9]) {
          this.run("blur", b, { tMap: a.texture, uStep: new Vector2(k / a.width, 0) });
          this.run("blur", a, { tMap: b.texture, uStep: new Vector2(0, k / a.height) });
        }
      }
      let from = this.main.texture;
      this.glow.forEach(([a, b], i) => {
        if (!i) this.run("bright", a, { tMap: from, uTexel: px(a).multiplyScalar(0.5) });
        else this.run("blur", a, { tMap: from, uStep: new Vector2(0, 0) });
        this.run("blur", b, { tMap: a.texture, uStep: new Vector2(1 / a.width, 0) });
        this.run("blur", a, { tMap: b.texture, uStep: new Vector2(0, 1 / a.height) });
        from = a.texture;
      });
    }
    if (this.last !== L) {
      this.last = L;
      const m = this.quads.final.m;
      m.defines.LEVEL = L;
      m.needsUpdate = true;
    }
    this.run("final", null, { uInv: inv, uNear: near, uFocus: focus, uAo: look.ao, uGlow: look.glow, uWarm: look.warm, uRich: look.rich, uEdge: look.edge, uAspect: this.w / this.h, uSeed: this.seed = (this.seed + 1) % 61 });
  }
  dispose() {
    this.main.depthTexture?.dispose();
    for (const t of [this.main, ...this.half, ...this.soft, ...this.glow.flat()]) t.dispose();
    for (const { q, m } of Object.values(this.quads)) {
      q.dispose();
      m.dispose();
    }
  }
};
function surroundings(r) {
  const s = new Scene(), wall2 = (c2, k, w, h, x, y, z, rx = 0, ry = 0) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c2).multiplyScalar(k), side: DoubleSide }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    s.add(m);
  }, half4 = Math.PI / 2;
  wall2(9407108, 0.55, 10, 10, 0, -2.5, 0, half4);
  wall2(13621474, 0.55, 10, 10, 0, 4, 0, half4);
  for (const [x, z, ry] of [[-5, 0, half4], [5, 0, half4], [0, -5, 0], [0, 5, 0]]) wall2(11839900, 0.42, 10, 6.5, x, 0.75, z, 0, ry);
  wall2(16777215, 9, 2.6, 1.1, -1.2, 3.9, 1.2, half4);
  wall2(16777215, 7, 1.2, 2.6, 2.4, 3.9, -0.6, half4);
  wall2(16767392, 7, 0.1, 3, -4.9, 1.2, 1.4);
  wall2(16768171, 6, 2.6, 2.6, -4.9, 1.3, 1.4, 0, half4);
  wall2(12574975, 2.6, 2.2, 1.6, 4.9, 1.4, -1.6, 0, half4);
  const g = new PMREMGenerator(r), t = g.fromScene(s, 0.035).texture;
  g.dispose();
  s.traverse((o2) => {
    if (o2 instanceof Mesh) {
      o2.geometry.dispose();
      o2.material.dispose();
    }
  });
  return t;
}

// app/games/day-shift/railArt.ts
function railArt(scene) {
  const parts = [];
  const fixtures = [];
  const pose = new Object3D();
  const spots2 = /* @__PURE__ */ new Map();
  const finishes = [paint.hot, 1545882, 2588584, paint.blue, 14181955, paint.violet];
  for (const [i, rail] of skateLines().entries()) {
    let place2 = function(x, y, z, w, height, d, turn3 = 0) {
      pose.position.set(a.x + dx * x - dz * z, y, a.z + dz * x + dx * z);
      pose.rotation.y = -angle - turn3;
      pose.scale.set(w, height, d);
      pose.updateMatrix();
      return pose.matrix.clone();
    }, box2 = function(color2, x, y, z, w, height, d, turn3 = 0) {
      parts.push({ matrix: place2(x, y, z, w, height, d, turn3), color: color2 });
    }, stripe2 = function(color2, x, z, w, d, layer = 1, turn3 = 0) {
      box2(color2, x, floor2 + layer * 4e-3 - 2e-3, z, w, 4e-3, d, turn3);
    };
    var place = place2, box = box2, stripe = stripe2;
    const { a, b, height: h, width = 0.16 } = rail;
    const bar = rail.kind === "bar", first = rail.id === "frogtown", bank = rail.id === "marsh";
    const length = Math.hypot(b.x - a.x, b.z - a.z), mid = length / 2;
    const angle = Math.atan2(b.z - a.z, b.x - a.x), dx = Math.cos(angle), dz = Math.sin(angle);
    const hue = finishes[i], floor2 = first ? 0.05 : 0;
    spots2.set(rail.id, place2(mid, h - 0.024, 0, length + 0.012, 0.059, width + 0.022));
    if (rail.id === "river-apron") {
      box2(paint.deck, mid, -0.051, 0, 11.96, 0.115, 2.29);
      for (const u of [0.18, mid, length - 0.18]) box2(paint.blue, u, 0.395, 0, 0.11, 0.79, 0.11);
      box2(paint.edge, mid, h - 0.065, 0, length, 0.13, width);
      box2(10665936, mid, h - 0.012, 0, length, 0.024, width);
      continue;
    }
    if (rail.kind === "curb") {
      const tip = Math.min(1.7, length * 0.21);
      if (Math.round(a.x * 3 + a.z * 7) % 3 === 0) for (const x of [tip / 2, length - tip / 2]) box2(11027258, x, -0.048, 0, tip, 0.104, width + 0.012);
      continue;
    }
    if (rail.kind === "bridge") {
      const count = Math.ceil(length / 1.35);
      box2(12168860, mid, -0.27, 0, length, 0.86, 0.3);
      box2(13287342, mid, 0.18, 0, length, 0.07, 0.36);
      box2(7311244, mid, h - 0.05, 0, length, 0.1, width);
      box2(13227731, mid, h - 0.012, 0, length, 0.024, width);
      for (let j = 0; j <= count; j++) {
        const x = 0.11 + j * (length - 0.22) / count;
        box2(12168860, x, 0.44, 0, 0.16, 0.66, 0.16);
        if (j % 3 === 0) {
          box2(paint.gold, x, 0.645, 0, 0.218, 0.094, 0.218);
          fixtures.push([a.x + dx * x, 0.645, a.z + dz * x]);
        }
      }
      continue;
    }
    if (rail.kind === "bench") {
      box2(paint.steel, mid, h - 0.118, 0, length - 0.13, 0.074, width - 0.055);
      for (const x of [0.29, length - 0.29]) {
        box2(3233639, x, 0.17, 0, 0.135, 0.48, width - 0.14);
        box2(paint.steel, x, 0.01, 0, 0.31, 0.084, width - 0.05);
      }
      for (const side2 of [-1, 0, 1]) {
        box2(side2 ? 11629649 : 13470046, mid, h - 0.043, side2 * 0.18, length, 0.086, 0.162);
        for (const x of [0.29, length - 0.29]) box2(paint.steel, x, h, side2 * 0.18, 0.04, 7e-3, 0.04);
        if (side2) box2(12571095, mid, h - 0.048, side2 * (width / 2 - 0.021), length, 0.096, 0.042);
      }
      continue;
    }
    if (rail.kind === "planter") {
      box2(10443335, mid, 0.12, 0, length - 0.11, 0.34, width - 0.1);
      box2(14056022, mid, h - 0.148, 0, length, 0.162, width);
      box2(3372122, mid, h - 0.073, 0, length - 0.08, 0.036, width - 0.1);
      for (const side2 of [-1, 1]) {
        box2(15585718, mid, h - 0.04, side2 * (width / 2 - 0.116), length, 0.08, 0.232);
        box2(15585718, mid + side2 * (mid - 0.067), h - 0.04, 0, 0.134, 0.08, 0.26);
      }
      for (let x = 0.29; x < length - 0.24; x += 0.27) {
        box2(8894794, x, h - 0.055, 0, 0.21, 0.078, 0.145, Math.sin(x * 8) * 0.4);
      }
      continue;
    }
    const start2 = bank ? -5.85 : -8.3, end = length + (first ? 7.6 : 7.8);
    const side = first ? 0.73 : 1.39;
    box2(13154228, (start2 + end) / 2, floor2 - 0.06, 0, end - start2, 0.12, 2 * side);
    for (let x = start2 + 2.6; x < end - 0.2; x += 2.6) stripe2(11509404, x, 0, 0.034, 2 * side);
    for (const s of [-1, 1]) {
      const z = s * (side - 0.08);
      stripe2(paint.steel, (start2 + end) / 2, z, end - start2, 0.09, 2);
      stripe2(hue, mid, z, length + 0.96, 0.1, 3);
      const endX = s < 0 ? 0 : length;
      const cue = endX + s * (bank && s < 0 ? 4.8 : 6.4);
      stripe2(paint.deck, cue, 0, 1.66, 1.19, 2);
      for (const j of [-1, 1]) {
        for (const k of [-1, 1]) {
          stripe2(j === s ? paint.white : paint.gold, cue + j * 0.329, k * 0.21, 0.615, 0.163, 3, s * k * 0.82);
        }
        stripe2(paint.white, cue + s * 0.95, j * 0.32, 0.121, 0.37, 2);
      }
      if (!bank || s > 0) {
        const x = endX + s * 4.57;
        stripe2(paint.deck, x, 0, 1.37, 0.91, 2);
        stripe2(paint.white, x - 0.46, 0, 0.128, 0.609, 3);
        stripe2(paint.white, x - 0.312, 0.241, 0.412, 0.127, 3);
        stripe2(paint.gold, x + 0.261, 0.061, 0.282, 0.107, 3);
        for (const k of [-1, 1]) stripe2(paint.gold, x + 0.261 + k * 0.129, 0, 0.129, 0.64, 3, -k * 0.351);
      }
      for (let j = 0; j < 3; j++) stripe2(paint.white, endX + s * (1.21 + j * 0.8), 0, 0.48, 0.074, 2);
      for (let j = 0; j < 4; j++) stripe2(j % 2 ? paint.edge : paint.gold, endX + s * (0.24 + j * 0.16), 0, 0.16, 1.01, 2);
    }
    if (bar) {
      const count = 1 + Math.ceil((length - 0.84) / 3.4);
      stripe2(10523288, mid + 0.16, 0.22, length, 0.165, 2);
      for (let j = 0; j < count; j++) {
        const x = 0.42 + j * (length - 0.84) / (count - 1);
        box2(paint.steel, x, floor2 + 0.032, 0, 0.33, 0.064, 0.56);
        for (const s of [-1, 1]) box2(paint.white, x, floor2 + 0.074, s * 0.201, 0.055, 0.02, 0.055);
        box2(hue, x, h / 2, 0, 0.12, h - 0.05, 0.125);
        box2(paint.deck, x, h - 0.148, 0, 0.23, 0.108, 0.139);
      }
      box2(paint.deck, mid, h - 0.075, 0, length, 0.145, 0.156);
      box2(hue, mid, h - 0.075, 0, length - 0.09, 0.078, 0.162);
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) box2(j === 1 ? paint.edge : paint.gold, mid + s * (mid - 0.14 - j * 0.135), h - 0.08, 0, 0.129, 0.119, 0.17);
      }
    } else {
      stripe2(9864074, mid + 0.13, 0.13, length + 0.12, 0.78, 2);
      box2(paint.deck, mid, 0.094, 0, length - 0.19, 0.188, 0.55);
      const n = Math.ceil(length / 2.6), pitch = length / n;
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * pitch;
        box2(j % 2 ? 14335399 : 14993587, x, h * 0.5 + 0.046, 0, pitch - 0.022, h - 0.15, 0.727);
        box2(hue, x, h - 0.188, 0, pitch - 0.022, 0.128, 0.735);
        for (const s of [-1, 1]) box2(paint.white, x, h - 0.188, s * 0.372, 0.089, 0.089, 0.017);
      }
      box2(paint.steel, mid, h - 0.061, 0, length, 0.102, 0.766);
      for (const s of [-1, 1]) box2(paint.white, mid + s * (mid - 0.23), h - 0.064, 0, 0.3, 0.071, 0.77);
    }
    box2(13952745, mid, h - 0.012, 0, length, 0.024, width);
  }
  const unit2 = new BoxGeometry();
  unit2.userData.fixtures = fixtures;
  const art2 = new InstancedMesh(unit2, new MeshLambertMaterial(), parts.length);
  const tint2 = new Color();
  parts.forEach(({ matrix, color: color2 }, i) => {
    art2.setMatrixAt(i, matrix);
    art2.setColorAt(i, tint2.setHex(color2));
  });
  art2.name = "LA skate spots";
  const rim2 = new Mesh(unit2, new MeshBasicMaterial({ color: paint.mint }));
  rim2.visible = false;
  rim2.matrixAutoUpdate = false;
  (scene.getObjectByName("Los Angeles streets") ?? scene).add(art2);
  scene.add(rim2);
  return (activeId, t) => {
    const at2 = spots2.get(activeId);
    rim2.visible = !!at2;
    if (at2) {
      rim2.matrix.copy(at2);
      rim2.matrixWorldNeedsUpdate = true;
      rim2.material.color.setHex(paint.mint).lerp(tint2.setHex(paint.white), 0.28 + 0.21 * Math.sin(t * 5));
    }
  };
}

// app/games/day-shift/rallyArt.ts
function raceArt(scene) {
  const root = new Group();
  scene.add(root);
  const hot = new MeshStandardMaterial({ color: 16734246 });
  const white4 = new MeshBasicMaterial({ color: 16775909 });
  const ink = new MeshBasicMaterial({ color: 1647424 });
  const lemon = new MeshBasicMaterial({ color: 16768055 });
  const blue2 = new MeshBasicMaterial({ color: paint.mint });
  const roll = new Shape();
  roll.moveTo(0.14, 0.85);
  roll.lineTo(-0.55, -0.08);
  roll.lineTo(-0.088, -0.08);
  roll.lineTo(-0.23, -0.86);
  roll.lineTo(0.55, 0.13);
  roll.lineTo(0.08, 0.13);
  roll.closePath();
  const shape = new ExtrudeGeometry(roll, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.04, bevelSegments: 1 });
  const arc = new TorusGeometry(1.028, 0.072, 5, 36);
  const cone = new CylinderGeometry(0.125, 0.54, 1.27, 12), band2 = new CylinderGeometry(0.244, 0.356, 0.31, 12);
  const base = new BoxGeometry(1.28, 0.18, 1.28);
  const items = Array.from({ length: 4 }, () => {
    const circle2 = new Mesh(arc, lemon), bolt2 = new Mesh(shape, lemon);
    circle2.add(bolt2);
    const marker = new Mesh(base, ink), top = new Mesh(cone, hot), stripe = new Mesh(band2, white4);
    top.position.y = 0.702;
    stripe.position.y = 0.826;
    marker.add(top, stripe);
    root.add(circle2, marker);
    return { circle: circle2, marker, bolt: bolt2 };
  });
  const guide = new InstancedMesh(new BoxGeometry(0.14, 0.085, 1.36), blue2, 50);
  guide.frustumCulled = false;
  root.add(guide);
  const banner = new Group();
  const pole = new BoxGeometry(0.23, 4.8, 0.23);
  for (const side of [-1, 1]) {
    const post2 = new Mesh(pole, ink);
    post2.position.set(3.79 * side, 2.4, 0);
    banner.add(post2);
  }
  const square = new BoxGeometry(0.64, 0.61, 0.15);
  for (let i = 0; i < 24; i++) {
    const tile = new Mesh(square, i % 2 === (i < 12 ? 0 : 1) ? white4 : ink);
    tile.position.set((i % 12 - 5.5) * 0.64, i < 12 ? 4.18 : 4.79, 0);
    banner.add(tile);
  }
  root.add(banner);
  const dummy = new Object3D();
  return (race, t) => {
    root.visible = !!race;
    if (!race) return;
    const c2 = race.course, s = race.data;
    items.forEach(({ circle: circle2, marker, bolt: bolt2 }, i) => {
      const m = c2.marks[s.next + i];
      marker.visible = circle2.visible = !!m;
      if (!m) return;
      const a = c2.pose(m.at, m.lane), b = c2.pose(m.at, m.block);
      circle2.position.set(a.x, 1.52 + Math.sin(t * 5 + i) * 0.12, a.z);
      circle2.rotation.y = a.angle + Math.PI;
      bolt2.rotation.y = 0.45 * Math.sin(t * 5);
      marker.position.set(b.x, 0.21, b.z);
    });
    let n = 0;
    for (let p2 = Math.max(0, Math.floor(s.at / 2) * 2 - 6); p2 <= Math.min(s.at + 42, c2.length); p2 += 2) {
      for (const side of [-1.56, 1.56]) {
        const q = c2.pose(p2, side);
        dummy.position.set(q.x, 0.155, q.z);
        dummy.rotation.y = q.angle;
        dummy.updateMatrix();
        guide.setMatrixAt(n++, dummy.matrix);
      }
    }
    guide.count = n;
    guide.instanceMatrix.needsUpdate = true;
    const end = c2.pose(c2.length);
    banner.visible = s.at > c2.length - 60;
    banner.position.set(end.x, 0, end.z);
    banner.rotation.y = end.angle;
  };
}

// app/games/day-shift/scene.ts
var { lerp } = MathUtils;
var pi2 = Math.PI;
function live(root) {
  root.traverse((o2) => {
    if (!(o2 instanceof Mesh)) return;
    o2.castShadow = o2.receiveShadow = true;
    for (const m of Array.isArray(o2.material) ? o2.material : [o2.material]) shaded(m);
  });
}
var step = (x, z) => {
  const d = streetDistance(x, z);
  return d > 0.14 ? 0 : -DIP * (1 - MathUtils.smoothstep(d, -0.05, 0.14));
};
var hosts = { shop: "jo", griffith: "celeste", hollywood: "ray", lake: "iris", tacos: "nico", echo: "june", river: "milo", stadium: "lou", market: "rosa", station: "kai", downtown: "sam" };
function swan() {
  const root = new Group();
  function oval(tint2, x, y, z, w, h, d) {
    const part = new Mesh(new SphereGeometry(1, 12, 9), new MeshStandardMaterial({ color: tint2, roughness: 0.64 }));
    root.add(part);
    part.scale.set(w, h, d);
    part.position.set(x, y, z);
    return part;
  }
  const foam = 16776435;
  oval(foam, 0, 0.26, 0, 1, 0.38, 1.67);
  oval(paint.blue, 0, 0.53, 0, 0.78, 0.13, 1.1);
  for (const s of [-1, 1]) {
    oval(foam, s * 0.81, 0.64, -0.3, 0.25, 0.51, 1.06).rotation.x = 0.33;
    oval(paint.edge, s * 0.202, 1.81, 1.33, 0.048, 0.057, 0.08);
  }
  oval(foam, 0, 1, 1.18, 0.2, 0.83, 0.23).rotation.x = 0.13;
  oval(foam, 0, 1.76, 1.28, 0.241, 0.255, 0.289);
  oval(16741925, 0, 1.7, 1.61, 0.16, 0.086, 0.21);
  return root;
}
function badge3(done) {
  const c2 = document.createElement("canvas");
  c2.width = c2.height = 128;
  const g = c2.getContext("2d");
  g.shadowColor = "rgba(0,0,0,.35)";
  g.shadowBlur = 9;
  g.shadowOffsetY = 4;
  g.fillStyle = done ? "#2b7fbd" : "#ffffff";
  g.beginPath();
  g.arc(64, 57, 44, 0, 2 * pi2);
  g.fill();
  g.beginPath();
  g.moveTo(50, 95);
  g.lineTo(78, 95);
  g.lineTo(64, 116);
  g.fill();
  g.shadowColor = "transparent";
  g.strokeStyle = done ? "#ffffff" : "#2b7fbd";
  g.beginPath();
  g.lineCap = "round";
  g.lineWidth = 13;
  if (done) {
    g.moveTo(43, 57);
    g.lineTo(57, 71);
    g.lineTo(85, 43);
  } else {
    g.moveTo(64, 31);
    g.lineTo(64, 60);
    g.moveTo(64, 81);
    g.lineTo(64, 82);
  }
  g.stroke();
  const tex = new CanvasTexture(c2);
  tex.colorSpace = SRGBColorSpace;
  return new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false });
}
var outside = 0.72;
var street = { ao: 0.62, reach: 0.85, glow: 0.6, warm: 0.75, rich: 0.1, edge: 0.22 };
async function renderCity(canvas, game, people = Promise.resolve()) {
  const r = new WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: "high-performance" });
  slow.shade = !compares(r);
  const film2 = new Film(r), air2 = surroundings(r);
  r.shadowMap.enabled = true;
  r.shadowMap.type = PCFSoftShadowMap;
  r.toneMapping = ACESFilmicToneMapping;
  r.toneMappingExposure = outside;
  const scene = new Scene(), camera = new PerspectiveCamera(51, 1, 0.08, 480);
  scene.fog = new Fog(15323060, 50, 420);
  const sun = new DirectionalLight(16769459, 2.04);
  const hemi = new HemisphereLight(14478591, 12623750, 1.5), fill = new DirectionalLight(16772829, 0.95);
  scene.add(hemi, sun, sun.target, fill, fill.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -5e-4;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });
  const shop3 = byId.shop;
  const town3 = streets(scene, r);
  landmarks(scene);
  let light2 = 1;
  const cool = new Color();
  const highlights = railArt(scene);
  rampArt(scene);
  const lights2 = nightLights(scene), circuit = raceArt(scene);
  let dusk2 = false;
  const plots = scene.children.filter((o2) => o2.userData.place);
  {
    const { x, z } = game.player;
    town3.step(x, z, 0);
    camera.position.set(x, 3, z + 6);
    camera.lookAt(x, 1, z);
    camera.updateMatrixWorld();
    void film2.warm(scene, camera);
  }
  try {
    await people;
  } catch (e) {
    r.dispose();
    throw e;
  }
  const target = new Vector3(), ground = new Plane(new Vector3(0, 1, 0), 0), ray = new Raycaster();
  const pivotCorrection = new Vector3();
  let who = me(), rank = 0, boarding = false;
  const actor = new Person(dress(who)), truck = van(), deck = makeDeck(), dog = puppy(), boat = swan();
  scene.add(actor.root, truck.root, deck, dog.root, boat);
  const badgeMat = [badge3(false), badge3(true)];
  const shade = new MeshBasicMaterial({ color: paint.edge, opacity: 0.16, transparent: true, depthWrite: false });
  const oval = new CircleGeometry(1, 18).rotateX(-pi2 / 2);
  function shadow(obj, w2, d) {
    const m = new Mesh(oval, shade);
    m.scale.set(w2 * 0.8, 1, d * 0.8);
    m.position.set(0, 0.02, 0);
    m.visible = false;
    obj.add(m);
    return m;
  }
  const feet = new Group();
  scene.add(feet);
  shadow(feet, 0.61, 0.41);
  shadow(truck.root, 1.3, 2.35);
  shadow(dog.root, 0.33, 0.41);
  const contacts = places.map(({ id }, i) => {
    const p2 = door(id), npc = new Extra(castLook(hosts[id])), mark = new Sprite(badgeMat[0]);
    npc.root.position.set(p2.x, 0, p2.z);
    shadow(npc.root, 0.52, 0.34);
    scene.add(npc.root, mark);
    void i;
    return { id, p: p2, npc, mark, offset: 0 };
  });
  const small = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, life = new StreetLife(small ? 14 : 20, small ? 9 : 13, (id) => id % 16 === 7 ? 2.9 : 1.9);
  const autos = life.cars.map((c2) => {
    const o2 = car(c2.id);
    live(o2);
    shadow(o2, 1.05, c2.half);
    o2.visible = false;
    scene.add(o2);
    return o2;
  });
  const late = life.people.map((_, i) => {
    const npc = new Extra(stranger(i * 3 + 1));
    shadow(npc.root, 0.47, 0.32);
    npc.root.visible = false;
    scene.add(npc.root);
    return { npc, busy: 0, hop: -9, out: 0 };
  });
  const scram = (w2, t) => {
    if (t - w2.hop < 3.2) return false;
    w2.hop = t;
    w2.npc.play("cheer", "wow");
    w2.busy = t + 2.6;
    return true;
  };
  const headed = (o2, ahead, wide) => {
    const a = game.data.angle, p2 = game.player, s = Math.sin(a), c2 = Math.cos(a), dx = o2.x - p2.x, dz = o2.z - p2.z, u = (dx * s + dz * c2) * (game.wheel.pace < 0 ? -1 : 1);
    return u > -1 && u < ahead && Math.abs(dx * c2 - dz * s) < wide;
  };
  const you = { x: 0, z: 0, vx: 0, vz: 0, r: 0.4, van: false }, lit = { c: null }, around = [];
  let quietStreet = true, bumpAt = -9, waited = 0;
  function townsfolk(t, dt, hide, fresh2) {
    const p2 = game.player;
    if (hide) {
      game.rigs.length = 0;
      game.passing.far = 99;
      if (!quietStreet) {
        quietStreet = true;
        life.clear();
        for (const o2 of autos) o2.visible = false;
        for (const w2 of late) w2.npc.root.visible = false;
      }
      return;
    }
    const a = game.data, start2 = fresh2 || quietStreet, steering = game.driving && !game.route.length;
    if (start2 && !quietStreet) life.clear();
    quietStreet = false;
    Object.assign(you, { vx: start2 || !dt ? 0 : clamp((p2.x - you.x) / dt, -30, 30), vz: start2 || !dt ? 0 : clamp((p2.z - you.z) / dt, -30, 30), x: p2.x, z: p2.z, van: game.driving });
    around.length = 0;
    if (!game.driving) {
      const s = Math.sin(a.van.angle), c2 = Math.cos(a.van.angle);
      for (const o2 of [-1.4, 0, 1.4]) around.push({ x: a.van.x + s * o2, z: a.van.z + c2 * o2, r: 1 });
    }
    for (const f of game.folk) around.push({ x: f.cart.x, z: f.cart.z, r: 0.95 }, { x: f.x, z: f.z, r: 0.3 });
    for (let i = 0; i < late.length; i++) life.people[i].hold = !!late[i].busy;
    if (steering && game.wheel.hit > 0.14) {
      const s = Math.sin(a.angle), c2 = Math.cos(a.angle), q = game.wheel.pace < 0 ? -1 : 1, who2 = life.bump(p2.x + s * 2 * q, p2.z + c2 * 2 * q, game.wheel.hit, s * q, c2 * q);
      if (who2 && t - bumpAt > 1.5) {
        bumpAt = t;
        game.deed("dent");
      }
      if (who2 && t > quiet - 8) {
        hush();
        const b = bubble(pickOf(barks.dent));
        scene.add(b);
        chat = { s: b, who: autos[who2.id], at: t };
        quiet = t + 6;
      }
    }
    game.rigs.length = 0;
    life.step(dt, t, you, around, start2);
    game.passing.far = 99;
    life.cars.forEach((c2, i) => {
      const o2 = autos[i], d = c2.on ? distance(c2, p2) : 99, over = game.driving && !steering && d < 2.8;
      o2.visible = c2.on && d < 74 && !over;
      if (!o2.visible) return;
      if (d < game.passing.far) {
        game.passing.far = d;
        game.passing.v = c2.v;
      }
      const x = c2.x + c2.px, z = c2.z + c2.pz;
      o2.position.set(x, -DIP, z);
      o2.rotation.y = c2.yaw;
      o2.rotation.z = (c2.px * Math.cos(c2.yaw) - c2.pz * Math.sin(c2.yaw)) * -0.05 * Math.min(1, c2.sore);
      o2.scale.setScalar(0.3 + 0.7 * c2.shown);
      if (d < 11) {
        game.bumps.push(block(x, z, 1.9, c2.half * 2 + 0.1, c2.yaw, 1.5));
        const bus = c2.half > 2.5;
        game.rigs.push({ x, z, angle: c2.yaw, kind: bus ? "bus" : c2.id % 9 === 4 ? "taxi" : "car", w: 0.92, d: c2.half, h: bus ? 2.66 : 1.38 });
      }
    });
    life.people.forEach((q, i) => {
      const w2 = late[i], o2 = w2.npc.root, d = q.on ? distance(q, p2) : 99;
      o2.visible = q.on && d < 58;
      if (!o2.visible) return;
      if (w2.busy && t > w2.busy) {
        w2.busy = 0;
        w2.npc.play("none", "calm");
      }
      const k = (t - w2.hop) / 0.52, up2 = k >= 0 && k < 1 ? 0.62 * Math.sin(pi2 * k) : 0, run = t - w2.hop < 2.4;
      w2.out += ((run ? 1.05 : 0) - w2.out) * (1 - Math.exp(-dt * (run ? 8 : 1.6)));
      o2.position.set(q.x - Math.cos(q.yaw) * w2.out, up2, q.z + Math.sin(q.yaw) * w2.out);
      o2.rotation.y = w2.busy && d < 9 ? Math.atan2(p2.x - q.x, p2.z - q.z) : q.yaw;
      o2.scale.setScalar(0.3 + 0.7 * q.shown);
      if (steering && game.speed > 3.4 && headed(o2.position, 2.6 + game.speed * 0.42, 1.75) && scram(w2, t)) {
        shout("van", t, 9);
        game.deed("scram");
      }
      if (d < 9 && !(up2 && game.driving)) game.bumps.push(post(o2.position.x, o2.position.z, 0.24, 1.7));
      w2.npc.update(t, dt, q.v);
    });
    for (const c2 of life.honks.splice(0)) {
      const d = distance(c2, p2);
      honks.push({ pitch: c2.pitch, far: d });
      if (c2.sore < 2.5 && d < 20) game.deed("jam");
      if (d < 13 && c2.sore < 2.5 && t > quiet - 6) {
        hush();
        const s = bubble(pickOf(barks.jam));
        scene.add(s);
        chat = { s, who: autos[c2.id], at: t };
        quiet = t + 6;
      }
    }
    if (steering && game.speed > 4 && ranRed(t, p2.x, p2.z, you.vx, you.vz, lit) && shout("red", t, 24, "point")) game.deed("red");
    const idle = a.ride === "foot" && game.speed < 0.1 && !game.route.length && streetMap().corners.some((c2) => c2.g.lit && Math.hypot(c2.x - p2.x, c2.z - p2.z) < 11);
    waited = idle ? waited + dt : 0;
    if (waited > 1) game.deed("patience", waited, true);
  }
  const walkers = late, honks = [];
  let chat = null, quiet = 4, ran = 0;
  const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
  function shout(kind, t, range = 9, act) {
    const p2 = game.player, near = [...walkers.map((w3) => w3.npc), ...contacts.map((c2) => c2.npc)].filter((n) => n.root.visible && Math.hypot(n.root.position.x - p2.x, n.root.position.z - p2.z) < range).sort((a, b) => a.root.position.distanceTo(actor.root.position) - b.root.position.distanceTo(actor.root.position))[0];
    if (!near) return false;
    hush();
    const s = bubble(pickOf(barks[kind]));
    scene.add(s);
    chat = { s, who: near.root, at: t };
    quiet = t + 7 + Math.random() * 6;
    const w2 = walkers.find((x) => x.npc === near);
    if (w2 && act) {
      near.play(act, act === "facepalm" ? "sad" : "happy");
      w2.busy = t + 1.7;
    }
    return true;
  }
  function honk(t) {
    let jumped = false, cars = 0;
    for (const w2 of walkers) if (w2.npc.root.visible && distance(w2.npc.root.position, game.player) < 9 && scram(w2, t)) jumped = true;
    if (jumped || t > quiet - 5) shout("honk", t, 11);
    for (const o2 of autos) if (o2.visible && distance(o2.position, game.player) < 16) cars++;
    return cars;
  }
  function hush() {
    if (chat) {
      chat.s.material.map?.dispose();
      chat.s.material.dispose();
      chat.s.removeFromParent();
      chat = null;
    }
  }
  let locals = [], crowd = null;
  function gather() {
    if (crowd === game.folk) return;
    crowd = game.folk;
    hush();
    for (const l of locals) {
      l.npc.dispose();
      l.npc.root.removeFromParent();
      discard(l.art);
      l.mark.material.map?.dispose();
      l.mark.material.dispose();
      l.mark.removeFromParent();
    }
    locals = crowd.map((f) => {
      const npc = new Extra(castLook(f.favor.look)), art2 = makeCart(f.favor), mark = helpSprite();
      npc.root.position.set(f.x, 0, f.z);
      npc.root.rotation.y = f.yaw;
      shadow(npc.root, 0.5, 0.34);
      art2.position.set(f.cart.x, 0, f.cart.z);
      art2.rotation.y = f.yaw;
      scene.add(npc.root, art2, mark);
      live(art2);
      return { f, npc, art: art2, mark, at: -9 };
    });
  }
  function neighbors(t, dt, hide) {
    gather();
    const p2 = game.player, talking = !!game.camera?.at;
    for (const l of locals) {
      const { f, npc, art: art2, mark } = l, d = distance(p2, f);
      if (d < 9) game.bumps.push(post(f.x, f.z, 0.26, 1.7), post(f.cart.x, f.cart.z, 0.92, 1.5));
      npc.root.visible = art2.visible = !hide && d < 74;
      mark.visible = npc.root.visible && !f.done && !talking && d < 60;
      if (!npc.root.visible) continue;
      const near = d < 9 || talking, turn3 = near ? Math.atan2(p2.x - f.x, p2.z - f.z) : f.yaw, off = Math.atan2(Math.sin(turn3 - npc.root.rotation.y), Math.cos(turn3 - npc.root.rotation.y));
      npc.root.rotation.y += off * (1 - Math.exp(-dt * 6));
      npc.gaze = near ? eye.set(p2.x, 1.6, p2.z).clone() : null;
      const act = talking && d < 3 ? f.mood === "cheer" ? "cheer" : "talk" : f.done ? d < 9 ? "thumbs" : "none" : d < 15 ? "wave" : "think";
      npc.play(act, f.done || f.mood === "cheer" ? "happy" : talking ? "talk" : "sad");
      npc.update(t, dt, 0);
      const far = clamp(camera.position.distanceTo(npc.root.position) / 10, 0.86, 2.3);
      mark.scale.set(0.74 * far, 0.88 * far, 1);
      mark.position.set(f.x, 2.12 * (npc.style.height ?? 1) + 0.1 * Math.sin(t * 3.4 + f.x), f.z);
    }
  }
  let rays = null;
  const beacons = () => rays ?? (rays = lamps().map((p2) => {
    const b = beam(p2);
    scene.add(b);
    return b;
  }));
  const fly = { x: 0, z: 0, r: 9, h: 4, a: 0, on: false };
  const pin = pinSprite();
  scene.add(pin);
  const pad = new Mesh(new RingGeometry(0.74, 0.92, 48).rotateX(-pi2 / 2), new MeshBasicMaterial({ color: 2850749, transparent: true, opacity: 0.95, depthWrite: false }));
  pad.renderOrder = 4;
  scene.add(pad);
  const material = (color3) => new MeshBasicMaterial({ color: color3 });
  const gold2 = material(paint.gold), mint = material(paint.mint);
  const ring = new Mesh(new TorusGeometry(1.04, 0.063, 7, 48), gold2);
  ring.rotation.x = pi2 / 2;
  scene.add(ring);
  const dot = new SphereGeometry(0.105, 6, 5);
  const dots = Array.from({ length: 28 }, () => {
    const o2 = new Mesh(dot, mint);
    scene.add(o2);
    return o2;
  });
  const tickets = Array.from({ length: 3 }, () => {
    const o2 = new Mesh(new BoxGeometry(1.16, 0.62, 0.1), gold2);
    const band2 = new Mesh(new BoxGeometry(0.118, 0.625, 0.108), material(paint.hot));
    band2.position.x = 0.31;
    o2.add(band2);
    scene.add(o2);
    return o2;
  });
  const hoops = shoreline.map((p2, i) => {
    const o2 = new Mesh(new TorusGeometry(1.66, 0.106, 8, 38), gold2);
    o2.position.set(p2.x, 1.55, p2.z);
    const prev = shoreline[i - 1] || lakes[1];
    o2.rotation.y = Math.atan2(p2.x - prev.x, p2.z - prev.z);
    scene.add(o2);
    return o2;
  });
  const sparkle = new InstancedMesh(new BoxGeometry(0.09, 0.21, 0.05), gold2, 68);
  const color2 = new Color(), matrix = new Object3D();
  for (let i = 0; i < 68; i++) sparkle.setColorAt(i, color2.setHex([paint.blue, paint.hot, paint.gold, paint.mint][i % 4]));
  sparkle.material = material(16777215);
  scene.add(sparkle);
  sparkle.frustumCulled = false;
  actor.root.rotation.order = truck.root.rotation.order = "YXZ";
  const pink2 = new InstancedMesh(new CylinderGeometry(1, 1, 0.17, 14), new MeshStandardMaterial({ color: 16740264, roughness: 0.45, emissive: 16732051, emissiveIntensity: 0.35 }), tape.length);
  pink2.castShadow = true;
  pink2.frustumCulled = false;
  scene.add(pink2);
  let peeled = -1;
  const sparks = new InstancedMesh(new BoxGeometry(0.022, 0.022, 0.2), new MeshBasicMaterial({ color: 16777215, toneMapped: false }), 26);
  sparks.frustumCulled = false;
  for (let i = 0; i < 26; i++) sparks.setColorAt(i, color2.setHex([16774084, 16765527, 16751150][i % 3]));
  scene.add(sparks);
  const falls = [], kicked = new Puffs(110, shared);
  scene.add(kicked.mesh);
  actor.gait.land = (l) => {
    if (game.boating || game.driving) return;
    const lawn = parks.some((q) => ((l.x - q.x) / q.rx) ** 2 + ((l.z - q.z) / q.rz) ** 2 < 1) && !streetAt(l.x, l.z), on = lawn ? "grass" : "stone", a = game.data.angle;
    falls.push({ ...l, on });
    if (falls.length > 6) falls.shift();
    kicked.step(l, on, Math.sin(a) * game.speed, Math.cos(a) * game.speed);
  };
  for (const o2 of [truck.root, dog.root, boat, actor.root, deck]) live(o2);
  const junk = new Clutter(step), knocks = [], hitter = { x: 0, z: 0, vx: 0, vz: 0, air: 0, r: 0.32 }, went = new Vector3();
  scene.add(junk.group);
  const skids = new Skids();
  scene.add(skids.mesh);
  let fume = 0;
  let w = 0, h = 0, lastTitle = true, first = true, groundLift = 0;
  const focus = new Vector3(), eye = new Vector3(), chase = { d: 6.6, h: 3.15, y: 1.32, f: 55, r: 1 };
  let pull = 1, side = 1, jolt = 0, swing = 0;
  let sharp = 1, was = 1, lag = 0.016, slowFor = 0;
  function pacing(dt) {
    if (dt <= 0 || dt >= 0.1) return;
    lag += (dt - lag) * 0.04;
    slowFor = lag > 0.0235 ? slowFor + dt : 0;
    if (slowFor > 1.6 && (sharp > 0.5 || film2.level > 1)) {
      slowFor = 0;
      lag = 0.018;
      if (sharp < 0.9 && film2.level > 2) film2.level = 2;
      else if (sharp < 0.6 && film2.level > 1) film2.level = 1;
      else sharp = Math.max(0.5, sharp * 0.82);
    }
  }
  function draw(t, dt, intro) {
    const W3 = canvas.clientWidth || 1, H2 = canvas.clientHeight || 1;
    pacing(dt);
    const solid2 = game.bumps;
    solid2.length = 0;
    if (w !== W3 || h !== H2 || sharp !== was) {
      w = W3;
      h = H2;
      was = sharp;
      r.setPixelRatio(Math.max(0.7, Math.min(2, devicePixelRatio || 1, Math.sqrt(24e5 / (W3 * H2))) * sharp));
      r.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const a = game.data, p2 = game.player, skating = a.ride === "skate";
    const late2 = a.night || !!game.flight || daylight(game.hour) < 0.3;
    if (late2 !== dusk2 || fly.on !== !!game.flight) {
      dusk2 = late2;
      fly.on = !!game.flight;
      const haze = scene.fog;
      haze.near = fly.on ? 90 : 60;
      haze.far = fly.on ? 420 : 250;
    }
    const to = fly.on || a.night ? 0 : daylight(game.hour);
    light2 = first ? to : light2 + clamp(to - light2, -dt * 0.35, dt * 0.35);
    setDay(light2);
    {
      const { uSunC: q, uSkyC: e, uDirtC: g } = shared, m = Math.max(q.value.x, q.value.y, q.value.z), n2 = Math.max(e.value.x, e.value.y, e.value.z);
      sun.intensity = m * pi2 * 0.86;
      sun.color.setRGB(q.value.x / m, q.value.y / m, q.value.z / m);
      hemi.intensity = n2 * pi2;
      hemi.color.setRGB(e.value.x / n2, e.value.y / n2, e.value.z / n2);
      hemi.groundColor.setRGB(g.value.x / n2, g.value.y / n2, g.value.z / n2);
    }
    fill.intensity = lerp(0.8, 0.55, light2);
    scene.fog.color.setRGB(shared.uHor.value.x * 0.8, shared.uHor.value.y * 0.85, shared.uHor.value.z).lerp(cool.setRGB(shared.uCool.value.x, shared.uCool.value.y, shared.uCool.value.z), 0.5);
    r.toneMappingExposure = light2 > 0.5 ? lerp(0.92, outside, light2 * 2 - 1) : lerp(1.25, 0.92, light2 * 2);
    lights2(t, dusk2, a.night || fly.on, fly.on ? 3.2 : 1, p2.x, p2.z);
    const snap = first || lastTitle !== intro || Math.hypot(focus.x - p2.x, focus.z - p2.z) > 14;
    const blend = snap ? 1 : 1 - Math.exp(-9 * dt);
    const shot = game.camera, race = game.race;
    circuit(race, t);
    highlights(skating && game.skate.spot ? game.skate.spot.id : "", t);
    if (race) {
      const at2 = race.data.at, c2 = race.course;
      const front = c2.pose(at2 + 7), back = c2.pose(at2 - 4), center = c2.pose(at2);
      const dir = Math.atan2(front.x - back.x, front.z - back.z);
      const factor = clamp(0.79 + 0.27 / camera.aspect, 0.94, 1.3);
      camera.position.set(center.x - Math.sin(dir) * 10.3 * factor, 7.75 * factor, center.z - Math.cos(dir) * 10.3 * factor);
      camera.lookAt(center.x + Math.sin(dir) * 6.65, 0.53, center.z + Math.cos(dir) * 6.65);
    } else if (game.flight) {
      const f = game.flight, goal2 = beacons()[f.at]?.position, ease = (n2) => 1 - Math.exp(-dt * n2);
      if (!f.t) {
        hush();
        Object.assign(fly, { x: p2.x, z: p2.z, r: 8, h: 3.4, a: pi2 - a.angle });
      }
      f.t += dt;
      const tx = goal2 ? goal2.x : 52, tz = goal2 ? goal2.z : 58, gap = Math.hypot(tx - fly.x, tz - fly.z);
      fly.x += (tx - fly.x) * ease(goal2 ? 1.3 : 0.8);
      fly.z += (tz - fly.z) * ease(goal2 ? 1.3 : 0.8);
      fly.r += ((goal2 ? 27 : 100) + gap * 0.2 - fly.r) * ease(1.3);
      fly.h += ((goal2 ? 13 : 46) + gap * 0.32 - fly.h) * ease(1.3);
      fly.a += goal2 ? dt * 0.07 : Math.atan2(Math.sin(3.3 - fly.a), Math.cos(3.3 - fly.a)) * ease(0.5);
      camera.position.set(fly.x + Math.sin(fly.a) * fly.r, fly.h, fly.z + Math.cos(fly.a) * fly.r);
      camera.lookAt(fly.x, 3 - fly.h * 0.2 * clamp(1.5 - camera.aspect, 0.2, 1), fly.z);
      if (Math.abs(camera.fov - 52) > 0.05) {
        camera.fov = 52;
        camera.updateProjectionMatrix();
      }
    } else if (shot) {
      if (shot.at) {
        const tall = clamp(1.15 - camera.aspect, 0, 0.6);
        camera.position.set(shot.at.x + Math.sin(shot.yaw) * (shot.range + tall * 0.9), 1.62, shot.at.z + Math.cos(shot.yaw) * (shot.range + tall * 0.9));
        camera.lookAt(shot.at.x, 1.16 - tall * 0.55, shot.at.z);
        if (Math.abs(camera.fov - 44) > 0.05) {
          camera.fov = 44;
          camera.updateProjectionMatrix();
        }
      } else {
        const radius = shot.range * (game.driving ? 1.5 : 1);
        camera.position.set(p2.x + Math.sin(shot.yaw) * radius, 1.6 + radius * 0.18, p2.z + Math.cos(shot.yaw) * radius);
        camera.lookAt(p2.x, 1.23 + radius * 0.06, p2.z);
      }
    } else if (intro) {
      camera.position.set(shop3.x + 4.1, 2.62, shop3.z + 11.65);
      camera.lookAt(shop3.x - 0.07, 1.37, shop3.z + 5.5);
    } else {
      const wide = clamp((camera.aspect - 0.5) * 1.2, 0, 1);
      const rig = game.driving ? { d: 10.6, h: 4.7, y: 1.35, f: 57, r: 2.3 } : game.boating ? { d: 9.6, h: 4.6, y: 0.8, f: 55, r: 1.4 } : skating ? { d: game.skate.airborne ? 6.3 : 5.3, h: game.skate.airborne ? 2.75 : 2.3, y: game.skate.airborne ? 1.3 : 1.02, f: (game.skate.airborne ? 64 : 60) - (game.skate.tempo(0) < 0.8 ? 9 : 0), r: 2.9 } : { d: lerp(5.9, 4.9, wide), h: lerp(2.75, 2.2, wide), y: 1.28, f: 54, r: game.route.length ? 1.5 : 0.95 };
      const behind = pi2 - a.angle, delta = Math.atan2(Math.sin(behind - game.look), Math.cos(behind - game.look));
      if (snap) game.look = behind;
      else {
        const pace = clamp(game.speed / (game.driving ? 9 : 6), 0, 1);
        const ease = game.driving || skating || game.route.length ? 1 : Math.abs(delta) > 2.5 ? 0 : Math.abs(Math.sin(delta)) + 0.15;
        game.swung += dt;
        const mine = clamp((game.swung - (game.driving ? 1.1 : 1.9)) / 1.2, 0, 1);
        game.look += delta * (1 - Math.exp(-dt * rig.r * pace * ease * mine));
        if (mine >= 1 && pace > 0.3) game.tilt *= Math.exp(-dt * 0.9);
      }
      for (const k of ["d", "h", "y", "f", "r"]) chase[k] += (rig[k] - chase[k]) * (snap ? 1 : 1 - Math.exp(-4 * dt));
      const lift = skating ? (game.skate.lock?.rail.height || 0) * 0.6 + Math.max(0, game.skate.pose(game.jump).height) * 0.42 + game.lift * 0.8 : game.driving ? game.wheel.y * 0.62 : 0;
      groundLift += (lift - groundLift) * (snap ? 1 : 1 - Math.exp(-8 * dt));
      eye.set(p2.x, groundLift, p2.z);
      focus.lerp(eye, snap ? 1 : 1 - Math.exp(-(game.driving ? 14 : 18) * dt));
      const fast = clamp(game.speed / 18, 0, 1), tilt = skating ? 0 : game.tilt, arm = (chase.d + fast * (game.driving ? 2.2 : 1.1)) * (1 - wide * 0.12) * (skating ? 1 : game.zoom), lofty = (chase.h - chase.y) * (skating ? 1 : game.zoom), angle = Math.atan2(lofty, arm) + tilt, reach = Math.hypot(arm, lofty), far = Math.max(0.8, Math.cos(angle) * reach), rise = Math.max(0.35 - chase.y, Math.sin(angle) * reach);
      const open = (yaw2) => sightline(p2, Math.sin(yaw2), -Math.cos(yaw2), far, rise);
      if (game.swung > 1.9 && open(game.look) < far * 0.62) {
        let best = 0;
        for (let i = 1; i <= 12 && !best; i++) for (const s of side > 0 ? [1, -1] : [-1, 1]) if (!best && open(game.look + s * i * pi2 / 12) > far * 0.82) best = s * i * pi2 / 12;
        if (best) {
          side = Math.sign(best);
          game.look += snap ? best : best * (1 - Math.exp(-3.4 * dt));
        }
      }
      const onRail = skating && !!game.skate.lock, out = onRail ? open(game.look + 0.75) >= open(game.look - 0.75) ? 0.62 : -0.62 : 0;
      swing += (out * (onRail ? Math.min(1, game.skate.railTime * 1.6) : 0) - swing) * (1 - Math.exp(-dt * 3.4));
      const yaw = game.look + swing, dx = Math.sin(yaw), dz = -Math.cos(yaw);
      const room = open(yaw);
      pull += (room / far - pull) * (snap ? 1 : 1 - Math.exp(-(room / far < pull ? 16 : 3) * dt));
      const d = far * pull, up2 = chase.y + Math.max(rise, 0.35 - chase.y) * (pull * 0.75 + 0.25) + (1 - pull) * (rise > 0.4 ? 0.9 : 0.2);
      camera.position.set(focus.x - dx * d, focus.y + up2, focus.z - dz * d);
      jolt = Math.max(0, jolt - dt * (1.6 + 2.5 * jolt));
      if (jolt > 0.01) {
        camera.position.x += Math.sin(t * 71) * jolt * 0.075;
        camera.position.y += Math.cos(t * 83) * jolt * 0.1;
      }
      const near = 1 - Math.min(1, Math.abs(swing) / 0.62) * 0.8;
      const lead = 2.4 * pull * near * clamp(1 - Math.abs(tilt) * 1.6, 0, 1) * (skating || game.driving ? 1 : 0.55);
      camera.lookAt(focus.x + dx * lead, focus.y + chase.y, focus.z + dz * lead);
      const fov = (chase.f + fast * 9) * (1 - wide * 0.16);
      if (Math.abs(camera.fov - fov) > 0.05) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
    first = false;
    lastTitle = intro;
    town3.step(p2.x, p2.z, t);
    for (const plot of plots) {
      const { x, z } = plot.position;
      if (shot || race) {
        const dx = camera.position.x - p2.x, dz = camera.position.z - p2.z;
        const k = clamp(((x - p2.x) * dx + (z - p2.z) * dz) / (dx * dx + dz * dz), 0, 1);
        plot.visible = Math.abs(x - p2.x - dx * k) > 6.04 || Math.abs(z - p2.z - dz * k) > 4.55;
      } else plot.visible = true;
    }
    const style2 = game.skate?.pose(game.jump);
    const jump = skating && style2 ? style2.height : 1.27 * Math.sin(pi2 * game.jump / 0.62);
    const riding = skating && !!style2 && !intro, down = riding && game.skate.bailed, hx = Math.sin(a.angle), hz = Math.cos(a.angle), off = riding ? style2.shift ?? 0 : 0, lifted = riding ? game.lift : 0;
    actor.root.visible = !game.driving || intro;
    const lock = riding ? game.skate.lock : null, sink = intro || game.boating ? 0 : lock ? lock.rail.kind === "curb" ? -DIP : 0 : step(p2.x, p2.z);
    actor.root.position.set(intro ? shop3.x + 1.22 : p2.x - hz * off, intro ? 0 : (down ? 0 : jump) + lifted + sink + (game.boating ? 0.58 : 0), intro ? shop3.z + 7.3 : p2.z + hx * off);
    actor.root.rotation.set(riding && !down ? -game.slope : 0, intro ? 0.32 : shot && !shot.at && !game.boating ? shot.yaw : a.angle, 0);
    if (skating !== boarding) {
      boarding = skating;
      actor.restyle(dress(who, rank, skating));
    }
    if (down) {
      if (actor.act !== "slam") actor.play("slam", "wow");
      actor.update(t, dt, 0);
    } else if (riding) {
      if (actor.act !== "none") actor.play("none", "calm");
      actor.ride(style2, game.speed, clamp(game.steer, -1, 1), t, dt);
    } else if (game.boating) {
      actor.play("sit");
      actor.update(t, dt, 0);
    } else {
      if (actor.act === "sit" || actor.act === "slam") actor.play("none", "calm");
      actor.update(t, dt, intro ? 0 : game.speed, game.jump > 0 ? 1 - game.jump / 0.62 : -1);
    }
    if (!intro && !game.boating && !game.flight && !race) {
      const vx = dt > 0 ? clamp((p2.x - went.x) / dt, -30, 30) : 0, vz = dt > 0 ? clamp((p2.z - went.z) / dt, -30, 30) : 0;
      Object.assign(hitter, { x: p2.x, z: p2.z, vx: snap ? 0 : vx, vz: snap ? 0 : vz, air: game.driving ? 0 : jump + lifted, r: 0.32, box: game.driving ? { angle: a.angle, w: 1.95, d: 4.3 } : void 0 });
      junk.step(dt, hitter);
      for (const k of junk.knocks) {
        knocks.push(k);
        if (k.first && k.force > 0.35 && t > quiet - 5) shout("mess", t, 12, "shrug");
      }
      if (knocks.length > 14) knocks.splice(0, knocks.length - 14);
    }
    went.set(p2.x, 0, p2.z);
    feet.position.set(actor.root.position.x, lifted + sink, actor.root.position.z);
    feet.visible = actor.root.visible && !game.boating;
    deck.visible = riding;
    if (down) {
      const k = game.skate.slump, far = (k < 0.82 ? 1 - (1 - k) ** 2 : 0.97 * (1 - (k - 0.82) / 0.18)) * 2.3;
      deck.position.set(p2.x + hx * far - hz * k * 0.5, sink + 0.16 + Math.abs(Math.sin(k * 9)) * 0.42 * (1 - k), p2.z + hz * far + hx * k * 0.5);
      deck.rotation.set(k * 2.2, a.angle + k * 4, k < 0.82 ? k * 10.4 : pi2 * 2, "YXZ");
    } else if (riding) {
      deck.position.set(p2.x - hz * off, jump + lifted + sink, p2.z + hx * off);
      deck.rotation.set(style2.pitch - game.slope, a.angle + style2.spin, style2.roll, "YXZ");
      deck.position.y += 0.16;
      deck.position.add(pivotCorrection.set(0, -0.16, 0).applyQuaternion(deck.quaternion));
    }
    boat.visible = game.boating;
    boat.position.set(p2.x, Math.sin(t * 4) * 0.046, p2.z);
    boat.rotation.y = a.angle;
    truck.root.visible = !game.jam;
    truck.root.position.set(intro ? shop3.x + 4.63 : a.van.x, intro ? 0 : step(a.van.x, a.van.z), intro ? shop3.z + 5.7 : a.van.z);
    truck.root.rotation.y = intro ? -0.53 : a.van.angle;
    {
      const v2 = game.wheel, mine = game.driving && !intro, free = mine && !game.route.length;
      truck.root.rotation.x = free ? -v2.pitch : 0;
      if (free) truck.root.position.y = Math.max(truck.root.position.y, step(p2.x, p2.z) + v2.y);
      truck.animate(t, mine ? free ? v2.pace : game.speed : 0, mine ? clamp(game.steer, -1, 1) : 0, free ? v2.yaw : void 0, free ? v2.slip : 0, free && v2.flying);
      if (free && v2.landed > 0.12) {
        truck.bounce(Math.min(1, v2.landed * 1.1));
        jolt = Math.max(jolt, Math.min(1.3, v2.landed * 1.1));
        kicked.slam(p2.x, p2.z, Math.min(1, v2.landed));
      }
      if (free && v2.hit > 0.12) {
        jolt = Math.max(jolt, v2.hit * 1.35);
        truck.bounce(v2.hit * 0.3);
      }
      const sliding = free && !v2.flying && v2.slip > 0.34 && game.speed > 2;
      fume += dt;
      const s = Math.sin(a.angle), c2 = Math.cos(a.angle), puffing = sliding && fume > 0.034;
      if (puffing) fume = 0;
      for (const i of [0, 1]) {
        const lx = i ? 0.86 : -0.86, x = p2.x + c2 * lx - s * 1.3, z = p2.z - s * lx - c2 * 1.3;
        skids.lay(i, x, z, step(x, z), sliding);
        if (puffing) kicked.smoke(x, z, v2.vx, v2.vz, v2.slip);
      }
    }
    dog.root.visible = intro || !!game.dog || game.following;
    if (dog.root.visible) {
      const at2 = intro ? { x: shop3.x + 0.2, z: shop3.z + 7.94 } : shot && game.following ? { x: p2.x + 1.05, z: p2.z + 0.45 } : game.dog || { x: p2.x - 1.2 - Math.sin(a.angle), z: p2.z - Math.cos(a.angle) };
      eye.set(at2.x, step(at2.x, at2.z), at2.z);
      dog.root.position.lerp(eye, !game.following || snap || dog.root.position.distanceTo(eye) > 8 ? 1 : blend);
      dog.root.rotation.y = intro ? 0.57 : shot ? shot.yaw : Math.atan2(p2.x - at2.x, p2.z - at2.z);
      dog.animate(t, game.following && game.speed > 0);
    }
    for (const contact of contacts) {
      const { id, p: pt, npc, mark } = contact;
      const d = distance(p2, pt);
      npc.root.visible = mark.visible = !intro && !race && !game.jam && d < 46;
      if (!npc.root.visible) continue;
      const room = (offset2, margin) => {
        const x = pt.x + offset2, z = pt.z;
        if (!game.driving && Math.hypot(p2.x - x, p2.z - z) < 1.12 + margin) return false;
        if (dog.root.visible && Math.hypot(dog.root.position.x - x, dog.root.position.z - z) < 0.85 + margin) return false;
        const dx = x - a.van.x, dz = z - a.van.z, c2 = Math.cos(a.van.angle), s = Math.sin(a.van.angle);
        return Math.abs(dx * c2 - dz * s) > 1.58 + margin || Math.abs(dx * s + dz * c2) > 2.69 + margin;
      };
      if (room(0, 0.72)) contact.offset = 0;
      else if (!room(contact.offset, 0.1)) contact.offset = [-1.55, 1.55, -3.15, 3.15, -4.14, 4.76].find((n2) => room(n2, 0.18)) ?? 0;
      const destination = pt.x + contact.offset, drift = destination - npc.root.position.x;
      const stepping = !shot && !snap && Math.abs(drift) > 0.05;
      npc.root.position.x += stepping ? clamp(drift, -dt * 6, dt * 6) : drift;
      npc.root.rotation.y = shot ? shot.yaw : stepping ? Math.sign(drift) * pi2 / 2 : d < 7 ? Math.atan2(p2.x - npc.root.position.x, p2.z - pt.z) : 0.24;
      npc.gaze = d < 9 ? eye.set(p2.x, 1.6, p2.z).clone() : null;
      if (d < 9) game.bumps.push(post(npc.root.position.x, pt.z, 0.26, 1.7));
      npc.play(d < 5 && !stepping && !game.speed ? "talk" : d < 11 && !stepping ? "wave" : "none", d < 11 ? "happy" : "calm");
      npc.update(t, dt, stepping ? 3 : 0);
      mark.visible = !game.jam && !shot && d < 24;
      mark.material = badgeMat[+a.completed.includes(id)];
      mark.scale.setScalar(a.track === id ? 1.12 : 0.82);
      mark.position.set(npc.root.position.x, 2.75 + 0.095 * Math.sin(t * 3), pt.z);
    }
    if (game.flight || rays) beacons().forEach((b, i) => {
      b.visible = !!game.flight && i < game.flight.lit;
      if (!b.visible) {
        b.scale.setScalar(0.01);
        return;
      }
      b.scale.addScalar((clamp(camera.position.distanceTo(b.position) / 42, 1, 2.6) * (1 + 0.05 * Math.sin(t * 2 + i)) - b.scale.x) * (1 - Math.exp(-dt * 2.6)));
      b.children[0].rotation.y = Math.atan2(camera.position.x - b.position.x, camera.position.z - b.position.z);
    });
    neighbors(t, dt, !!game.flight || intro || !!race || !!game.jam || game.boating);
    townsfolk(t, dt, intro || !!race || !!game.jam || game.boating, first || snap);
    const goal = game.goal, extras = game.objectives, call = game.call;
    pin.visible = pad.visible = !!call && !intro && !shot && !game.flight && !race && !game.jam && !game.boating;
    if (call) {
      {
        const far = clamp(distance(call, p2) / 16, 1, 3.4);
        pin.scale.set(1.02 * far, 1.36 * far, 1);
        pin.position.set(call.x, 2.35 + 0.12 * Math.sin(t * 2.6), call.z);
      }
      pad.position.set(call.x, 0.17, call.z);
      pad.scale.setScalar(1 + 0.07 * Math.sin(t * 4));
    }
    ring.visible = !!goal && !intro && !shot && goal !== call;
    if (goal) {
      ring.position.set(goal.x, 0.16, goal.z);
      ring.scale.setScalar((game.boating ? 1.58 : 1.15) + Math.sin(t * 4) * 0.09);
    }
    hoops.forEach((o2, i) => {
      o2.visible = game.boating && a.boat === i;
      o2.position.y = 1.58 + 0.09 * Math.sin(2.2 * t + i);
    });
    tickets.forEach((o2, i) => {
      o2.visible = a.track === "stadium" && !!extras[i];
      if (o2.visible) {
        o2.rotation.y = t * 2;
        o2.position.set(extras[i].x, 1 + 0.12 * Math.cos(t * 4 + i), extras[i].z);
      }
    });
    const line = [p2, ...game.route];
    let n = 1, offset = 0.41 + t * 1.6 % 1;
    for (const o2 of dots) {
      while (n < line.length && distance(line[n - 1], line[n]) < offset) {
        offset -= distance(line[n - 1], line[n]);
        n++;
      }
      o2.visible = n < line.length;
      if (!o2.visible) continue;
      const u = line[n - 1], v2 = line[n], k = offset / Math.max(0.01, distance(u, v2));
      o2.position.set(u.x + k * (v2.x - u.x), 0.24, u.z + k * (v2.z - u.z));
      offset += 1;
    }
    kicked.tick(dt);
    const rail = skating ? game.skate.lock : null;
    sparkle.visible = !!game.win || !!race?.finished || !!game.jam && !game.jam.left;
    sparks.visible = !!rail && !grinds[rail.kind].slide && game.speed > 0.5;
    if (skating && game.skate.skid > 0.3 && game.speed > 2) {
      fume += dt;
      if (fume > 0.03) {
        fume = 0;
        kicked.scuff(p2.x - hx * 0.3, p2.z - hz * 0.3, hx * game.speed, hz * game.speed);
      }
    }
    if (sparks.visible && rail) {
      const both = rail.kind === 0, back = grinds[rail.kind].on < 0;
      for (let i = 0; i < 26; i++) {
        const f = (t * 3.4 + i * 0.6180339) % 1, at2 = both ? i % 2 ? -0.393 : 0.393 : back ? -0.393 : 0.393, fan = (i * 7 % 13 / 13 - 0.5) * 1.5 * f, fall = f * (1.5 + i % 5 * 0.24);
        matrix.position.set(p2.x + rail.ux * (at2 - fall) + rail.uz * fan, rail.rail.height + 0.05 + f * 0.52 * (1 + i % 3 * 0.4) - f * f * 1.15, p2.z + rail.uz * (at2 - fall) - rail.ux * fan);
        matrix.rotation.set(-0.4 + f * 1.5, Math.atan2(rail.ux, rail.uz) + fan * 0.5, 0, "YXZ");
        matrix.scale.setScalar(Math.max(0.01, 1.25 - f * 1.15));
        matrix.updateMatrix();
        sparks.setMatrixAt(i, matrix.matrix);
      }
      matrix.scale.setScalar(1);
      sparks.instanceMatrix.needsUpdate = true;
    }
    if (sparkle.visible) {
      sparkle.count = 68;
      for (let i = 0; i < 68; i++) {
        const drop = (i * 0.71 + t * 0.48) % 1;
        matrix.position.set(p2.x + Math.sin(i * 5) * (2 + i % 6), 8 - 8 * drop, p2.z + Math.cos(i * 5) * (2 + i % 6));
        matrix.rotation.set(t * 4 + i, t * 2, i + drop * 6);
        matrix.updateMatrix();
        sparkle.setMatrixAt(i, matrix.matrix);
      }
      sparkle.instanceMatrix.needsUpdate = true;
    }
    if (peeled !== game.log.tape.length) {
      peeled = game.log.tape.length;
      tape.forEach((q, i) => {
        const on = !game.log.tape.includes(i);
        matrix.position.set(q.x, on ? 1.22 : -5, q.z);
        matrix.rotation.set(0.16, i, 0.1);
        matrix.scale.set(q.r + 0.045, 1, q.r + 0.045);
        matrix.updateMatrix();
        pink2.setMatrixAt(i, matrix.matrix);
      });
      matrix.scale.setScalar(1);
      pink2.instanceMatrix.needsUpdate = true;
    }
    if (!shot) {
      for (const n2 of [...walkers.map((w2) => w2.npc), ...contacts.map((c2) => c2.npc), ...locals.map((l) => l.npc)]) if (n2.root.visible && Math.hypot(n2.root.position.x - camera.position.x, n2.root.position.z - camera.position.z) < 1.5 && camera.position.y < 2.6) n2.root.visible = false;
    }
    if (chat) {
      const age = t - chat.at, k = Math.min(1, age * 7) * (age > 2.2 ? Math.max(0, 1 - (age - 2.2) * 5) : 1);
      if (age > 2.45 || !chat.who.visible) hush();
      else {
        const [bw, bh] = chat.s.userData.base;
        const away = camera.position.distanceTo(chat.s.position), near = clamp(away / 7.2, 0.16, 2.6) * k;
        chat.s.visible = away > 1.7;
        chat.s.position.set(chat.who.position.x, 2.02, chat.who.position.z);
        chat.s.scale.set(bw * near, bh * near, 1);
      }
    } else if (!intro && !race && !shot && !game.flight && !game.boating && t > quiet) {
      ran = game.speed > 5.5 ? ran + dt : 0;
      if (game.driving && game.speed > 8) shout("van", t, 3.6);
      else if (a.ride === "foot" && ran > 1.2) shout("run", t, 3.4);
      else if (a.ride === "foot" && game.speed < 3) shout("hello", t, 3, "wave");
    }
    sun.position.copy(sunDir).multiplyScalar(30).add(sun.target.position.set(p2.x, 0, p2.z));
    fill.position.copy(camera.position);
    fill.target.position.set(p2.x, 1, p2.z);
    const close2 = shot?.at ? camera.position.distanceTo(eye.set(shot.at.x, 1.3, shot.at.z)) : 0;
    film2.render(scene, camera, { ...street, glow: late2 ? 1.25 : 0.6, focus: close2 ? [close2 + 1.4, close2 + 12, 0.9] : void 0 });
  }
  function react(f, t) {
    if (f.kind === "land" || f.kind === "slam" || f.kind === "rail") {
      jolt = Math.min(1.5, f.kind === "slam" ? 1.4 : f.kind === "rail" ? 0.4 : 0.28 * f.power);
      if (f.kind !== "rail") kicked.burst(game.player.x, game.lift, game.player.z, f.kind === "slam" ? 1 : 0.4 + 0.15 * f.power);
    }
    if (f.kind === "slam") shout("bail", t, 14, "facepalm");
    else if (f.kind === "bank" && f.power >= 4) shout("combo", t, 16, "cheer");
    else if ((f.kind === "rail" || f.kind === "over") && t > quiet - 4 && Math.random() < 0.4) shout("skate", t, 11, "point");
  }
  function pick(x, y) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2((x - b.left) * 2 / b.width - 1, 1 - (y - b.top) * 2 / b.height), camera);
    for (const { mark, p: p2 } of contacts) if (mark.visible && ray.ray.distanceToPoint(mark.position) < 0.84) return { ...p2 };
    if (!ray.ray.intersectPlane(ground, target)) return null;
    return { x: target.x, z: target.z };
  }
  let stage, bench;
  scene.environment = air2;
  scene.environmentIntensity = 0.3;
  function furnish(m) {
    if (stage) return;
    stage = api.stage = new m.Stage(who, rank);
    bench = api.bench = new m.Bench();
    for (const q of [stage.scene, bench.scene]) q.environment = air2;
  }
  function style(m, k) {
    who = m;
    rank = k;
    actor.restyle(dress(who, rank, boarding));
  }
  function show(what, dt = 0) {
    pacing(dt);
    shared.uTown.value = 0;
    r.toneMappingExposure = 1.12;
    const W3 = canvas.clientWidth || 1, H2 = canvas.clientHeight || 1;
    if (w !== W3 || h !== H2 || sharp !== was) {
      w = W3;
      h = H2;
      was = sharp;
      r.setPixelRatio(Math.max(0.8, Math.min(2, devicePixelRatio || 1, Math.sqrt(26e5 / (W3 * H2))) * Math.max(0.6, sharp)));
      r.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (!stage || !bench) return;
    if (what === "site") {
      stage.size(w, h);
      film2.render(stage.scene, stage.camera, stage.look);
    } else {
      bench.size(w, h);
      film2.render(bench.scene, bench.camera, bench.look);
    }
  }
  function close() {
    stage?.dispose();
    bench?.dispose();
    film2.dispose();
    air2.dispose();
    const disposed = /* @__PURE__ */ new Set();
    scene.traverse((o2) => {
      if (o2 instanceof Mesh || o2 instanceof Sprite || o2 instanceof Points || o2 instanceof Line) {
        o2.geometry.dispose();
        if (o2 instanceof InstancedMesh) o2.dispose();
        for (const m of Array.isArray(o2.material) ? o2.material : [o2.material]) disposed.add(m);
      }
    });
    badgeMat.forEach((m) => disposed.add(m));
    disposed.forEach((m) => {
      if ("map" in m && m.map instanceof Texture) m.map.dispose();
      m.dispose();
    });
    r.dispose();
  }
  const board2 = (n) => deck.paint(deckFor(n).color);
  async function warm() {
    const p2 = game.player;
    town3.step(p2.x, p2.z, 0);
    camera.position.set(p2.x, 3, p2.z + 6);
    camera.lookAt(p2.x, 1, p2.z);
    camera.updateMatrixWorld();
    await film2.warm(scene, camera);
  }
  const api = {};
  return Object.assign(api, { knocks, honks, honk, warm, draw, pick, close, furnish, show, style, react, board: board2, falls, rig: { r, film: film2, scene, camera, actor, deck, truck: truck.root, dog, sun, fill } });
}
export {
  hosts,
  renderCity
};
