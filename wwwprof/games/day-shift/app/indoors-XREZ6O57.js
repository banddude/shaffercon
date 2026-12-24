import {
  Batch,
  Person,
  Puffs,
  blob,
  crease,
  discard,
  lettering,
  logoDecal,
  model,
  tone,
  windowLight
} from "./chunk-UT6RGZRZ.js";
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  Sphere,
  SphereGeometry,
  SpotLight,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  prop
} from "./chunk-QFLLRY5O.js";
import {
  Floor,
  Walker
} from "./chunk-P75GN5BC.js";
import {
  castLook,
  dress
} from "./chunk-VGMV726U.js";
import {
  lootOf
} from "./chunk-FXOGKCAM.js";

// app/games/day-shift/site/props.ts
var half = Math.PI / 2;
var plate = (b, x, y, z, kind = "outlet") => {
  b.box(kind === "old" ? 14272931 : tone.white, x, y, z + 0.012, 0.11, 0.17, 0.02, { r: 8e-3, f: "gloss" });
  if (kind === "switch") b.box(tone.white, x, y + 0.01, z + 0.035, 0.022, 0.045, 0.03, { r: 6e-3, rx: -0.5 });
  else for (const s of [0.036, -0.036]) {
    b.box(tone.black, x - 0.014, y + s, z + 0.024, 7e-3, 0.028, 4e-3, { r: 0 });
    b.box(tone.black, x + 0.014, y + s, z + 0.024, 7e-3, 0.022, 4e-3, { r: 0 });
  }
  if (kind === "gfci") {
    b.box(tone.coal, x, y + 8e-3, z + 0.026, 0.04, 0.012, 6e-3, { r: 0 });
    b.box(tone.blue, x, y - 9e-3, z + 0.026, 0.04, 0.012, 6e-3, { r: 0 });
  }
};
var panelBox = (b, x, y, z, open = false, s = 1) => b.at(x, y, z, 0, () => {
  b.box(tone.steel, 0, 0, 0.05, 0.42, 0.74, 0.1, { r: 0.015 });
  b.box(10134445, 0, 0, 0.105, 0.38, 0.7, 0.012, { r: 0.01 });
  if (open) {
    b.box(tone.coal, 0, -0.04, 0.115, 0.24, 0.46, 0.01, { r: 0.01 });
    for (let i = 0; i < 7; i++) for (const k of [-0.055, 0.055]) b.box(3817287, k, 0.13 - i * 0.055, 0.125, 0.095, 0.042, 0.02, { r: 5e-3 });
    b.box(10134445, -0.4, 0, 0.24, 0.02, 0.7, 0.36, { r: 0.01, ry: 0.35 });
    b.box(tone.white, -0.385, 0.02, 0.24, 4e-3, 0.42, 0.22, { r: 0, ry: 0.35 });
  } else {
    b.box(tone.coal, 0.14, 0, 0.115, 0.02, 0.06, 0.01, { r: 4e-3 });
    b.box(tone.white, 0, 0.24, 0.114, 0.18, 0.06, 4e-3, { r: 0 });
  }
  b.rod(tone.steel, 0.08, 0.72, 0.05, 0.022, 0.72);
  b.rod(tone.steel, -0.08, 0.72, 0.05, 0.022, 0.72);
}, s);
var door = (b, x, z, ry, c = tone.walnut, open = 0) => b.at(x, 0, z, ry, () => {
  for (const s of [-0.5, 0.5]) b.slab(tone.white, s * 1.04, 0, 0, 0.09, 2.12, 0.12);
  b.box(tone.white, 0, 2.12, 0, 1.13, 0.09, 0.12);
  b.at(-0.47, 0, 0, -open, () => {
    b.slab(c, 0.47, 0, 0, 0.93, 2.07, 0.05, { r: 0.01 });
    for (const y of [0.55, 1.45]) b.box(c, 0.47, y, 0.026, 0.62, 0.66, 0.012, { r: 0.02, s: 0.86 });
    b.ball(tone.brass, 0.86, 1, 0.06, 0.035, { f: "metal" });
  });
});
var windowPane = (b, x, y, z, w = 1.3, h2 = 1.1, ry = 0, sky = tone.sky) => b.at(x, y, z, ry, () => {
  b.box(tone.white, 0, 0, 0.01, w + 0.16, h2 + 0.16, 0.06, { r: 0.015 });
  b.box(sky, 0, 0, 0.035, w, h2, 0.02, { r: 0, f: "glow" });
  b.box(14216951, w * 0.12, h2 * 0.1, 0.048, w * 0.5, 0.05, 2e-3, { r: 0, f: "glow", rz: 0.5 });
  b.box(tone.white, 0, 0, 0.05, 0.05, h2, 0.03, { r: 5e-3 });
  b.box(tone.white, 0, 0, 0.05, w, 0.05, 0.03, { r: 5e-3 });
  b.box(tone.white, 0, -h2 / 2 - 0.09, 0.07, w + 0.26, 0.05, 0.16, { r: 0.015 });
});
var picture = (b, x, y, z, w, h2, c, ry = 0, frame = tone.walnut) => b.at(x, y, z, ry, () => {
  b.box(frame, 0, 0, 0.015, w, h2, 0.03, { r: 8e-3 });
  b.box(tone.paper, 0, 0, 0.032, w - 0.06, h2 - 0.06, 4e-3, { r: 0 });
  b.box(c, 0, -0, 0.036, w - 0.14, h2 - 0.14, 4e-3, { r: 0 });
  b.ball(tone.white, w * 0.12, h2 * 0.1, 0.036, Math.min(w, h2) * 0.12, { sz: 0.05 });
});
var harold = (b, x, y, z, ry = 0) => b.at(x, y, z, ry, () => {
  b.box(tone.brass, 0, 0, 0.015, 0.66, 0.84, 0.03, { r: 0.01, f: "metal" });
  b.box(tone.paper, 0, 0, 0.033, 0.58, 0.76, 4e-3, { r: 0 });
  b.box(9416896, 0, 0, 0.037, 0.5, 0.68, 4e-3, { r: 0 });
  b.ball(6113891, 0, -0.3, 0.036, 0.24, { sy: 0.78, sz: 0.1 });
  b.box(16052974, 0, -0.19, 0.062, 0.07, 0.1, 6e-3, { r: 0.01 });
  b.box(11680308, 0, -0.23, 0.067, 0.03, 0.13, 4e-3, { r: 6e-3 });
  b.ball(14856335, 0, 0.03, 0.04, 0.14, { sy: 1.18, sz: 0.24 });
  for (const s of [-1, 1]) {
    b.ball(16052974, s * 0.128, 0.05, 0.044, 0.052, { sy: 1.2, sz: 0.3 });
    b.ring(tone.black, s * 0.05, 0.052, 0.079, 0.036, 6e-3);
    b.ball(tone.black, s * 0.05, 0.05, 0.077, 9e-3, { sz: 0.4 });
  }
  b.box(tone.black, 0, 0.055, 0.08, 0.03, 7e-3, 5e-3, { r: 0 });
  b.ball(14262142, 0, 0.012, 0.074, 0.024, { sz: 0.5 });
  for (const s of [-1, 1]) b.ball(16052974, s * 0.03, -0.03, 0.077, 0.04, { sy: 0.42, sz: 0.3 });
  b.ring(tone.black, 0.15, -0.2, 0.075, 0.062, 0.03);
  b.ball(14856335, 0.19, -0.27, 0.078, 0.042, { sz: 0.5 });
});
var plant = (b, x, z, s = 1, pot = tone.terracotta) => b.at(x, 0, z, x * 3, () => {
  b.lathe(pot, 0, 0, 0, [[1e-3, 0], [0.13, 0], [0.18, 0.26], [0.2, 0.27], [0.2, 0.31], [0.16, 0.31]]);
  b.rod(4862756, 0, 0.29, 0, 0.155, 0.03);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, l = 0.34 + 0.12 * (i * 7 % 3) / 2;
    b.add(leaf(l, 0.11), i % 2 ? tone.leaf : 4164172, Math.sin(a) * 0.05, 0.34, Math.cos(a) * 0.05, { ry: a, rx: 0.55 + 0.25 * (i * 5 % 3) / 2 });
  }
}, s);
var leaf = (l, w) => {
  const g = new SphereGeometry(1, 8, 6);
  g.scale(w, l / 2, 0.018);
  g.translate(0, l / 2, 0);
  return g;
};
var rug = (b, x, z, w, d, c, c2 = tone.cream) => {
  b.slab(c, x, 0, z, w, 0.018, d, { r: 8e-3 });
  b.slab(c2, x, 6e-3, z, w - 0.22, 0.016, d - 0.22, { r: 6e-3 });
  b.slab(c, x, 0.012, z, w - 0.34, 0.013, d - 0.34, { r: 5e-3 });
};
var box3 = (b, x, y, z, w = 0.42, h2 = 0.34, d = 0.36, ry = 0, c = 13081187) => b.at(x, y, z, ry, () => {
  b.slab(c, 0, 0, 0, w, h2, d, { r: 0.012 });
  b.slab(15060896, 0, h2 - 2e-3, 0, 0.07, 6e-3, d + 4e-3, { r: 0 });
  b.box(15060896, 0, h2 - 0.05, d / 2 + 1e-3, 0.07, 0.1, 4e-3, { r: 0 });
});
var shelf = (b, x, z, ry = 0, rows = 4, w = 1.4) => b.at(x, 0, z, ry, () => {
  for (const s of [-1, 1]) for (const k of [0.04, 0.4]) b.slab(tone.steel, s * w / 2, 0, k, 0.05, rows * 0.48 + 0.1, 0.05, { r: 0.01 });
  for (let i = 0; i < rows; i++) {
    const y = 0.12 + i * 0.48;
    b.slab(tone.oak, 0, y, 0.22, w + 0.04, 0.035, 0.44, { r: 0.01 });
    for (let k = 0; k < 3; k++) {
      const q = (i * 3 + k * 5) % 7, X = -w / 3 + k * w / 3;
      if (q < 3) box3(b, X, y + 0.035, 0.22, 0.32, 0.2 + 0.05 * (q % 2), 0.3, 0.1 * (q - 1), [13081187, 2850749, 14198890][q]);
      else if (q === 3) b.ring([tone.yellow, tone.orange][k % 2], X, y + 0.05, 0.22, 0.12, 0.04, { rx: half });
      else if (q === 4) {
        b.rod(tone.blue, X, y + 0.13, 0.2, 0.08, 0.19, { f: "gloss" });
        b.rod(tone.red, X + 0.17, y + 0.12, 0.24, 0.07, 0.17, { f: "gloss" });
      } else if (q === 5) b.slab(tone.red, X, y + 0.035, 0.22, 0.36, 0.18, 0.24, { r: 0.03, f: "gloss" });
    }
  }
});
var workbench = (b, x, z, w = 2.3) => b.at(x, 0, z, 0, () => {
  b.slab(tone.oak, 0, 0.86, 0.36, w, 0.08, 0.72, { r: 0.02 });
  for (const s of [-1, 1]) for (const k of [0.1, 0.62]) b.slab(tone.walnut, s * (w / 2 - 0.09), 0, k, 0.1, 0.87, 0.1, { r: 0.012 });
  b.slab(tone.oak, 0, 0.28, 0.36, w - 0.16, 0.045, 0.6, { r: 0.012 });
  b.slab(tone.red, -w / 2 + 0.42, 0.32, 0.36, 0.55, 0.34, 0.38, { r: 0.04, f: "gloss" });
  box3(b, w / 2 - 0.5, 0.32, 0.36, 0.5, 0.32, 0.4, 0.08);
  b.at(w / 2 - 0.32, 0.94, 0.42, 0.2, () => {
    b.slab(tone.steel, 0, 0, 0, 0.2, 0.05, 0.2, { f: "metal" });
    b.slab(tone.blue, 0, 0.05, 0, 0.12, 0.13, 0.22, { r: 0.02 });
    b.slab(tone.steel, 0, 0.14, 0.1, 0.2, 0.1, 0.05, { f: "metal" });
    b.slab(tone.steel, 0, 0.14, 0.02, 0.2, 0.1, 0.05, { f: "metal" });
  });
});
var pegboard = (b, x, y, z, w = 1.9, h2 = 0.95) => b.at(x, y, z, 0, () => {
  b.box(13212778, 0, 0, 0.015, w, h2, 0.03, { r: 0.01 });
  for (let i = 0; i < 13; i++) for (let j = 0; j < 6; j++) b.box(8214582, -w / 2 + 0.12 + i * (w - 0.24) / 12, -h2 / 2 + 0.12 + j * (h2 - 0.24) / 5, 0.031, 0.014, 0.014, 2e-3, { r: 0 });
  const t = (X, k) => b.at(X, 0, 0.055, 0, () => {
    if (k === 0) {
      b.rod(tone.wood, 0, -0.1, 0, 0.02, 0.36);
      b.box(tone.steel, 0, 0.11, 0, 0.2, 0.07, 0.05, { f: "metal" });
    } else if (k === 1) {
      b.box(tone.silver, 0, 0.02, 0, 0.05, 0.4, 0.015, { f: "metal", r: 5e-3 });
      b.rod(tone.orange, 0, -0.24, 0, 0.025, 0.14);
    } else if (k === 2) {
      for (const s of [-1, 1]) b.pipe(tone.red, [[s * 0.02, 0.06, 0], [s * 0.05, -0.06, 0], [s * 0.045, -0.24, 0]], 0.017, { f: "gloss" });
      b.box(tone.steel, 0, 0.11, 0, 0.06, 0.12, 0.03, { f: "metal" });
    } else if (k === 3) {
      b.rod(tone.silver, 0, 0.06, 0, 0.01, 0.24, { f: "metal" });
      b.rod(tone.blue, 0, -0.12, 0, 0.026, 0.16, { f: "gloss" });
    } else if (k === 4) b.ring(tone.yellow, 0, 0, 0.01, 0.13, 0.035);
    else {
      b.box(tone.silver, 0, 0, 0, 0.09, 0.42, 0.02, { f: "metal", rz: 0, r: 0.02 });
      b.ring(tone.silver, 0, 0.22, 0, 0.05, 0.02, { f: "metal" });
    }
  });
  [-0.78, -0.5, -0.24, 0.02, 0.3, 0.62].forEach((X, i) => t(X * w / 1.9, i));
});
var fridge = (b, x, z, h2 = 1.75, c = tone.white, ry = 0) => b.at(x, 0, z, ry, () => {
  b.slab(c, 0, 0.03, 0.33, 0.72, h2, 0.66, { r: 0.05, f: "gloss" });
  b.box(tone.coal, 0, h2 * 0.66, 0.662, 0.66, 0.012, 6e-3, { r: 0 });
  for (const y of [h2 * 0.56, h2 * 0.8]) b.box(tone.chrome, -0.27, y, 0.69, 0.03, h2 * 0.14, 0.04, { f: "metal" });
});
var washer = (b, x, z, dry = false) => b.at(x, 0, z, 0, () => {
  b.slab(tone.white, 0, 0, 0.34, 0.7, 0.92, 0.66, { r: 0.04, f: "gloss" });
  b.box(14672870, 0, 0.82, 0.675, 0.64, 0.12, 0.01, { r: 0.01 });
  b.ring(tone.chrome, 0, 0.42, 0.675, 0.21, 0.028, { f: "metal" });
  b.rod(dry ? 5589050 : 6262696, 0, 0.42, 0.672, 0.19, 0.012, { rx: half, f: "gloss" });
  for (let i = 0; i < 3; i++) b.rod(i ? tone.coal : tone.blue, 0.12 + i * 0.07, 0.82, 0.684, 0.018, 0.012, { rx: half });
});
var vanity = (b, x, z, w = 1.5, c = tone.teal) => b.at(x, 0, z, 0, () => {
  b.slab(c, 0, 0.08, 0.27, w, 0.72, 0.5, { r: 0.02 });
  b.slab(tone.white, 0, 0.8, 0.28, w + 0.06, 0.055, 0.56, { r: 0.02, f: "gloss" });
  b.lathe(tone.white, -0.1, 0.8, 0.28, [[1e-3, 0.012], [0.15, 0.02], [0.2, 0.07], [0.215, 0.07]], { f: "gloss" });
  b.pipe(tone.chrome, [[-0.1, 0.85, 0.08], [-0.1, 1.06, 0.08], [-0.1, 1.1, 0.17], [-0.1, 1.04, 0.24]], 0.016, { f: "metal" });
  for (const s of [-1, 1]) {
    b.box(c, s * w * 0.25, 0.44, 0.525, w * 0.46, 0.62, 0.012, { r: 0.01, s: 1.1 });
    b.ball(tone.brass, s * 0.07, 0.5, 0.54, 0.02, { f: "metal" });
    b.rod(tone.white, -0.1 + s * 0.1, 0.87, 0.08, 0.018, 0.04);
  }
  b.rod(tone.pink, w / 2 - 0.16, 0.93, 0.2, 0.045, 0.14);
  b.box(15784368, w / 2 - 0.32, 0.87, 0.34, 0.12, 0.035, 0.08);
});
var toilet = (b, x, z, ry = 0) => b.at(x, 0, z, ry, () => {
  b.slab(tone.white, 0, 0.36, 0.1, 0.42, 0.42, 0.18, { r: 0.05, f: "gloss" });
  b.lathe(tone.white, 0, 0, 0.42, [[0.13, 0], [0.12, 0.2], [0.2, 0.36], [0.21, 0.4], [1e-3, 0.4]], { f: "gloss" });
  b.rod(tone.white, 0, 0.42, 0.42, 0.215, 0.035, { f: "gloss" });
  b.box(tone.chrome, 0.13, 0.7, 0.2, 0.06, 0.02, 0.03, { f: "metal" });
});
var tub = (b, x, z, ry = 0) => b.at(x, 0, z, ry, () => {
  b.slab(tone.white, 0, 0, 0.38, 1.6, 0.5, 0.76, { r: 0.12, f: "gloss" });
  b.box(10409184, 0, 0.485, 0.38, 1.36, 0.04, 0.52, { r: 0.14, f: "gloss" });
  for (let i = 0; i < 7; i++) b.ball(tone.white, -0.5 + i * 0.14, 0.52, 0.3 + 0.12 * (i * 3 % 3), 0.055 + 0.02 * (i % 3));
});
var counter = (b, x, z, w, c = tone.sage, top = tone.oak, ry = 0) => b.at(x, 0, z, ry, () => {
  b.slab(tone.coal, 0, 0, 0.3, w - 0.04, 0.09, 0.5, { r: 0 });
  b.slab(c, 0, 0.09, 0.3, w, 0.78, 0.58, { r: 0.012 });
  b.slab(top, 0, 0.87, 0.31, w + 0.04, 0.05, 0.66, { r: 0.015 });
  const n = Math.max(1, Math.round(w / 0.55));
  for (let i = 0; i < n; i++) {
    const X = -w / 2 + (i + 0.5) * w / n;
    b.box(c, X, 0.47, 0.595, w / n - 0.035, 0.7, 0.014, { r: 8e-3, s: 1.08 });
    b.box(tone.brass, X + (i % 2 ? -1 : 1) * (w / n * 0.36), 0.72, 0.612, 0.016, 0.12, 0.018, { f: "metal" });
  }
});
var stove = (b, x, z) => b.at(x, 0, z, 0, () => {
  b.slab(tone.chrome, 0, 0, 0.32, 0.74, 0.9, 0.62, { r: 0.02, f: "metal" });
  b.box(tone.black, 0, 0.42, 0.635, 0.56, 0.42, 0.01, { r: 0.02, f: "gloss" });
  b.box(tone.coal, 0, 0.905, 0.32, 0.7, 0.02, 0.56, { r: 0 });
  for (const X of [-0.17, 0.17]) for (const Z of [0.2, 0.44]) b.ring(tone.black, X, 0.925, Z, 0.09, 0.014, { rx: half });
  for (let i = 0; i < 4; i++) b.rod(tone.black, -0.24 + i * 0.16, 0.78, 0.64, 0.028, 0.03, { rx: half });
  b.box(tone.chrome, 0, 0.68, 0.665, 0.56, 0.025, 0.03, { f: "metal" });
  b.rod(tone.red, 0.17, 1, 0.2, 0.13, 0.15, { f: "gloss" });
  b.box(tone.black, 0.36, 1.02, 0.2, 0.2, 0.02, 0.03);
});
var stool = (b, x, z, c = tone.red) => b.at(x, 0, z, 0, () => {
  b.rod(c, 0, 0.66, 0, 0.19, 0.08, { f: "gloss" });
  b.rod(tone.chrome, 0, 0.33, 0, 0.03, 0.62, { f: "metal" });
  b.rod(tone.chrome, 0, 0.02, 0, 0.17, 0.03, { f: "metal" });
  b.ring(tone.chrome, 0, 0.24, 0, 0.13, 0.012, { rx: half, f: "metal" });
});
var table = (b, x, z, c = tone.white, r = 0.42) => b.at(x, 0, z, 0, () => {
  b.rod(c, 0, 0.74, 0, r, 0.04, { f: "gloss" });
  b.rod(tone.coal, 0, 0.37, 0, 0.035, 0.72);
  b.rod(tone.coal, 0, 0.02, 0, 0.24, 0.03);
});
var sofa = (b, x, z, w = 1.9, c = tone.blue, ry = 0) => b.at(x, 0, z, ry, () => {
  b.slab(c, 0, 0.1, 0.42, w, 0.32, 0.84, { r: 0.09 });
  b.slab(c, 0, 0.3, 0.12, w, 0.52, 0.24, { r: 0.1 });
  for (const s of [-1, 1]) b.slab(c, s * (w / 2 - 0.1), 0.1, 0.42, 0.22, 0.52, 0.84, { r: 0.09 });
  for (const s of [-1, 1]) b.slab(c, s * w * 0.2, 0.4, 0.5, w * 0.38, 0.13, 0.62, { r: 0.06, s: 1.14 });
  for (const s of [-1, 1]) for (const k of [0.1, 0.74]) b.slab(tone.walnut, s * (w / 2 - 0.12), 0, k, 0.06, 0.12, 0.06);
  b.box(tone.yellow, -w * 0.28, 0.62, 0.36, 0.36, 0.34, 0.13, { r: 0.06, rz: 0.2, rx: -0.25 });
});
var tv = (b, x, z, ry = 0, c = 8369878) => b.at(x, 0, z, ry, () => {
  b.slab(tone.walnut, 0, 0, 0.2, 1.5, 0.42, 0.4, { r: 0.02 });
  b.box(tone.black, 0, 0.88, 0.18, 1.3, 0.76, 0.06, { r: 0.02 });
  b.box(c, 0, 0.88, 0.213, 1.2, 0.66, 4e-3, { r: 0, f: "glow" });
  b.slab(tone.black, 0, 0.42, 0.2, 0.4, 0.09, 0.2);
});
var floorLamp = (b, x, z, c = tone.cream) => b.at(x, 0, z, 0, () => {
  b.rod(tone.brass, 0, 0.02, 0, 0.16, 0.04, { f: "metal" });
  b.rod(tone.brass, 0, 0.78, 0, 0.016, 1.5, { f: "metal" });
  b.rod(c, 0, 1.58, 0, 0.24, 0.3, { top: 0.15 });
});
var ladder = (b, x, z, ry = 0, h2 = 1.9) => b.at(x, 0, z, ry, () => {
  for (const s of [-1, 1]) {
    b.box(tone.orange, s * 0.24, h2 / 2, 0.12, 0.05, h2, 0.06, { rx: -0.13, r: 0.01 });
    b.box(tone.orange, s * 0.24, h2 / 2, -0.18, 0.04, h2, 0.05, { rx: 0.13, r: 0.01 });
  }
  for (let i = 0; i < 6; i++) b.box(tone.silver, 0, 0.22 + i * 0.3, 0.24 - i * 0.04, 0.46, 0.03, 0.08, { f: "metal" });
  b.box(tone.orange, 0, h2, -0.03, 0.5, 0.05, 0.22);
});
var trash = (b, x, z, c = 4161371) => b.at(x, 0, z, 0, () => {
  b.rod(c, 0, 0.32, 0, 0.2, 0.64, { top: 0.24 });
  b.rod(c, 0, 0.66, 0, 0.26, 0.05);
  b.box(tone.coal, 0, 0.7, 0, 0.12, 0.03, 0.04);
});
var radio = (b, x, y, z, ry = 0) => b.at(x, y, z, ry, () => {
  b.slab(tone.red, 0, 0, 0, 0.34, 0.2, 0.13, { r: 0.03, f: "gloss" });
  for (const s of [-1, 1]) b.rod(tone.coal, s * 0.095, 0.1, 0.067, 0.055, 0.012, { rx: half });
  b.box(tone.cream, 0, 0.15, 0.067, 0.1, 0.03, 4e-3, { r: 0 });
  b.box(tone.chrome, 0.13, 0.3, 0, 8e-3, 0.3, 8e-3, { f: "metal", rz: -0.4, r: 0 });
  b.box(tone.red, 0, 0.23, 0, 0.24, 0.02, 0.03);
});
var strips = (b, x, y, z) => b.at(x, y, z, 0, () => {
  for (let i = 0; i < 3; i++) {
    b.box(tone.white, i * 0.46 - 0.46, 0.03, i * 0.05, 0.38, 0.045, 0.07, { r: 0.015, ry: 0.15 * (i - 1) });
    for (let k = 0; k < 5; k++) b.box(tone.black, i * 0.46 - 0.6 + k * 0.065, 0.055, i * 0.05 + 0, 0.012, 4e-3, 0.03, { r: 0 });
    b.box(16738890, i * 0.46 - 0.3, 0.056, i * 0.05, 0.02, 6e-3, 0.03, { r: 0, f: "glow" });
    b.pipe(tone.black, [[i * 0.46 - 0.65, 0.03, i * 0.05], [i * 0.46 - 0.78, 0.05, i * 0.05 + 0.1], [i * 0.46 - 0.74, 0.03, i * 0.05 - 0.05]], 0.011);
  }
  b.pipe(tone.orange, [[-1.1, 0.02, 0], [-1.3, 0.02, 0.3], [-1, 0.02, 0.45], [-0.5, 0.02, 0.35], [0.3, 0.02, 0.5], [0.9, 0.02, 0.3]], 0.014);
});
var tapeBlob = (b, x, y, z, r = 0.09) => {
  b.ball(tone.pink, x, y, z, r, { sx: 1.35, sy: 0.9, f: "gloss" });
  for (let i = 0; i < 3; i++) b.ring(14708127, x + (i - 1) * r * 0.6, y, z, r * 0.86, r * 0.12, { ry: half, f: "gloss" });
};
var car = (b, x, z, ry = 0, c = tone.blue) => b.at(x, 0, z, ry, () => {
  b.box(c, 0, 0.5, 0, 1.74, 0.5, 3.9, { r: 0.2, f: "gloss" });
  b.box(2240570, 0, 0.93, -0.2, 1.46, 0.46, 2, { r: 0.2, f: "gloss" });
  b.box(c, 0, 1.16, -0.22, 1.34, 0.05, 1.6, { r: 0.02, f: "gloss" });
  for (const s of [-1, 1]) for (const k of [-1.2, 1.2]) {
    b.rod(tone.black, s * 0.82, 0.32, k, 0.32, 0.2, { rz: half });
    b.rod(tone.silver, s * 0.925, 0.32, k, 0.19, 0.02, { rz: half, f: "metal" });
  }
  for (const s of [-1, 1]) {
    b.box(tone.white, s * 0.62, 0.56, 1.93, 0.34, 0.12, 0.06, { r: 0.03, f: "glow" });
    b.box(14170672, s * 0.62, 0.6, -1.93, 0.34, 0.12, 0.06, { r: 0.03, f: "glow" });
  }
});
var tree = (b, x, z, s = 1) => b.at(x, 0, z, x, () => {
  b.rod(8016438, 0, 0.7, 0, 0.11, 1.4, { top: 0.08 });
  for (const [X, Y, Z, r] of [[0, 1.8, 0, 0.62], [0.4, 1.6, 0.1, 0.42], [-0.4, 1.65, -0.05, 0.44], [0.1, 2.2, -0.1, 0.42]]) b.ball(tone.leaf, X, Y, Z, r, { sy: 0.86 });
}, s);
var fence = (b, x, z, w, ry = 0, c = 14268810) => b.at(x, 0, z, ry, () => {
  const n = Math.round(w / 0.24);
  for (let i = 0; i < n; i++) b.slab(c, -w / 2 + (i + 0.5) * w / n, 0, 0, w / n - 0.025, 1.5 + 0.02 * (i % 3), 0.04, { r: 8e-3, s: 0.94 + 0.04 * (i % 3) });
  for (const y of [0.35, 1.2]) b.box(c, 0, y, -0.04, w, 0.08, 0.05, { r: 0.01, s: 0.85 });
});
var flamingo = (b, x, z) => b.at(x, 0, z, 0.7, () => {
  for (const s of [-1, 1]) b.rod(tone.coal, s * 0.03, 0.22, 0, 8e-3, 0.44);
  b.ball(tone.pink, 0, 0.55, 0, 0.15, { sx: 0.7, sy: 0.75, sz: 1.25, f: "gloss" });
  b.pipe(tone.pink, [[0, 0.6, 0.13], [0, 0.78, 0.26], [0, 0.95, 0.16], [0, 1, 0.24]], 0.032, { f: "gloss" });
  b.box(tone.black, 0, 0.985, 0.31, 0.02, 0.03, 0.07, { rx: 0.5 });
});
var gnome = (b, x, z) => b.at(x, 0, z, 0.2, () => {
  b.lathe(tone.blue, 0, 0, 0, [[1e-3, 0], [0.12, 0], [0.13, 0.1], [0.08, 0.26], [1e-3, 0.27]], { f: "gloss" });
  b.ball(15778972, 0, 0.3, 0.01, 0.075);
  b.lathe(tone.red, 0, 0.33, -0.01, [[0.085, 0], [0.05, 0.1], [1e-3, 0.24]], { f: "gloss" });
  b.ball(tone.white, 0, 0.25, 0.05, 0.07, { sy: 1.1, sz: 0.7 });
  b.ball(15245948, 0, 0.3, 0.085, 0.02);
  b.pipe(tone.orange, [[0.1, 0.16, 0.06], [0.17, 0.1, 0.1], [0.2, 0.02, 0.04], [0.32, 0.015, 0.12]], 9e-3);
});
var parrot = (b) => {
  b.ball(3840603, 0, 0.13, 0, 0.075, { sy: 1.45, sz: 1.05, f: "gloss" });
  b.ball(16041008, 0, 0.11, 0.032, 0.055, { sy: 1.35, f: "gloss" });
  b.ball(14172987, 0, 0.265, 0.012, 0.062, { f: "gloss" });
  for (const s of [-1, 1]) {
    b.ball(2850749, s * 0.068, 0.13, -0.012, 0.045, { sx: 0.42, sy: 1.7, sz: 1.15, f: "gloss" });
    b.ball(tone.white, s * 0.034, 0.283, 0.052, 0.021);
    b.ball(tone.black, s * 0.037, 0.284, 0.069, 0.01);
    b.rod(9140826, s * 0.026, 0.015, 0.01, 8e-3, 0.05);
  }
  b.ball(tone.coal, 0, 0.252, 0.078, 0.026, { sy: 1.15, sz: 1.1 });
  b.box(2850749, 0, 0, -0.1, 0.05, 0.2, 0.02, { rx: 0.5, r: 8e-3 });
  b.box(14172987, 0, -0.02, -0.115, 0.026, 0.22, 0.02, { rx: 0.5, r: 8e-3 });
  for (let i = 0; i < 3; i++) b.ball(16041008, 0, 0.33 + i * 0.012, 0 - i * 0.02, 0.016, { sy: 1.6 });
};
var perch = (b) => {
  b.rod(tone.walnut, 0, 0.02, 0, 0.2, 0.04);
  b.rod(tone.brass, 0, 0.62, 0, 0.016, 1.2, { f: "metal" });
  b.rod(tone.wood, 0, 1.22, 0, 0.02, 0.5, { rz: half });
  b.rod(tone.cream, 0.2, 1.27, 0, 0.035, 0.05, { top: 0.045 });
};
var cat = (b, x, y, z, ry = 0, c = 3881536) => b.at(x, y, z, ry, () => {
  b.ball(c, 0, 0.12, 0, 0.13, { sx: 1, sy: 0.85, sz: 1.35 });
  b.ball(c, 0, 0.28, 0.14, 0.085);
  for (const s of [-1, 1]) {
    b.add(new ConeGeometry(0.032, 0.06, 6), c, s * 0.045, 0.365, 0.13);
    b.ball(16044618, s * 0.032, 0.29, 0.215, 0.013, { f: "glow" });
    b.ball(c, s * 0.06, 0.03, 0.13, 0.035);
  }
  b.pipe(c, [[0, 0.1, -0.16], [0.12, 0.06, -0.26], [0.2, 0.12, -0.18], [0.22, 0.22, -0.12]], 0.024);
  b.box(tone.blue, 0, 0.215, 0.13, 0.13, 0.02, 0.13, { r: 0.01 });
});
var quarterPipe = (b, x, z, ry = 0) => b.at(x, 0, z, ry, () => {
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * half * 0.92, a2 = (i + 1) / 9 * half * 0.92, R = 1.5, y = R - R * Math.cos((a + a2) / 2), k = R * Math.sin((a + a2) / 2);
    b.box(tone.oak, 0, y + 0, 0.95 - k, 1.9, 0.03, R * (a2 - a) * 1.08, { rx: (a + a2) / 2, r: 0, s: 0.95 + 0.05 * (i % 2) });
  }
  b.slab(tone.walnut, 0, 1.25, -0.78, 1.9, 0.05, 0.34);
  b.pipe(tone.chrome, [[-0.95, 1.3, -0.62], [0, 1.3, -0.62], [0.95, 1.3, -0.62]], 0.03, { f: "metal" });
  for (const s of [-1, 1]) b.slab(tone.walnut, s * 0.95, 0, -0.2, 0.05, 0.9, 1.3);
});
var espresso = (b, x, y, z) => b.at(x, y, z, 0, () => {
  b.slab(tone.chrome, 0, 0, 0, 0.42, 0.36, 0.3, { r: 0.03, f: "metal" });
  b.slab(tone.red, 0, 0.36, 0, 0.44, 0.05, 0.32, { r: 0.02, f: "gloss" });
  b.box(tone.black, 0, 0.14, 0.155, 0.32, 0.14, 0.01, { r: 0.01 });
  b.rod(tone.black, 0, 0.25, 0.19, 0.03, 0.08);
  b.rod(tone.black, 0, 0.22, 0.26, 0.015, 0.16, { rx: half });
  b.rod(tone.white, -0.02, 0.05, 0.2, 0.035, 0.06);
});
var desk = (b, x, z, ry = 0) => b.at(x, 0, z, ry, () => {
  b.slab(tone.white, 0, 0.7, 0.34, 1.4, 0.05, 0.68, { r: 0.015 });
  for (const s of [-1, 1]) b.slab(tone.coal, s * 0.64, 0, 0.34, 0.05, 0.7, 0.6, { r: 0.01 });
  b.box(tone.black, -0.1, 1.04, 0.2, 0.66, 0.42, 0.035, { r: 0.015 });
  b.box(13625076, -0.1, 1.04, 0.22, 0.6, 0.36, 4e-3, { r: 0, f: "glow" });
  b.slab(tone.black, -0.1, 0.75, 0.2, 0.2, 0.1, 0.12);
  b.slab(tone.white, -0.1, 0.75, 0.48, 0.42, 0.02, 0.14, { r: 8e-3 });
  b.slab(tone.blue, 0.48, 0.75, 0.36, 0.26, 0.03, 0.34, { r: 8e-3, ry: 0.2 });
  b.rod(tone.white, 0.36, 0.8, 0.12, 0.04, 0.1);
});
var lockerBox = (b, x, z, ry = 0) => b.at(x, 0, z, ry, () => {
  for (let i = 0; i < 3; i++) {
    b.slab(tone.blue, -0.42 + i * 0.42, 0.04, 0.22, 0.4, 1.8, 0.42, { r: 0.015, f: "gloss", s: i === 1 ? 1.1 : 0.95 });
    for (let k = 0; k < 4; k++) b.box(tone.deep, -0.42 + i * 0.42, 1.62 - k * 0.05, 0.435, 0.22, 0.014, 4e-3, { r: 0 });
    b.box(tone.chrome, -0.3 + i * 0.42, 0.95, 0.44, 0.03, 0.1, 0.02, { f: "metal" });
  }
});

// app/games/day-shift/site/rooms.ts
var alt = (d, list) => list[(d.look ?? 0) % list.length];
var half2 = Math.PI / 2;
var cache = /* @__PURE__ */ new Map();
var hex = (n) => "#" + n.toString(16).padStart(6, "0");
function texture(kind, a, z) {
  const id = [kind, a, z].join();
  const old = cache.get(id);
  if (old) return old;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  let s = 7;
  const r = () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
  g.fillStyle = hex(a);
  g.fillRect(0, 0, 256, 256);
  const line = (x, y, w, h2, o = 0.35, col = z) => {
    g.globalAlpha = o;
    g.fillStyle = hex(col);
    g.fillRect(x, y, w, h2);
    g.globalAlpha = 1;
  };
  if (kind === "wood" || kind === "plank") for (let i = 0; i < 4; i++) {
    g.globalAlpha = 0.1 + 0.16 * r();
    g.fillStyle = hex(z);
    g.fillRect(i * 64, 0, 64, 256);
    g.globalAlpha = 1;
    for (let k = 0; k < 12; k++) line(i * 64 + r() * 62, r() * 256, 1, 40 + r() * 160, 0.12);
    line(i * 64, 0, 2, 256, 0.6);
    const y = r() * 256;
    line(i * 64, y, 64, 2, 0.6);
  }
  else if (kind === "tile") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.globalAlpha = 0.1 * r();
    g.fillStyle = "#000";
    g.fillRect(i * 64, j * 64, 64, 64);
    g.globalAlpha = 1;
    line(i * 64, j * 64, 64, 3, 0.7);
    line(i * 64, j * 64, 3, 64, 0.7);
  }
  else if (kind === "check") {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) line(i * 64, j * 64, 64, 64, 1);
  }
  if (kind === "brick") for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
    const x = i * 64 + (j % 2 ? 32 : 0);
    g.globalAlpha = 0.16 * r();
    g.fillStyle = "#000";
    g.fillRect(x, j * 32, 64, 32);
    g.globalAlpha = 1;
    line(x, j * 32, 64, 3, 0.75);
    line(x, j * 32, 3, 32, 0.75);
  }
  if (kind === "siding") for (let j = 0; j < 8; j++) {
    line(0, j * 32, 256, 3, 0.55);
    line(0, j * 32 + 3, 256, 8, 0.1);
  }
  if (kind === "concrete" || kind === "terrazzo" || kind === "grass") for (let i = 0; i < (kind === "grass" ? 1500 : 700); i++) {
    g.globalAlpha = kind === "terrazzo" ? 0.5 : 0.16;
    g.fillStyle = kind === "terrazzo" ? ["#2b7fbd", "#c9714a", "#6f7a80", "#ffffff"][i % 4] : i % 2 ? "#000" : hex(z);
    if (kind === "grass") g.fillRect(r() * 256, r() * 256, 2, 5 + r() * 7);
    else {
      g.beginPath();
      g.arc(r() * 256, r() * 256, kind === "terrazzo" ? 1 + r() * 3 : 0.6 + r() * 2, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(id, t);
  return t;
}
function surface(w, h2, kind, a, z, scale) {
  const geo = new PlaneGeometry(w, h2);
  let map = null;
  if (kind) {
    map = texture(kind, a, z).clone();
    map.repeat.set(w / scale, h2 / scale);
    map.needsUpdate = true;
  }
  const m = new Mesh(geo, new MeshStandardMaterial({ color: kind ? 16777215 : a, map, roughness: 0.88 }));
  m.receiveShadow = true;
  return m;
}
function shell(s) {
  const g = new Group(), h2 = s.h ?? 2.75, f = surface(s.w, s.d + 5, s.floor[0], s.floor[1], s.floor[2], s.floor[3]);
  f.rotation.x = -half2;
  f.position.z = 2.5;
  g.add(f);
  const dim = crease(s.w + 0.3, 4.6, 1);
  dim.rotation.set(-half2, 0, Math.PI);
  dim.position.set(0, 0.02, s.d / 2 + 2.75);
  g.add(dim);
  const mk = (w) => s.pattern ? surface(w, h2, s.pattern[0], s.pattern[1], s.pattern[2], s.pattern[3]) : surface(w, h2, null, s.wall, 0, 1);
  const back = mk(s.w);
  back.position.set(0, h2 / 2, -s.d / 2);
  g.add(back);
  for (const k of [-1, 1]) {
    const m = mk(s.d + 5);
    m.position.set(k * s.w / 2, h2 / 2, 2.5);
    m.rotation.y = -k * half2;
    g.add(m);
  }
  const b = new Batch(), t = s.trim ?? tone.white;
  b.box(t, 0, 0.06, -s.d / 2 + 0.015, s.w, 0.12, 0.03, { r: 6e-3 });
  for (const k of [-1, 1]) b.box(t, k * (s.w / 2 - 0.015), 0.06, 2.5, 0.03, 0.12, s.d + 5, { r: 6e-3 });
  if (s.wains) {
    b.box(s.wains, 0, 0.55, -s.d / 2 + 0.012, s.w, 0.98, 0.02, { r: 0 });
    b.box(t, 0, 1.06, -s.d / 2 + 0.025, s.w, 0.05, 0.05, { r: 0.01 });
    for (const k of [-1, 1]) {
      b.box(s.wains, k * (s.w / 2 - 0.012), 0.55, 2.5, 0.02, 0.98, s.d + 5, { r: 0 });
      b.box(t, k * (s.w / 2 - 0.025), 1.06, 2.5, 0.05, 0.05, s.d + 5, { r: 0.01 });
    }
  }
  b.box(3816770, 0, h2 + 0.03, -s.d / 2 - 0.06, s.w + 0.24, 0.06, 0.12, { r: 0 });
  for (const k of [-1, 1]) {
    b.box(3816770, k * (s.w / 2 + 0.06), h2 + 0.03, 2.5, 0.12, 0.06, s.d + 5.12, { r: 0 });
  }
  const walls = b.build();
  g.add(walls);
  const c1 = crease(s.w, 0.8);
  c1.rotation.x = -half2;
  c1.position.set(0, 0.012, -s.d / 2 + 0.4);
  g.add(c1);
  const up = crease(s.w, 0.6, 0.24);
  up.rotation.x = Math.PI;
  up.position.set(0, 0.3, -s.d / 2 + 0.034);
  g.add(up);
  const top = crease(s.w, 0.7, 0.22);
  top.position.set(0, h2 - 0.35, -s.d / 2 + 0.034);
  g.add(top);
  for (const k of [-1, 1]) {
    const c = crease(s.d, 0.7);
    c.rotation.set(-half2, 0, k * half2);
    c.rotation.order = "YXZ";
    c.rotation.set(-half2, k * -half2, 0);
    c.position.set(k * (s.w / 2 - 0.35), 0.013, 0);
    g.add(c);
  }
  return g;
}
var put = (g, b) => {
  g.add(b.build());
};
var fixtures = {
  pendant: (b, x, y, z, c = tone.coal) => {
    b.rod(tone.black, x, y + 0.55, z, 8e-3, 0.9);
    b.lathe(c, x, y, z, [[0.21, 0], [0.16, 0.1], [0.05, 0.18], [1e-3, 0.19]], { f: "gloss" });
  }
};
var rooms = {
  garage(d) {
    const wall = alt(d, [15328215, 13884898, 15258298, 13490630]), w = 8.4, dp = 7, g = shell({ w, d: dp, h: 3, floor: ["concrete", 12038568, 9209468, 2.2], wall, trim: tone.steel }), b = new Batch(), has = (u) => !d.look && d.upgrades.includes(u);
    workbench(b, -1, -3.45, 2.5);
    pegboard(b, -1, 1.72, -3.49, 2.2, 1);
    panelBox(b, 2, 1.45, -3.49, true, 1.25);
    shelf(b, 3.35, -3.42, 0, 4, 1.3);
    if (!d.look) lockerBox(b, -3.45, -3.44);
    else washer(b, -3.4, -3.44);
    fridge(b, -4.12, -1.75, 0.86, tone.white, half2);
    b.at(-3.86, 0.9, -1.75, half2, () => {
      radio(b, 0, 0, 0);
    });
    desk(b, 3.72, -0.7, -half2);
    if (!d.look) {
      sofa(b, -3.7, 1, 1.9, tone.blue, half2);
      rug(b, -2.5, 1, 1.7, 2.2, tone.deep);
    } else {
      ladder(b, -3.75, 0.4, half2);
      box3(b, -3.6, 0, 1.7, 0.6, 0.5, 0.5, 0.2);
      box3(b, -3.55, 0.5, 1.72, 0.45, 0.34, 0.4, -0.15, 14198890);
      box3(b, -2.95, 0, 2.2, 0.42, 0.36, 0.4, 0.5);
    }
    if (!d.fixed) {
      strips(b, -1, 0.945, -3.2);
      tapeBlob(b, 0.42, 1.12, -3.38);
      b.pipe(tone.orange, [[0.4, 1.1, -3.42], [0.9, 0.6, -3.3], [1.1, 0.02, -3], [1.7, 0.02, -3.1], [1.96, 0.4, -3.44], [1.98, 0.8, -3.44]], 0.014);
    } else {
      plate(b, -0.2, 1.12, -3.49, "gfci");
      plate(b, -1.7, 1.12, -3.49);
      b.slab(tone.white, -1.35, 0.945, -3.05, 0.42, 0.03, 0.3, { r: 0.01 });
      b.rod(tone.blue, -0.6, 1.03, -3.1, 0.045, 0.16, { f: "gloss" });
    }
    if (has("coffee")) espresso(b, 0.05, 0.94, -3.12);
    if (has("ramp")) quarterPipe(b, 3.3, 2.35, -half2);
    if (has("desk")) desk(b, 3.72, 1.1, -half2);
    if (has("laser")) {
      b.slab(tone.red, -1.75, 0.945, -2.95, 0.14, 0.12, 0.14, { f: "gloss" });
      b.box(16726832, -1, 1.36, -3.485, 2.4, 8e-3, 2e-3, { r: 0, f: "glow" });
    }
    if (has("driver")) b.at(-0.95, 0.945, -2.98, 0.4, () => {
      b.rod(tone.blue, 0, 0.05, 0, 0.035, 0.2, { rz: half2, f: "gloss" });
      b.rod(tone.silver, 0.16, 0.05, 0, 0.01, 0.14, { rz: half2, f: "metal" });
    });
    if (has("meter")) b.at(-0.28, 0.945, -2.98, -0.2, () => {
      b.slab(tone.blue, 0, 0, 0, 0.12, 0.05, 0.2, { r: 0.015 });
      b.box(12175800, 0, 0.052, -0.04, 0.08, 4e-3, 0.06, { r: 0 });
    });
    windowPane(b, -4.19, 1.75, -0.1, 1.4, 0.8, half2);
    picture(b, 4.19, 1.75, -2.1, 0.7, 0.5, tone.blue, -half2);
    trash(b, 1.2, -3.1);
    box3(b, 3.84, 0, -2.12, 0.5, 0.42, 0.46, 0.1);
    box3(b, 3.86, 0.42, -2.14, 0.4, 0.3, 0.36, -0.2, 14198890);
    b.at(1.05, 0, 3.2, 0, () => {
      for (const s of [-1, 1]) b.slab(tone.yellow, s * 1.6, 0, 0, 0.1, 0.5, 0.1);
    });
    put(g, b);
    if (!d.look) {
      const sign = logoDecal(2, { px: 1024, glow: has("neon") });
      sign.position.set(-1, 2.6, -3.47);
      g.add(sign);
      const plan = lettering("CALLS", 0.9, 0.24, { fg: "#fff", bg: "#1b1d21", radius: 0.2 });
      plan.position.set(4.17, 1.72, -0.35);
      plan.rotation.y = -half2;
      g.add(plan);
      const cert = ["Apprentice", "Journey", "Foreman", "C-10", "Legend"].slice(0, d.rank + 1);
      cert.forEach((t, i) => {
        const c = lettering(t, 0.42, 0.28, { fg: "#1b1d21", bg: "#f7f5ef", border: "#b98552", size: 0.42 });
        c.position.set(4.17, 2.25, -2.55 + i * 0.48);
        c.rotation.y = -half2;
        g.add(c);
      });
    }
    return {
      w,
      d: dp,
      h: 3,
      wall,
      group: g,
      start: [1, 2.7, Math.PI],
      client: [0.55, -1, 0.15],
      exit: [1, 3.15],
      lamps: [[-1, 2.5, -1.4], [1.9, 2.5, 0.2]],
      spots: {
        bench: { stand: [-0.3, -2.35], look: [-0.2, 1.15, -3.4] },
        strips: { stand: [-1.3, -2.35], look: [-1, 0.98, -3.15], lift: 0.85, far: 1.05 },
        tape: { stand: [0.55, -2.4], look: [0.42, 1.15, -3.3] },
        panel: { stand: [2, -2.7], look: [2, 1.5, -3.4] },
        fridge: { stand: [-3.05, -1.75], look: [-3.85, 0.7, -1.75] },
        radio: { stand: [-3.05, -1.2], look: [-3.85, 1.1, -1.75] },
        ...d.look ? {} : { locker: { stand: [-3.3, -2.6], look: [-3.45, 1.3, -3.2] }, board: { stand: [2.7, -0.7], look: [3.7, 1.1, -0.7] }, couch: { stand: [-2.7, 1], look: [-3.5, 0.7, 1] }, shelf: { stand: [3.3, -2.6], look: [3.35, 1.2, -3.2] }, ramp: { stand: [2, 2.3], look: [3.2, 0.9, 2.3] } }
      },
      solids: [[-1, -3.1, 2.6, 0.8], [3.35, -3.2, 1.5, 0.6], [-3.45, -3.2, 1.4, 0.6], [-3.85, -1.75, 0.75, 0.8], [3.8, -0.7, 0.8, 1.5], [-3.75, 1, 0.95, 2], [1.2, -3.1, 0.5, 0.5], [2.78, -2.2, 0.6, 0.55], ...has("ramp") ? [[3.4, 2.35, 1.5, 2]] : [], ...has("desk") ? [[3.8, 1.1, 0.8, 1.5]] : []]
    };
  },
  bath(d) {
    const wall = alt(d, [16042432, 13032934, 14410950, 15916978]), tile = alt(d, [3112838, 4019572, 11556412, 7031421]), w = 6, dp = 5.4, g = shell({ w, d: dp, h: 2.7, floor: ["check", 15855592, tile, 1.2], wall, wains: 16250092 }), b = new Batch();
    vanity(b, 0.2, -2.68, 1.9, alt(d, [tone.teal, tone.deep, tone.terracotta, tone.plum]));
    b.box(tone.white, 0.2, 1.72, -2.67, 1.5, 0.9, 0.04, { r: 0.03 });
    b.box(13624554, 0.2, 1.72, -2.645, 1.38, 0.78, 0.01, { r: 0.02, f: "gloss" });
    plate(b, 1.42, 1.2, -2.69, d.fixed ? "gfci" : "old");
    b.box(tone.brass, 0.2, 2.32, -2.64, 0.9, 0.07, 0.08, { f: "metal" });
    for (const x of [-0.3, 0, 0.3]) b.ball(16773839, 0.2 + x, 2.24, -2.55, 0.08, { f: "glow" });
    if (!d.fixed) tapeBlob(b, 0.62, 2.36, -2.6, 0.05);
    tub(b, -2.56, -0.5, half2);
    toilet(b, 2.35, -2.62);
    plant(b, -2.35, -2.2, 1.1);
    rug(b, 0.2, -1.3, 1.5, 0.9, tone.pink);
    panelBox(b, 0, 0, 0, true, 0.01);
    b.at(2.99, 1.45, 0.4, -half2, () => panelBox(b, 0, 0, 0, true));
    b.at(-2.05, 0.52, -0.3, 0.6, () => {
      b.ball(tone.yellow, 0, 0.05, 0, 0.075, { sx: 0.9, sz: 1.25, f: "gloss" });
      b.ball(tone.yellow, 0, 0.13, 0.05, 0.05, { f: "gloss" });
      b.box(tone.orange, 0, 0.125, 0.105, 0.04, 0.018, 0.04);
      for (const s of [-1, 1]) b.ball(tone.black, s * 0.022, 0.145, 0.09, 8e-3);
    });
    windowPane(b, -2.99, 1.75, -1.7, 1, 0.9, half2);
    picture(b, 2.99, 1.6, -1.2, 0.5, 0.6, tone.teal, -half2);
    for (let i = 0; i < 3; i++) b.box([tone.teal, tone.white, tone.pink][i], -1.55, 0.98 + i * 0.09, -2.6, 0.4, 0.08, 0.22, { r: 0.03 });
    b.box(tone.oak, -1.55, 0.92, -2.6, 0.5, 0.04, 0.26);
    put(g, b);
    return {
      w,
      d: dp,
      h: 2.7,
      wall,
      group: g,
      start: [0.6, 2, Math.PI],
      client: [-0.7, 0.1, 0.3],
      exit: [0.6, 2.4],
      lamps: [[0.2, 2.2, -1.9]],
      spots: { vanity: { stand: [1.35, -1.85], look: [1.4, 1.2, -2.6] }, light: { stand: [0.2, -1.8], look: [0.52, 2.3, -2.6], lift: -0.35 }, panel: { stand: [2.2, 0.4], look: [2.95, 1.45, 0.4] }, duck: { stand: [-1.6, -0.3], look: [-2.05, 0.62, -0.3] }, plant: { stand: [-1.75, -1.7], look: [-2.35, 0.6, -2.2] } },
      solids: [[0.2, -2.4, 2, 0.7], [-2.56, -0.5, 0.85, 1.7], [2.35, -2.35, 0.55, 0.8], [-2.35, -2.2, 0.5, 0.5]]
    };
  },
  hall(d) {
    const wall = alt(d, [13227713, 15389887, 12898786, 14994388]), w = 6.4, dp = 6, g = shell({ w, d: dp, h: 3.2, floor: ["wood", 12025678, 6044192, 1.6], wall, wains: 15656660, trim: 16447212 }), b = new Batch();
    b.at(-1.9, 0, -2.98, 0, () => {
      for (let i = 0; i < 9; i++) {
        b.slab(tone.walnut, i * 0.26 - 0.1, i * 0.2, 0.55, 0.29, 0.04, 1.05, { r: 8e-3 });
        b.slab(tone.white, i * 0.26 - 0.1, 0, 0.55, 0.26, i * 0.2 + 1e-3, 1.02, { r: 0 });
        if (i % 2 === 0) b.slab(tone.white, i * 0.26 - 0.1, i * 0.2, 1.04, 0.05, 0.86, 0.05, { r: 0.01 });
      }
      b.box(tone.walnut, 0.95, 1.62, 1.04, 2.6, 0.07, 0.08, { rz: 0.655, r: 0.02 });
    });
    rug(b, -0.2, 1, 1.5, 2.6, alt(d, [tone.terracotta, tone.teal, tone.plum, tone.deep]));
    door(b, 2.2, -2.96, 0, tone.teal, 0);
    plate(b, -2.75, 1.2, -2.99, "switch");
    plate(b, 0.86, 2.86, -2.97, "switch");
    if (!d.fixed) tapeBlob(b, -2.75, 1.36, -2.95, 0.05);
    harold(b, -3.19, 1.75, -0.6, half2);
    picture(b, -3.19, 1.7, 0.5, 0.4, 0.5, tone.pink, half2);
    picture(b, 3.19, 1.75, 0.2, 0.7, 0.5, tone.terracotta, -half2);
    plant(b, 2.75, -2.3, 1.2, tone.blue);
    b.at(-2.95, 0, 1.6, half2, () => {
      b.slab(tone.walnut, 0, 0.7, 0.16, 0.9, 0.05, 0.32);
      for (const s of [-1, 1]) b.slab(tone.walnut, s * 0.38, 0, 0.16, 0.05, 0.7, 0.26);
      b.rod(tone.white, 0, 0.86, 0.16, 0.09, 0.22);
      for (let i = 0; i < 5; i++) b.ball([tone.red, tone.pink, tone.yellow][i % 3], Math.sin(i * 2) * 0.07, 1.04 + 0.03 * (i % 2), 0.16 + Math.cos(i * 2) * 0.06, 0.05);
    });
    b.at(3.19, 1.5, 1.7, -half2, () => panelBox(b, 0, 0, 0, true));
    fixtures.pendant(b, 0, 2.45, -0.6, tone.brass);
    b.ball(16773316, 0, 2.45, -0.6, 0.09, { f: "glow" });
    put(g, b);
    const cat2 = model((k) => cat(k, 0, 0, 0));
    cat2.position.set(1.4, 0, 0.6);
    cat2.rotation.y = -0.6;
    g.add(cat2);
    return {
      w,
      d: dp,
      h: 3.2,
      wall,
      group: g,
      start: [0.9, 2.4, Math.PI],
      client: [-0.6, -0.3, 0.3],
      exit: [0.9, 2.75],
      lamps: [[0, 2.3, -0.5]],
      movers: { cat: cat2 },
      tick: (t) => {
        cat2.position.x = 1.5 + Math.sin(t * 0.28) * 0.7;
        cat2.rotation.y = Math.cos(t * 0.28) > 0 ? 1.3 : -1.3;
        cat2.position.y = Math.abs(Math.sin(t * 5)) * 0.012;
      },
      spots: { down: { stand: [-2.6, -1.5], look: [-2.75, 1.2, -2.9] }, up: { stand: [0.9, -1.5], look: [0.86, 2.86, -2.9] }, panel: { stand: [2.4, 1.7], look: [3.15, 1.5, 1.7] }, cat: { stand: [1.4, 1.4], look: [1.5, 0.3, 0.6] }, photo: { stand: [-2.4, -0.6], look: [-3.15, 1.75, -0.6] } },
      solids: [[-0.85, -2.45, 2.6, 1.2], [-2.85, 1.6, 0.4, 1], [2.75, -2.3, 0.5, 0.5]]
    };
  },
  laundry(d) {
    const wall = alt(d, [12375776, 15851962, 13886155, 15257817]), w = 6, dp = 5.4, g = shell({ w, d: dp, h: 2.7, floor: ["tile", 14672866, 10134438, 1.4], wall }), b = new Batch();
    washer(b, -1.3, -2.68);
    washer(b, -0.45, -2.68, true);
    counter(b, 1.5, -2.68, 1.7, tone.white, tone.oak);
    b.box(tone.oak, -0.85, 1.62, -2.55, 1.8, 0.04, 0.28);
    b.rod(tone.blue, -1.4, 1.76, -2.55, 0.08, 0.24, { f: "gloss" });
    b.rod(tone.orange, -1.15, 1.74, -2.55, 0.075, 0.2, { f: "gloss" });
    for (let i = 0; i < 3; i++) b.box([tone.white, tone.pink, tone.sky][i], -0.4, 1.68 + i * 0.08, -2.55, 0.42, 0.075, 0.24, { r: 0.03 });
    b.rod(tone.silver, 0.1, 0.75, -2.5, 0.07, 1.1, { f: "metal" });
    if (!d.fixed) for (let i = 0; i < 7; i++) b.ball(12170429, 0.1 + Math.sin(i * 2) * 0.14, 0.08 + 0.05 * (i % 2), -2.42 + Math.cos(i * 2) * 0.1, 0.07);
    if (d.fixed) {
      b.rod(tone.coal, -0.02, 1.15, -2.68, 0.1, 0.05, { rx: half2 });
    }
    plate(b, -1.78, 1.2, -2.69, "outlet");
    panelBox(b, 2.55, 1.5, -2.69, true);
    windowPane(b, 1.35, 1.75, -2.69, 1.1, 0.9);
    if (!d.fixed) {
      const n = lettering("PLUG\nGOES\nHERE?\n- " + (d.who ?? "Dev"), 0.34, 0.4, { fg: "#1b1d21", bg: "#ffe27a", size: 0.78, weight: 700, radius: 0.03 });
      n.position.set(0.42, 1.28, -2.685);
      n.rotation.z = 0.07;
      g.add(n);
    }
    b.at(1.2, 0.92, -2.35, 0.2, () => {
      b.lathe(14268810, 0, 0, 0, [[1e-3, 0], [0.17, 0], [0.22, 0.2], [0.2, 0.2]]);
      b.ball(tone.white, 0.03, 0.2, 0, 0.14, { sy: 0.6 });
      b.ball(tone.blue, -0.08, 0.22, 0.06, 0.09, { sy: 0.6 });
    });
    b.at(0.7, 0, -0.6, 0.5, () => {
      b.box(tone.red, 0, 0.02, 0, 0.12, 0.035, 0.26, { r: 0.015 });
      b.box(tone.red, 0.05, 0.02, 0.12, 0.16, 0.035, 0.1, { r: 0.015 });
    });
    picture(b, -2.99, 1.6, -0.6, 0.6, 0.5, tone.orange, half2);
    plant(b, 2.55, 1.2, 1, tone.yellow);
    rug(b, -0.6, -1.3, 1.8, 0.9, alt(d, [tone.blue, tone.terracotta, tone.yellow, tone.teal]));
    put(g, b);
    return {
      w,
      d: dp,
      h: 2.7,
      wall,
      group: g,
      start: [0.6, 2, Math.PI],
      client: [-1, 0.3, 0.35],
      exit: [0.6, 2.4],
      lamps: [[0, 2.4, -1]],
      spots: { wall: { stand: [0.35, -1.75], look: [0.36, 1.25, -2.65] }, vent: { stand: [0.35, -1.7], look: [0.12, 0.3, -2.5] }, panel: { stand: [2.5, -1.7], look: [2.55, 1.5, -2.6] }, sock: { stand: [0.75, 0], look: [0.7, 0.1, -0.6] } },
      solids: [[-0.87, -2.35, 1.75, 0.75], [1.5, -2.35, 1.8, 0.75], [2.55, 1.2, 0.5, 0.5]]
    };
  },
  kitchen(d) {
    const wall = alt(d, [15983810, 13951974, 15914699, 14542030]), cab = alt(d, [tone.sage, tone.deep, tone.terracotta, tone.teal]), w = 7.4, dp = 5.8, g = shell({ w, d: dp, h: 2.8, floor: ["terrazzo", 15525853, 13222320, 2], wall }), b = new Batch();
    counter(b, -0.7, -2.88, 3.6, cab, tone.white);
    stove(b, 1.5, -2.88);
    fridge(b, 2.65, -2.88, 1.85, alt(d, [tone.teal, tone.white, tone.yellow, tone.red]));
    counter(b, -3.38, -1.6, 1.9, cab, tone.white, half2);
    for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) b.box((i + j) % 2 ? 16185592 : 15134448, -2.4 + i * 0.28, 1 + j * 0.15, -2.885, 0.265, 0.135, 0.015, { r: 4e-3, f: "gloss" });
    b.box(tone.silver, -0.3, 0.905, -2.55, 0.6, 0.03, 0.36, { f: "metal" });
    b.pipe(tone.chrome, [[-0.3, 0.92, -2.78], [-0.3, 1.24, -2.78], [-0.3, 1.28, -2.66], [-0.3, 1.16, -2.56]], 0.016, { f: "metal" });
    plate(b, -1.7, 1.17, -2.875);
    plate(b, 0.45, 1.17, -2.875, d.fixed ? "gfci" : "old");
    if (!d.fixed) tapeBlob(b, 0.45, 1.32, -2.84, 0.045);
    if (d.fixed) {
      plate(b, -1.05, 1.17, -2.875);
      plate(b, -2.25, 1.17, -2.875);
    }
    b.slab(tone.red, -1.75, 0.92, -2.6, 0.3, 0.22, 0.22, { r: 0.05, f: "gloss" });
    b.rod(tone.chrome, -1.25, 1.03, -2.6, 0.09, 0.22, { top: 0.07, f: "metal" });
    b.at(-2.2, 0.92, -2.6, 0, () => {
      b.slab(tone.pink, 0, 0, 0, 0.18, 0.08, 0.3, { r: 0.03, f: "gloss" });
      b.slab(tone.pink, 0, 0.08, -0.1, 0.12, 0.24, 0.12, { r: 0.03, f: "gloss" });
      b.box(tone.pink, 0, 0.34, 0.02, 0.14, 0.12, 0.34, { r: 0.05, f: "gloss" });
      b.lathe(tone.chrome, 0, 0.08, 0.08, [[1e-3, 0], [0.08, 0.01], [0.12, 0.12]], { f: "metal" });
    });
    b.at(0, 0, 0, 0, () => {
      b.slab(tone.oak, 0, 0.86, 0.2, 2.1, 0.07, 0.95, { r: 0.02 });
      b.slab(tone.white, 0, 0, 0.2, 1.8, 0.86, 0.7, { r: 0.02 });
    });
    b.lathe(tone.white, 0.35, 0.93, 0.25, [[1e-3, 0], [0.14, 0], [0.16, 0.14], [0.15, 0.14]], { f: "gloss" });
    b.ball(14725216, 0.35, 1.02, 0.25, 0.148, { sy: 0.3 });
    b.ball(11038766, 0.36, 1.052, 0.25, 0.085, { sy: 0.22 });
    b.rod(tone.wood, 0.33, 1.12, 0.25, 4e-3, 0.14);
    {
      const f = lettering("RIP", 0.1, 0.06, { fg: "#1b1d21", bg: "#ffffff" });
      f.position.set(0.385, 1.165, 0.25);
      g.add(f);
      const k = f.clone();
      k.rotation.y = half2;
      k.position.set(0.33, 1.165, 0.2);
      g.add(k);
    }
    b.at(-2.3, 0, 1.4, 1, () => {
      b.rod(tone.black, 0, 0.75, 0, 0.015, 1.5);
      for (let i = 0; i < 3; i++) b.rod(tone.black, Math.sin(i * 2.1) * 0.15, 0.12, Math.cos(i * 2.1) * 0.15, 0.012, 0.34, { rx: Math.cos(i * 2.1) * 0.9, rz: -Math.sin(i * 2.1) * 0.9 });
      b.ring(16774884, 0, 1.62, 0, 0.2, 0.025, { f: "glow" });
      b.box(tone.black, 0, 1.62, 0, 0.08, 0.15, 0.012);
    });
    panelBox(b, 3.69, 1.5, 0.6, true, 0.01);
    b.at(3.69, 1.5, 0.6, -half2, () => panelBox(b, 0, 0, 0, true));
    windowPane(b, -3.69, 1.75, 0.6, 1.2, 1, half2);
    for (const x of [-0.5, 0.5]) fixtures.pendant(b, x, 2.1, 0.2, tone.red);
    for (const x of [-0.5, 0.5]) b.ball(16773316, x, 2.08, 0.2, 0.07, { f: "glow" });
    picture(b, 3.69, 1.7, -0.9, 0.6, 0.8, tone.red, -half2);
    put(g, b);
    return {
      w,
      d: dp,
      h: 2.8,
      wall,
      group: g,
      start: [0.1, 2.2, Math.PI],
      client: [-1.5, 0.45, 0.7],
      exit: [0.1, 2.6],
      lamps: [[-0.5, 2, 0.2], [0.5, 2, -1.2]],
      spots: { counter: { stand: [-1.5, -1.85], look: [-1.7, 1.15, -2.8] }, sink: { stand: [0.4, -1.85], look: [0.45, 1.17, -2.8] }, panel: { stand: [2.9, 0.6], look: [3.65, 1.5, 0.6] }, souffle: { stand: [1.1, 0.9], look: [0.35, 1.05, 0.25], lift: 0.8, far: 0.72 }, ring: { stand: [-1.5, 1.9], look: [-2.3, 1.55, 1.4], far: 1.15 } },
      solids: [[-0.7, -2.5, 3.7, 0.8], [1.5, -2.5, 0.8, 0.8], [2.65, -2.5, 0.8, 0.8], [-3.2, -1.6, 0.8, 2], [0, 0.2, 2.1, 1], [-2.3, 1.4, 0.35, 0.35]]
    };
  },
  taqueria(d) {
    const wall = alt(d, [3116939, 13000517, 4154768, 7375429]), w = 7.6, dp = 6.2, g = shell({ w, d: dp, h: 3, floor: ["check", 15985106, 13194557, 1.3], wall, wains: 16042333 }), b = new Batch();
    b.at(-0.4, 0, -2.2, 0, () => {
      b.slab(14172987, 0, 0, 0, 4.4, 0.95, 0.6, { r: 0.03 });
      for (let i = 0; i < 11; i++) b.box(i % 2 ? tone.yellow : tone.teal, -2 + i * 0.4, 0.5, 0.31, 0.36, 0.36, 0.02, { r: 0.02, f: "gloss" });
      b.slab(tone.oak, 0, 0.95, 0.05, 4.6, 0.06, 0.8, { r: 0.02 });
    });
    fridge(b, 2.75, -3.08, 1.7, 14172987);
    fridge(b, 3.35, -3.08, 1.7, tone.white);
    if (!d.fixed) {
      b.box(tone.white, 2.2, 0.4, -3.06, 0.3, 0.05, 0.06);
      tapeBlob(b, 2.2, 0.52, -3.04, 0.06);
    } else plate(b, 2.2, 0.5, -3.09);
    b.at(-1.4, 0, -3.05, 0, () => {
      b.slab(tone.chrome, 0, 0, 0.3, 1.8, 0.9, 0.6, { f: "metal" });
      b.box(tone.coal, 0, 0.92, 0.3, 1.6, 0.04, 0.5);
      for (let i = 0; i < 5; i++) b.ball([8014380, 9394740][i % 2], -0.6 + i * 0.28, 0.96, 0.3, 0.07, { sy: 0.4 });
      b.slab(tone.chrome, 0, 1.75, 0.25, 1.9, 0.35, 0.5, { f: "metal", r: 0.04 });
    });
    for (const x of [-1.7, 0, 1.7]) stool(b, x - 0.4, -1.35, tone.yellow);
    table(b, -2.4, 1.1, tone.white);
    table(b, 2.2, 1.3, tone.white);
    for (const [x, z] of [[-3, 1.1], [-1.8, 1.1], [1.6, 1.3], [2.8, 1.3]]) stool(b, x, z, tone.red);
    for (const [x, c] of [[-1.1, 14172987], [-0.8, 4168271], [-0.5, 15769648]]) {
      b.rod(c, x, 1.1, -2.1, 0.05, 0.18, { f: "gloss" });
      b.rod(tone.white, x, 1.21, -2.1, 0.02, 0.05);
    }
    b.lathe(4868682, 0.7, 1.01, -2.1, [[1e-3, 0], [0.1, 0], [0.13, 0.07], [0.12, 0.07]]);
    b.rod(12593180, 0.7, 1.07, -2.1, 0.11, 0.01);
    for (let i = 0; i < 13; i++) {
      b.box([tone.pink, tone.yellow, tone.teal, tone.orange, tone.white][i % 5], -3.3 + i * 0.55, 2.62 - 0.12 * Math.sin(i / 12 * Math.PI * 3) ** 2, -1.2, 0.34, 0.26, 6e-3, { r: 0 });
    }
    b.pipe(tone.white, [[-3.7, 2.76, -1.2], [-1.8, 2.66, -1.2], [0, 2.76, -1.2], [1.8, 2.66, -1.2], [3.7, 2.76, -1.2]], 8e-3);
    if (d.fixed) b.box(tone.white, 0, 2.86, -0.2, 2.2, 0.08, 0.36, { r: 0.03 });
    else {
      b.box(14275782, 0, 2.93, -0.2, 2.3, 0.07, 0.42, { r: 0.015, rz: 0.018 });
      for (const x of [-0.12, 0.12]) b.rod(16774863, 0, 2.84, -0.2 + x, 0.03, 2.1, { rz: half2, f: "glow" });
      for (const x of [-1.08, 1.08]) b.box(12564904, x, 2.85, -0.2, 0.05, 0.1, 0.36, { r: 0.01 });
      tapeBlob(b, 0.72, 2.84, -0.08, 0.045);
    }
    b.at(3.79, 1.5, -0.5, -half2, () => panelBox(b, 0, 0, 0, true));
    plant(b, -3.4, -1, 1.3, tone.blue);
    put(g, b);
    const menu = lettering("TACOS 3  \xB7  BURRITO 9\nAGUA FRESCA 4\nWe reserve the right\nto call your mother", 2.6, 1.1, { fg: "#fff", bg: "#1b1d21", radius: 0.05, size: 0.66, weight: 700 });
    menu.position.set(1, 1.95, -3.08);
    g.add(menu);
    return {
      w,
      d: dp,
      h: 3,
      wall,
      group: g,
      start: [1, 2.4, Math.PI],
      client: [-0.6, -0.6, 0.2],
      exit: [1, 2.8],
      lamps: [[0, 2.7, -0.2]],
      spots: { light: { stand: [0.3, 0.2], look: [0, 2.8, -0.2] }, tube: { stand: [-0.5, 0.6], look: [0.1, 2.86, -0.2], lift: -1.2, far: 1.15 }, strip: { stand: [2.2, -1.5], look: [2.2, 0.5, -3] }, panel: { stand: [3, -0.5], look: [3.75, 1.5, -0.5] }, salsa: { stand: [0.75, -1.35], look: [0.7, 1.08, -2.1], lift: 0.7, far: 0.7 }, sign: { stand: [1.1, -1.3], look: [1, 1.95, -3.05], far: 2.1, lift: 0.05 } },
      solids: [[-0.4, -2.2, 4.7, 0.9], [3.05, -2.75, 1.4, 0.75], [-2.4, 1.1, 1.6, 0.7], [2.2, 1.3, 1.6, 0.7], [-3.4, -1, 0.6, 0.6], [-2.1, -1.35, 0.4, 0.4], [-0.4, -1.35, 0.4, 0.4]]
    };
  },
  driveway(d) {
    const paint = alt(d, [15786692, 12900063, 15321528, 13622464]), w = 9, dp = 8, g = new Group(), b = new Batch(), f = surface(16, 14, "grass", 8829023, 11851908, 2.4);
    f.rotation.x = -half2;
    f.position.set(0, -0.01, 0);
    g.add(f);
    const c = surface(4.4, 9, "concrete", 12828082, 9998986, 2.4);
    c.rotation.x = -half2;
    c.position.set(1.6, 5e-3, 0.6);
    g.add(c);
    const wall = surface(16, 3.2, "siding", paint, 10325612, 2.2);
    wall.position.set(0, 1.6, -3.6);
    g.add(wall);
    b.box(tone.terracotta, 0, 3.35, -3.35, 16, 0.16, 0.9, { rx: 0.3, r: 0.02 });
    b.box(tone.white, 0, 3.18, -3.1, 16, 0.12, 0.06, { r: 0 });
    b.box(12168600, 0, 0.14, -3.57, 16, 0.28, 0.08, { r: 0 });
    car(b, 1.75, 1, Math.PI, alt(d, [tone.white, tone.red, tone.blue, tone.coal]));
    panelBox(b, -1.7, 1.5, -3.58, true, 1.15);
    windowPane(b, -3.5, 1.75, -3.58, 1.4, 1.1);
    door(b, 3.55, -3.55, 0, alt(d, [tone.blue, tone.red, tone.yellow, tone.teal]));
    plant(b, 2.6, -3, 1.2);
    if (d.fixed) b.at(0.3, 1.4, -3.58, 0, () => {
      b.box(tone.white, 0, 0, 0.08, 0.3, 0.46, 0.14, { r: 0.06, f: "gloss" });
      b.box(tone.black, 0, 0.06, 0.155, 0.2, 0.16, 0.01, { r: 0.03 });
      b.box(6283402, 0, 0.17, 0.157, 0.1, 0.012, 6e-3, { r: 0, f: "glow" });
      b.pipe(tone.black, [[0, -0.22, 0.1], [0.1, -0.7, 0.3], [0.7, -1.3, 0.9], [1, -1.1, 1.6], [0.95, -0.75, 1.9]], 0.022);
    });
    else {
      box3(b, 0.4, 0, -2.7, 0.5, 0.62, 0.4, 0.15);
      b.box(13878434, 0.3, 1.4, -3.57, 0.3, 0.46, 0.01, { r: 0 });
    }
    gnome(b, -3, -1.9);
    tree(b, -4.2, 0.3, 1.1);
    tree(b, 5.6, -1.8, 1.2);
    b.ring(4168271, -0.7, 0.08, -3, 0.24, 0.045, { rx: half2 });
    b.ring(4168271, -0.7, 0.16, -3, 0.22, 0.045, { rx: half2 });
    b.pipe(4168271, [[-0.5, 0.05, -2.9], [-0.2, 0.03, -2.2], [-1, 0.03, -1.8], [-1.6, 0.03, -2.4]], 0.03);
    for (let i = 0; i < 9; i++) {
      const x = -4.4 + i * 0.42;
      b.ball([tone.pink, tone.yellow, tone.white][i % 3], x, 0.24, -3.1 + 0.1 * (i % 2), 0.07);
      b.rod(tone.leaf, x, 0.1, -3.1 + 0.1 * (i % 2), 0.012, 0.24);
    }
    fence(b, -6.2, -1, 5, half2);
    put(g, b);
    return {
      w,
      d: dp,
      h: 3.2,
      wall: paint,
      out: true,
      sky: 11130607,
      group: g,
      start: [-1.2, 2.9, Math.PI],
      client: [-1.4, -0.4, 0.4],
      exit: [-1.2, 3.4],
      lamps: [],
      spots: { panel: { stand: [-1.7, -2.6], look: [-1.7, 1.5, -3.5] }, wall: { stand: [0.3, -2.5], look: [0.3, 1.4, -3.5] }, gnome: { stand: [-2.5, -1.3], look: [-3, 0.35, -1.9] }, hose: { stand: [-0.8, -2], look: [-0.7, 0.2, -3] } },
      solids: [[1.75, 1, 1.9, 4.1], [-3, -1.9, 0.35, 0.35], [-4.2, 0.3, 0.6, 0.6], [2.6, -3, 0.5, 0.5], ...d.fixed ? [] : [[0.4, -2.75, 0.5, 0.4]]]
    };
  },
  switchroom(d) {
    const w = 8, dp = 6.4, g = shell({ w, d: dp, h: 3.2, floor: ["concrete", 10330275, 7633020, 2.4], wall: 13619921, trim: tone.coal }), b = new Batch();
    for (let i = 0; i < 4; i++) b.at(-1.65 + i * 1.1, 0, -3.18, 0, () => {
      b.slab(10134445, 0, 0.06, 0.4, 1.08, 2.2, 0.8, { r: 0.015 });
      b.slab(tone.coal, 0, 0, 0.4, 1.08, 0.07, 0.76, { r: 0 });
      b.box(9147550, 0, 1.7, 0.805, 0.94, 0.9, 0.012, { r: 0.01 });
      b.box(9147550, 0, 0.65, 0.805, 0.94, 1, 0.012, { r: 0.01 });
      b.box(tone.black, -0.36, 1.2, 0.82, 0.03, 0.16, 0.03, { r: 8e-3 });
      if (i === 0) {
        b.box(tone.black, 0, 1.85, 0.82, 0.5, 0.3, 0.02, { r: 0.01 });
        b.box(10405796, 0, 1.88, 0.832, 0.36, 0.16, 4e-3, { r: 0, f: "glow" });
      } else for (let k = 0; k < 3; k++) {
        b.box(tone.black, 0, 2 - k * 0.24, 0.82, 0.26, 0.15, 0.03, { r: 0.01 });
        b.box(k === 1 ? tone.red : tone.white, 0, 2 - k * 0.24, 0.84, 0.06, 0.1, 0.02, { r: 5e-3 });
      }
    });
    b.box(tone.yellow, 0, 8e-3, -1.85, 5, 0.012, 0.09, { r: 0 });
    for (const s2 of [-1, 1]) b.box(tone.yellow, s2 * 2.5, 8e-3, -2.4, 0.09, 0.012, 1.2, { r: 0 });
    b.pipe(tone.steel, [[-3.2, 3.1, -3], [-3.2, 2.7, -3], [-1.7, 2.6, -2.9], [-1.65, 2.3, -2.8]], 0.07, { f: "metal" });
    for (let i = 0; i < 4; i++) b.rod(tone.steel, -1.65 + i * 1.1, 2.75, -2.8, 0.06, 0.95, { f: "metal" });
    b.at(d.fixed ? 3.2 : 0.6, 0, d.fixed ? 1.6 : -1.6, 0.3, () => {
      b.slab(tone.yellow, 0, 0.08, 0, 0.42, 0.36, 0.56, { r: 0.05, f: "gloss" });
      for (const s2 of [-1, 1]) for (const k of [-1, 1]) b.ball(tone.black, s2 * 0.15, 0.05, k * 0.2, 0.045);
      b.rod(tone.wood, 0.1, 0.85, -0.1, 0.018, 1.4, { rz: -0.2 });
      b.ball(14209732, 0.22, 0.28, -0.08, 0.14, { sy: 0.5 });
    });
    b.at(-3, 0, 0.7, 1.1, () => {
      b.box(tone.blue, 0, 0.45, 0, 0.42, 0.03, 0.4);
      b.box(tone.blue, 0, 0.74, -0.2, 0.42, 0.26, 0.03);
      for (const s2 of [-1, 1]) {
        b.box(tone.steel, s2 * 0.2, 0.4, 0, 0.025, 0.85, 0.025, { rx: 0.3, f: "metal" });
        b.box(tone.steel, s2 * 0.2, 0.25, 0, 0.025, 0.6, 0.025, { rx: -0.5, f: "metal" });
      }
    });
    table(b, -3.2, 1.7, tone.cream, 0.34);
    b.rod(tone.white, -3.2, 0.82, 1.7, 0.045, 0.1);
    panelBox(b, 0, 0, 0, true, 0.01);
    b.at(3.99, 1.5, -0.9, -half2, () => panelBox(b, 0, 0, 0, true, 1.2));
    put(g, b);
    const w1 = lettering("DANGER\nHIGH VOLTAGE", 0.8, 0.42, { fg: "#fff", bg: "#d8433b", radius: 0.08, size: 0.72 });
    w1.position.set(1.65, 0.75, -2.36);
    g.add(w1);
    const s = lettering("12  ???\n14  NOT 12\n16  Ask Walt\n18  Walt?", 0.5, 0.66, { fg: "#1b1d21", bg: "#fffdf4", size: 0.7, weight: 700 });
    s.position.set(3.97, 1.55, 0);
    s.rotation.y = -half2;
    g.add(s);
    return {
      w,
      d: dp,
      h: 3.2,
      wall: 13619921,
      group: g,
      start: [1.2, 2.5, Math.PI],
      client: [-1.4, 0, 0.3],
      exit: [1.2, 2.9],
      lamps: [[-1, 2.8, -0.6], [1.6, 2.8, -0.6]],
      spots: { board: { stand: [-0.6, -1.55], look: [-0.4, 1.4, -2.4], far: 2, lift: 0.1 }, label: { stand: [3.2, 0], look: [3.95, 1.55, 0] }, mop: { stand: [1.2, -1], look: [0.6, 0.4, -1.6] }, chair: { stand: [-2.4, 0.7], look: [-3, 0.6, 0.7] } },
      solids: [[0, -2.8, 4.5, 0.85], [-3, 0.7, 0.5, 0.5], [-3.2, 1.7, 0.7, 0.7], ...d.fixed ? [[3.2, 1.6, 0.5, 0.6]] : [[0.6, -1.6, 0.45, 0.55]]]
    };
  },
  yard(d) {
    const paint = alt(d, [12374216, 15719616, 13160416, 15058616]), w = 9, dp = 8, g = new Group(), b = new Batch(), f = surface(16, 14, "grass", 9288546, 12573836, 2.4);
    f.rotation.x = -half2;
    f.position.y = -0.01;
    g.add(f);
    const wall = surface(16, 3.2, "siding", paint, 7309952, 2);
    wall.position.set(0, 1.6, -3.6);
    g.add(wall);
    b.box(8014396, 0, 3.35, -3.35, 16, 0.16, 0.9, { rx: 0.3, r: 0.02 });
    b.box(tone.white, 0, 3.18, -3.1, 16, 0.12, 0.06, { r: 0 });
    b.box(10722188, 0, 0.14, -3.57, 16, 0.28, 0.08, { r: 0 });
    b.at(0.6, 0, -3.58, 0, () => {
      const big = d.fixed;
      b.box(big ? 12042440 : 8353644, 0, 1.45, 0.08, big ? 0.5 : 0.36, big ? 1 : 0.6, 0.16, { r: 0.015, f: big ? "gloss" : "matte" });
      if (!big) {
        b.box(6248268, 0.02, 1.38, 0.165, 0.3, 0.4, 0.01, { r: 0 });
        for (let i = 0; i < 5; i++) b.box(10506797, -0.12 + i * 0.06, 1.12 - 0.02 * i, 0.167, 0.03, 0.05, 4e-3, { r: 0 });
      }
      b.rod(tone.steel, 0, 2.95, 0.06, 0.035, 2.2, { f: "metal" });
      b.ball(tone.steel, 0, 4.05, 0.09, 0.075, { sy: 0.9, f: "metal" });
      b.rod(tone.steel, 0, 4.02, 0.16, 0.05, 0.12, { rx: half2 + 0.5, f: "metal" });
      for (const s of [-1, 1]) b.rod(tone.white, s * 0.06, 3.78, 0.12, 0.028, 0.07, { f: "gloss" });
      b.rod(10404815, -0.55, 1.62, 0.1, 0.13, 0.12, { rx: half2, f: "gloss" });
      b.box(tone.steel, -0.55, 1.55, 0.05, 0.34, 0.5, 0.1, { r: 0.02 });
      b.pipe(tone.black, [[0, 3.98, 0.22], [-0.08, 3.72, 0.26], [-0.06, 3.8, 0.4], [1.2, 3.9, 2.4], [3.6, 4.9, 6]], 0.016);
      b.pipe(tone.black, [[0.04, 3.98, 0.22], [0.08, 3.7, 0.26], [0.06, 3.8, 0.42], [1.4, 4, 2.4], [3.9, 5, 6]], 0.016);
      b.pipe(tone.black, [[0.02, 3.98, 0.22], [0.02, 3.66, 0.3], [0.1, 3.86, 0.45], [1.6, 4.1, 2.4], [4.2, 5.1, 6]], 0.016);
      b.pipe(13136956, [[0.2, 0.9, 0.05], [0.3, 0.4, 0.06], [1, 0.1, 0.1], [1.5, 0.12, 0.2]], 0.01, { f: "metal" });
    });
    b.rod(11561524, 2.15, 0.1, -3.3, 0.025, 0.3, { f: "metal" });
    if (!d.fixed) b.ball(6270602, 2.15, 0.2, -3.3, 0.05);
    else b.box(tone.brass, 2.15, 0.2, -3.3, 0.08, 0.05, 0.06, { f: "metal" });
    flamingo(b, -2.6, -1.2);
    flamingo(b, -2, -1.8);
    windowPane(b, -3.1, 1.75, -3.58, 1.5, 1.1);
    tree(b, 4.4, -1.2, 1.3);
    tree(b, -5, 0.8, 1.1);
    fence(b, 6.2, 0, 7, half2, 13214324);
    fence(b, -6.4, 0, 7, half2, 13214324);
    b.at(3.2, 0, 1.2, -0.4, () => {
      b.slab(tone.wood, 0, 0.68, 0, 1.5, 0.05, 0.7);
      for (const s of [-1, 1]) {
        b.slab(tone.wood, 0, 0.38, s * 0.6, 1.5, 0.045, 0.28);
        b.box(tone.wood, s * 0.6, 0.34, 0, 0.07, 0.7, 1.2, { r: 0.01 });
      }
    });
    box3(b, 1.7, 0, -2.3, 0.6, 0.9, 0.5, 0.1);
    plant(b, -1.2, -3.1, 1.1, tone.blue);
    put(g, b);
    return {
      w,
      d: dp,
      h: 3.2,
      wall: paint,
      out: true,
      sky: 10802160,
      group: g,
      start: [-0.4, 2.9, Math.PI],
      client: [-1.2, -0.5, 0.35],
      exit: [-0.4, 3.4],
      lamps: [],
      spots: { panel: { stand: [0.6, -2.5], look: [0.6, 1.45, -3.5] }, old: { stand: [0.2, -2.4], look: [0.5, 1.42, -3.5], far: 1.1 }, rod: { stand: [2.2, -2.4], look: [2.15, 0.2, -3.3] }, drop: { stand: [1.5, -1.2], look: [0.85, 3.62, -3.2], lift: -1.7, far: 1.9 }, flamingo: { stand: [-2.1, -0.6], look: [-2.6, 0.7, -1.2] } },
      solids: [[3.2, 1.2, 1.7, 1.5], [1.7, -2.3, 0.6, 0.5], [4.4, -1.2, 0.6, 0.6], [-2.6, -1.2, 0.3, 0.3], [-2, -1.8, 0.3, 0.3], [-1.2, -3.1, 0.5, 0.5]]
    };
  },
  larrys(d) {
    const w = 7.6, dp = 6.2, g = shell({ w, d: dp, h: 2.8, floor: ["plank", 10843722, 5190944, 1.8], wall: 16238550, wains: 15044528 }), b = new Batch();
    sofa(b, 0.3, -3, 2.1, 12075898);
    tv(b, -3.3, 0.3, half2, 16099528);
    floorLamp(b, 1.85, -2.7, d.fixed ? tone.cream : tone.pink);
    plate(b, 2.35, 0.5, -3.09, d.fixed ? "gfci" : "old");
    rug(b, 0.2, -0.6, 2.6, 1.9, 8015238, tone.pink);
    table(b, 0.3, -1.2, tone.walnut, 0.4);
    if (!d.fixed) {
      for (let i = 0; i < 5; i++) tapeBlob(b, -2.9 + i * 1.25, 1.9 + 0.12 * Math.sin(i * 2), -3.05, 0.05);
      b.pipe(tone.orange, [[-3.5, 2.2, -3.05], [-2, 1.9, -3.05], [-0.6, 2, -3.05], [0.9, 1.85, -3.05], [2.2, 1.95, -3.05], [2.4, 0.6, -3.05]], 0.014);
      strips(b, 1.5, 0, -2.2);
      b.ball(tone.pink, -1.9, 0.32, -2.3, 0.32, { f: "gloss" });
      for (let i = 0; i < 6; i++) b.ring(14708127, -1.9, 0.32, -2.3, 0.305, 0.026, { rx: i * 0.52, ry: i * 0.9, f: "gloss" });
    }
    picture(b, -1.2, 1.75, -3.09, 0.9, 0.6, tone.yellow);
    picture(b, 0.4, 1.8, -3.09, 0.6, 0.76, 15773832);
    plant(b, 3.3, -2.6, 0.9, tone.pink);
    b.at(3.4, 0, 0.2, -half2, () => {
      b.slab(tone.walnut, 0, 0, 0.2, 1.3, 0.9, 0.4, { r: 0.02 });
      b.rod(tone.brass, 0, 0.98, 0.2, 0.1, 0.16, { top: 0.05, f: "metal" });
      b.lathe(tone.brass, 0, 1.05, 0.2, [[0.03, 0], [0.05, 0.1], [0.13, 0.2], [0.14, 0.32]], { f: "metal" });
      b.ring(tone.pink, 0, 1.14, 0.2, 0.06, 0.02, { rx: half2 });
    });
    b.at(3.79, 1.6, 1.6, -half2, () => {
      panelBox(b, 0, 0, 0, true);
      if (!d.fixed) {
        b.rod(tone.brass, 0.07, -0.03, 0.115, 0.032, 0.014, { rx: half2, f: "metal" });
        tapeBlob(b, -0.1, 0.13, 0.12, 0.045);
      }
    });
    windowPane(b, -3.79, 1.75, 1.7, 1.2, 1, half2);
    fixtures.pendant(b, 0.2, 2.2, -0.6, 12075898);
    b.ball(16773316, 0.2, 2.18, -0.6, 0.07, { f: "glow" });
    put(g, b);
    const t = lettering("HALF PRICE\nFULL POWER", 1, 0.42, { fg: "#fff", bg: "#b8437a", radius: 0.1 });
    t.position.set(2.75, 1.85, -3.08);
    g.add(t);
    return {
      w,
      d: dp,
      h: 2.8,
      wall: 16238550,
      group: g,
      start: [1, 2.4, Math.PI],
      client: [-0.6, 0.2, 0.3],
      exit: [1, 2.8],
      lamps: [[0.2, 2.1, -0.6], [1.85, 1.6, -2.4]],
      spots: { lamp: { stand: [2.1, -1.9], look: [1.92, 1.15, -2.8], far: 1.55 }, fuse: { stand: [3, 1.3], look: [3.75, 1.6, 1.6] }, ball: { stand: [-1.7, -1.5], look: [-1.9, 0.4, -2.3] }, trophy: { stand: [2.7, 0.2], look: [3.4, 1.2, 0.2] }, panel: { stand: [3, 1.7], look: [3.75, 1.6, 1.6] } },
      solids: [[0.3, -2.6, 2.2, 1], [-3.45, 0.3, 0.5, 1.6], [1.85, -2.7, 0.4, 0.4], [0.3, -1.2, 0.85, 0.85], [3.3, -2.6, 0.5, 0.5], [3.5, 0.2, 0.5, 1.4], ...d.fixed ? [] : [[-1.9, -2.3, 0.7, 0.7]]]
    };
  }
};
var setRoom = (room, d) => rooms[room](d);

// app/games/day-shift/site/stage.ts
var pi = Math.PI;
var { clamp } = MathUtils;
var BODY = 0.29;
var blue = 2850749;
var ray = new Raycaster();
var floors = { bath: "tile", laundry: "tile", kitchen: "tile", taqueria: "tile", hall: "wood", larrys: "wood", driveway: "grass", yard: "grass" };
var Stage = class {
  constructor(me, rank) {
    this.me = me;
    this.rank = rank;
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(46, 1, 0.08, 90);
    this.set = null;
    /** Your legs. */
    this.legs = new Walker(BODY);
    this.floor = null;
    this.cast = /* @__PURE__ */ new Map();
    /** 0 when the power is off and the headlamp takes over. */
    this.power = 1;
    this.lit = 1;
    this.shake = 0;
    this.key = new DirectionalLight(16769981, 2.3);
    this.sky = new HemisphereLight(15397631, 12755335, 1.35);
    this.fill = new DirectionalLight(15068927, 0.55);
    this.bulbs = [new PointLight(16766881, 0, 9, 1.7), new PointLight(16766881, 0, 9, 1.7)];
    this.torch = new SpotLight(16773327, 0, 14, 0.52, 0.75, 1.1);
    this.mark = new Group();
    this.goal = null;
    this.tips = [];
    this.load = null;
    this.eye = new Vector3();
    this.aim = new Vector3();
    this.snap = true;
    /** A camera shot for talking or for showing something off. */
    this.shot = null;
    /** Every boot that landed since the last frame, for the sound. */
    this.falls = [];
    this.ground = "stone";
    this.puffs = new Puffs(30);
    this.confetti = null;
    this.dummy = new Object3D();
    this.bg = new Color(2105894);
    /** The parrot, when there is one. It hops when it has something to say. */
    this.bird = null;
    this.hop = 0;
    this.sunbeam = null;
    // ---------------------------------------------------------------- tap to walk
    this.path = [];
    this.flag = new Mesh(new RingGeometry(0.15, 0.21, 30).rotateX(-pi / 2), new MeshBasicMaterial({ color: 16777215, transparent: true, toneMapped: false, depthWrite: false }));
    // ---------------------------------------------------------------- frame
    /** How much of the screen the words cover, from the bottom. Close-ups sit above them. */
    this.low = 0;
    this.lowNow = 0;
    this.view = [0, 0, 0, 0];
    /** The view you dragged to. It drifts home again once you walk off. */
    this.yaw = 0;
    this.pitch = 0;
    this.zoom = 1;
    this.touched = 0;
    this.hero = new Person(dress(me, rank));
    this.scene.add(this.hero.root);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.normalBias = 0.03;
    this.key.shadow.radius = 5;
    Object.assign(this.key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
    this.scene.add(this.key, this.key.target, this.sky, this.fill, this.torch, this.torch.target, ...this.bulbs, this.mark);
    this.arrow = model((b) => {
      b.add(new ConeGeometry(0.13, 0.24, 4), blue, 0, 0, 0, { rx: pi, ry: pi / 4, f: "glow" });
      b.add(new OctahedronGeometry(0.075), 16777215, 0, 0.22, 0, { f: "glow" });
    });
    this.halo = new Mesh(new RingGeometry(0.34, 0.44, 40).rotateX(-pi / 2), new MeshBasicMaterial({ color: blue, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }));
    this.halo.renderOrder = 4;
    this.mark.add(this.arrow, this.halo);
    this.mark.visible = false;
    this.hero.gait.land = (l) => {
      if (this.shot) return;
      this.falls.push(l);
      this.puffs.step(l, this.ground, this.legs.vx, this.legs.vz);
    };
    this.scene.add(this.puffs.mesh);
    this.heroShade = blob(0.9, 0.75);
    this.flag.visible = false;
    this.flag.renderOrder = 4;
    this.scene.add(this.heroShade, this.flag);
  }
  get x() {
    return this.legs.x;
  }
  set x(v2) {
    this.legs.x = v2;
  }
  get z() {
    return this.legs.z;
  }
  set z(v2) {
    this.legs.z = v2;
  }
  get angle() {
    return this.legs.yaw;
  }
  set angle(v2) {
    this.legs.yaw = v2;
  }
  get speed() {
    return this.legs.speed;
  }
  set speed(v2) {
    if (!v2) this.legs.stop();
  }
  restyle(me, rank) {
    this.me = me;
    this.rank = rank;
    this.hero.restyle(dress(me, rank));
  }
  squawk() {
    this.hop = 1;
  }
  enter(room, d, o = {}) {
    this.leave();
    const s = this.set = setRoom(room, d);
    this.scene.add(s.group);
    this.ground = floors[room] ?? "stone";
    const at = o.at ?? s.start;
    this.legs.place(at[0], at[1], at[2]);
    this.snap = true;
    this.power = this.lit = 1;
    this.yaw = this.pitch = 0;
    this.zoom = 1;
    s.lamps.slice(0, 2).forEach((p, i) => this.bulbs[i].position.set(...p));
    if (s.sky) this.bg.setHex(s.sky);
    else this.bg.setHex(s.wall).multiplyScalar(0.16);
    this.sunbeam = s.out || o.dark ? null : windowLight(s.w, s.d);
    if (this.sunbeam) s.group.add(this.sunbeam.g);
    this.bird = null;
    if (o.parrot) {
      const x = clamp(s.client[0] + 0.95, -s.w / 2 + 0.6, s.w / 2 - 0.6), z = Math.max(-s.d / 2 + 0.75, s.client[1] - 0.75), p = model(perch);
      p.position.set(x, 0, z);
      this.bird = model(parrot);
      this.bird.position.set(x - 0.04, 1.24, z);
      s.group.add(p, this.bird);
    }
    if (o.tape) s.group.add(model((b) => {
      for (let i = 0; i < 6; i++) tapeBlob(b, (i / 5 - 0.5) * (s.w - 1.6) + 0.25 * Math.sin(i * 5), 0.55 + 0.5 * (i * 2 % 3) + 0.1 * Math.sin(i * 3), -s.d / 2 + (s.out ? 0.46 : 0.07), 0.05 + 0.012 * (i % 2));
    }));
    this.floor = measure(s);
    for (const q of Object.values(s.spots)) q.stand = this.floor.open(q.stand[0], q.stand[1], BODY + 0.02);
    [this.x, this.z] = this.floor.open(this.x, this.z, BODY + 0.02);
    if (o.client) this.add(o.client, ...this.floor.open(s.client[0], s.client[1], 0.3), s.client[2]);
  }
  leave() {
    this.stray();
    for (const id of [...this.cast.keys()]) this.remove(id);
    if (this.set) {
      discard(this.set.group);
      this.set = null;
    }
    this.target(null);
    this.hint([]);
    this.carry(false);
    this.shot = null;
    this.hero.play("none", "calm");
    this.hero.gaze = null;
  }
  dispose() {
    this.leave();
    this.hero.dispose();
    discard(this.scene);
  }
  // ---------------------------------------------------------------- people
  add(id, x, z, yaw = 0) {
    this.remove(id);
    const p = new Person(castLook(id)), shade = blob(0.9, 0.75);
    this.scene.add(p.root, shade);
    p.gait.land = (l) => {
      if (a.to) this.falls.push({ ...l, force: l.force * 0.7 });
    };
    const a = { id, p, x, z, yaw, to: null, speed: 0, shade, home: [x, z, yaw], hurry: 0 };
    this.cast.set(id, a);
    return a;
  }
  remove(id) {
    const a = this.cast.get(id);
    if (a) {
      a.p.dispose();
      a.p.root.removeFromParent();
      a.shade.geometry.dispose();
      a.shade.material.dispose();
      a.shade.removeFromParent();
      this.cast.delete(id);
    }
  }
  walk(id, x, z, done) {
    const a = this.cast.get(id);
    if (a) {
      const way = this.floor?.route(a.x, a.z, x, z, 0.24) ?? [];
      a.to = way.length ? way : [[x, z]];
      a.done = done;
      a.home = [x, z, Math.atan2(x - a.x, z - a.z)];
    } else done?.();
  }
  act(id, act, mood) {
    const p = id === "you" ? this.hero : this.cast.get(id)?.p;
    p?.play(act, mood);
  }
  // ---------------------------------------------------------------- pointers
  target(at, kind = "go") {
    this.goal = at ? { at: at.look, stand: at.stand, kind } : null;
  }
  hint(list) {
    for (const t of this.tips) discard(t);
    this.tips = list.map((p) => {
      const g = model((b) => {
        b.ball(16777215, 0, 0, 0, 0.055, { f: "glow" });
        b.ring(blue, 0, 0, 0, 0.09, 0.014, { f: "glow" });
      });
      g.position.set(...p);
      this.scene.add(g);
      return g;
    });
  }
  carry(on) {
    if (on && !this.load) {
      this.load = model((b) => {
        b.box(13081187, 0, 0, 0, 0.42, 0.26, 0.32, { r: 0.015 });
        b.box(15060896, 0, 0.131, 0, 0.06, 4e-3, 0.322, { r: 0 });
        b.ring(tone.yellow, 0.02, 0.17, 0, 0.14, 0.04, { rx: pi / 2 });
        b.box(tone.blue, -0.13, 0.17, 0.05, 0.09, 0.1, 0.14, { r: 0.01 });
      });
      this.scene.add(this.load);
      this.hero.play("carry");
    } else if (!on && this.load) {
      discard(this.load);
      this.load = null;
      this.hero.play("none");
    }
  }
  get carrying() {
    return !!this.load;
  }
  party() {
    if (!this.confetti) {
      const m = new InstancedMesh(new PlaneGeometry(0.07, 0.11), new MeshBasicMaterial({ side: DoubleSide, toneMapped: false }), 110);
      m.frustumCulled = false;
      const c = new Color();
      for (let i = 0; i < 110; i++) m.setColorAt(i, c.setHex([blue, 16777215, 1776929, 10274018][i % 4]));
      this.scene.add(m);
      this.confetti = { m, p: new Float32Array(110 * 4), t: 9 };
    }
    const f = this.confetti;
    f.t = 0;
    f.m.visible = true;
    for (let i = 0; i < 110; i++) {
      f.p[i * 4] = (Math.random() - 0.5) * 5;
      f.p[i * 4 + 1] = 2.6 + Math.random() * 2.4;
      f.p[i * 4 + 2] = (Math.random() - 0.5) * 3.6;
      f.p[i * 4 + 3] = 0.7 + Math.random();
    }
  }
  // ---------------------------------------------------------------- moving
  near(at, r = 1.05) {
    return Math.min(Math.hypot(this.x - at.stand[0], this.z - at.stand[1]), Math.hypot(this.x - at.look[0], this.z - at.look[2])) < r;
  }
  nearPerson(id) {
    const a = this.cast.get(id);
    return !!a && Math.hypot(this.x - a.x, this.z - a.z) < 1.45;
  }
  /** Walk or run. The stick sets the pace, and people make room. */
  move(dt, sx, sz, run = false) {
    if (!this.floor) return;
    const len = Math.min(1, Math.hypot(sx, sz)), pace = len < 0.08 ? 0 : (run ? 4.1 : len > 0.9 ? 2.75 : 0.9 + len * 1.75) * (this.load ? 0.72 : 1);
    const others = [];
    for (const a of this.cast.values()) if (Math.hypot(a.x - this.x, a.z - this.z) < 1.2) others.push({ x: a.x, z: a.z, r: 0.25, push: (dx, dz) => {
      const x = a.x + dx, z = a.z + dz;
      if (this.floor.at(x, z) > 0.22) {
        a.x = x;
        a.z = z;
      } else {
        const [u, v2] = this.floor.open(x, z, 0.24);
        if (Math.hypot(u - a.x, v2 - a.z) < 0.2) {
          a.x = u;
          a.z = v2;
        }
      }
      a.hurry = 0.5;
    } });
    this.legs.step(dt, sx, sz, pace, this.floor.solid, others, this.load ? 0.7 : 1);
  }
  get going() {
    return this.path.length > 0;
  }
  stray() {
    this.path = [];
    this.flag.visible = false;
  }
  /** Which way the blue marker is from here, for the arrow in the goal bar. A narrow screen often cannot show it. */
  get way() {
    const g = this.goal;
    return g ? { stand: g.stand, turn: Math.atan2(g.stand[0] - this.x, this.z - g.stand[1]) } : null;
  }
  /** What a tap means: a person, a thing worth looking at or a patch of floor. */
  pick(nx, ny, list) {
    const p = new Vector3();
    let best = null, near2 = 0.17;
    for (const q of list) {
      p.set(...q.at).project(this.camera);
      const d2 = Math.hypot((p.x - nx) * this.camera.aspect, p.y - ny);
      if (p.z < 1 && d2 < near2) {
        near2 = d2;
        best = q.stand;
      }
    }
    if (best) return { to: best, thing: true };
    ray.setFromCamera(new Vector2(nx, ny), this.camera);
    const { origin: o, direction: d } = ray.ray;
    if (d.y > -0.03) return null;
    return { to: [o.x - d.x * o.y / d.y, o.z - d.z * o.y / d.y], thing: false };
  }
  /** Walk around the furniture to the closest spot you can stand. */
  walkTo(x, z) {
    const f = this.floor;
    if (!f) return false;
    const s = this.set, at = f.open(clamp(x, -s.w / 2, s.w / 2), clamp(z, -s.d / 2, s.d / 2), BODY + 0.02), out = f.route(this.x, this.z, at[0], at[1], BODY + 0.01);
    this.path = out;
    this.legs.stuck = 0;
    const end = out[out.length - 1] ?? [this.x, this.z];
    this.flag.position.set(end[0], 0.028, end[1]);
    this.flag.visible = out.length > 0;
    return out.length > 0;
  }
  /** Which way to walk next, or null once you are there. */
  lead(dt) {
    while (this.path.length) {
      const [x, z] = this.path[0], dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz);
      if (d < (this.path.length > 1 ? 0.16 : 0.07)) {
        this.path.shift();
        if (!this.path.length) {
          this.stray();
          return null;
        }
        continue;
      }
      if (this.legs.stuck > 0.6) {
        this.stray();
        return null;
      }
      const ease2 = this.path.length === 1 ? Math.min(0.89, 0.22 + d / 0.7) : 0.89;
      return [dx / d * ease2, dz / d * ease2];
    }
    return null;
  }
  face(x, z) {
    this.angle = Math.atan2(x - this.x, z - this.z);
  }
  /** Put the hero across from someone for a conversation. */
  meet(id) {
    const a = this.cast.get(id);
    if (!a) return;
    const f = [Math.sin(a.yaw), Math.cos(a.yaw)];
    const at = this.floor?.open(a.x + f[0] * 1.15 + f[1] * 0.35, a.z + f[1] * 1.15 - f[0] * 0.35, BODY) ?? [a.x, a.z + 1];
    this.legs.place(at[0], at[1]);
    this.face(a.x, a.z);
  }
  size(w, h2) {
    const up = Math.round(this.lowNow * h2 / 2), x = this.shot?.kind === "hero" && h2 <= 540 && w > h2 && !this.calling ? Math.round(w * 0.23) : 0, v2 = this.view;
    if (v2[0] === w && v2[1] === h2 && v2[2] === up && v2[3] === x) return;
    this.view = [w, h2, up, x];
    this.camera.aspect = w / h2;
    if (up || x) this.camera.setViewOffset(w, h2, x, up, w, h2);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }
  /** On the phone with Jo. The words are along the bottom, so stay in the middle. */
  get calling() {
    return this.hero.act === "phone";
  }
  tick(dt, t) {
    const s = this.set;
    if (!s) return;
    const h2 = this.hero, L = this.lit += (this.power - this.lit) * (1 - Math.exp(-dt * (this.power > this.lit ? 7 : 12)));
    h2.root.position.set(this.x, 0, this.z);
    h2.root.rotation.y = this.angle;
    if (this.shot?.kind === "talk") {
      const a = this.cast.get(this.shot.who);
      h2.gaze = a ? new Vector3(a.x, 1.5, a.z) : null;
    } else h2.gaze = null;
    h2.update(t, dt, this.shot ? 0 : this.speed);
    this.heroShade.position.set(this.x, 0.02, this.z);
    if (this.load) {
      const g2 = h2.gait;
      this.load.position.set(this.x + Math.sin(this.angle) * (0.38 + g2.lean * 0.3), 1.08 + (g2.hip.y - 0.85), this.z + Math.cos(this.angle) * (0.38 + g2.lean * 0.3));
      this.load.rotation.set(g2.lean * 0.6, this.angle, g2.hip.roll * 1.4, "YXZ");
    }
    for (const a of this.cast.values()) {
      let v2 = 0;
      const calm = !this.shot;
      if (a.to) {
        const q = a.to[0], dx = q[0] - a.x, dz = q[1] - a.z, d = Math.hypot(dx, dz);
        if (d < (a.to.length > 1 ? 0.12 : 0.05)) {
          a.to.shift();
          if (!a.to.length) {
            a.to = null;
            const f = a.done;
            a.done = void 0;
            f?.();
          }
        } else {
          v2 = 1.75;
          const m = Math.min(d, v2 * dt), yaw = Math.atan2(dx, dz);
          a.x += dx / d * m;
          a.z += dz / d * m;
          a.yaw += Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)) * (1 - Math.exp(-dt * 10));
        }
      } else {
        a.hurry = Math.max(0, a.hurry - dt);
        const [hx, hz, hy] = a.home, dx = hx - a.x, dz = hz - a.z, d = Math.hypot(dx, dz);
        let turn = hy;
        if (d > 0.05 && calm && !a.hurry && Math.hypot(this.x - hx, this.z - hz) > 0.75) {
          v2 = 1.1;
          const m = Math.min(d, v2 * dt);
          a.x += dx / d * m;
          a.z += dz / d * m;
          if (d > 0.35) turn = Math.atan2(dx, dz);
        }
        if (d > 0.05 || Math.abs(Math.atan2(Math.sin(hy - a.yaw), Math.cos(hy - a.yaw))) > 0.02 && a.turned) a.yaw += Math.atan2(Math.sin(turn - a.yaw), Math.cos(turn - a.yaw)) * (1 - Math.exp(-dt * 7));
        a.turned = d > 0.05;
      }
      a.speed += (v2 - a.speed) * (1 - Math.exp(-dt * 10));
      a.p.root.position.set(a.x, 0, a.z);
      a.p.root.rotation.y = a.yaw;
      a.shade.position.set(a.x, 0.019, a.z);
      a.p.gaze = Math.hypot(a.x - this.x, a.z - this.z) < 4.5 ? new Vector3(this.x, 1.5, this.z) : null;
      a.p.update(t, dt, a.speed);
    }
    s.tick?.(t, dt);
    if (this.sunbeam) {
      this.sunbeam.time.value = t;
      this.sunbeam.power.value = 0.35 + 0.65 * L;
    }
    if (this.bird) {
      this.hop = Math.max(0, this.hop - dt * 1.3);
      const b = this.bird;
      b.position.y = 1.24 + 0.09 * Math.abs(Math.sin(this.hop * 9)) * Math.min(1, this.hop * 2);
      b.rotation.set(0, 0.35 + 0.5 * Math.sin(t * 0.7) + 0.3 * Math.sign(Math.sin(t * 1.9)), 0.1 * Math.sin(t * 2.3) + 0.25 * Math.sin(this.hop * 16) * this.hop);
    }
    const chat = this.shot?.kind === "talk" || this.shot?.kind === "hero" ? 1 - L : 0, out = !!s.out;
    this.key.position.set(out ? -6 : -3.6, out ? 9 : 8.5, out ? 5 : 7.4);
    this.key.intensity = out ? 2.35 : 0.12 + 1.48 * L;
    this.sky.intensity = out ? 0.95 : 0.16 + 0.4 * L + 0.5 * chat;
    this.fill.position.set(5, 4, 6);
    this.fill.intensity = out ? 0.35 : 0.06 + 0.22 * L;
    this.scene.environmentIntensity = out ? 0.42 : 0.05 + 0.36 * L;
    this.bulbs.forEach((b, i) => {
      b.intensity = out || !s.lamps[i] ? 0 : 7 * L;
    });
    const fx = Math.sin(this.angle), fz = Math.cos(this.angle);
    this.torch.position.set(this.x + fx * 0.2, 1.72, this.z + fz * 0.2);
    this.torch.target.position.set(this.x + fx * 4, 0.75, this.z + fz * 4);
    this.torch.intensity = out ? 0 : 36 * (1 - L) - 32 * chat;
    this.scene.background = this.bg.clone().multiplyScalar(out ? 1 : 0.35 + 0.65 * L);
    const g = this.goal;
    this.mark.visible = !!g && !this.shot;
    if (g) {
      this.arrow.position.set(g.at[0], g.at[1] + 0.42 + 0.07 * Math.sin(t * 5), g.at[2] + (g.at[2] < -s.d / 2 + 0.9 ? 0.2 : 0));
      this.arrow.rotation.y = t * 2;
      this.halo.position.set(g.stand[0], 0.03, g.stand[1]);
      this.halo.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
    }
    if (this.flag.visible) this.flag.scale.setScalar(1 + 0.14 * Math.sin(t * 9));
    this.tips.forEach((m, i) => {
      m.scale.setScalar(1 + 0.18 * Math.sin(t * 4 + i));
      m.visible = !this.shot;
      m.lookAt(this.camera.position);
    });
    if (this.confetti && this.confetti.t < 4) {
      const f = this.confetti;
      f.t += dt;
      for (let i = 0; i < 110; i++) {
        const y = f.p[i * 4 + 1] - f.t * f.p[i * 4 + 3] * 1.25;
        this.dummy.position.set(this.x + f.p[i * 4] + Math.sin(f.t * 2 + i) * 0.12, Math.max(0.02, y), this.z + f.p[i * 4 + 2]);
        this.dummy.rotation.set(f.t * 5 + i, i, f.t * 4);
        this.dummy.scale.setScalar(f.t > 3.2 ? (4 - f.t) / 0.8 : 1);
        this.dummy.updateMatrix();
        f.m.setMatrixAt(i, this.dummy.matrix);
      }
      f.m.instanceMatrix.needsUpdate = true;
      if (f.t >= 4) f.m.visible = false;
    }
    this.puffs.tick(dt);
    this.frame(dt, t);
  }
  frame(dt, t) {
    const s = this.set, c = this.camera, tall = clamp(1 - c.aspect, 0, 0.55), e = new Vector3(), a = new Vector3();
    let fov = 46 + tall * 12, rate = 5;
    const k = this.shot;
    if (k?.kind === "talk") {
      const p = this.cast.get(k.who);
      if (p) {
        const dx = this.x - p.x, dz = this.z - p.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
        e.set(p.x + ux * (2.15 + tall * 0.5) + uz * 0.62, 1.62 * (p.p.style.height ?? 1), p.z + uz * (2.15 + tall * 0.5) - ux * 0.62);
        a.set(p.x + uz * 0.05, 1.36 * (p.p.style.height ?? 1) - tall * 0.24, p.z - ux * 0.05);
        fov = 34 + tall * 14;
        this.hero.root.visible = Math.hypot(e.x - this.x, e.z - this.z) > 0.9;
      }
    } else if (k?.kind === "spot") {
      const q2 = s.spots[k.id];
      if (q2) {
        const m = s.movers?.[k.id]?.position, [x, y, z] = m ? [m.x, m.y + 0.2, m.z] : q2.look, dx = q2.stand[0] - x, dz = q2.stand[1] - z, d = Math.hypot(dx, dz) || 1, r = 1.75 * (q2.far ?? 1);
        e.set(x + dx / d * r + 0.3 * Math.min(1, q2.far ?? 1), Math.max(y + (q2.lift ?? 0.28), 0.5), z + dz / d * r);
        a.set(x, y, z);
        fov = 38 + tall * 10;
        this.hero.root.visible = false;
      }
    } else if (k?.kind === "hero") {
      const x = Math.sin(this.angle), z = Math.cos(this.angle);
      e.set(this.x + x * 2.9 + z * 0.5, 1.45, this.z + z * 2.9 - x * 0.5);
      a.set(this.x, 1.05 - tall * 0.3, this.z);
      fov = 36 + tall * 12;
      this.hero.root.visible = true;
    } else {
      this.hero.root.visible = true;
      const wide = clamp((c.aspect - 0.9) / 0.6, 0, 1), span = 6.9 - 1.35 * wide + tall * 1.2;
      const lim = Math.max(0, s.w / 2 + 0.95 - Math.tan(fov * Math.PI / 360) * c.aspect * (span - 0.3)), x = clamp(this.x + 0.35 * Math.sin(this.angle) * (lim > 0 ? 1 : 0), -lim, lim), far = k?.kind === "wide" ? 2 : 0;
      this.touched = Math.max(0, this.touched - dt);
      if (!this.touched && this.speed > 0.4) {
        const q2 = Math.exp(-dt * 1.1);
        this.yaw *= q2;
        this.pitch *= q2;
      }
      a.set(x, 0.98 - tall * 0.2, Math.max(-s.d / 2 + 1.2, this.z) - 0.42 - 0.3 * wide + tall * 0.1);
      const flat = (span - 0.62 + far * 1.6) * this.zoom, up = (2.62 - 0.52 * wide + tall * 2.45 + far) * this.zoom, tilt = Math.atan2(up, flat) + this.pitch, r = Math.hypot(up, flat), out = Math.cos(tilt) * r;
      e.set(a.x - x * 0.06 + Math.sin(this.yaw) * out, Math.max(0.7, a.y + Math.sin(tilt) * r), a.z + Math.cos(this.yaw) * out);
      if (!s.out) e.x = clamp(e.x, -s.w / 2 + 0.25, s.w / 2 - 0.25);
      if (this.touched > 0) rate = 16;
    }
    if (k) rate = 7;
    const q = this.snap ? 1 : 1 - Math.exp(-dt * rate);
    this.lowNow += ((k?.kind === "spot" ? this.low : 0) - this.lowNow) * q;
    if (this.lowNow < 4e-3) this.lowNow = 0;
    this.eye.lerp(e, q);
    this.aim.lerp(a, q);
    this.snap = false;
    this.shake = Math.max(0, this.shake - dt * 2.4);
    const j = this.shake * 0.07;
    c.position.set(this.eye.x + Math.sin(t * 57) * j, this.eye.y + Math.cos(t * 49) * j, this.eye.z);
    c.lookAt(this.aim);
    if (Math.abs(c.fov - fov) > 0.05) {
      c.fov += (fov - c.fov) * q;
      c.updateProjectionMatrix();
    }
  }
  cut() {
    this.snap = true;
  }
  orbit(dx, dy) {
    if (this.shot) return;
    this.yaw = clamp(this.yaw - dx, -0.95, 0.95);
    this.pitch = clamp(this.pitch + dy, -0.3, 0.55);
    this.touched = 2.4;
  }
  dolly(k) {
    if (!this.shot) this.zoom = clamp(this.zoom * k, 0.55, 1.3);
  }
  /** The stick is read from where the lens is standing. */
  steer(x, z) {
    const c = Math.cos(this.yaw), q = Math.sin(this.yaw);
    return [x * c + z * q, z * c - x * q];
  }
  /** How the room is photographed. A close-up throws the background out of focus. */
  get look() {
    const k = this.shot, who = k?.kind === "talk" ? this.cast.get(k.who) : null, q = k?.kind === "spot" ? this.set?.spots[k.id]?.look : null;
    const at = who ? new Vector3(who.x, 1.4, who.z) : q ? new Vector3(...q) : k?.kind === "hero" ? new Vector3(this.x, 1.2, this.z) : null, d = at ? this.camera.position.distanceTo(at) : 0;
    return { ao: 0.92, reach: 0.42, glow: 0.55 + 0.75 * (1 - this.lit), warm: 0.8, rich: 0.12, edge: 0.26, focus: at ? [d + (q ? 0.35 : 0.75), d + (q ? 1.9 : 4.2), 0.94] : void 0 };
  }
};
function measure(s) {
  const c = 0.05, x0 = -s.w / 2 - 0.2, z0 = -s.d / 2 - 0.2, x1 = s.w / 2 + 0.2, z1 = s.d / 2 + 0.6, W = Math.round((x1 - x0) / c), D = Math.round((z1 - z0) / c), shut = new Uint8Array(W * D), v2 = [new Vector3(), new Vector3(), new Vector3()];
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c;
    if (Math.abs(x) > s.w / 2 - 0.02 || z < -s.d / 2 + 0.02 || z > s.d / 2 + 0.18) shut[i + j * W] = 1;
  }
  s.group.updateMatrixWorld(true);
  const inv = s.group.matrixWorld.clone().invert(), m = new Matrix4();
  s.group.traverse((o) => {
    if (!(o instanceof Mesh) || !o.castShadow || o.userData.soft) return;
    const g = o.geometry, p = g.getAttribute("position"), ix = g.index, n = ix ? ix.count : p.count;
    m.multiplyMatrices(inv, o.matrixWorld);
    for (let k = 0; k < n; k += 3) {
      for (let q = 0; q < 3; q++) v2[q].fromBufferAttribute(p, ix ? ix.getX(k + q) : k + q).applyMatrix4(m);
      const [a, b, e] = v2, lo = Math.min(a.y, b.y, e.y), hi = Math.max(a.y, b.y, e.y);
      if (hi < 0.17 || lo > 1.72) continue;
      const u = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(e), b.distanceTo(e)) / (c * 0.8)));
      for (let i = 0; i <= u; i++) for (let j = 0; j <= u - i; j++) {
        const f = i / u, h2 = j / u, l = 1 - f - h2, y = a.y * l + b.y * f + e.y * h2;
        if (y < 0.17 || y > 1.72) continue;
        const gx = Math.floor((a.x * l + b.x * f + e.x * h2 - x0) / c), gz = Math.floor((a.z * l + b.z * f + e.z * h2 - z0) / c);
        if (gx >= 0 && gz >= 0 && gx < W && gz < D) shut[gx + gz * W] = 1;
      }
    }
  });
  return new Floor(x0, z0, x1, z1, shut, c);
}

// app/games/day-shift/bench/rope.ts
var Tube = class {
  constructor(seg, rad) {
    this.seg = seg;
    this.rad = rad;
    this.geo = new BufferGeometry();
    const rings = seg + 3, n = rings * (rad + 1), index = [];
    this.pos = new Float32Array(n * 3);
    this.nor = new Float32Array(n * 3);
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < rad; j++) {
      const a = i * (rad + 1) + j, b = a + rad + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
    this.geo.setIndex(index);
    this.geo.setAttribute("position", new BufferAttribute(this.pos, 3).setUsage(DynamicDrawUsage));
    this.geo.setAttribute("normal", new BufferAttribute(this.nor, 3).setUsage(DynamicDrawUsage));
    this.geo.boundingSphere = new Sphere(new Vector3(), 60);
  }
  lay(path, from, to, r) {
    const { seg, rad, pos, nor } = this, p = Array.from({ length: seg + 1 }, (_, i) => path.getPoint(from + (to - from) * i / seg)), t = new Vector3(), n = new Vector3(0, 0, 1), b = new Vector3();
    let k = 0;
    const ring2 = (c, size, cap) => {
      for (let j = 0; j <= rad; j++) {
        const a = j / rad * Math.PI * 2, u = Math.cos(a), w = Math.sin(a), x = n.x * u + b.x * w, y = n.y * u + b.y * w, z = n.z * u + b.z * w;
        pos[k] = c.x + x * size;
        pos[k + 1] = c.y + y * size;
        pos[k + 2] = c.z + z * size;
        nor[k] = cap ? t.x * cap : x;
        nor[k + 1] = cap ? t.y * cap : y;
        nor[k + 2] = cap ? t.z * cap : z;
        k += 3;
      }
    };
    for (let i = 0; i <= seg; i++) {
      t.subVectors(p[Math.min(seg, i + 1)], p[Math.max(0, i - 1)]);
      if (t.lengthSq() < 1e-9) t.set(0, -1, 0);
      t.normalize();
      n.addScaledVector(t, -n.dot(t));
      if (n.lengthSq() < 1e-5) n.set(t.y, -t.x, 0.3).addScaledVector(t, -(t.y * t.x - t.x * t.y + 0.3 * t.z));
      n.normalize();
      b.crossVectors(t, n);
      if (!i) ring2(p[0], 0, -1);
      ring2(p[i], r, 0);
      if (i === seg) ring2(p[seg], 0, 1);
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
};
var h = 1 / 120;
var down = 13 * h * h;
var Rope = class {
  constructor(root, tip, slack = 1.1, n = 11, wall = 0.07) {
    this.slack = slack;
    this.wall = wall;
    this.d = new Vector3();
    this.owed = 0;
    this.pts = Array.from({ length: n }, (_, i) => root.clone().lerp(tip, i / (n - 1)));
    this.old = this.pts.map((p) => p.clone());
  }
  /** The ends go where they are told. Everything between them is physics. More wire feeds out of the wall if you pull. */
  step(dt, root, tip, length = 0) {
    const p = this.pts, n = p.length, seg = Math.max(length, root.distanceTo(tip) * this.slack + 0.05) / (n - 1);
    this.owed = Math.min(0.05, this.owed + dt);
    while (this.owed >= h) {
      this.owed -= h;
      for (let i = 1; i < n - 1; i++) {
        const a = p[i], o = this.old[i], x = (a.x - o.x) * 0.982, y = (a.y - o.y) * 0.982, z = (a.z - o.z) * 0.982;
        o.copy(a);
        a.x += x;
        a.y += y - down;
        a.z += z;
      }
      p[0].copy(root);
      p[n - 1].copy(tip);
      for (let k = 0; k < 9; k++) {
        for (let i = 0; i < n - 1; i++) this.tie(i, i + 1, seg, 1);
        for (let i = 0; i < n - 2; i++) this.tie(i, i + 2, seg * 1.86, 0.34, true);
        for (let i = 1; i < n - 1; i++) if (p[i].z < this.wall) {
          p[i].z = this.wall;
          this.old[i].x += (p[i].x - this.old[i].x) * 0.06;
          this.old[i].y += (p[i].y - this.old[i].y) * 0.06;
        }
      }
    }
    p[0].copy(root);
    p[n - 1].copy(tip);
  }
  tie(i, j, want, stiff, push = false) {
    const a = this.pts[i], b = this.pts[j], d = this.d.subVectors(b, a), l = d.length() || 1e-5;
    if (push && l >= want) return;
    const k = (l - want) / l * stiff, last = this.pts.length - 1, fa = i === 0 ? 0 : j === last ? 1 : 0.5, fb = j === last ? 0 : i === 0 ? 1 : 0.5;
    a.addScaledVector(d, k * fa);
    b.addScaledVector(d, -k * fb);
  }
  /** Give it a slap. */
  flick(x, y, z) {
    for (let i = 1; i < this.old.length - 1; i++) {
      const k = Math.sin(Math.PI * i / (this.old.length - 1));
      this.old[i].x -= x * k * h;
      this.old[i].y -= y * k * h;
      this.old[i].z -= z * k * h;
    }
  }
};

// app/games/day-shift/bench/parts.ts
var insulation = { black: 2369067, white: 15855592, bare: 13666890, red: 14038572, green: 3119701, blue: 2843332 };
var half3 = Math.PI / 2;
var Wire = class {
  constructor(hue, r = 0.055, bareEnd = 0.42) {
    this.hue = hue;
    this.r = r;
    this.bareEnd = bareEnd;
    this.group = new Group();
    this.body = new Tube(34, 9);
    this.tip = new Tube(8, 8);
    const m = new MeshStandardMaterial({ color: insulation[hue], roughness: hue === "bare" ? 0.35 : 0.5, metalness: hue === "bare" ? 0.6 : 0 });
    this.skin = new Mesh(this.body.geo, m);
    this.core = new Mesh(this.tip.geo, new MeshStandardMaterial({ color: insulation.bare, roughness: 0.3, metalness: 0.65 }));
    this.skin.castShadow = this.core.castShadow = true;
    this.group.add(this.skin, this.core);
  }
  set(pts, bare = this.bareEnd) {
    const c = new CatmullRomCurve3(pts, false, "centripetal"), len = Math.max(0.01, c.getLength()), cut = this.hue === "bare" ? 1 : Math.max(0.05, 1 - bare / len);
    this.body.lay(c, 0, c.getUtoTmapping(cut, 0), this.r);
    this.core.visible = cut < 1;
    if (cut < 1) this.tip.lay(c, c.getUtoTmapping(cut, 0), 1, this.r * 0.56);
    return this;
  }
};
var v = (x, y, z = 0) => new Vector3(x, y, z);
function screw(hue, r = 0.15) {
  const c = { brass: tone.brass, silver: tone.silver, green: tone.green, dark: 4862498 }[hue];
  return model((b) => {
    b.rod(c, 0, 0, 0.05, r, 0.12, { rx: half3, f: "metal" });
    b.rod(c, 0, 0, -0.05, r * 0.55, 0.14, { rx: half3, f: "metal" });
    b.box(tone.black, 0, 0, 0.112, r * 1.5, 0.034, 0.02, { r: 0 });
    b.box(tone.black, 0, 0, 0.112, 0.034, r * 1.5, 0.02, { r: 0 });
  });
}
var hole = (b, x, y, w, h2) => b.box(tone.black, x, y, 0.3, w, h2, 0.03, { r: 0.01 });
function device(kind) {
  const group = new Group(), screws = [], slots = [];
  const add = (id, x, y, hue, r) => {
    const mesh = screw(hue, r);
    mesh.position.set(x, y, 0.02);
    group.add(mesh);
    screws.push({ id, x, y, mesh, hue, turn: 0 });
  };
  let test, reset;
  if (kind === "gfci" || kind === "old") {
    group.add(model((b) => {
      b.box(tone.silver, 0, 0, -0.05, 0.86, 3.15, 0.05, { f: "metal", r: 0.02 });
      b.rod(tone.silver, 0, 1.42, -0.02, 0.1, 0.06, { rx: half3, f: "metal" });
      b.rod(tone.silver, 0, -1.42, -0.02, 0.1, 0.06, { rx: half3, f: "metal" });
      b.box(kind === "gfci" ? 3816772 : 7031347, 0, 0, -0.26, 1.22, 2.3, 0.5, { r: 0.06 });
      b.box(kind === "gfci" ? tone.white : 14272931, 0, 0, 0.14, 1.06, 2.2, 0.32, { r: 0.09 });
      for (const y of [0.66, -0.66]) {
        hole(b, 0.19, y + 0.06, 0.065, 0.25);
        hole(b, -0.19, y + 0.06, 0.075, 0.31);
        if (kind === "gfci") b.rod(tone.black, 0, y - 0.21, 0.3, 0.075, 0.03, { rx: half3 });
      }
    }));
    for (const y of [0.66, -0.66]) slots.push({ id: "hot", x: 0.19, y: y + 0.06 }, { id: "neutral", x: -0.19, y: y + 0.06 }, { id: "ground", x: 0, y: y - 0.21 });
    if (kind === "gfci") {
      const btn = (y, c, t) => {
        const m = model((b) => b.box(c, 0, 0, 0, 0.52, 0.17, 0.12, { r: 0.04 }));
        m.position.set(0, y, 0.32);
        const l = lettering(t, 0.46, 0.13, { fg: c === tone.white ? "#1b1d21" : "#fff" });
        l.position.z = 0.065;
        m.add(l);
        group.add(m);
        return m;
      };
      test = btn(0.105, tone.coal, "TEST");
      reset = btn(-0.105, tone.white, "RESET");
      add("line-hot", 0.78, 0.62, "brass");
      add("line-neutral", -0.78, 0.62, "silver");
      add("load-hot", 0.78, -0.42, "brass");
      add("load-neutral", -0.78, -0.42, "silver");
      add("ground", -0.62, -1.24, "green");
      for (const [t, y] of [["LINE", 0.98], ["LOAD", -0.06]]) for (const x of [0.98, -0.98]) {
        const l = lettering(t, 0.46, 0.17, { fg: "#fff", bg: t === "LINE" ? "#1b1d21" : "#8b95a0", radius: 0.3 });
        l.position.set(x, y, 0.05);
        group.add(l);
      }
    }
  } else if (kind === "dryer") {
    group.add(model((b) => {
      b.rod(tone.coal, 0, 0, -0.16, 1.28, 0.5, { rx: half3 });
      b.rod(tone.black, 0, 0, 0.13, 1.12, 0.14, { rx: half3 });
      hole(b, -0.42, 0.16, 0.09, 0.44);
      hole(b, 0.42, 0.16, 0.09, 0.44);
      hole(b, 0, -0.34, 0.09, 0.36);
      hole(b, -0.045, -0.47, 0.18, 0.09);
      b.rod(0, 0, 0.58, 0.21, 0.11, 0.03, { rx: half3 });
    }));
    slots.push({ id: "x", x: -0.42, y: 0.16 }, { id: "y", x: 0.42, y: 0.16 }, { id: "neutral", x: 0, y: -0.38 }, { id: "ground", x: 0, y: 0.58 });
    add("x", -1.55, 0.28, "brass", 0.19);
    add("y", 1.55, 0.28, "brass", 0.19);
    add("neutral", 0, -1.62, "silver", 0.19);
    add("ground", 0, 1.6, "green", 0.19);
    for (const [t, x, y] of [["X HOT", -1.55, 0.66], ["Y HOT", 1.55, 0.66], ["NEUTRAL", 0, -1.98], ["GROUND", 0, 1.98]]) {
      const l = lettering(t, 0.86, 0.22, { fg: "#fff", bg: "#1b1d21", radius: 0.3 });
      l.position.set(x, y, 0.06);
      group.add(l);
    }
  } else {
    group.add(model((b) => {
      b.box(tone.white, 0, 0, -0.2, 3.5, 3.4, 0.34, { r: 0.3 });
      b.box(tone.coal, 0, -0.15, 0, 3, 1.5, 0.2, { r: 0.08 });
      for (const x of [-0.95, 0, 0.95]) b.box(3948616, x, -0.15, 0.08, 0.74, 1.1, 0.16, { r: 0.05 });
      b.rod(tone.black, 0, 1.05, 0, 0.26, 0.12, { rx: half3 });
    }));
    add("L1", -0.95, -0.1, "brass", 0.2);
    add("L2", 0, -0.1, "brass", 0.2);
    add("G", 0.95, -0.1, "green", 0.2);
    for (const s of screws) {
      s.mesh.position.z = 0.2;
    }
    for (const [t, x] of [["L1", -0.95], ["L2", 0], ["G", 0.95]]) {
      const l = lettering(t, 0.5, 0.28, { fg: "#fff" });
      l.position.set(x, 0.62, 0.12);
      group.add(l);
    }
    slots.push({ id: "x", x: -0.95, y: -0.1 }, { id: "y", x: 0, y: -0.1 }, { id: "ground", x: 0.95, y: -0.1 });
  }
  return { group, screws, test, reset, slots };
}
function threeWay() {
  const group = new Group(), toggle = model((b) => {
    b.box(tone.white, 0, 0.13, 0.2, 0.17, 0.34, 0.17, { r: 0.05, rx: -0.5 });
  });
  group.add(model((b) => {
    b.box(tone.silver, 0, 0, -0.04, 0.62, 2.2, 0.05, { f: "metal" });
    b.box(tone.coal, 0, 0, -0.22, 0.86, 1.5, 0.36, { r: 0.05 });
    b.box(tone.white, 0, 0, 0.04, 0.34, 0.62, 0.14, { r: 0.04 });
  }), toggle);
  const screws = [];
  const add = (id, x, y, hue) => {
    const mesh = screw(hue, 0.14);
    mesh.position.set(x, y, 0);
    group.add(mesh);
    screws.push({ id, x, y, mesh, hue, turn: 0 });
  };
  add("common", 0.56, -0.46, "dark");
  add("a", -0.56, 0.42, "brass");
  add("b", 0.56, 0.42, "brass");
  return { group, screws, toggle };
}
function breaker(amps, poles, test = false) {
  const h2 = 0.44 * poles, group = new Group(), handle = new Group();
  group.add(model((b) => {
    b.box(tone.coal, 0, 0, 0, 1.38, h2 - 0.03, 0.42, { r: 0.04 });
    b.box(3817030, -0.1, 0, 0.18, 0.62, h2 - 0.12, 0.12, { r: 0.04 });
    if (test) b.box(tone.white, 0.36, 0, 0.23, 0.14, 0.14, 0.06, { r: 0.03 });
    b.rod(tone.silver, -0.55, 0, 0.2, 0.075, 0.05, { rx: half3, f: "metal" });
  }));
  handle.add(model((b) => {
    b.box(1513757, 0.13, 0, 0.12, 0.34, Math.min(0.24, h2 * 0.5) * (poles > 1 ? 1.6 : 1), 0.2, { r: 0.05 });
  }));
  handle.position.set(-0.1, 0, 0.2);
  const num = lettering(String(amps), 0.24, 0.2, { fg: "#fff" });
  num.position.set(0.13, 0, 0.225);
  handle.add(num);
  group.add(handle);
  return { group, handle, on: false, amps, poles, num };
}
var throwTo = (p, k) => {
  p.handle.rotation.y = -0.42 + 0.84 * k;
  p.handle.position.x = -0.1 + (k - 0.5) * 0.1;
};
function lock() {
  const g = new Group();
  g.add(model((b) => {
    b.box(tone.red, 0, -0.18, 0, 0.5, 0.42, 0.2, { r: 0.06, f: "gloss" });
    b.add(new TorusGeometry(0.16, 0.045, 8, 20, Math.PI), tone.silver, 0, 0.03, 0, { f: "metal" });
    b.rod(tone.black, 0, -0.17, 0.11, 0.045, 0.02, { rx: half3 });
  }));
  const tag = new Group();
  tag.add(model((b) => b.box(tone.white, 0, -0.36, 0, 0.62, 0.72, 0.02, { r: 0.05 })));
  const l = lettering("DO NOT\nTURN ON", 0.56, 0.4, { fg: "#d8433b" });
  l.position.set(0, -0.32, 0.015);
  tag.add(l);
  tag.position.set(0.12, -0.34, 0.13);
  tag.rotation.z = -0.12;
  g.add(tag);
  return g;
}
function meter() {
  const g = new Group();
  g.add(model((b) => {
    b.box(tone.blue, 0, 0, 0, 1.5, 2.3, 0.42, { r: 0.22 });
    b.box(tone.coal, 0, 0, 0.05, 1.28, 2.08, 0.42, { r: 0.16 });
    b.box(12175800, 0, 0.55, 0.25, 1.1, 0.66, 0.04, { r: 0.05 });
    b.rod(tone.black, 0, -0.32, 0.3, 0.33, 0.1, { rx: half3 });
    b.box(tone.white, 0, -0.18, 0.37, 0.06, 0.24, 0.03, { r: 0.01 });
    for (const [x, c] of [[-0.38, tone.black], [0.38, tone.red]]) b.rod(c, x, -0.86, 0.29, 0.12, 0.08, { rx: half3 });
  }));
  const s = lettering("0.0 V", 1.04, 0.52, { fg: "#1d2620", font: '"Barlow Condensed","Arial Narrow",Arial', size: 0.8 });
  s.position.set(0, 0.55, 0.28);
  g.add(s);
  return { group: g, read: (t, bad) => s.write(t, { fg: bad ? "#b3261e" : "#1d2620" }) };
}
function probeTip(c) {
  return model((b) => {
    b.rod(c, 0, 0.78, 0, 0.12, 1.1, { top: 0.14 });
    b.rod(c, 0, 0.24, 0, 0.18, 0.08);
    b.rod(tone.silver, 0, 0.08, 0, 0.018, 0.3, { f: "metal", top: 0.035 });
  });
}
function plugTester() {
  const g = new Group();
  g.add(model((b) => {
    b.rod(tone.white, 0, 0, 0.38, 0.46, 0.62, { rx: half3, top: 0.42, f: "gloss" });
    b.rod(tone.blue, 0, 0, 0.62, 0.47, 0.12, { rx: half3 });
  }));
  const lamps = [-0.2, 0, 0.2].map((x, i) => {
    const m = new Mesh(new SphereGeometry(0.085, 14, 10), new MeshStandardMaterial({ color: i ? 16754219 : 16729139, emissive: i ? 16751130 : 16722458, emissiveIntensity: 0, roughness: 0.3 }));
    m.position.set(x, 0.1, 0.69);
    g.add(m);
    return m;
  });
  return { group: g, show: (p) => lamps.forEach((m, i) => {
    m.material.emissiveIntensity = p[i] * 2.2;
  }) };
}
function bulb() {
  const g = new Group(), glass = new MeshStandardMaterial({ color: 16773840, emissive: 16765562, emissiveIntensity: 0, roughness: 0.25, transparent: true, opacity: 0.92 });
  const ball = new Mesh(new SphereGeometry(0.42, 20, 16), glass);
  ball.scale.y = 1.1;
  ball.position.y = -0.36;
  g.add(ball, model((b) => {
    b.rod(tone.silver, 0, 0.12, 0, 0.19, 0.3, { f: "metal" });
    b.rod(tone.black, 0, 0.32, 0, 0.24, 0.18);
  }));
  const light = new PointLight(16767392, 0, 9, 1.6);
  light.position.set(0, -0.4, 0.8);
  g.add(light);
  return { group: g, set: (k) => {
    glass.emissiveIntensity = 2.4 * k;
    light.intensity = 4 * k;
  } };
}
function tool(kind) {
  return model((b) => {
    if (kind === "driver") {
      b.rod(tone.silver, 0, 0.55, 0, 0.045, 1.1, { f: "metal" });
      b.rod(tone.blue, 0, 1.5, 0, 0.17, 0.9, { top: 0.2, f: "gloss" });
      b.rod(tone.black, 0, 1.12, 0, 0.13, 0.18);
      b.ball(tone.blue, 0, 1.95, 0, 0.2, { sy: 0.5, f: "gloss" });
      for (let i = 0; i < 6; i++) b.box(tone.deep, Math.sin(i * 1.047) * 0.185, 1.5, Math.cos(i * 1.047) * 0.185, 0.04, 0.7, 0.04, { r: 0.015 });
    } else if (kind === "saw") {
      b.box(tone.silver, 0, 0.75, 0, 0.13, 1.5, 0.03, { f: "metal", r: 0.01 });
      for (let i = 0; i < 13; i++) b.box(tone.silver, 0.075, 0.12 + i * 0.105, 0, 0.05, 0.05, 0.03, { f: "metal", rz: 0.78, r: 0 });
      b.rod(tone.orange, 0, 1.95, 0, 0.16, 0.95, { f: "gloss" });
    } else if (kind === "drill") {
      b.rod(tone.silver, 0, 0.5, 0, 0.09, 1, { f: "metal", top: 0.07 });
      b.rod(tone.coal, 0, 1.12, 0, 0.18, 0.3);
      b.rod(tone.blue, 0, 1.7, 0, 0.32, 0.95, { f: "gloss" });
      b.box(tone.blue, 0, 1.95, -0.52, 0.34, 0.38, 0.95, { r: 0.12, f: "gloss" });
      b.box(tone.black, 0, 1.95, -1.08, 0.44, 0.6, 0.36, { r: 0.08 });
    } else if (kind === "snips") {
      for (const s of [-1, 1]) {
        b.box(tone.silver, s * 0.08, 0.28, 0, 0.13, 0.6, 0.09, { f: "metal", rz: s * -0.14, r: 0.03 });
        b.pipe(tone.red, [[s * 0.05, 0.55, 0], [s * 0.24, 0.95, 0], [s * 0.26, 1.5, 0], [s * 0.16, 2, 0]], 0.09, { f: "gloss" });
      }
      b.rod(tone.black, 0, 0.55, 0.05, 0.1, 0.08, { rx: half3 });
    } else if (kind === "hammer") {
      b.rod(tone.wood, 0, 1.1, 0, 0.09, 2.2);
      b.box(tone.steel, 0, 0.1, 0, 0.4, 0.42, 1.05, { f: "metal", r: 0.06 });
    } else if (kind === "key") {
      b.ring(tone.brass, 0, 0.42, 0, 0.13, 0.04, { f: "metal" });
      b.box(tone.brass, 0, 0.14, 0, 0.05, 0.4, 0.04, { f: "metal", r: 0.01 });
      b.box(tone.brass, 0.06, 0.02, 0, 0.1, 0.05, 0.04, { f: "metal", r: 0.01 });
    }
  });
}
function stripper() {
  const g = new Group(), jaw = new Group(), notches = [{ awg: 14, x: -0.62 }, { awg: 12, x: 0 }, { awg: 10, x: 0.62 }];
  g.add(model((b) => {
    b.box(tone.steel, 0, -0.36, 0, 2.3, 0.56, 0.12, { f: "metal", r: 0.1 });
    b.pipe(tone.blue, [[0.9, -0.4, 0], [1.5, -0.75, 0], [1.75, -1.6, 0], [1.6, -2.4, 0]], 0.15, { f: "gloss" });
    for (const n of notches) b.rod(tone.black, n.x, -0.06, 0.02, 0.05 + 0.018 * (16 - n.awg) / 2, 0.16, { rx: half3 });
  }));
  jaw.add(model((b) => {
    b.box(tone.steel, 0, 0.36, 0, 2.3, 0.56, 0.12, { f: "metal", r: 0.1 });
    b.pipe(tone.blue, [[0.9, 0.3, 0], [1.4, 0.1, 0], [2.1, -0.7, 0], [2.25, -1.9, 0]], 0.15, { f: "gloss" });
    for (const n of notches) b.rod(tone.black, n.x, 0.06, 0.02, 0.05 + 0.018 * (16 - n.awg) / 2, 0.16, { rx: half3 });
  }));
  g.add(jaw);
  const tags = [];
  for (const n of notches) {
    const l = lettering(String(n.awg), 0.42, 0.32, { fg: "#fff", bg: "#1b1d21", radius: 0.3 });
    l.position.set(n.x, 0.42, 0.09);
    jaw.add(l);
    tags.push(l);
  }
  return { group: g, jaw, notches, tags };
}
function connector(c = tone.orange) {
  return model((b) => {
    b.lathe(c, 0, 0, 0, [[1e-3, 0.62], [0.09, 0.6], [0.14, 0.45], [0.2, 0.1], [0.21, 0]], { f: "gloss" });
    for (const s of [-1, 1]) b.box(c, s * 0.22, 0.2, 0, 0.16, 0.34, 0.07, { f: "gloss", rz: s * 0.14, r: 0.03 });
  });
}

// app/games/day-shift/bench/bench.ts
var ease = (k) => k * k * (3 - 2 * k);
var Bench = class {
  constructor(glove = 15315018) {
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(30, 1, 0.1, 60);
    this.root = new Group();
    this.run = null;
    this.pointer = { x: 0, y: -1.4, down: false };
    /** 1 is a lit room, 0 is headlamp only. */
    this.power = 1;
    this.lit = 1;
    this.shake = 0;
    this.zoom = 0;
    this.zoomed = 0;
    this.sfx = () => {
    };
    this.pop = () => {
    };
    this.key = new DirectionalLight(16773336, 2.6);
    this.sky = new HemisphereLight(15266303, 12032642, 1.5);
    this.lamp = new SpotLight(16773584, 0, 18, 0.4, 0.95, 1.1);
    this.hand = new Group();
    this.grip = {};
    this.held = null;
    this.heldKind = "none";
    this.hx = 1.4;
    this.hy = -3;
    this.hz = 1.2;
    this.want = { x: 2.6, y: -4.6, z: 1.4, show: false, tilt: 0, spin: 0 };
    /** Loose wires, each with its own mind. */
    this.ropes = [];
    /** What to put away when the step is over. */
    this.tidy = [];
    this.jobs = [];
    this.bits = [];
    this.dummy = new Object3D();
    this.tint = new Color();
    // ---------------------------------------------------------------- view
    /** Pixels taken by the title, the hint and, on a phone held sideways, the text column. */
    this.inset = { top: 86, bottom: 92, left: 0, right: 0 };
    this.work = { w: 4.3, h: 6.6, x: 0, y: 0 };
    this.view = { w: 0, h: 0, px: 0, x: 0, y: 0 };
    this.key.position.set(-3.4, 5.2, 7);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.radius = 5;
    this.key.shadow.normalBias = 0.03;
    Object.assign(this.key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 1, far: 20 });
    this.lamp.position.set(0.4, 0.8, 8);
    this.scene.add(this.key, this.sky, this.lamp, this.lamp.target, this.root, this.hand);
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#f4f4f4";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${i % 2 ? 255 : 150},${i % 2 ? 255 : 150},${i % 2 ? 255 : 150},${i % 2 ? 0.09 : 0.035})`;
      g.beginPath();
      g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3.4, 0, 7);
      g.fill();
    }
    const tex = new CanvasTexture(c);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = SRGBColorSpace;
    this.wallMat = new MeshStandardMaterial({ color: 15328215, map: tex, roughness: 0.92 });
    this.wall = new Mesh(new PlaneGeometry(30, 30), this.wallMat);
    this.wall.position.z = -0.06;
    this.wall.receiveShadow = true;
    this.scene.add(this.wall);
    for (const n of ["grip", "pinch", "point"]) {
      const m = prop("close_" + n, { glove });
      m.scale.setScalar(8.2);
      m.visible = false;
      this.grip[n] = m;
      this.hand.add(m);
    }
    this.dust = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), 90);
    this.dust.frustumCulled = false;
    this.dust.count = 0;
    this.scene.add(this.dust);
  }
  start(make, s, e) {
    this.clear();
    this.wallMat.color.setHex(e.wall);
    this.power = e.dark ? 0 : 1;
    this.lit = this.power;
    this.backdrop(true);
    this.frame(4.3, 6.6);
    this.zoom = this.zoomed = 0;
    this.run = make(this, s, e);
  }
  clear() {
    for (const f of this.tidy.splice(0)) f();
    for (const c of [...this.root.children]) discard(c);
    this.ropes = [];
    this.jobs = [];
    this.bits = [];
    this.run = null;
    this.pointer.down = false;
    this.hold("none");
    this.want.show = false;
    this.hx = 2.6;
    this.hy = -4.6;
  }
  dispose() {
    this.clear();
    discard(this.scene);
  }
  get look() {
    return { ao: 0.9, reach: 0.55, glow: 0.5 + 0.3 * (1 - this.lit), warm: 0.6, rich: 0.1, edge: 0.3 };
  }
  backdrop(show, z = -0.06) {
    this.wall.visible = show;
    this.wall.position.z = z;
  }
  add(o, x = 0, y = 0, z = 0) {
    o.position.set(x, y, z);
    this.root.add(o);
    return o;
  }
  tween(d, f, end) {
    this.jobs.push({ t: 0, d, f: (k) => f(ease(k)), end });
  }
  after(d, end) {
    this.jobs.push({ t: 0, d, f: () => {
    }, end });
  }
  // ---------------------------------------------------------------- hands
  hold(kind, grip = kind === "none" ? "pinch" : "grip") {
    if (this.held) {
      discard(this.held);
      this.held = null;
    }
    this.heldKind = kind;
    if (kind !== "none") {
      this.held = tool(kind);
      this.held.scale.setScalar(0.92);
      this.hand.add(this.held);
    }
    for (const n in this.grip) this.grip[n].visible = n === grip;
  }
  /** Reach to a spot on the work. The tool tip lands there. */
  reach(x, y, z = 0.2, tilt = 0, spin = 0) {
    Object.assign(this.want, { x, y, z, show: true, tilt, spin });
  }
  rest() {
    this.want.show = false;
  }
  moveHand(dt) {
    const w = this.want, tx = w.show ? w.x : 2.9, ty = w.show ? w.y : -4.9, k = 1 - Math.exp(-dt * (w.show ? 22 : 7));
    this.hx += (tx - this.hx) * k;
    this.hy += (ty - this.hy) * k;
    this.hz += ((w.show ? w.z : 1.6) - this.hz) * k;
    this.hand.position.set(this.hx, this.hy, this.hz);
    this.hand.visible = this.hy > -4.75 || w.show;
    const g = this.grip;
    if (this.held) {
      this.held.rotation.set(1.12, 0, -0.42 + w.tilt, "ZXY");
      this.held.rotateY(w.spin);
      const at = this.heldKind === "hammer" ? 1.7 : this.heldKind === "snips" ? 1.45 : 1.55;
      g.grip.position.set(0, at * 0.92, 0).applyEuler(this.held.rotation);
      g.grip.rotation.set(1.12, 0, -0.42 + w.tilt, "ZXY");
      g.grip.rotateX(-1.45);
      g.grip.rotateZ(0.2);
    } else for (const n of ["pinch", "point"]) {
      const m = g[n];
      m.rotation.set(-0.62, 0.3, 0.62 + w.tilt, "ZYX");
      m.rotateX(3.02);
      m.position.set(0, n === "pinch" ? 0.6 : 0.8, 0.12).applyEuler(m.rotation);
      if (n === "pinch") m.position.x += 0.1;
    }
  }
  // ---------------------------------------------------------------- effects
  burst(x, y, kind, n = 16) {
    const c = { spark: [16774064, 16762170, 16747050], dust: [16052196, 15064525], wood: [14726778, 13210453], smoke: [5593183, 7830404], confetti: [2850749, 16777215, 1776929, 10274018] }[kind];
    for (let i = 0; i < n && this.bits.length < 90; i++) {
      const a = Math.random() * 7, s = (kind === "smoke" ? 0.5 : kind === "dust" ? 1.2 : kind === "confetti" ? 4.4 : 3.6) * (0.35 + Math.random());
      this.bits.push({ p: new Vector3(x, y, 0.3), v: new Vector3(Math.cos(a) * s, Math.sin(a) * s + (kind === "confetti" ? 3.2 : kind === "smoke" ? 1 : 0.6), 1 + Math.random() * 1.6), life: 0, max: kind === "confetti" ? 1.7 : kind === "smoke" ? 1.3 : 0.55 + Math.random() * 0.4, size: kind === "spark" ? 0.05 : kind === "smoke" ? 0.16 : 0.075, g: kind === "smoke" ? -1 : kind === "confetti" ? 5 : 8, c: c[i % c.length] });
    }
  }
  particles(dt) {
    let n = 0;
    this.bits = this.bits.filter((b) => {
      b.life += dt;
      if (b.life > b.max) return false;
      b.v.y -= b.g * dt;
      b.p.addScaledVector(b.v, dt);
      const k = 1 - b.life / b.max;
      this.dummy.position.copy(b.p);
      this.dummy.rotation.set(b.life * 9 + n, b.life * 7, n);
      this.dummy.scale.set(b.size * (0.4 + k), b.size * (0.4 + k) * (b.g === 5 ? 1.7 : 1), b.size * 0.4);
      this.dummy.updateMatrix();
      this.dust.setMatrixAt(n, this.dummy.matrix);
      this.dust.setColorAt(n, this.tint.setHex(b.c));
      n++;
      return true;
    });
    this.dust.count = n;
    this.dust.instanceMatrix.needsUpdate = true;
    if (this.dust.instanceColor) this.dust.instanceColor.needsUpdate = true;
  }
  /** The part of the bench this step uses. The camera fills the free screen with it. */
  frame(w, h2, x = 0, y = 0) {
    this.work = { w, h: h2, x, y };
  }
  /** Fit the work into whatever screen the text leaves free. */
  size(w, h2) {
    const i = this.inset, k = this.work, fw = Math.max(120, w - i.left - i.right), fh = Math.max(120, h2 - i.top - i.bottom), px = Math.min(fw / k.w, fh / k.h), x = i.left + fw / 2 - k.x * px, y = i.top + fh / 2 + k.y * px;
    if (this.view.px === px && this.view.w === w && this.view.h === h2 && this.view.x === x && this.view.y === y) return;
    this.view = { w, h: h2, px, x, y };
    this.camera.aspect = w / h2;
    this.camera.userData.d = h2 / 2 / px / Math.tan(this.camera.fov * Math.PI / 360);
    this.camera.setViewOffset(w, h2, w / 2 - x, h2 / 2 - y, w, h2);
  }
  at(nx, ny) {
    const v2 = this.view;
    return { x: ((nx + 1) / 2 * v2.w - v2.x) / v2.px, y: (v2.y - (1 - ny) / 2 * v2.h) / v2.px };
  }
  screen(p) {
    const v2 = this.view;
    return { x: (v2.x + p.x * v2.px) / v2.w, y: (v2.y - p.y * v2.px) / v2.h };
  }
  press(p) {
    this.pointer = { ...p, down: true };
    this.run?.down?.(p);
  }
  drag(p) {
    this.pointer.x = p.x;
    this.pointer.y = p.y;
    this.run?.move?.(p);
  }
  release(p) {
    this.pointer = { ...p, down: false };
    this.run?.up?.(p);
  }
  tick(dt, t) {
    for (const j of [...this.jobs]) {
      j.t += dt;
      const k = Math.min(1, j.t / j.d);
      j.f(k);
      if (k >= 1) {
        this.jobs.splice(this.jobs.indexOf(j), 1);
        j.end?.();
      }
    }
    this.run?.tick(dt, t);
    for (const f2 of this.ropes) f2(dt);
    this.moveHand(dt);
    this.particles(dt);
    this.lit += (this.power - this.lit) * (1 - Math.exp(-dt * (this.power > this.lit ? 9 : 14)));
    this.shake = Math.max(0, this.shake - dt * 2.6);
    this.zoomed += (this.zoom - this.zoomed) * (1 - Math.exp(-dt * 6));
    const L = this.lit, f = this.run?.focus ?? this.pointer;
    this.key.intensity = 0.1 + 2.15 * L;
    this.sky.intensity = 0.24 + 0.42 * L;
    this.scene.environmentIntensity = 0.1 + 0.42 * L;
    this.lamp.intensity = 24 * (1 - L);
    const tg = this.lamp.target.position;
    tg.x += (f.x * 0.8 - tg.x) * 0.12;
    tg.y += (f.y * 0.8 - tg.y) * 0.12;
    this.scene.background = new Color(1316378).lerp(new Color(3816770), L);
    const d = (this.camera.userData.d ?? 14) * (1 - this.zoomed * 0.22), s = this.shake * 0.12;
    this.camera.position.set(Math.sin(t * 61) * s, Math.cos(t * 53) * s, d);
    this.camera.lookAt(0, 0, 0);
  }
};
var near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;

// app/games/day-shift/bench/dark.ts
var half4 = Math.PI / 2;
var { clamp: clamp2, lerp } = MathUtils;
var blue2 = 2850749;
var pick = (a) => a[Math.floor(Math.random() * a.length) % a.length];
var rand = (a, b) => a + Math.random() * (b - a);
var glow = (c, o = 1) => new MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthTest: false, depthWrite: false });
function relic(id) {
  return model((k) => {
    switch (id) {
      case "news":
        k.rod(14273448, 0, 0, 0, 0.13, 0.62, { rz: half4 });
        k.ring(9062964, 0, 0, 0, 0.135, 0.02, { ry: half4 });
        for (const x of [-0.2, 0.2]) k.ring(9274996, x, 0, 0, 0.131, 6e-3, { ry: half4 });
        break;
      case "taco":
        k.rod(13081162, 0, 0, 0, 0.27, 0.13, { rx: half4 });
        k.rod(7309887, 0, 0.05, 0, 0.25, 0.15, { rx: half4 });
        k.box(tone.red, 0.05, 0.2, 0, 0.12, 0.06, 0.12);
        k.box(tone.red, -0.1, 0.17, 0, 0.1, 0.06, 0.12);
        break;
      case "letter":
        k.box(15787208, 0, 0, 0, 0.56, 0.38, 0.04, { r: 0.01 });
        k.box(13482901, -0.13, 0.05, 0.024, 0.36, 0.02, 5e-3, { rz: -0.55, r: 0 });
        k.box(13482901, 0.13, 0.05, 0.024, 0.36, 0.02, 5e-3, { rz: 0.55, r: 0 });
        k.ball(tone.red, 0, -0.02, 0.03, 0.05, { sz: 0.5 });
        break;
      case "cowboy":
        k.rod(8014635, 0, -0.12, 0, 0.07, 0.24);
        k.box(tone.blue, 0, 0.08, 0, 0.18, 0.2, 0.11, { r: 0.03 });
        k.ball(14857356, 0, 0.25, 0, 0.08);
        k.rod(5913122, 0, 0.31, 0, 0.15, 0.02);
        k.rod(5913122, 0, 0.36, 0, 0.07, 0.1);
        break;
      case "retainer":
        k.ring(15760027, 0, 0, 0, 0.18, 0.06, { rx: 0.4 });
        k.ring(tone.silver, 0, 0, 0.07, 0.2, 0.012, { f: "metal" });
        break;
      case "tape":
        k.ring(tone.yellow, 0, 0, 0, 0.2, 0.07);
        k.rod(tone.black, 0, 0, 0, 0.08, 0.1, { rx: half4 });
        break;
      case "card":
        k.box(16774136, 0, 0, 0, 0.52, 0.3, 0.02, { r: 0.01 });
        k.box(16092088, 0, 0.1, 0.012, 0.54, 0.06, 0.012, { rz: 0.12, r: 0 });
        k.box(1776929, -0.05, -0.03, 0.012, 0.3, 0.03, 4e-3, { r: 0 });
        k.box(1776929, -0.08, -0.09, 0.012, 0.22, 0.02, 4e-3, { r: 0 });
        break;
      case "spoon":
        k.rod(tone.silver, 0, -0.1, 0, 0.025, 0.42, { f: "metal" });
        k.ball(tone.silver, 0, 0.18, 0, 0.1, { sz: 0.35, sy: 1.35, f: "metal" });
        break;
      case "mix":
        k.box(2764083, 0, 0, 0, 0.5, 0.32, 0.07, { r: 0.02 });
        k.box(tone.cream, 0, 0.05, 0.04, 0.4, 0.14, 0.01, { r: 0 });
        for (const x of [-0.1, 0.1]) k.rod(tone.white, x, -0.01, 0.045, 0.045, 0.02, { rx: half4 });
        break;
      case "duck":
        k.ball(tone.yellow, 0, -0.06, 0, 0.2, { sy: 0.8, sx: 1.15 });
        k.ball(tone.yellow, 0.1, 0.16, 0, 0.12);
        k.box(tone.orange, 0.24, 0.14, 0, 0.1, 0.04, 0.09, { r: 0.01 });
        k.ball(tone.black, 0.15, 0.2, 0.09, 0.02);
        k.ball(tone.black, 0.15, 0.2, -0.09, 0.02);
        break;
      case "lunch":
        k.box(tone.red, 0, -0.04, 0, 0.52, 0.34, 0.2, { r: 0.05 });
        k.box(tone.silver, 0, 0.05, 0.105, 0.1, 0.05, 0.02, { f: "metal" });
        k.ring(tone.coal, 0, 0.16, 0, 0.1, 0.02);
        break;
      default:
        k.rod(11186874, 0, 0, 0, 0.2, 0.035, { rx: half4, f: "metal" });
        k.ring(8226447, 0, 0, 0.018, 0.17, 0.012);
        k.box(8226447, 0, 0, 0.02, 0.08, 0.16, 0.01, { r: 0.02 });
    }
  });
}
function eyes() {
  const g = new Group(), lids = [];
  for (const x of [-0.11, 0.11]) {
    const w = new Mesh(new CircleGeometry(0.085, 20), new MeshBasicMaterial({ color: 16774856, toneMapped: false })), p = new Mesh(new CircleGeometry(0.036, 14), new MeshBasicMaterial({ color: 1380620 }));
    w.position.x = x;
    p.position.set(x, 0, 0.01);
    g.add(w, p);
    lids.push(w, p);
  }
  let next = 1.5, shut = 0;
  return { g, tick(dt, t, at) {
    if (t > next) {
      shut = 0.14;
      next = t + rand(1, 4);
    }
    shut = Math.max(0, shut - dt);
    const dx = clamp2((at.x - g.position.x) * 0.03, -0.035, 0.035), dy = clamp2((at.y - g.position.y) * 0.03, -0.035, 0.035);
    lids.forEach((m, i) => {
      m.scale.y = shut ? 0.12 : 1;
      if (i % 2) {
        m.position.x = (i < 2 ? -0.11 : 0.11) + dx;
        m.position.y = dy;
      }
    });
  } };
}
var fish = (b, s, e) => {
  b.frame(4, 6.5, 0, 0.05);
  b.backdrop(false);
  b.power = 0;
  const W = 1.62, TOP = 2.95, BLOCK = 0.55, gx = (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 1), Z = -0.35;
  b.add(model((k) => {
    k.box(4996400, 0, 0, -1.35, 60, 30, 0.2, { r: 0 });
    for (let i = -8; i <= 8; i++) {
      k.box(i % 2 ? 11111011 : 9795411, 0, i * 0.44, -1.12, 3.5, 0.32, 0.07, { r: 0.01 });
      for (let q = 0; q < 3; q++) k.ball(13879995, rand(-1.5, 1.5), i * 0.44 + 0.22, -1.08, rand(0.07, 0.17), { sy: 0.5, sx: rand(1, 2) });
    }
    for (const x of [-1, 1]) {
      k.box(tone.stud, x * (W + 0.36), 0, -0.6, 0.62, 16, 1.2, { r: 0.03 });
      for (let q = 0; q < 4; q++) k.box(12620629, x * (W + 0.36) - 0.2 + q * 0.13, 0, 4e-3, 0.016, 16, 4e-3, { r: 0 });
      k.box(tone.drywall, x * (W + 7), 0, -0.35, 12.2, 30, 0.7, { r: 0 });
    }
    for (const x of [-1, 1]) k.box(tone.oak, x * (0.26 + 1), TOP + 0.42, -0.6, 2, 0.46, 1.2, { r: 0.02 });
    const L = gx - 0.27 + W, R = W - gx - 0.27;
    k.box(13081954, -W + L / 2, BLOCK, -0.6, L, 0.42, 1.15, { r: 0.02 });
    k.box(13081954, W - R / 2, BLOCK, -0.6, R, 0.42, 1.15, { r: 0.02 });
    k.ring(9069365, gx, BLOCK + 0.21, -0.35, 0.27, 0.03, { rx: half4 });
    k.box(5080770, 0, -2.95, -0.45, 1.5, 0.8, 0.8, { r: 0.06 });
    k.box(1517370, 0, -2.6, -0.4, 1.2, 0.14, 0.6, { r: 0.02 });
    k.ball(tone.pink, -W + 0.25, -2.35, -0.75, 0.42, { sy: 0.8 });
    k.ball(tone.pink, W - 0.2, -2.5, -0.8, 0.5, { sy: 0.7 });
    k.rod(10119747, W - 0.24, 0, -0.95, 0.11, 14);
    for (let q = 0; q < 5; q++) k.rod(9476256, rand(-1.3, 1.3), pick([1.2, -0.6, 1.9, -1.4]), -0.9, 0.018, 0.4, { rx: half4, f: "metal" });
  }));
  b.add(model((k) => {
    for (const x of [-1, 1]) for (let q = 0; q < 4; q++) k.pipe(14278112, [[x * (W + 0.02), TOP - 0.1 - q * 0.2, -0.3], [x * (W - 0.12 - q * 0.09), TOP - 0.02 - q * 0.09, -0.3], [x * (W - 0.2 - q * 0.2), TOP + 0.18, -0.3]], 7e-3, { n: 4 });
  }));
  const jacket = new Wire("white", 0.075, 0), jacket2 = new Wire("white", 0.075, 0), loop = new Mesh(new TorusGeometry(0.21, 0.075, 10, 24), new MeshStandardMaterial({ color: 15909424, roughness: 0.5 }));
  for (const w of [jacket, jacket2]) {
    w.group.children[0].material.color.setHex(15909424);
    b.root.add(w.group);
  }
  b.root.add(loop);
  const steel = new MeshStandardMaterial({ color: 13620956, roughness: 0.28, metalness: 0.8 }), tapes = [new Tube(26, 7), new Tube(26, 7)], tapeMesh = tapes.map((t) => {
    const m = new Mesh(t.geo, steel);
    m.castShadow = true;
    b.root.add(m);
    return m;
  });
  const hook = new Mesh(new TorusGeometry(0.13, 0.034, 8, 20, 4.3), steel);
  hook.castShadow = true;
  b.root.add(hook);
  const tip = v(0, TOP - 0.5, Z), vel = v(0, 0, 0), root = v(0, TOP + 0.35, Z), hole2 = v(gx, BLOCK, Z), foot = v(0, -2.7, Z);
  const upper = new Rope(root, tip, 1.03, 9, -9), lower = new Rope(hole2, tip, 1.03, 9, -9), cordA = new Rope(foot, v(0, -1.9, Z), 1.18, 9, -9), cordB = new Rope(hole2, v(gx, 1, Z), 1.1, 9, -9);
  const prize = e.loot ? { id: e.loot, m: relic(e.loot), home: v(-Math.sign(gx) * rand(0.75, 1.2), Math.random() < 0.5 ? rand(1.35, 2) : rand(-1.2, -0.5), Z), got: false } : null;
  if (prize) {
    prize.m.position.copy(prize.home);
    b.root.add(prize.m);
  }
  const watcher = eyes();
  watcher.g.position.set(Math.sign(gx) * 1.2, -2.05, -0.6);
  b.root.add(watcher.g);
  const ring2 = new Mesh(new RingGeometry(0.3, 0.36, 36), glow(blue2, 0.9));
  ring2.renderOrder = 20;
  b.root.add(ring2);
  let phase = "down", off = null, want = { x: 0, y: TOP - 0.5 }, score = 1, slips = 0, scraped = 0, found, carrying = false, t0 = 0;
  const loopAt = () => ({ x: 0.72 * Math.sin(t0 * 0.85) + 0.22 * Math.sin(t0 * 1.9), y: -1.72 + 0.1 * Math.sin(t0 * 1.4) }), below = () => tip.y < BLOCK;
  const run = {
    hint: "Lower the hook through the hole in the block",
    parts: [0, 3],
    over: null,
    focus: { x: 0, y: TOP - 0.5 },
    cue() {
      const from = { x: tip.x, y: tip.y }, l = loopAt();
      if (phase === "done") return null;
      if (phase === "up" || carrying) return { from, via: [...below() ? [{ x: gx, y: BLOCK - 0.75 }, { x: gx, y: BLOCK + 0.75 }] : [], { x: gx * 0.4, y: 1.9 }, { x: 0, y: TOP - 0.25 }], slow: true };
      return { from, via: [...below() ? [] : [{ x: gx, y: BLOCK + 0.75 }, { x: gx, y: BLOCK - 0.75 }], l], slow: true };
    },
    down(p) {
      off = { x: tip.x - p.x, y: tip.y - p.y };
      want = { x: tip.x, y: tip.y };
      if (near(p, watcher.g.position, 0.4)) {
        b.sfx("squeak", 1.6);
        b.pop("It blinked first.", true, p);
      }
    },
    move(p) {
      if (off) want = { x: p.x + off.x, y: p.y + off.y };
    },
    up() {
      off = null;
      b.rest();
    },
    tick(dt, t) {
      t0 += dt;
      const tgt = off ? want : { x: tip.x * 0.4, y: tip.y }, l = loopAt();
      for (let q = Math.ceil(dt / 8e-3), h2 = dt / q, i = 0; i < q && phase !== "done"; i++) {
        vel.x += ((tgt.x - tip.x) * (off ? 95 : 9) - vel.x * (off ? 8.5 : 1.3)) * h2;
        vel.y += ((tgt.y - tip.y) * 95 - vel.y * 13) * h2;
        const was = tip.y;
        tip.x += vel.x * h2;
        tip.y += vel.y * h2;
        if (Math.abs(tip.x) > W - 0.12) {
          tip.x = clamp2(tip.x, -W + 0.12, W - 0.12);
          vel.x *= -0.35;
        }
        if (tip.y > TOP - 0.12) {
          tip.y = TOP - 0.12;
          vel.y = 0;
        }
        if (tip.y < -2.45) {
          tip.y = -2.45;
          vel.y = 0;
        }
        const lo = BLOCK - 0.33, hi = BLOCK + 0.33;
        if (Math.abs(tip.x - gx) > 0.19) {
          if (was >= hi && tip.y < hi) {
            tip.y = hi;
            if (vel.y < -1.2) {
              b.sfx("tick", 0.8);
              scraped++;
            }
            vel.y *= -0.25;
          } else if (was <= lo && tip.y > lo) {
            tip.y = lo;
            if (vel.y > 1.2) b.sfx("tick", 0.8);
            vel.y *= -0.25;
          }
        }
        if (tip.y > lo && tip.y < hi) {
          tip.x = clamp2(tip.x, gx - 0.18, gx + 0.18);
        }
      }
      const under = below(), at = { x: tip.x, y: tip.y };
      run.focus = at;
      upper.step(dt, root, under ? hole2 : tip);
      if (under) lower.step(dt, hole2, tip);
      else for (const p of lower.pts) p.copy(hole2);
      tapes[0].lay(new CatmullRomCurve3(upper.pts), 0, 1, 0.032);
      tapeMesh[1].visible = under;
      if (under) tapes[1].lay(new CatmullRomCurve3(lower.pts), 0, 1, 0.032);
      hook.position.set(tip.x, tip.y - 0.12, Z);
      hook.rotation.set(0, 0, 2.5 + clamp2(-vel.x * 0.12, -0.7, 0.7));
      if (phase === "down" && under && run.parts[0] === 0) {
        run.parts = [1, 3];
        b.sfx("good");
        run.hint = "Now hook the loop";
      }
      if (prize && !prize.got) {
        if (!carrying && phase === "down") {
          prize.m.position.set(prize.home.x, prize.home.y + 0.04 * Math.sin(t * 2), Z);
          prize.m.rotation.set(0, 0.5 * Math.sin(t * 0.9), 0.15 * Math.sin(t * 1.3));
          if (near(at, prize.home, 0.3)) {
            carrying = true;
            b.sfx("snap");
            b.pop("You snagged something. Pull it up!", true, at);
            run.hint = "Pull it up and see";
          }
        }
        if (carrying) {
          prize.m.position.set(tip.x, tip.y - 0.3, Z + 0.1);
          prize.m.rotation.z = clamp2(-vel.x * 0.2, -0.8, 0.8);
          if (tip.y > TOP - 0.45) {
            const it = lootOf(prize.id);
            carrying = false;
            prize.got = true;
            found = prize.id;
            b.sfx("coin");
            b.sfx("great");
            b.burst(tip.x, tip.y - 0.3, "confetti", 22);
            b.pop(it.name + ". " + it.text, true, { x: 0, y: 1.1 });
            run.hint = "Keeper! Now go get that cable";
            const m = prize.m, x = m.position.x;
            b.tween(0.8, (k) => {
              m.position.set(lerp(x, 0, k), TOP - 0.75 - 0.2 * k, Z + 1.4 * k);
              m.scale.setScalar(1 + 1.1 * k);
              m.rotation.y = k * 5;
            }, () => b.after(1.1, () => {
              m.visible = false;
            }));
          }
        }
      }
      if (phase === "down" && !carrying && near({ x: tip.x, y: tip.y - 0.15 }, l, 0.27)) {
        phase = "up";
        b.sfx("click");
        b.sfx("good");
        b.shake = 0.4;
        b.pop("Fish on!", true, at);
        run.hint = "Pull it up. Gently, or it slips.";
        run.parts = [2, 3];
      }
      if (phase === "up") {
        const pull2 = off ? Math.hypot(want.x - tip.x, want.y - tip.y) : 0;
        if (pull2 > 1.45 + 0.3 * slips) {
          phase = "down";
          slips++;
          score -= 0.08;
          off = null;
          b.sfx("zip", 0.7);
          b.pop(pick(["It slipped off. Gently this time.", "And it\u2019s gone. Easy on the pull.", "You felt that one in your soul."]), false, at);
          run.hint = "Hook the loop again";
          run.parts = [1, 3];
        } else if (tip.y > TOP - 0.42) {
          phase = "done";
          run.parts = [3, 3];
          b.rest();
          b.sfx("great");
          b.shake = 0.4;
          b.burst(0, TOP - 0.4, "confetti", 26);
          b.pop(slips ? "Got it. Tell nobody how long that took." : "First try. Tell everybody.", true, { x: 0, y: 1.6 });
          b.after(1.25, () => {
            run.over = { score: clamp2(score - Math.min(0.1, Math.max(0, scraped - 3) * 0.02), 0.2, 1), faults: [], loot: found };
          });
        }
      }
      const held = phase !== "down", end = held ? v(tip.x, tip.y - 0.3, Z) : v(l.x, l.y, Z), over = end.y > BLOCK;
      loop.position.set(end.x, end.y - (held ? 0.12 : 0), Z + 0.02);
      loop.rotation.z = held ? 0 : 0.2 * Math.sin(t0 * 1.7);
      cordA.step(dt, foot, over ? hole2 : v(end.x, end.y - 0.24, Z));
      jacket.set(cordA.pts);
      jacket2.group.visible = over;
      if (over) {
        cordB.step(dt, hole2, v(end.x, end.y - 0.3, Z));
        jacket2.set(cordB.pts);
      } else for (const p of cordB.pts) p.copy(hole2);
      const g = phase === "done" ? null : phase === "up" || carrying ? under ? { x: gx, y: BLOCK } : { x: 0, y: TOP - 0.2 } : under ? l : { x: gx, y: BLOCK + 0.1 };
      ring2.visible = !!g;
      if (g) {
        ring2.position.set(g.x, g.y, 0.3);
        ring2.scale.setScalar((phase === "down" && under ? 0.95 : 1) * (1 + 0.1 * Math.sin(t * 6)));
      }
      watcher.tick(dt, t, at);
      if (off) b.reach(tip.x * 0.3 + 0.2, TOP + 0.25, 0.4);
    }
  };
  return run;
};
var yelps = ["\u201CIs that... a LEG?\u201D", "\u201CThe ceiling just grew a foot!\u201D", "\u201CNice boots!\u201D", "\u201CThat wasn\u2019t on the estimate!\u201D", "\u201CShould I get a broom?\u201D", "\u201CWave if you\u2019re okay!\u201D"];
var attic = (b, s, e) => {
  b.frame(4.5, 6.1, 0, 0.2);
  b.backdrop(false);
  b.power = 0.3;
  const N = s.n ?? 8, K = 1.28, yard = new Group();
  yard.scale.setScalar(K);
  yard.rotation.x = 0.36;
  b.root.add(yard);
  const xs = [0];
  while (xs.length < N) xs.push(xs[xs.length - 1] + (xs.length < 3 ? rand(0.95, 1.25) : rand(0.92, 1.92)));
  const last = xs[N - 1], wide = 0.19;
  yard.add(model((k2) => {
    const beam = (x2) => {
      k2.box(tone.stud, x2, -0.21, -0.4, wide * 2, 0.42, 5.4, { r: 0.03 });
      for (let q = 0; q < 3; q++) k2.box(12423252, x2 - 0.1 + q * 0.1, 2e-3, -0.4, 0.014, 4e-3, 5.3, { r: 0 });
    };
    for (const x2 of [-2.4, -1.2, ...xs, last + 1.1, last + 2.3, last + 3.5]) beam(x2);
    const all = [-2.4, -1.2, ...xs, last + 1.1, last + 2.3, last + 3.5];
    for (let i2 = 1; i2 < all.length; i2++) {
      const a = all[i2 - 1] + wide, z = all[i2] - wide, w = z - a, m = (a + z) / 2;
      for (let q = 0; q < 4; q++) k2.ball(q % 2 ? 15900096 : tone.pink, m + rand(-0.05, 0.05), -0.3, -2.4 + q * 1.3 + rand(-0.2, 0.2), 0.5, { sx: w * 1.04, sy: 0.34 + rand(0, 0.12), sz: 1.5 });
    }
    for (let x2 = -3; x2 < last + 5; x2 += 1.3) k2.box(8017974, x2, 1.5, -2.9, 0.2, 5.2, 0.3, { rx: -0.32, r: 0.02 });
    for (let i2 = 0; i2 < 9; i2++) k2.box(i2 % 2 ? 5980457 : 5323301, last / 2, -0.6 + i2 * 0.62, -3.5 + i2 * 0, last + 14, 0.58, 0.1, { rx: -0.32, r: 0.01 });
    const boxAt = (x2, c) => {
      k2.box(c, x2, 0.22, -2, 0.8, 0.5, 0.6, { r: 0.02 });
      k2.box(15324845, x2, 0.475, -2, 0.12, 6e-3, 0.61, { r: 0 });
    };
    boxAt(xs[1] + 0.2, 13081187);
    boxAt(xs[3], 12159573);
    k2.box(13081187, xs[1] + 0.3, 0.68, -2.05, 0.55, 0.4, 0.5, { r: 0.02, ry: 0.3 });
    k2.rod(tone.green, xs[4] + 0.1, 0.55, -2.1, 0.5, 1.3, { top: 0.03 });
    k2.ball(tone.red, xs[4] - 0.12, 0.45, -1.7, 0.06);
    k2.ball(tone.yellow, xs[4] + 0.3, 0.3, -1.72, 0.06);
    k2.ball(tone.blue, xs[4] + 0.12, 0.75, -1.85, 0.06);
    k2.ring(9136714, xs[Math.min(5, N - 2)], 0.55, -2.1, 0.34, 0.03, {});
    for (let q = 0; q < 6; q++) k2.rod(9136714, xs[Math.min(5, N - 2)], 0.55, -2.1, 0.012, 0.66, { rz: q * Math.PI / 6 });
  }));
  yard.add(model((k2) => {
    k2.box(tone.steel, last + 0.42, 0.32, -1, 0.5, 0.5, 0.2, { r: 0.03, f: "metal" });
    k2.ball(tone.pink, last + 0.42, 0.62, -0.95, 0.2, { sx: 1.3 });
    k2.ring(14708127, last + 0.42, 0.62, -0.95, 0.2, 0.02, { rx: half4 });
    k2.pipe(tone.yellow, [[last + 0.42, 0.55, -1], [last + 0.9, 0.9, -1.4], [last + 1.6, 0.5, -2.2]], 0.035);
    k2.pipe(tone.white, [[last + 0.3, 0.55, -1], [last - 0.1, 1.1, -1.6], [last - 0.6, 0.7, -2.4]], 0.035);
  }));
  const who = new Person(e.look), R = who.root;
  R.rotation.y = half4;
  yard.add(R);
  b.tidy.push(() => who.dispose());
  const pal = new Group();
  pal.add(model((k2) => {
    k2.ball(9276040, 0, 0.24, 0, 0.24, { sx: 1.15 });
    k2.ball(10131349, -0.22, 0.46, 0, 0.17);
    k2.ball(2762793, -0.33, 0.47, 0, 0.13, { sx: 0.5, sy: 0.55, sz: 1.25 });
    k2.ball(tone.white, -0.36, 0.42, 0, 0.07, { sx: 1.1 });
    k2.ball(1776413, -0.43, 0.43, 0, 0.03);
    for (const z of [-0.1, 0.1]) k2.ball(8223352, -0.18, 0.61, z, 0.05);
    for (let q = 0; q < 5; q++) k2.ball(q % 2 ? 2762793 : 10131349, 0.28 + q * 0.11, 0.24 + q * 0.07, 0, 0.12 - 8e-3 * q);
  }));
  const stare = eyes();
  stare.g.position.set(-0.4, 0.51, 0);
  stare.g.rotation.y = -half4 + 0.5;
  stare.g.scale.setScalar(0.42);
  pal.add(stare.g);
  pal.position.set(last + 0.05, 0, -0.2);
  yard.add(pal);
  const gem = e.loot ? { id: e.loot, i: 2 + Math.floor(Math.random() * Math.max(1, N - 4)), m: relic(e.loot), got: false } : null;
  if (gem) {
    gem.m.position.set(xs[gem.i], 0.42, 0);
    yard.add(gem.m);
  }
  const spot = new Mesh(new RingGeometry(0.15, 0.21, 30).rotateX(-half4), glow(16777215, 0.95));
  spot.renderOrder = 20;
  const dots = Array.from({ length: 9 }, () => {
    const m = new Mesh(new SphereGeometry(0.035, 8, 6), glow(16777215, 0.9));
    m.renderOrder = 20;
    yard.add(m);
    return m;
  });
  yard.add(spot);
  const below = new Group();
  b.add(below, -0.98, 1.92, 2.2);
  below.scale.setScalar(1e-3);
  {
    const disc = (r, c, z) => {
      const m = new Mesh(new CircleGeometry(r, 48), new MeshBasicMaterial({ color: c }));
      m.position.z = z;
      below.add(m);
    };
    disc(0.86, 16777215, 0);
    disc(0.8, 12375776, 0.01);
  }
  const leg = new Group();
  below.add(model((k2) => {
    k2.box(16052714, 0, 0.46, 0.05, 1.3, 0.34, 0.06, { r: 0, f: "glow" });
    for (let q = 0; q < 7; q++) k2.box(13617338, -0.3 + q * 0.1, 0.26 + 0.05 * (q % 2), 0.09, 0.1, 0.12, 0.03, { rz: q, r: 0, f: "glow" });
  }), leg);
  leg.add(model((k2) => {
    k2.rod(3425375, 0, -0.16, 0.16, 0.1, 0.42, { f: "glow" });
    k2.box(9394740, 0.05, -0.44, 0.18, 0.3, 0.16, 0.17, { r: 0.05, f: "glow" });
    k2.box(2500652, 0.05, -0.53, 0.18, 0.32, 0.04, 0.18, { r: 0.01, f: "glow" });
  }));
  leg.position.y = 0.34;
  let phase = "stand", i = 0, x = 0, y = 0, k = 0, rate = 1, from = 0, to = 0, T0 = 0, dur = 0.5, high = 0.5, combo = 0, falls = 0, score = 1, seen = 0, look = 0, found;
  const faults = [], REACH = 2.35;
  const dist = (q) => {
    const c = q * 1.5 % (2 * (REACH - 0.3));
    return 0.3 + (c > REACH - 0.3 ? 2 * (REACH - 0.3) - c : c);
  };
  const run = {
    hint: "Hold to aim, let go to hop. Only step on wood.",
    parts: [0, N - 1],
    over: null,
    focus: { x: 0, y: 0 },
    gauge: () => phase === "charge" ? dist(k) : 0,
    cue() {
      return phase === "stand" || phase === "charge" ? { from: { x: 0, y: -1.9 }, hold: Math.max(0.01, (xs[Math.min(N - 1, i + 1)] - x - 0.3) / 1.5) } : null;
    },
    down() {
      if (phase !== "stand") return;
      phase = "charge";
      k = 0;
    },
    move() {
    },
    up() {
      if (phase !== "charge") return;
      const d = dist(k);
      from = x;
      to = x + d;
      T0 = 0;
      dur = 0.4 + 0.1 * d;
      high = 0.42 + 0.2 * d;
      phase = "air";
      b.sfx("whoosh", 1.3);
      who.squat = 0;
    },
    tick(dt, t) {
      let air = -1;
      if (phase === "charge") {
        k += dt;
        who.squat = Math.min(1, 0.35 + k * 0.9);
        if (Math.floor(k * 9) !== Math.floor((k - dt) * 9)) b.sfx("tick", 0.8 + dist(k) * 0.35);
      } else if (phase !== "air") who.squat *= Math.exp(-dt * 12);
      if (phase === "air") {
        T0 += dt;
        const q = Math.min(1, T0 / dur);
        x = lerp(from, to, q);
        y = high * 4 * q * (1 - q);
        air = q;
        if (q >= 1) touch();
      }
      R.position.set(x, y, 0);
      who.update(t, dt, 0, air);
      const aim = phase === "charge" ? x + dist(k) : null;
      spot.visible = aim !== null;
      dots.forEach((m, q) => {
        m.visible = aim !== null;
        if (aim !== null) {
          const u = (q + 1) / 10, d = aim - x;
          m.position.set(x + d * u, 0.05 + (0.42 + 0.2 * d) * 4 * u * (1 - u), 0);
        }
      });
      if (aim !== null) {
        const wood = xs.some((q) => Math.abs(q - aim) < wide + (falls > 2 ? 0.12 : 0.06));
        spot.position.set(aim, 0.03, 0);
        spot.material.color.setHex(wood ? 6276095 : 16777215);
        spot.scale.setScalar(wood ? 1.25 : 1);
      }
      look += (x + 0.72 - look) * (1 - Math.exp(-dt * 5));
      yard.position.set(-look * K, -1.45, 0);
      run.focus = { x: (x - look) * K + 0.5, y: -0.3 };
      if (gem && !gem.got) {
        gem.m.position.y = 0.44 + 0.06 * Math.sin(t * 2.4);
        gem.m.rotation.y = t * 1.4;
      }
      if (seen < 1 && i >= N - 3 && phase !== "air") {
        seen = 1;
        b.sfx("squeak", 0.8);
        b.pop("You have been noticed.", true, { x: 0.9, y: 1.6 });
      }
      if (seen === 1 && i >= N - 2 && phase !== "air") {
        seen = 2;
        const px = pal.position.x;
        b.sfx("squeak", 1.4);
        b.tween(0.9, (q) => {
          pal.position.set(px + q * 3.2, 0.32 * Math.abs(Math.sin(q * 14)), -0.2 - q * 1.6);
          pal.rotation.y = Math.PI * Math.min(1, q * 5);
        });
      }
      stare.tick(dt, t, { x: -3, y: 0 });
      leg.rotation.z = 0.22 * Math.sin(t * 9);
    }
  };
  function touch() {
    y = 0;
    let j = 0;
    xs.forEach((q, n) => {
      if (Math.abs(q - x) < Math.abs(xs[j] - x)) j = n;
    });
    const d = Math.abs(xs[j] - x);
    if (d < wide + (falls > 2 ? 0.17 : 0.1)) {
      x = lerp(x, xs[j], 0.55);
      b.burst((x - look) * K, -1.3, "wood", 6);
      if (j > i) {
        i = j;
        run.parts = [i, N - 1];
        if (d < 0.085) {
          combo++;
          b.sfx("good", Math.min(1.6, 1 + combo * 0.08));
          b.pop(combo > 2 ? combo + " dead centers!" : "Dead center!", true, { x: (x - look) * K, y: 1 });
        } else {
          combo = 0;
          b.sfx("thud", 1.2);
        }
        if (gem && !gem.got && gem.i === i) {
          gem.got = true;
          found = gem.id;
          const it = lootOf(gem.id), m = gem.m;
          b.sfx("coin");
          b.sfx("great");
          b.pop(it.name + ". " + it.text, true, { x: 0, y: 2.1 });
          b.tween(0.7, (q) => {
            m.position.y = 0.44 + q * 1.5;
            m.rotation.y = q * 9;
            m.scale.setScalar(1 - 0.7 * q);
          }, () => {
            m.visible = false;
          });
        }
      } else b.sfx("thud", 1.3);
      if (i >= N - 1) {
        phase = "done";
        who.play("cheer", "happy");
        b.sfx("great");
        b.pop(falls ? "Made it. The ceiling almost did too." : "Not one hole in the ceiling. A legend.", true, { x: 0, y: 2 });
        b.burst(0.4, 0.4, "confetti", 26);
        b.after(1.6, () => {
          run.over = { score: clamp2(score, 0.15, 1), faults, loot: found };
        });
      } else {
        phase = "stand";
        if (run.parts[0] === 1) run.hint = "Longer hold, longer hop";
      }
      return;
    }
    phase = "through";
    combo = 0;
    falls++;
    score -= 0.14;
    if (falls > 1 && !faults.includes("ceiling")) faults.push("ceiling");
    who.play("zap", "wow");
    b.shake = 1.5;
    b.sfx("snap", 0.7);
    b.sfx("thud", 0.7);
    b.sfx("bad");
    b.burst((x - look) * K, -1.4, "dust", 26);
    const x0 = x;
    b.tween(0.12, (q) => {
      y = -0.62 * q;
    });
    b.pop(pick(yelps), false, { x: -0.35, y: 0.92 });
    b.tween(0.22, (q) => below.scale.setScalar(Math.max(1e-3, q)));
    b.after(0.55, () => {
      who.play("none", "sad");
    });
    b.after(1.7, () => {
      b.tween(0.2, (q) => below.scale.setScalar(Math.max(1e-3, 1 - q)));
      b.tween(0.45, (q) => {
        x = lerp(x0, xs[i], q);
        y = lerp(-0.62, 0, q) + 0.5 * Math.sin(Math.PI * q);
      }, () => {
        y = 0;
        x = xs[i];
        who.play("none", "calm");
        phase = "stand";
        run.hint = "Wood holds you. Pink does not.";
      });
    });
  }
  return run;
};

// app/games/day-shift/bench/steps.ts
var half5 = Math.PI / 2;
var { clamp: clamp3, lerp: lerp2 } = MathUtils;
var pick2 = (a, r = Math.random()) => a[Math.floor(r * a.length) % a.length];
var shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
var glow2 = (c, o = 1) => {
  const m = new MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthTest: false });
  return m;
};
var blue3 = 2850749;
function ring(b, r = 0.3, c = 16777215) {
  const m = new Mesh(new RingGeometry(r * 0.84, r, 36), glow2(c, 0.95));
  m.renderOrder = 20;
  m.visible = false;
  b.root.add(m);
  return Object.assign(m, { put: (p, z = 0.45) => {
    m.visible = !!p;
    if (p) m.position.set(p.x, p.y, z);
  }, beat: (t) => m.scale.setScalar(1 + 0.12 * Math.sin(t * 6)) });
}
var Torque = class {
  constructor(b, wide, r = 0.46) {
    this.b = b;
    this.g = new Group();
    this.k = 0;
    this.on = false;
    this.at = null;
    this.band = wide ? [0.48, 0.91] : [0.55, 0.85];
    const arc = (a, z, c, w) => {
      const m = new Mesh(new RingGeometry(r - w, r, 48, 1, half5 - z * 2 * Math.PI, (z - a) * 2 * Math.PI), glow2(c));
      m.renderOrder = 21;
      this.g.add(m);
    };
    arc(0, 1, 1776929, 0.11);
    arc(this.band[0], this.band[1], blue3, 0.11);
    this.needle = new Mesh(new PlaneGeometry(0.07, 0.24), glow2(16777215));
    this.needle.geometry.translate(0, r - 0.055, 0);
    this.needle.renderOrder = 22;
    this.g.add(this.needle);
    this.g.visible = false;
    b.root.add(this.g);
  }
  begin(at, k = 0) {
    this.at = at;
    this.k = k;
    this.on = true;
    this.g.position.set(at.x, at.y, 0.6);
    this.g.visible = true;
  }
  tick(dt) {
    if (!this.on) return null;
    const old = Math.floor(this.k * 14);
    this.k += dt * (0.42 + this.k * 0.55);
    if (Math.floor(this.k * 14) !== old) this.b.sfx("ratchet", 0.8 + this.k * 0.5);
    this.needle.rotation.z = -this.k * 2 * Math.PI;
    if (this.at) this.b.reach(this.at.x, this.at.y, 0.22, 0, this.k * 16);
    if (this.k >= 1) {
      this.on = false;
      this.g.visible = false;
      return "crushed";
    }
    return null;
  }
  end() {
    if (!this.on) return null;
    this.on = false;
    this.g.visible = false;
    const [a, z] = this.band;
    return this.k < a ? "loose" : this.k <= z ? "good" : "crushed";
  }
};
function loose(b, hue, root, home, r = 0.06, slack = 1.1) {
  const wire = new Wire(hue, r), e = { wire, root, at: home.clone(), home, hue, spot: null, vel: v(0, 0, 0), rope: new Rope(root, home, slack), free: true };
  b.root.add(wire.group);
  for (let i = 0; i < 40; i++) e.rope.step(1 / 60, root, home);
  wire.set(e.rope.pts);
  b.ropes.push((dt) => {
    if (e.free) {
      e.rope.step(dt, e.root, e.at);
      wire.set(e.rope.pts);
    }
  });
  return e;
}
var spring = (e, to, dt) => {
  for (let n = Math.ceil(dt / 0.012), h2 = dt / n, i = 0; i < n; i++) {
    e.vel.x += ((to.x - e.at.x) * 120 - e.vel.x * 6.2) * h2;
    e.vel.y += ((to.y - e.at.y) * 120 - e.vel.y * 6.2) * h2;
    e.vel.z += ((to.z - e.at.z) * 120 - e.vel.z * 9) * h2;
    e.at.addScaledVector(e.vel, h2);
  }
  if (e.at.z < 0.12) {
    e.at.z = 0.12;
    e.vel.z = Math.abs(e.vel.z) * 0.4;
  }
};
var mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
var hueName = { black: "black", white: "white", bare: "bare", red: "red", green: "green", blue: "blue" };
var decoys = ["KITCHEN?", "NOT KITCHEN", "DO NOT TOUCH", "???", "OLD FRIDGE", "TODD\u2019S ROOM", "JACUZZI (LOL)", "PORCH", "ASK DAD", "AC", "BEDROOM 2", "BEDROOM 3-ISH", "DOORBELL", "SPARE", "ALSO SPARE", "GOOD LUCK"];
var oops = ["\u201CHey! I was on a call!\u201D", "\u201CThe fish tank! FEED THEM LIGHT!\u201D", "\u201CMy show!\u201D", "\u201CWho turned off the fridge?\u201D", "\u201CI was about to beat that level!\u201D", "\u201C...hello? Is it night?\u201D"];
var lockout = (b, s, e) => {
  b.backdrop(true, -0.52);
  b.frame(4.3, 6.75, 0, 0.05);
  const whole = s.circuit === "MAIN", name = s.circuit ?? "CIRCUIT", rows = 5, poles = [];
  b.add(model((m2) => {
    m2.box(tone.steel, 0, -0.25, -0.3, 4, 6, 0.4, { r: 0.08 });
    m2.box(10134445, 0, -0.25, -0.08, 3.7, 5.7, 0.04, { r: 0.05 });
    m2.box(tone.coal, 0, -0.65, -0.04, 3.1, 3, 0.05, { r: 0.04 });
  }));
  const target = whole ? -1 : Math.floor(Math.random() * 10), lies = !whole && Math.random() < 0.4;
  let decoy = target;
  while (decoy === target) decoy = Math.floor(Math.random() * 10);
  const names = shuffle([...decoys]);
  for (let i = 0; i < 10; i++) {
    const x = i % 2 ? 0.78 : -0.78, y = 0.55 - Math.floor(i / 2) * 0.58, p = breaker(pick2([15, 20, 20, 15]), 1);
    p.on = true;
    throwTo(p, 1);
    b.add(p.group, x, y, 0.05);
    if (i % 2) {
      p.group.rotation.z = Math.PI;
      p.num.rotation.z = Math.PI;
    }
    p.group.scale.setScalar(0.94);
    const label = whole ? names[i] : i === target ? lies ? names[i] : name : i === decoy && lies ? name + " (?)" : names[i];
    const tag = lettering(label, 0.98, 0.27, { fg: "#1b1d21", bg: "#f7f5ef", weight: 700, size: 0.6 });
    b.add(tag, x + (i % 2 ? 0.02 : -0.02), y - 0, 0.44);
    tag.position.y = y + 0.285;
    tag.scale.setScalar(0.86);
    poles.push({ p, x, y, label });
  }
  const main = breaker(100, 2);
  main.on = true;
  main.group.scale.setScalar(1.12);
  main.group.rotation.z = half5;
  main.num.rotation.z = -half5;
  throwTo(main, 1);
  b.add(main.group, 0, 1.72, 0.05);
  b.add(lettering("MAIN", 0.7, 0.24, { fg: "#fff", bg: "#1b1d21", radius: 0.2 }), 0.95, 1.72, 0.1);
  const lamp = bulb();
  b.add(lamp.group, -1.55, 3, 0.4);
  lamp.group.scale.setScalar(0.62);
  lamp.set(1);
  const m = meter();
  b.add(m.group, 1.35, -3, 0.5);
  m.group.scale.setScalar(0.5);
  m.group.visible = false;
  const tip = probeTip(tone.red);
  b.add(tip, 1.2, -3.2, 0.8);
  tip.visible = false;
  tip.rotation.z = -0.5;
  tip.scale.setScalar(0.75);
  const live = { x: -1.62, y: -2.62 }, pad = new Group();
  b.add(pad, live.x, live.y, 0.1);
  pad.add(model((k) => {
    k.box(tone.white, 0, 0, 0, 0.74, 0.74, 0.16, { r: 0.1 });
    k.rod(tone.brass, 0, 0.02, 0.1, 0.13, 0.08, { rx: half5, f: "metal" });
  }));
  const sign = lettering("KNOWN LIVE", 1.2, 0.24, { fg: "#fff", bg: "#1b1d21", radius: 0.3 });
  sign.position.set(0.12, -0.54, 0.1);
  pad.add(sign);
  pad.visible = false;
  const l = lock();
  l.scale.setScalar(0.72);
  b.add(l, 1.5, 2.75, 0.6);
  l.visible = false;
  const mark = ring(b, 0.36, blue3), hot = whole ? { x: 0, y: 1.72 } : { x: poles[target].x, y: poles[target].y };
  let phase = "find", wrong = 0, drag = false, order = "", reading = 0, t0 = 0;
  const lug = { x: hot.x + (hot.x > 0 ? 0.52 : -0.52), y: hot.y };
  const flip = (p, on) => {
    p.on = on;
    b.tween(0.12, (k) => throwTo(p, on ? k : 1 - k));
    b.sfx("clunk", on ? 1.05 : 0.9);
  };
  const over = (ok) => {
    run.over = { score: clamp3(1 - wrong * 0.1 - (ok ? 0 : 0.35), 0.2, 1), faults: ok ? [] : ["untested"] };
  };
  const probe2 = (what) => {
    if (order.endsWith(what)) return;
    order += what;
    const volts = what === "L" ? 120.4 : 0;
    reading = volts;
    b.sfx(what === "L" ? "beep" : "tick");
    m.read(volts ? volts.toFixed(1) + " V" : "0.0 V", !!volts);
    if (what === "L") b.pop(order === "L" ? "Tester works. 120 volts." : "Still works. So that zero was real.", true, live);
    else b.pop(order === "C" ? "Zero. But does the tester even work?" : "Zero volts. Dead.", true, lug);
    if (order.endsWith("LCL")) {
      run.button = null;
      b.sfx("great");
      b.after(0.9, () => over(true));
    } else if (what === "C") {
      run.button = { label: "Good enough", press: () => {
        b.pop("A dead tester reads zero too. Always check it again.", false);
        over(false);
      } };
    }
    run.hint = order.endsWith("LC") ? "Now the live one again. Prove the tester still works." : order.endsWith("L") ? "Now test the circuit you locked" : "Start with something you know is live";
  };
  const run = {
    hint: whole ? "Shut off the main breaker" : "Find the breaker that turns off this light. Labels lie.",
    parts: [0, 3],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      if (phase === "find") return { from: hot };
      if (phase === "lock") return { from: { x: l.position.x, y: l.position.y - 0.1 }, to: hot };
      return { from: { x: tip.position.x, y: tip.position.y }, to: order.endsWith("L") ? lug : live };
    },
    down(p) {
      if (phase === "find") {
        if (near(p, { x: 0, y: 1.72 }, 0.62) && Math.abs(p.x) < 0.6) {
          if (whole) {
            flip(main, false);
            success();
          } else {
            b.pop("That\u2019s the whole house. Let\u2019s keep the fridge happy.", false, p);
            b.sfx("bad");
          }
          return;
        }
        const i = poles.findIndex((q2) => Math.abs(p.x - q2.x) < 0.72 && Math.abs(p.y - q2.y) < 0.29);
        if (i < 0) return;
        const q = poles[i];
        b.reach(q.x + 0.1, q.y, 0.5);
        if (!q.p.on) return;
        flip(q.p, false);
        if (i === target) success();
        else {
          wrong++;
          b.pop(pick2(oops), false, { x: 0, y: q.y + 0.4 });
          b.sfx("bad");
          b.after(0.7, () => flip(q.p, true));
          if (wrong >= 2) mark.put(hot);
        }
      } else if (phase === "lock") drag = near(p, { x: l.position.x, y: l.position.y - 0.1 }, 0.8);
      else drag = near(p, { x: tip.position.x, y: tip.position.y + 0.3 }, 0.95);
    },
    move(p) {
      if (!drag) return;
      if (phase === "lock") {
        l.position.set(p.x, p.y + 0.25, 0.8);
        b.reach(p.x, p.y + 0.2, 1);
      } else {
        tip.position.set(p.x, p.y + 0.25, 0.8);
        b.reach(p.x + 0.35, p.y + 0.8, 1);
        if (near(tip.position, live, 0.36)) probe2("L");
        else if (near(tip.position, lug, 0.34)) probe2("C");
      }
    },
    up() {
      if (!drag) return;
      drag = false;
      b.rest();
      if (phase === "lock") {
        if (near({ x: l.position.x, y: l.position.y - 0.1 }, hot, 0.62)) {
          l.position.set(hot.x + (whole ? 0 : hot.x > 0 ? -0.12 : 0.12), hot.y - 0.02, 0.42);
          b.sfx("snap");
          phase = "test";
          run.parts = [2, 3];
          mark.put(null);
          m.group.visible = tip.visible = pad.visible = true;
          m.read("---");
          run.hint = "Live, dead, live. Start with something you know is live.";
          tip.position.set(0.9, -2.9, 0.8);
          t0 = 1;
        } else b.tween(0.25, (k) => l.position.set(lerp2(l.position.x, 1.5, k), lerp2(l.position.y, 2.75, k), 0.6));
      }
    },
    tick(dt, t) {
      mark.beat(t);
      if (t0 && reading) m.read((reading + Math.sin(t * 9) * 0.15).toFixed(1) + " V", true);
      if (phase === "test") tip.rotation.z = -0.5 + 0.03 * Math.sin(t * 3);
      void dt;
    }
  };
  function success() {
    b.tween(0.18, (k) => lamp.set(1 - k));
    b.power = 0;
    b.sfx("good");
    b.pop(whole ? "Everything\u2019s off." : lies ? "Found it. That label was a lie." : "Light\u2019s out. That\u2019s the one.", true, { x: 0, y: 2.3 });
    phase = "lock";
    run.parts = [1, 3];
    run.hint = "Hang your lock on it";
    l.visible = true;
    mark.put(hot);
  }
  if (e.tala && !whole) b.after(1.2, () => mark.put(hot));
  return run;
};
var probe = (b, s, e) => {
  b.frame(3.6, 6.7, 0, -0.1);
  const big = s.volts === 240, ev = s.spot === "wall" && s.volts === 240 && s.device === "ev";
  const d = device(big ? ev ? "ev" : "dryer" : "old");
  b.add(d.group, 0, -0.75, 0.1);
  d.group.scale.setScalar(big ? 0.95 : 1.18);
  if (!big) b.add(model((k2) => {
    k2.box(4872810, 0, -0.75, -0.3, 1.9, 2.9, 0.5, { r: 0.08 });
  }));
  const m = meter();
  b.add(m.group, 0, 2.45, 0.3);
  m.group.scale.setScalar(0.82);
  const k = d.group.scale.x, at = (id) => {
    const q = d.slots.find((x) => x.id === id);
    return { x: q.x * k, y: -0.75 + q.y * k };
  };
  const has = (id) => d.slots.some((q) => q.id === id);
  const pairs = big ? [["x", "y", 240.6, "Hot to hot: 240"], ...has("neutral") ? [["x", "neutral", 120.3, "One hot to neutral: 120"], ["y", "neutral", 120.3, "Other hot to neutral: 120"]] : [["x", "ground", 120.3, "One hot to ground: 120"], ["y", "ground", 120.3, "Other hot to ground: 120"]]] : [["hot", "neutral", 0, "Hot to neutral: nothing"], ["hot", "ground", 0, "Hot to ground: nothing"], ["neutral", "ground", 0, "Neutral to ground: nothing"]];
  const red = probeTip(tone.red), black = probeTip(tone.black);
  b.add(red, 0.55, -3.1, 0.7);
  b.add(black, -0.55, -3.1, 0.7);
  red.scale.setScalar(0.8);
  black.scale.setScalar(0.8);
  const leads = [], wires = [new Wire("red", 0.045, 0), new Wire("black", 0.045, 0)];
  wires.forEach((w) => b.root.add(w.group));
  const a = ring(b, 0.17, blue3), z = ring(b, 0.17, blue3);
  let i = 0, drag = false, hold = 0;
  const home = { x: 0, y: -3.15 };
  let pos = { ...home };
  const goal = () => {
    const q = pairs[i];
    return q ? mid(at(q[0]), at(q[1])) : home;
  };
  const run = {
    hint: "Drag the probes to the marked spots",
    parts: [0, pairs.length],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      return i < pairs.length ? { from: pos, to: goal() } : null;
    },
    down(p) {
      drag = near(p, { x: pos.x, y: pos.y + 0.35 }, 1.15) && i < pairs.length;
    },
    move(p) {
      if (drag) pos = { x: p.x, y: p.y + 0.12 };
    },
    up() {
      drag = false;
    },
    tick(dt, t) {
      const q = pairs[i];
      if (q && drag && near(pos, goal(), 0.42)) {
        hold += dt;
        const p = at(q[0]), r = at(q[1]);
        red.position.set(p.x, p.y, 0.5);
        black.position.set(r.x, r.y, 0.5);
        const flick = clamp3(hold / 0.45, 0, 1);
        m.read((q[2] * flick + (q[2] ? Math.sin(t * 30) * 0.2 : Math.max(0, 0.4 - hold) * 3)).toFixed(1) + " V", q[2] > 0 && flick >= 1);
        if (hold > 0.85 && big && e.wiring === "reversed") {
          drag = false;
          i = 9;
          m.read("120.3 V", true);
          b.sfx("buzz");
          b.pop("Hot to hot should read 240. A hot and the neutral are swapped.", false, { x: 0, y: 1.2 });
          b.after(2, () => {
            run.over = { score: 0.6, faults: [], trip: true, wiring: "reversed" };
          });
          return;
        }
        if (hold > 0.85) {
          b.sfx(q[2] ? "beep" : "tick");
          b.pop(q[3], true, { x: 0, y: 1.2 });
          i++;
          hold = 0;
          drag = false;
          run.parts = [i, pairs.length];
          pos = { ...home };
          if (i >= pairs.length) {
            b.sfx("great");
            run.hint = big ? "240 volts. Two hots, working together." : "Dead on every pair. Safe to work.";
            b.after(0.9, () => {
              run.over = { score: 1, faults: [] };
            });
          }
        }
      } else {
        hold = 0;
        if (!drag) pos = { x: lerp2(pos.x, home.x, 1 - Math.exp(-dt * 9)), y: lerp2(pos.y, home.y, 1 - Math.exp(-dt * 9)) };
        const wide = q && drag ? Math.min(0.55, Math.max(0.2, Math.hypot(at(q[0]).x - at(q[1]).x, at(q[0]).y - at(q[1]).y) / 2)) : 0.5;
        red.position.set(pos.x + wide, pos.y, 0.7);
        black.position.set(pos.x - wide, pos.y, 0.7);
      }
      red.rotation.z = 0.32;
      black.rotation.z = -0.32;
      red.rotation.x = black.rotation.x = 0.5;
      [red, black].forEach((o, n) => {
        const top = v(0, 1.1 * 0.8, 0).applyEuler(o.rotation).add(o.position), plug = v(n ? -0.31 : 0.31, 1.75, 0.62);
        const r = leads[n] ?? (leads[n] = new Rope(plug, top, 1.12, 13));
        r.step(dt, plug, top, 4.75);
        wires[n].set(r.pts, 0.01);
      });
      if (q) {
        a.put(at(q[0]));
        z.put(at(q[1]));
        a.beat(t);
        z.beat(t);
      } else {
        a.put(null);
        z.put(null);
      }
    }
  };
  return run;
};
var box = (b, s, e) => {
  b.frame(4.3, 6.6, 0, -0.25);
  const W = 1.5, H = 2.3, frame = new Group();
  const tint = (c, o2) => {
    const m = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ color: c, transparent: true, opacity: o2 }));
    m.position.z = 0.01;
    return m;
  };
  const plate2 = tint(blue3, 0.2);
  frame.add(plate2);
  for (const [w, h2, x, y] of [[W, 0.05, 0, H / 2], [W, 0.05, 0, -H / 2], [0.05, H, W / 2, 0], [0.05, H, -W / 2, 0]]) {
    const m = new Mesh(new PlaneGeometry(w, h2), glow2(blue3));
    m.position.set(x, y, 0.02);
    frame.add(m);
  }
  const vial = new Group();
  vial.add(model((k) => {
    k.box(tone.coal, 0, 0, 0, 1.5, 0.32, 0.12, { r: 0.06 });
    k.box(13624232, 0, 0, 0.05, 0.94, 0.2, 0.06, { r: 0.08 });
    for (const x of [-0.15, 0.15]) k.box(tone.black, x, 0, 0.085, 0.02, 0.2, 0.01, { r: 0 });
  }));
  const bub = new Mesh(new SphereGeometry(0.085, 14, 10).scale(1.5, 1, 0.5), new MeshBasicMaterial({ color: 16318438 }));
  bub.position.z = 0.1;
  vial.add(bub);
  vial.position.set(0, H / 2 + 0.45, 0.06);
  frame.add(vial);
  b.add(frame, -1.05, 1.15, 0.03);
  const studs = [-1.75, 0.95], finder = new Mesh(new CircleGeometry(0.12, 20), glow2(16777215));
  finder.position.set(0, -H / 2 - 0.34, 0.05);
  frame.add(finder);
  let phase = "place", drag = false, off = { x: 0, y: 0 }, tilt = 0, score = 1, cut = 0, mess = 0, said = false, sway = e.laser ? 0.03 : 0.16;
  const faults = [];
  const over = (x) => studs.some((q) => Math.abs(x - q) < W / 2 + 0.3);
  const per = 2 * (W + H), point = (d) => {
    d = (d % per + per) % per;
    const x = frame.position.x, y = frame.position.y;
    if (d < W) return { x: x - W / 2 + d, y: y + H / 2 };
    d -= W;
    if (d < H) return { x: x + W / 2, y: y + H / 2 - d };
    d -= H;
    if (d < W) return { x: x + W / 2 - d, y: y - H / 2 };
    d -= W;
    return { x: x - W / 2, y: y - H / 2 + d };
  };
  const trail = new InstancedMesh(new PlaneGeometry(0.17, 0.17), new MeshBasicMaterial({ color: 2827810 }), 90), o = new Object3D();
  trail.count = 0;
  trail.frustumCulled = false;
  b.root.add(trail);
  const inside = new Group();
  inside.add(model((k) => {
    k.box(2893088, 0, 0, -0.55, W, H, 0.05, { r: 0 });
    k.box(tone.pink, -0.1, 0, -0.42, W * 0.95, H * 0.98, 0.2, { r: 0.1 });
  }));
  inside.visible = false;
  b.root.add(inside);
  const old = new Group();
  old.add(model((k) => {
    k.box(5080770, 0, 0, -0.32, W - 0.05, H - 0.05, 0.62, { r: 0.08 });
    k.box(2377839, 0, 0, -0.02, W - 0.28, H - 0.28, 0.1, { r: 0.05 });
    for (const y of [1, -1]) {
      k.box(5080770, 0, y * (H / 2 + 0.1), 0, 0.5, 0.2, 0.06, { r: 0.04 });
      k.rod(tone.silver, 0, y * (H / 2 - 0.12), 0.03, 0.07, 0.08, { rx: half5, f: "metal" });
    }
  }));
  b.add(old, 1.45, -2.65, 0.9);
  old.visible = false;
  old.scale.setScalar(0.7);
  const torque = new Torque(b, e.driver), mark = ring(b, 0.3, blue3);
  const run = {
    hint: "Slide the box outline off the stud. The light turns white when it\u2019s clear.",
    parts: [0, 4],
    over: null,
    focus: { x: 0, y: 0.2 },
    cue() {
      const f = frame.position;
      if (phase === "place") return { from: { x: f.x, y: f.y }, to: { x: -0.4, y: 0.35 } };
      if (phase === "level") return { from: { x: f.x, y: f.y } };
      if (phase === "cut") return { from: point(cut), via: Array.from({ length: 22 }, (_, i) => point(cut + (per - cut + 0.1) * (i + 1) / 22)), slow: true };
      if (phase === "set") return { from: { x: old.position.x, y: old.position.y }, to: { x: f.x, y: f.y } };
      return { from: { x: f.x, y: f.y + H / 2 - 0.12 }, hold: 0.7 };
    },
    down(p) {
      const f = frame.position;
      if (phase === "place") {
        drag = near(p, f, 1.6);
        off = { x: f.x - p.x, y: f.y - p.y };
      } else if (phase === "level") {
        const miss = Math.abs(tilt);
        frame.rotation.z = miss < 0.035 ? 0 : tilt;
        score -= miss < 0.035 ? 0 : miss * 2.2;
        if (miss > 0.07) faults.push("crooked");
        b.pop(miss < 0.035 ? "Dead level." : miss < 0.07 ? "Close. Pell brings his own level, though." : "That\u2019s a jaunty angle.", miss < 0.07);
        b.sfx(miss < 0.07 ? "good" : "bad");
        phase = "cut";
        run.parts = [1, 4];
        run.hint = "Trace the line with the saw";
        vial.visible = finder.visible = false;
        b.hold("saw");
      } else if (phase === "cut") {
        drag = near(p, point(cut), 0.7);
        if (!drag) b.pop("Start where the cut left off", false, point(cut));
      } else if (phase === "set") drag = near(p, old.position, 1.2);
      else if (near(p, { x: f.x, y: f.y + H / 2 - 0.12 }, 0.7)) torque.begin({ x: f.x, y: f.y + H / 2 - 0.12 });
    },
    move(p) {
      const f = frame.position;
      if (!drag) return;
      if (phase === "place") {
        f.x = clamp3(p.x + off.x, -1.15, 1.15);
        f.y = clamp3(p.y + off.y, -1.1, 1.3);
        const bad = over(f.x);
        finder.material.color.setHex(bad ? 14172987 : 16777215);
        if (bad !== said) {
          said = bad;
          b.sfx("beep", bad ? 1.5 : 0.8);
        }
      } else if (phase === "cut") {
        let best = cut, d0 = 9;
        for (let d = cut; d < cut + 0.75; d += 0.03) {
          const q = point(d), d1 = Math.hypot(q.x - p.x, q.y - p.y);
          if (d1 < d0) {
            d0 = d1;
            best = d;
          }
        }
        if (d0 < 0.62 && best > cut) {
          mess += Math.max(0, d0 - 0.16) * (best - cut);
          cut = Math.min(per, best);
          const q = point(cut);
          if (Math.random() < 0.45) b.burst(q.x, q.y, "dust", 2);
          if (Math.random() < 0.22) b.sfx("saw", 0.9 + Math.random() * 0.2);
          const n = Math.min(90, Math.floor(cut / per * 90));
          for (let i = trail.count; i < n; i++) {
            const r = point(i / 90 * per);
            o.position.set(r.x + (Math.random() - 0.5) * d0 * 0.12, r.y + (Math.random() - 0.5) * d0 * 0.12, 0.016);
            o.updateMatrix();
            trail.setMatrixAt(i, o.matrix);
          }
          trail.count = n;
          trail.instanceMatrix.needsUpdate = true;
        }
        if (cut >= per - 0.06) opened();
      } else if (phase === "set") {
        old.position.set(p.x, p.y + 0.2, 0.9);
        b.reach(p.x + 0.4, p.y - 0.4, 1.2);
      }
    },
    up() {
      const f = frame.position;
      if (phase === "place" && drag) {
        if (over(f.x)) {
          b.pop("There\u2019s a stud behind that. Slide over.", false, f);
          b.sfx("bad");
        } else {
          phase = "level";
          run.hint = "Tap when the bubble is centered";
          b.sfx("click");
        }
      } else if (phase === "set" && drag) {
        b.rest();
        if (near(old.position, f, 0.8)) {
          b.sfx("thud");
          b.tween(0.2, (k) => {
            old.position.lerp(v(f.x, f.y, 0.03), k);
            old.scale.setScalar(lerp2(0.7, 1, k));
          });
          phase = "tight";
          run.parts = [3, 4];
          run.hint = "Hold to tighten the wings. Let go in the blue.";
          b.hold("driver");
          mark.put({ x: f.x, y: f.y + H / 2 - 0.12 });
        }
      } else if (phase === "tight") {
        const r = torque.end();
        if (r) tight(r);
      }
      if (phase === "cut") b.rest();
      drag = false;
    },
    tick(dt, t) {
      mark.beat(t);
      if (phase === "level") {
        tilt = sway * (Math.sin(t * 2.1) + 0.35 * Math.sin(t * 3.3));
        frame.rotation.z = tilt;
        bub.position.x = clamp3(-tilt * 3.2, -0.36, 0.36);
      }
      if (phase === "cut") {
        const q = point(cut);
        if (drag) b.reach(q.x, q.y + 0.02 * Math.sin(t * 60), 0.12);
      }
      if (phase === "tight" && torque.tick(dt) === "crushed") tight("crushed");
    }
  };
  function opened() {
    drag = false;
    b.rest();
    b.hold("none");
    const f = frame.position;
    run.parts = [2, 4];
    phase = "set";
    score -= clamp3(mess * 0.35, 0, 0.4);
    if (mess > 0.55) faults.push("ragged");
    frame.visible = false;
    trail.visible = false;
    inside.position.set(f.x, f.y, 0.03);
    inside.visible = true;
    b.sfx("pop");
    b.burst(f.x, f.y, "dust", 18);
    const chunk = b.add(model((k) => k.box(15986402, 0, 0, 0, W, H, 0.1, { r: 0.02 })), f.x, f.y, 0.1);
    b.tween(0.7, (k) => {
      chunk.position.y = f.y - k * k * 6;
      chunk.position.z = 0.1 + k * 1.4;
      chunk.rotation.x = k * 2;
    });
    b.pop(mess < 0.2 ? "Clean cut!" : mess < 0.55 ? "Good. The cover plate forgives a lot." : "A raccoon could have done that.", mess < 0.55, { x: 0, y: 2.4 });
    old.visible = true;
    run.hint = "Push the new box in";
  }
  function tight(r) {
    if (r === "loose") {
      b.pop("Still loose. Hold a little longer.", false);
      return;
    }
    mark.put(null);
    phase = "set";
    if (r === "crushed") {
      score -= 0.15;
      b.pop("Crunch. Easy, champ.", false);
      b.sfx("bad");
    } else {
      b.pop("Snug.", true);
      b.sfx("great");
    }
    run.parts = [4, 4];
    b.rest();
    b.after(0.7, () => {
      run.over = { score: clamp3(score, 0.1, 1), faults };
    });
    phase = "done";
  }
  return run;
};
var pull = (b, s) => {
  const n = s.n ?? 3, jacket = { 14: 15855592, 12: 15909424, 10: 15695661, 8: 2763825 }[s.wire ?? 12], gap = 3.4 / (n + 0.4), xs = Array.from({ length: n }, (_, i2) => -1.75 + gap * (i2 + 0.55)), depth = 3.1;
  b.backdrop(false);
  b.frame(4.4, 5.6, 0, 0.35);
  b.add(model((k) => {
    k.box(5982780, 0, 0, -0.5, 60, 30, 0.2, { r: 0 });
    k.box(tone.drywall, 0, -depth / 2 - 0.28, -0.1, 60, 0.42, 0.5, { r: 0 });
    k.box(13021322, 0, depth / 2 + 0.2, -0.1, 60, 0.3, 0.5, { r: 0 });
    k.box(tone.pink, 0, 0.1, -0.36, 60, depth - 0.1, 0.14, { r: 0.06 });
    for (const x of [...xs, ...Array.from({ length: 8 }, (_, i2) => [xs[0] - gap * (i2 + 1.4), xs[n - 1] + gap * (i2 + 1.4)]).flat()]) {
      k.box(tone.stud, x, 0, 0, 0.62, depth, 0.5, { r: 0.03 });
      for (let i2 = 0; i2 < 5; i2++) k.box(13081184, x - 0.22 + i2 * 0.11, 0, 0.252, 0.018, depth * 0.96, 4e-3, { r: 0 });
    }
  }));
  b.add(lettering("ROOM SIDE", 1.4, 0.26, { fg: "#1b1d21" }), 0, -depth / 2 - 0.28, 0.2);
  const zone = new Mesh(new PlaneGeometry(0.7, 0.86), glow2(blue3, 0.3));
  zone.renderOrder = 6;
  zone.position.z = 0.27;
  b.root.add(zone);
  const bit = new Mesh(new CircleGeometry(0.17, 24), glow2(16777215, 0.9));
  bit.renderOrder = 7;
  b.root.add(bit);
  const holes = [], faults = [];
  let i = 0, score = 1, phase = "drill", scrape = 0, t0 = 0, bore = -1, aim = 0, pushing = false, whirr = 0, pile = null;
  b.hold("drill");
  const N = 26, rope = Array.from({ length: N }, () => ({ x: -2.6, y: -0.1, px: -2.6, py: -0.1 }));
  const cable = new Mesh(new BufferGeometry(), new MeshStandardMaterial({ color: jacket, roughness: 0.5 }));
  cable.castShadow = true;
  b.root.add(cable);
  const tail = ["black", "white", "bare"].map((h2) => new Wire(h2, 0.035, 0.05));
  tail.forEach((w) => b.root.add(w.group));
  let head = { x: -2.15, y: -0.1 }, drag = false, gate = 0, last = { x: 0, y: 0 };
  const goal = { x: 1.92, y: 0 }, ruler = new Group();
  ruler.add(model((k) => {
    k.box(tone.cream, 0, 0, 0, 0.5, 2.6, 0.06, { r: 0.02 });
    for (let q = 0; q <= 9; q++) k.box(tone.black, -0.14 + (q % 3 ? 0 : -0.02), -1.15 + q * 0.255, 0.035, q % 3 ? 0.14 : 0.22, 0.018, 0.01, { r: 0 });
  }));
  const six = lettering("6 in", 0.5, 0.24, { fg: "#fff", bg: "#2b7fbd", radius: 0.3 });
  six.position.set(0.02, -1.15 + 6 * 0.255, 0.06);
  ruler.add(six);
  b.add(ruler, 1.86, 2.5, 0.4);
  ruler.visible = false;
  const mark = ring(b, 0.22, blue3);
  const geo = () => {
    const pts = rope.filter((_, k) => k % 2 === 0 || k === N - 1).map((p) => v(p.x, p.y, 0.3));
    cable.geometry.dispose();
    cable.geometry = new TubeGeometry(new CatmullRomCurve3(pts), 52, 0.085, 8);
    const a = rope[N - 1], c = rope[N - 3], l = Math.hypot(a.x - c.x, a.y - c.y) || 1, dx = (a.x - c.x) / l, dy = (a.y - c.y) / l;
    tail.forEach((w, q) => w.set([v(a.x, a.y, 0.3), v(a.x + dx * 0.18 - dy * (q - 1) * 0.07, a.y + dy * 0.18 + dx * (q - 1) * 0.07, 0.34), v(a.x + dx * 0.4 - dy * (q - 1) * 0.17, a.y + dy * 0.4 + dx * (q - 1) * 0.17, 0.36)], 0.1));
  };
  const run = {
    hint: "Press when the drill lines up with the middle of the stud, and hold",
    parts: [0, n + 1],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      if (phase === "drill") return { from: { x: xs[i], y: 0 }, hold: 1 };
      if (phase === "plate") return { from: { x: xs[i], y: holes[i]?.y ?? 0 } };
      return { from: head, via: [...holes.slice(gate), goal, { x: 1.62, y: 1 }, { x: 1.5, y: 2.62 }], slow: true };
    },
    down(p) {
      if (phase === "drill") {
        if (bore <= 0) {
          bore = 0;
          aim = bit.position.y;
          pile = b.add(model((k) => k.ball(14727288, 0, 0, 0, 0.5, { sy: 0.42, sz: 0.5 })), xs[i], -depth / 2 - 0.02, 0.16);
          pile.scale.setScalar(0.01);
        }
        pushing = true;
        whirr = 0;
      } else if (phase === "plate") {
        if (!near(p, holes[i], 1.1)) return;
        const y = holes[i].y;
        b.add(model((k) => k.box(tone.steel, 0, 0, 0, 0.66, 0.62, 0.05, { f: "metal", r: 0.02 })), xs[i], y > 0 ? depth / 2 + 0.02 : -depth / 2 - 0.04, 0.28);
        b.sfx("hammer");
        b.shake = 0.5;
        b.pop("Nail plate. Problem solved.", true);
        phase = "drill";
        run.hint = "Press when it lines up, and hold";
        next();
      } else {
        drag = near(p, head, 0.75);
        last = p;
      }
    },
    move(p) {
      if (phase === "pull" && drag) last = p;
    },
    up() {
      if (pushing && bore < 1) run.hint = "Keep holding until it breaks through";
      pushing = false;
      if (phase !== "pull") return;
      drag = false;
      b.rest();
      if (ruler.visible) trim();
    },
    tick(dt, t) {
      mark.beat(t);
      t0 += dt;
      if (phase === "drill") {
        if (pushing && bore >= 0) {
          bore += dt / 0.92;
          aim += (Math.sin(t * 31) * 0.5 + Math.sin(t * 13) * 0.6) * dt * 0.55;
          whirr -= dt;
          b.shake = Math.max(b.shake, 0.16 + 0.26 * bore);
          if (whirr <= 0) {
            whirr = 0.24;
            b.sfx("drill", 0.92 + 0.42 * bore);
          }
          if (Math.random() < dt * 38) b.burst(xs[i] + (Math.random() - 0.5) * 0.2, aim, "wood", 2);
          if (pile) pile.scale.setScalar(0.25 + 0.75 * bore);
          if (bore >= 1) through();
        } else if (bore <= 0) aim = 1.18 * Math.sin(t0 * (1.7 + i * 0.22));
        if (phase === "drill") {
          zone.position.x = bit.position.x = xs[i];
          bit.position.y = aim;
          bit.position.z = 0.29;
          bit.scale.setScalar(1 + 0.18 * Math.max(0, bore));
          zone.visible = bit.visible = true;
          b.reach(xs[i] + (pushing ? 0.03 * Math.sin(t * 67) : 0), aim, pushing ? 0.66 - 0.42 * Math.max(0, bore) : 0.75);
        }
      }
      if (phase !== "drill") zone.visible = bit.visible = false;
      if (phase === "pull") {
        if (drag) {
          const dx = last.x - head.x, dy = last.y - head.y, d = Math.hypot(dx, dy), max = dt * 4.6;
          if (d > 1.5) {
            drag = false;
            b.pop("Whoa. Pull smooth, not fast.", false, head);
            b.sfx("zip", 0.7);
            scrape++;
            score -= 0.06;
            if (scrape > 2 && !faults.includes("snag")) faults.push("snag");
          } else {
            let nx = head.x + (d > max ? dx / d * max : dx), ny = head.y + (d > max ? dy / d * max : dy);
            for (let q = 0; q < n; q++) {
              const e = xs[q];
              if (head.x < e - 0.32 !== nx < e - 0.32 || Math.abs(nx - e) < 0.33) {
                if (Math.abs(ny - holes[q].y) > 0.15) {
                  if (Math.abs(head.x - e) >= 0.32) nx = head.x < e ? Math.min(nx, e - 0.33) : Math.max(nx, e + 0.33);
                  else ny = clamp3(ny, holes[q].y - 0.12, holes[q].y + 0.12);
                } else if (gate === q && nx > e) {
                  gate++;
                  run.parts = [n, n + 1];
                  b.sfx("slide", 1 + q * 0.08);
                }
              }
            }
            ny = clamp3(ny, -depth / 2 + 0.1, nx > 1.4 ? 3.1 : depth / 2 - 0.1);
            if (Math.hypot(nx - head.x, ny - head.y) > 0.02 && Math.random() < 0.06) b.sfx("slide");
            head = { x: clamp3(nx, -2.2, 2), y: ny };
            b.reach(head.x + 0.1, head.y, 0.6);
          }
        }
        if (gate >= n && head.x > 1.35 && !ruler.visible) {
          ruler.visible = true;
          run.hint = "Pull out at least 6 inches, then let go";
        }
        mark.put(gate < n ? holes[gate] : null);
        const a = rope[N - 1];
        a.x = head.x;
        a.y = head.y;
        for (let k = 1; k < N - 1; k++) {
          const p = rope[k], vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9;
          p.px = p.x;
          p.py = p.y;
          p.x += vx;
          p.y += vy - dt * dt * 3;
        }
        const seg = Math.max(0.16, (Math.hypot(head.x + 2.6, 0) + Math.max(0, head.y - 0.8) * 1 + 0.25) / (N - 1));
        for (let r = 0; r < 10; r++) {
          for (let k = 0; k < N - 1; k++) {
            const p = rope[k], q = rope[k + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1e-4, m = (d - seg) / d * 0.5;
            if (k) {
              p.x += dx * m;
              p.y += dy * m;
            }
            if (k < N - 2) {
              q.x -= dx * m;
              q.y -= dy * m;
            }
          }
          for (let k = 1; k < N - 1; k++) for (let q = 0; q < gate; q++) if (Math.abs(rope[k].x - xs[q]) < 0.34) rope[k].y = clamp3(rope[k].y, holes[q].y - 0.1, holes[q].y + 0.1);
        }
        geo();
      }
    }
  };
  function through() {
    const y = aim, d = Math.abs(y);
    holes[i] = { x: xs[i], y };
    pushing = false;
    bore = -1;
    pile = null;
    b.sfx("pop");
    b.sfx("thud", 1.3);
    b.burst(xs[i], y, "wood", 16);
    b.shake = 0.75;
    b.add(new Mesh(new CircleGeometry(0.19, 24), new MeshBasicMaterial({ color: 2759698 })), xs[i], y, 0.265);
    if (d > 0.43) {
      score -= 0.05;
      phase = "plate";
      run.hint = "Too close to the edge. Tap to nail on a steel plate.";
      b.pop("A drywall screw would find that cable.", false, { x: xs[i], y: y + 0.6 });
    } else {
      b.pop(d < 0.14 ? "Dead center!" : "Good hole.", true, { x: xs[i], y: y + 0.55 });
      next();
    }
  }
  const inches = () => (head.y - (-1.15 + 2.5)) / 0.255;
  function next() {
    i++;
    bore = -1;
    run.parts = [Math.min(i, n), n + 1];
    if (phase === "drill" && i < n) run.hint = "Press when it lines up, and hold";
    if (i >= n) {
      phase = "pull";
      b.hold("none");
      run.hint = "Drag the cable through the holes";
      geo();
    }
  }
  function trim() {
    const q = inches();
    if (q < 0.5) return;
    const ok = q >= 5.6;
    phase = "done";
    b.sfx("snap");
    b.pop(ok ? q > 9.4 ? "Generous. The next electrician thanks you." : "Six inches. The next electrician thanks you." : "That\u2019s " + Math.max(1, Math.round(q)) + " inches. Somebody\u2019s going to be sad later.", ok, { x: 0, y: 2.2 });
    if (!ok) {
      score -= 0.25;
      faults.push("short");
    }
    run.parts = [n + 1, n + 1];
    mark.put(null);
    b.after(1, () => {
      run.over = { score: clamp3(score, 0.1, 1), faults };
    });
  }
  cable.visible = true;
  geo();
  return run;
};
var strip = (b, s) => {
  b.frame(4.3, 5.9, 0.05, 0.05);
  const awg = s.wire === 8 ? 10 : s.wire ?? 12, tl = stripper();
  b.add(tl.group, 0.15, -0.35, 0.35);
  tl.group.scale.setScalar(1.05);
  const hues = ["black", "white"];
  let n = 0, phase = "pick", drag = false, score = 1, at = { x: -1.2, y: 2.5 }, len = 0, off = 0;
  const faults = [];
  let w = new Wire(hues[0], 0.1, 0);
  b.root.add(w.group);
  const slug = new Mesh(new CylinderGeometry(0.105, 0.105, 1, 14).translate(0, -0.5, 0), new MeshStandardMaterial({ color: insulation.black, roughness: 0.5 }));
  b.root.add(slug);
  slug.visible = false;
  const gauge = new Group();
  gauge.add(model((k) => {
    k.box(tone.cream, 0, -0.6, 0, 0.36, 1.7, 0.05, { r: 0.03 });
    for (let i = 0; i < 6; i++) k.box(tone.black, -0.1, -i * 0.22 - 0.05, 0.03, i % 3 ? 0.1 : 0.18, 0.018, 0.01, { r: 0 });
    k.box(blue3, 0, -0.72, 0.03, 0.36, 0.26, 0.012, { r: 0 });
  }));
  gauge.visible = false;
  b.root.add(gauge);
  const tag = lettering(awg + " AWG", 1.3, 0.42, { fg: "#fff", bg: "#1b1d21", radius: 0.25 });
  b.add(tag, 0.35, 2.35, 0.2);
  const mark = ring(b, 0.24, blue3);
  const slot = () => {
    const q = tl.notches.find((x) => x.awg === awg);
    return { x: 0.15 + q.x * 1.05, y: -0.35 };
  };
  const draw = (end, bare = 0) => w.set([v(-1.3, 4.2, 0.3), v(-1 + end.x * 0.3, 3, 0.4), v(end.x, end.y + 1, 0.4), v(end.x, end.y, 0.4)], bare);
  const open = (k) => {
    tl.jaw.position.y = 0.34 * k;
    tl.jaw.rotation.z = 0.12 * k;
  };
  open(1);
  const good = 0.72;
  const run = {
    hint: "Put the wire in the notch that matches its size",
    parts: [0, 2],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      if (phase === "pick") return { from: at, to: slot() };
      if (phase === "slide") return { from: { x: slot().x, y: slot().y - len }, to: { x: slot().x, y: slot().y - good - 0.02 }, slow: true };
      return { from: { x: slot().x, y: slot().y - len }, to: { x: slot().x, y: slot().y - len - 1.6 } };
    },
    down(p) {
      if (phase === "pick") drag = near(p, { x: at.x, y: at.y + 0.3 }, 0.95);
      else drag = near(p, { x: slot().x, y: slot().y - len }, 1.2);
      off = p.y;
    },
    move(p) {
      if (!drag) return;
      if (phase === "pick") {
        at = { x: p.x, y: p.y + 0.1 };
        b.reach(p.x + 0.1, p.y + 0.3, 0.7);
      } else if (phase === "slide") {
        len = clamp3(slot().y - p.y, 0.12, 1.5);
        b.reach(slot().x + 0.15, slot().y + 1.1, 0.7);
        if (Math.random() < 0.1) b.sfx("slide");
      } else if (off - p.y > 0.42) yank();
    },
    up() {
      if (!drag) return;
      drag = false;
      b.rest();
      if (phase === "pick") {
        const q = tl.notches.map((x) => ({ ...x, d: Math.hypot(at.x - (0.15 + x.x * 1.05), at.y + 0.35) })).sort((x, y) => x.d - y.d)[0];
        if (q.d > 0.55) return;
        if (q.awg === awg) {
          phase = "slide";
          len = 0.2;
          gauge.visible = true;
          gauge.position.set(slot().x + 0.42, slot().y, 0.55);
          run.hint = "Slide it to the blue mark, then let go";
          b.sfx("click");
        } else {
          score -= 0.12;
          b.sfx("bad");
          b.pop(q.awg > awg ? "Too tight. That nicks the copper." : "Too big. It just chews on it.", false, slot());
          if (q.awg > awg && score < 0.75 && !faults.includes("nick")) faults.push("nick");
          at = { x: -1.2, y: 2.5 };
        }
      } else if (phase === "slide") {
        const d = Math.abs(len - good);
        if (d > 0.26) {
          b.pop(len < good ? "Too short to reach the screw" : "Too much bare copper", false, slot());
          b.sfx("bad");
          score -= 0.05;
          return;
        }
        if (d > 0.1) score -= 0.04;
        phase = "pull";
        b.tween(0.12, (k) => open(1 - k));
        b.sfx("snap");
        run.hint = "Swipe down to pull it off";
      }
    },
    tick(dt, t) {
      mark.beat(t);
      mark.put(phase === "pick" ? slot() : null);
      if (phase === "pick") {
        if (!drag) at = { x: lerp2(at.x, -1.2, dt), y: lerp2(at.y, 2.5, dt) };
        draw(at);
      } else draw({ x: slot().x, y: slot().y - len });
    }
  };
  function yank() {
    drag = false;
    b.rest();
    b.sfx("zip");
    const x = slot().x, y = slot().y;
    slug.material.color.setHex(insulation[hues[n]]);
    slug.visible = true;
    slug.scale.y = len;
    const L = len;
    b.tween(0.5, (k) => {
      slug.position.set(x + k * 1.2, y - k * 3.4, 0.42 + k);
      slug.rotation.z = k * 4;
    });
    draw({ x, y: y - L }, L);
    phase = "done";
    gauge.visible = false;
    b.pop(pick2(["Zip!", "So satisfying.", "Clean copper.", "Like peeling a banana."]), true, { x, y: y - 1.4 });
    n++;
    run.parts = [n, 2];
    const tk = run.tick;
    run.tick = () => {
    };
    b.after(0.55, () => {
      open(1);
      slug.visible = false;
      if (n >= hues.length) {
        run.over = { score: clamp3(score, 0.1, 1), faults };
        return;
      }
      w.group.removeFromParent();
      w = new Wire(hues[n], 0.1, 0);
      b.root.add(w.group);
      at = { x: -1.2, y: 2.5 };
      len = 0;
      phase = "pick";
      run.hint = "Now the " + hueName[hues[n]] + " one";
      run.tick = tk;
    });
  }
  return run;
};
var plans = {
  gfci: { ends: [["black", { x: 1.55, y: 2.35 }], ["white", { x: -1.55, y: 2.35 }], ["bare", { x: -0.55, y: 2.75 }]], ok: { black: ["line-hot"], white: ["line-neutral"], bare: ["ground"] }, say: "Black to brass. White to silver. Bare to green. Power comes in on LINE." },
  dryer: { ends: [["black", { x: -1.45, y: 2.75 }], ["red", { x: 1.45, y: 2.75 }], ["white", { x: -0.5, y: 3 }], ["bare", { x: 0.5, y: 3 }]], ok: { black: ["x", "y"], red: ["x", "y"], white: ["neutral"], bare: ["ground"] }, say: "Two hots on the sides. White on neutral. Bare on ground." },
  ev: { ends: [["black", { x: -1.2, y: 2.8 }], ["red", { x: 0, y: 2.95 }], ["green", { x: 1.2, y: 2.8 }]], ok: { black: ["L1", "L2"], red: ["L1", "L2"], green: ["G"] }, say: "Two hots on L1 and L2. Green on G. No neutral here." }
};
function judge(kind, on) {
  const plan = plans[kind];
  if (Object.keys(plan.ok).every((h2) => plan.ok[h2].includes(on[h2]))) return "ok";
  const hot = (id = "") => id.endsWith("hot") || id === "x" || id === "y" || id === "L1" || id === "L2", gnd = (id = "") => id === "ground" || id === "G";
  if (hot(on.bare) || hot(on.green) || gnd(on.black) || gnd(on.red)) return "short";
  if (kind === "gfci" && on.black === "load-hot" && on.white === "load-neutral" && gnd(on.bare)) return "load";
  if (hot(on.white) || on.black?.endsWith("neutral") || on.red?.endsWith("neutral")) return "reversed";
  return "open";
}
var wiring = (b, s, e) => {
  const kind = s.device === "dryer" || s.device === "ev" ? s.device : "gfci", plan = plans[kind], d = device(kind), Y = -0.75, r = kind === "gfci" ? 0.062 : 0.085;
  b.frame(...kind === "gfci" ? [4, 5.7, 0, 0.35] : kind === "ev" ? [4, 5.9, 0, 0.45] : [4.2, 6.3, 0, 0.2]);
  b.add(model((k) => {
    k.box(2377839, 0, Y, -0.5, kind === "gfci" ? 1.9 : 3.6, kind === "gfci" ? 3 : 3.5, 0.5, { r: 0.08 });
  }));
  b.add(d.group, 0, Y, 0.12);
  const ends = plan.ends.map(([h2, p], i) => loose(b, h2, v(-0.3 + i * 0.3, 4.4, 0.1), v(p.x, p.y, 0.7), r)), torque = new Torque(b, e.driver), tight = {};
  const pos = (q) => ({ x: q.x, y: q.y + Y }), mark = ring(b, 0.27, blue3);
  let held = null, busy = null, score = 1, idle = 0, lastK = {};
  const faults = [];
  const goodScrew = (x) => d.screws.find((q) => plan.ok[x.hue]?.includes(q.id) && !ends.some((o) => o !== x && o.spot === q.id));
  const done = () => {
    const on = Object.fromEntries(ends.map((x) => [x.hue, x.spot ?? ""]));
    const w = judge(kind, on);
    if (d.screws.some((q) => ends.some((x) => x.spot === q.id) && !tight[q.id])) faults.push("loose");
    run.button = null;
    b.sfx("good");
    b.after(0.45, () => {
      run.over = { score: clamp3(score - (faults.length ? 0.25 : 0), 0.1, 1), faults, wiring: w };
    });
    phase = "done";
  };
  let phase = "land";
  const run = {
    hint: plan.say,
    parts: [0, ends.length * 2],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      const x = ends.find((q2) => !q2.spot);
      if (x) {
        const q2 = goodScrew(x);
        return { from: { x: x.at.x, y: x.at.y }, to: pos(q2) };
      }
      const q = d.screws.find((z) => ends.some((k) => k.spot === z.id) && !tight[z.id]);
      return q ? { from: pos(q), hold: 0.7 } : null;
    },
    down(p) {
      if (phase === "done") return;
      idle = 0;
      const x = [...ends].filter((q2) => !q2.spot || !tight[q2.spot] && phase === "land").sort((a, c) => Math.hypot(a.at.x - p.x, a.at.y - p.y) - Math.hypot(c.at.x - p.x, c.at.y - p.y))[0];
      const q = d.screws.find((z) => near(p, pos(z), 0.42) && ends.some((k) => k.spot === z.id));
      if (q && !tight[q.id] && !ends.some((k) => !k.spot && near(k.at, p, 0.4))) {
        busy = q;
        b.hold("driver");
        torque.begin(pos(q), lastK[q.id] ?? 0);
        run.hint = "Hold to tighten. Let go in the blue.";
        return;
      }
      if (x && near(p, x.at, 0.62)) {
        held = x;
        x.spot = null;
        b.hold("none");
      }
    },
    move(p) {
      if (!held) return;
      held.at.set(p.x, p.y + 0.18, 0.75);
      b.reach(p.x + 0.05, p.y + 0.12, 1);
    },
    up(p) {
      if (busy) {
        const k = torque.k, r2 = torque.end();
        lastK[busy.id] = k;
        if (r2) seat(r2);
        return;
      }
      if (!held) return;
      const x = held;
      held = null;
      b.rest();
      const q = d.screws.filter((z) => !ends.some((k) => k.spot === z.id)).map((z) => ({ z, d: Math.hypot(pos(z).x - x.at.x, pos(z).y - x.at.y) })).sort((a, c) => a.d - c.d)[0];
      if (q && q.d < 0.48) {
        x.spot = q.z.id;
        b.sfx("click");
        x.at.set(pos(q.z).x, pos(q.z).y, 0.24);
        if (ends.every((k) => k.spot)) {
          phase = "tight";
          run.hint = "Hold each screw to tighten. Let go in the blue.";
          run.button = { label: "Done", press: done };
        } else if (ends.length > 3 || run.parts[0] < 1) run.hint = plan.say;
      }
      run.parts = [ends.filter((k) => k.spot).length + Object.values(tight).filter(Boolean).length, ends.length * 2];
      void p;
    },
    tick(dt, t) {
      idle += dt;
      mark.beat(t);
      ends.forEach((x2) => {
        if (!x2.spot && x2 !== held) spring(x2, x2.home, dt);
      });
      if (busy) {
        busy.mesh.rotation.z = -torque.k * 14;
        if (torque.tick(dt) === "crushed") seat("crushed");
      }
      const x = ends.find((q) => !q.spot), show = e.tala || idle > 5;
      mark.put(show && !held && !busy ? x ? { x: x.at.x, y: x.at.y } : null : held && show ? pos(goodScrew(held) ?? d.screws[0]) : null);
    }
  };
  function seat(r2) {
    const q = busy;
    busy = null;
    b.rest();
    if (r2 === "loose") {
      b.pop("Loose. Give it more.", false, pos(q));
      b.sfx("tick");
      return;
    }
    tight[q.id] = true;
    lastK[q.id] = 0;
    if (r2 === "crushed") {
      score -= 0.12;
      b.pop("SNAP. New screw. Easy this time.", false, pos(q));
      b.sfx("snap");
      b.burst(pos(q).x, pos(q).y, "spark", 8);
    } else {
      b.sfx("good");
      b.burst(pos(q).x, pos(q).y, "spark", 4);
      b.pop(pick2(["Tight.", "Perfect.", "Torqued."]), true, pos(q));
    }
    run.parts = [ends.filter((k) => k.spot).length + Object.values(tight).filter(Boolean).length, ends.length * 2];
    if (ends.every((k) => k.spot && tight[k.spot])) done();
  }
  return run;
};
var fights = ["It was in there a second ago.", "This box was bigger at the store.", "The wires have formed a union.", "Every electrician knows this dance.", "Say something nice to it.", "Copper has a memory. It remembers being out here.", "You\u2019re negotiating with a spring.", "Somebody designed this. On purpose."];
var tuck = (b, s, e) => {
  b.frame(4.3, 5.6, 0, 0.1);
  const S = 1.02, quips = shuffle([...fights]);
  b.add(model((k) => {
    for (const x of [-1, 1]) k.box(5080770, x * 1.02, 0, -0.12, 0.13, 3.5, 0.5, { r: 0.04 });
    for (const y of [-1, 1]) k.box(5080770, 0, y * 1.7, -0.12, 2.17, 0.13, 0.5, { r: 0.04 });
    k.box(1716037, 0, 0, -0.34, 2, 3.4, 0.05, { r: 0 });
    for (const y of [-1, 1]) k.rod(2377839, 0, y * 1.58, 0.1, 0.12, 0.12, { rx: half5 });
  }));
  b.backdrop(true, -0.1);
  const d = device("gfci"), body = new Group();
  d.group.scale.setScalar(S);
  body.add(d.group);
  b.add(body);
  d.screws.forEach((q) => {
    q.mesh.position.z = -0.05;
  });
  const folds = [["black", 1, 0.92], ["white", -1, 0.7], ["bare", -1, -0.95], ["black", 1, -0.66]].map(([h2, x, y], i) => {
    const w = new Wire(h2, 0.068, 0);
    b.root.add(w.group);
    return { w, x, y, out: 1, vel: 0, goal: 1, wob: i * 1.7 };
  });
  const knee = (f) => ({ x: f.x * (0.42 + 1.32 * f.out), y: f.y * (1 + 0.06 * f.out) });
  const mark = ring(b, 0.34, blue3), bolts = [1, -1].map((y) => {
    const m = screw("silver", 0.15);
    b.add(m, 0, y * 1.4 * S, 0.9);
    return { y: y * 1.4 * S, m, turn: 0 };
  });
  let phase = "fold", depth = 0, pushing = false, pinch = 0, score = 1, said = 0, grind = 0, n = 0, from = null;
  const faults = [], stops = [0.26, 0.52, 0.78], turns = e.driver ? 1 : 1.75;
  const ruck = () => folds.filter((f) => f.goal > 0.5), z = () => 0.16 + 1.15 * (1 - depth);
  const run = {
    hint: "Tap each wire to fold it into the box",
    parts: [0, 7],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      const f = folds.find((q) => q.goal > 0.5);
      if ((phase === "fold" || phase === "push") && f) return { from: knee(f) };
      if (phase === "push") return { from: { x: 0, y: -0.1 }, hold: 0.45 };
      if (phase === "screws") {
        const q = bolts[n];
        return { from: { x: 0.5, y: q.y }, via: Array.from({ length: Math.ceil(turns * 12) + 3 }, (_, i) => ({ x: 0.5 * Math.cos((i + 1) * Math.PI / 6), y: q.y - 0.5 * Math.sin((i + 1) * Math.PI / 6) })), slow: true };
      }
      return null;
    },
    down(p) {
      if (phase === "fold" || phase === "push") {
        const f = ruck().sort((a, c) => Math.hypot(knee(a).x - p.x, knee(a).y - p.y) - Math.hypot(knee(c).x - p.x, knee(c).y - p.y))[0];
        if (f && near(p, knee(f), 0.8)) {
          f.goal = 0;
          f.vel -= 9;
          b.sfx("zip", 1 + Math.random() * 0.25);
          b.sfx("squeak", 1.25);
          b.reach(knee(f).x * 0.8, knee(f).y, 1);
          b.burst(knee(f).x, knee(f).y, "dust", 3);
          if (!ruck().length) {
            if (phase === "fold") {
              phase = "push";
              run.hint = "Now lean on it. Hold to push it in.";
              b.pop("All in. Quick, before they notice.", true, { x: 0, y: 2.2 });
              run.parts = [2, 7];
            } else run.hint = "Hold to push";
          }
          return;
        }
        if (phase === "push" && near(p, { x: 0, y: 0 }, 1.5)) {
          pushing = true;
          grind = 0;
          b.reach(0.25, -0.3, 1.3);
        } else if (phase === "fold") b.pop("Fold the wires in first", false, p);
      } else if (phase === "screws") from = Math.atan2(p.y - bolts[n].y, p.x);
    },
    move(p) {
      if (phase !== "screws" || from === null) return;
      const q = bolts[n], r = Math.hypot(p.x, p.y - q.y);
      if (r < 0.12) return;
      const a = Math.atan2(p.y - q.y, p.x), t = Math.atan2(Math.sin(from - a), Math.cos(from - a));
      from = a;
      if (Math.abs(t) > 1.4) return;
      const old = Math.floor(q.turn * 8);
      q.turn = Math.max(0, q.turn + t / (2 * Math.PI));
      q.m.rotation.z = -q.turn * 2 * Math.PI;
      q.m.position.z = 0.9 - 0.42 * Math.min(1, q.turn / turns);
      b.reach(0.1, q.y - 0.05, 0.7, 0, q.turn * 6);
      if (Math.floor(q.turn * 8) !== old) b.sfx("ratchet", 0.8 + 0.5 * q.turn / turns);
      if (q.turn >= turns) {
        b.sfx("good");
        b.burst(0, q.y, "spark", 5);
        n++;
        from = null;
        run.parts = [5 + n, 7];
        if (n === 2) cover();
        else run.hint = "And the bottom one";
      }
    },
    up() {
      pushing = false;
      from = null;
      if (phase !== "done") b.rest();
    },
    tick(dt, t) {
      const stuck = ruck().length > 0;
      if (phase === "push" && pushing) {
        if (!stuck) {
          depth += dt * 0.62;
          pinch = 0;
          grind -= dt;
          b.shake = Math.max(b.shake, 0.1 + 0.1 * depth);
          if (grind <= 0) {
            grind = 0.2;
            b.sfx("slide", 0.8 + depth * 0.5);
          }
          if (stops.length && depth >= stops[0]) {
            stops.shift();
            const many = stops.length ? 1 : 2;
            shuffle([...folds]).slice(0, many).forEach((f2) => {
              f2.goal = 1;
              f2.vel = 13;
            });
            depth -= 0.07;
            b.sfx("squeak", 0.62);
            b.sfx("pop", 0.8);
            b.shake = 0.7;
            run.parts = [5 - stops.length - (stops.length ? 0 : 1) + 0, 7];
            run.hint = many > 1 ? "Two at once! Tap them back in" : "It popped out! Let go and tap it back in";
            b.pop(quips[said++ % quips.length], false, { x: 0, y: 2.25 });
          }
          if (depth >= 1) {
            depth = 1;
            phase = "screws";
            pushing = false;
            b.rest();
            b.sfx("clunk");
            b.sfx("thud");
            b.shake = 1;
            b.pop(pick2(["It\u2019s in. Nobody breathe.", "Flush! Take a photo.", "In. You may cry a little."]), true, { x: 0, y: 2.25 });
            b.hold("driver");
            run.parts = [5, 7];
            run.hint = "Draw circles to turn the screw. Righty tighty.";
          }
        } else {
          pinch += dt * 0.95;
          b.shake = Math.max(b.shake, 0.35);
          if (pinch > 1) {
            pinch = 0;
            score -= 0.2;
            if (!faults.includes("pinched")) faults.push("pinched");
            ruck().forEach((f2) => {
              f2.goal = 0;
            });
            b.sfx("bad");
            b.sfx("snap");
            b.pop("CRUNCH. You pinched that one.", false);
          }
        }
      } else if (phase === "push" && depth > 0 && !stuck) depth = Math.max(0, depth - dt * 0.03);
      for (const f2 of folds) {
        f2.vel += ((f2.goal - f2.out) * 210 - f2.vel * (f2.goal ? 7 : 16)) * dt;
        f2.out = clamp3(f2.out + f2.vel * dt, -0.05, 1.5);
        f2.wob += dt * (4 + 3 * f2.out);
        const k = knee(f2), j = 0.05 * f2.out * Math.sin(f2.wob * 2.1), q = z();
        f2.w.set([v(f2.x * 0.62, f2.y * 1.15, -0.28), v(k.x + j, k.y + 0.3 * f2.out * Math.sign(f2.y) + j, 0.2 + q * 0.35), v(k.x + j * 1.5, k.y - 0.26 * f2.out * Math.sign(f2.y), 0.12 + q * 0.75), v(f2.x * 0.46, f2.y * 0.62, Math.max(-0.2, q - 0.22))]);
      }
      body.position.z += (z() - body.position.z) * (1 - Math.exp(-dt * 22));
      const w = (1 - depth) * (phase === "push" ? 1 : 0.6);
      body.rotation.set(0.05 * w * Math.sin(t * 2.3) + (pushing ? 0.03 * Math.sin(t * 41) : 0), 0.07 * w * Math.sin(t * 1.7), 0.045 * w * Math.sin(t * 1.3));
      bolts.forEach((q, i) => {
        q.m.visible = phase === "screws" && i <= n || phase === "done";
      });
      mark.beat(t);
      const f = ruck()[0];
      mark.put(phase === "screws" && n < 2 ? { x: 0, y: bolts[n].y } : f && f.out > 0.5 ? knee(f) : null, 1.7);
    }
  };
  function cover() {
    phase = "done";
    b.rest();
    b.hold("none");
    mark.put(null);
    const plate2 = model((k) => {
      for (const x of [-1, 1]) k.box(tone.white, x * 1.14, 0, 0, 0.44, 4, 0.1, { r: 0.05, f: "gloss" });
      for (const y of [-1, 1]) k.box(tone.white, 0, y * 1.72, 0, 2.2, 0.56, 0.1, { r: 0.05, f: "gloss" });
    });
    b.add(plate2, 4, 1.5, 1.6);
    b.tween(0.42, (k) => {
      plate2.position.set(4 * (1 - k), 1.5 * (1 - k), 1.6 - 1.05 * k);
      plate2.rotation.z = (1 - k) * 0.9;
    }, () => {
      b.sfx("snap");
      b.sfx("great");
      b.shake = 0.5;
      for (const y of [-1.2, 0, 1.2]) b.burst(0, y, "spark", 7);
      b.pop(faults.length ? "Looks great from here." : "Slots straight. Plate flush. Chef\u2019s kiss.", true, { x: 0, y: 2.35 });
    });
    run.parts = [7, 7];
    run.hint = "";
    b.after(1.5, () => {
      run.over = { score: clamp3(score, 0.1, 1), faults };
    });
  }
  void s;
  return run;
};
var splice = (b, s) => {
  b.frame(4.3, 4.7, 0, 0.15);
  const hues = ["black", "white", "bare"].slice(0, s.n ?? 2), burnt = (s.n ?? 2) === 2;
  b.add(model((k) => {
    k.rod(5595244, 0, 0, -0.42, 2.05, 0.6, { rx: half5 });
    k.rod(3818059, 0, 0, -0.12, 1.85, 0.05, { rx: half5 });
  }));
  const A = hues.map((h2, i2) => loose(b, h2, v(-2.4, 1.1 - i2 * 1.1, 0.1), v(-0.95, 1 - i2 * 1, 0.55), 0.085, 1.14)), order = shuffle(hues.map((_, i2) => i2)), B = hues.map((h2, i2) => loose(b, h2, v(2.4, 1.1 - order[i2] * 1.1, 0.1), v(0.95, 1 - order[i2] * 1, 0.55), 0.085, 1.14));
  let phase = "join", held = null, i = 0, turns = 0, cap = null, start = null, score = 1, cutK = 0;
  const tape = new Group();
  if (burnt) {
    phase = "cut";
    tape.add(model((k) => {
      k.ball(tone.pink, 0, 0, 0, 0.44, { sx: 1.5, sy: 0.95 });
      k.ball(3810848, 0.42, 0.05, 0.12, 0.2);
      k.ball(2759704, -0.3, -0.12, 0.2, 0.16);
      for (const a of [-0.3, 0, 0.3]) k.ring(14708127, a, 0, 0, 0.4, 0.045, { ry: half5 });
    }));
    b.add(tape, 0, 0.5, 0.55);
    b.hold("snips");
  }
  const mark = ring(b, 0.32, blue3);
  const line = new Mesh(new PlaneGeometry(0.05, 1.5), glow2(16777215, 0.9));
  line.visible = burnt;
  line.position.set(-0.95, 0.5, 0.9);
  b.root.add(line);
  const mate = () => B.find((x) => x.hue === hues[i]);
  const run = {
    hint: burnt ? "Cut the burnt splice off at both lines" : "Match the colors, then twist on a connector",
    parts: [0, hues.length + +burnt],
    over: null,
    focus: { x: 0, y: 0.2 },
    cue() {
      if (phase === "cut") return { from: { x: cutK ? 0.95 : -0.95, y: 0.5 } };
      if (phase === "join") return { from: { x: A[i].at.x, y: A[i].at.y }, to: { x: mate().at.x, y: mate().at.y } };
      return { from: { x: -0.5, y: joint().y - 0.2 }, to: { x: 0.8, y: joint().y - 0.2 } };
    },
    down(p) {
      if (phase === "cut") {
        const x = cutK ? 0.95 : -0.95;
        if (!near(p, { x, y: 0.5 }, 0.8)) return;
        b.reach(x, 0.5, 0.7);
        b.sfx("snap");
        b.burst(x, 0.5, "spark", 6);
        cutK++;
        if (cutK === 1) line.position.x = 0.95;
        else {
          line.visible = false;
          b.tween(0.8, (k) => {
            tape.position.set(k * 0.6, 0.5 - k * k * 6, 0.55 + k * 1.6);
            tape.rotation.z = k * 5;
          });
          b.pop("Goodbye, pink tape.", true, { x: 0, y: 1.6 });
          b.after(0.3, () => {
            phase = "join";
            b.hold("none");
            b.rest();
            run.parts = [1, hues.length + 1];
            run.hint = "Good copper only. Match the colors.";
          });
        }
      } else if (phase === "join") {
        const x = A.find((q) => !q.spot && near(p, q.at, 0.6));
        if (x) {
          held = x;
          i = hues.indexOf(x.hue);
        }
      } else start = p;
    },
    move(p) {
      if (held) {
        held.at.set(p.x, p.y + 0.12, 0.7);
        b.reach(p.x, p.y + 0.1, 1);
      }
      if (phase === "twist" && start && p.x - start.x > 0.62) {
        start = { x: p.x, y: p.y };
        twist();
      }
      if (phase === "twist" && start && p.x < start.x) start.x = p.x;
    },
    up() {
      start = null;
      if (!held) return;
      const x = held;
      held = null;
      b.rest();
      const hit = B.find((q) => !q.spot && near(q.at, x.at, 0.5));
      if (!hit) return;
      if (hit.hue !== x.hue) {
        b.pop(hueName[x.hue] + " to " + hueName[hit.hue] + "? That\u2019s how Larry got his nickname.", false, x.at);
        b.sfx("buzz");
        score -= 0.12;
        return;
      }
      x.spot = hit.spot = "joined";
      const y = hit.home.y, mx = 0;
      x.at.set(mx - 0.02, y + 0.02, 0.7);
      hit.at.set(mx + 0.02, y + 0.02, 0.7);
      for (const q of [x, hit]) {
        q.free = false;
        q.wire.set([q.root, v(q.root.x * 0.45, y - 0.5, 0.5), v(q === x ? -0.09 : 0.09, y - 0.35, 0.65), v(q === x ? -0.05 : 0.05, y + 0.18, 0.7)], 0.45);
      }
      cap = connector(pick2([tone.orange, tone.red, tone.blue]));
      b.add(cap, mx, y + 0.9, 0.7);
      b.tween(0.25, (k) => {
        cap.position.y = y + 0.9 - 0.86 * k;
      });
      b.sfx("click");
      phase = "twist";
      turns = 0;
      run.hint = "Swipe right to twist it on. Three good turns.";
    },
    tick(dt, t) {
      mark.beat(t);
      for (const q of A) if (!q.spot && q !== held) spring(q, q.home, dt);
      mark.put(phase === "cut" ? { x: cutK ? 0.95 : -0.95, y: 0.5 } : null);
    }
  };
  const joint = () => ({ x: 0, y: mate().home.y + 0.3 });
  function twist() {
    if (!cap) return;
    turns++;
    const from = cap.rotation.y, c = cap, y0 = c.position.y;
    b.tween(0.22, (k) => {
      c.rotation.y = from + k * 2.4;
      c.position.y = y0 - 0.05 * k;
    });
    b.sfx("ratchet", 0.9 + turns * 0.12);
    b.reach(0.25, joint().y + 0.1, 1.3);
    if (turns < 3) return;
    b.sfx("great");
    b.pop("Tug test. Solid.", true, joint());
    b.burst(0, joint().y, "spark", 5);
    phase = "join";
    cap = null;
    const n = A.filter((q) => q.spot).length;
    run.parts = [n + +burnt, hues.length + +burnt];
    b.after(0.3, () => b.rest());
    if (n >= hues.length) {
      phase = "done";
      b.after(0.8, () => {
        run.over = { score: clamp3(score, 0.1, 1), faults: [] };
      });
    } else {
      i = hues.findIndex((_, q) => !A[q].spot);
      run.hint = "Next pair";
    }
  }
  return run;
};
var land = (b, s, e) => {
  const amps = s.amps ?? 20, poles = s.poles ?? 1, wire = s.wire ?? 12;
  b.backdrop(true, -0.68);
  b.frame(4.3, 6.75, 0, 0.05);
  b.add(model((k) => {
    k.box(8226705, 0, 0.2, -0.5, 4.3, 6.2, 0.3, { r: 0.06 });
    k.box(tone.coal, 0, 0.75, -0.28, 1.5, 3.5, 0.12, { r: 0.04 });
    for (const x of [-0.22, 0.22]) k.box(tone.silver, x, 0.75, -0.18, 0.2, 3.4, 0.06, { f: "metal", r: 0.02 });
    k.box(tone.silver, -1.72, 0.75, -0.2, 0.28, 2.6, 0.24, { f: "metal", r: 0.04 });
    k.box(13207103, 1.72, 0.75, -0.2, 0.28, 2.6, 0.24, { f: "metal", r: 0.04 });
    for (let i = 0; i < 6; i++) {
      k.rod(tone.black, -1.72, -0.3 + i * 0.42, -0.06, 0.075, 0.06, { rx: half5 });
      k.rod(tone.black, 1.72, -0.3 + i * 0.42, -0.06, 0.075, 0.06, { rx: half5 });
    }
    k.box(tone.white, 0, -2.55, -0.2, 4, 1.35, 0.2, { r: 0.12 });
  }));
  b.add(lettering("NEUTRAL", 0.95, 0.24, { fg: "#1b1d21", bg: "#f7f5ef", radius: 0.3 }), -1.55, 2.35, 0.1);
  b.add(lettering("GROUND", 0.95, 0.24, { fg: "#fff", bg: "#3a9a5b", radius: 0.3 }), 1.55, 2.35, 0.1);
  for (const y of [2.05, -0.55]) {
    const p = breaker(pick2([15, 20]), 1);
    p.group.rotation.z = 0;
    throwTo(p, 1);
    b.add(p.group, 0, y, 0);
  }
  const slot = { x: 0, y: 0.75 }, opts = shuffle([...new Set([[amps, poles], [amps === 15 ? 20 : 15, 1], [amps === 30 ? 20 : 30, amps >= 30 ? 2 : 1], [amps >= 40 ? 60 : 40, 2]].map((x) => x.join("/")))]).slice(0, 4).map((x) => x.split("/").map(Number)).slice(0, 4);
  if (!opts.some((o) => o[0] === amps && o[1] === poles)) opts[0] = [amps, poles];
  const tray = opts.map(([a, p], i) => {
    const q = breaker(a, p);
    throwTo(q, 0);
    const x = (i - (opts.length - 1) / 2) * 1;
    b.add(q.group, x, -2.42, 0.25);
    q.group.scale.setScalar(0.66);
    const l = lettering(a + "A" + (p > 1 ? " 2-pole" : ""), 0.92, 0.24, { fg: "#1b1d21" });
    b.add(l, x, -3.02, 0);
    return { q, x, a, p, l };
  });
  const card = lettering((wire === 8 && amps === 50 ? "6" : wire) + " AWG copper" + (amps === 40 ? "\n32 A, all night" : ""), 2.2, 0.5, { fg: "#fff", bg: "#1b1d21", radius: 0.2, size: 0.7 });
  b.add(card, 0, 3.05, 0.2);
  const hot = poles === 2 ? [["black", "hot"], ["red", "hot2"]] : [["black", "hot"]], rest = amps === 40 ? [["green", "ground"]] : [...poles === 2 && amps !== 30 ? [] : [["white", "neutral"]], ["bare", "ground"]];
  let phase = "pick", drag = null, score = 1, set = null, ends = [], held = null, screwing = 0;
  const faults = [], torque = new Torque(b, e.driver, 0.4), mark = ring(b, 0.27, blue3);
  const spot = { hot: { x: -0.62, y: poles === 2 ? 1 : 0.75 }, hot2: { x: -0.62, y: 0.5 }, neutral: { x: -1.72, y: 0.54 }, ground: { x: 1.72, y: 0.54 } };
  const why = (a, p) => p !== poles ? poles === 2 ? "You need both hot legs. Two poles." : "That\u2019s a two-pole. This circuit has one hot." : a > amps ? a + " amps on this wire? The wire would be the fuse." : "It would trip all day long.";
  const lugs = () => [spot.hot, ...poles === 2 ? [spot.hot2] : []];
  const run = {
    hint: "Pick the breaker that matches the wire",
    parts: [0, 3],
    over: null,
    focus: { x: 0, y: 0.3 },
    cue() {
      if (phase === "pick") {
        const q = tray.find((x) => x.a === amps && x.p === poles);
        return { from: { x: q.x, y: -2.42 }, to: slot };
      }
      if (phase === "wires") {
        const x = ends.find((q) => !q.spot);
        return x ? { from: { x: x.at.x, y: x.at.y }, to: spot[x.want] } : null;
      }
      return phase === "tight" ? { from: lugs()[screwing], hold: 0.7 } : null;
    },
    down(p) {
      if (phase === "pick") drag = tray.find((x) => near(p, { x: x.x, y: -2.42 }, 0.55)) ?? null;
      else if (phase === "wires") held = [...ends].filter((q) => !q.spot).sort((a, c) => Math.hypot(a.at.x - p.x, a.at.y - p.y) - Math.hypot(c.at.x - p.x, c.at.y - p.y)).find((q) => near(p, q.at, 0.65)) ?? null;
      else if (phase === "tight" && near(p, lugs()[screwing], 0.6)) torque.begin(lugs()[screwing]);
    },
    move(p) {
      if (drag) {
        drag.q.group.position.set(p.x, p.y + 0.25, 0.7);
        b.reach(p.x + 0.5, p.y, 1.1);
      }
      if (held) {
        held.at.set(p.x, p.y + 0.18, 0.75);
        b.reach(p.x + 0.05, p.y + 0.12, 1);
      }
    },
    up() {
      if (drag) {
        const q = drag;
        drag = null;
        b.rest();
        const g = q.q.group;
        if (near(g.position, slot, 0.8)) {
          if (q.a === amps && q.p === poles) {
            b.sfx("clunk");
            b.tween(0.16, (k) => {
              g.position.lerp(v(slot.x, slot.y, 0), k);
              g.scale.setScalar(lerp2(0.66, 1, k));
            });
            set = q.q;
            b.pop("A matched pair.", true, { x: 0, y: 1.7 });
            phase = "wires";
            run.parts = [1, 3];
            run.hint = "Hot to the breaker. " + (rest.some((r) => r[0] === "white") ? "White to neutral. " : "") + "Ground to ground.";
            tray.forEach((x) => {
              x.l.visible = false;
              if (x !== q) x.q.group.visible = false;
            });
            const all = [...hot, ...rest];
            ends = all.map(([h2, want], i) => Object.assign(loose(b, h2, v((i - (all.length - 1) / 2) * 0.35, -4.4, 0), v((i - (all.length - 1) / 2) * 1, -2, 0.6), wire <= 10 ? 0.085 : 0.062, 1.12), { want }));
            return;
          }
          score -= 0.18;
          b.sfx("buzz");
          b.pop(why(q.a, q.p), false, { x: 0, y: 1.9 });
        }
        b.tween(0.25, (k) => g.position.lerp(v(q.x, -2.42, 0.25), k));
      }
      if (held) {
        const x = held;
        held = null;
        b.rest();
        const at = Object.entries(spot).filter(([id]) => id !== "hot2" || poles === 2).map(([id, p]) => ({ id, d: Math.hypot(p.x - x.at.x, p.y - x.at.y) })).sort((a, c) => a.d - c.d)[0];
        if (at.d < 0.6) {
          const okay = x.want.startsWith("hot") ? at.id.startsWith("hot") && !ends.some((q) => q.spot === at.id) : at.id === x.want;
          if (okay) {
            x.spot = at.id;
            x.at.set(spot[at.id].x, spot[at.id].y, at.id.startsWith("hot") ? 0.3 : 0.05);
            b.sfx("click");
            if (ends.every((q) => q.spot)) {
              phase = "tight";
              run.parts = [2, 3];
              b.hold("driver");
              run.hint = "Torque it to the number on the label. Let go in the blue.";
            }
          } else {
            score -= 0.1;
            b.sfx("buzz");
            b.pop(at.id.startsWith("hot") ? "That one doesn\u2019t go on a breaker." : x.want.startsWith("hot") ? "Hot wire on a metal bar? No thank you." : "Wrong bar.", false, spot[at.id]);
          }
        }
      }
      if (phase === "tight") {
        const r = torque.end();
        if (r) seat(r);
      }
    },
    tick(dt, t) {
      mark.beat(t);
      for (const x of ends) if (!x.spot && x !== held) spring(x, x.home, dt);
      if (phase === "tight") {
        mark.put(torque.on ? null : lugs()[screwing]);
        if (torque.tick(dt) === "crushed") seat("crushed");
      } else mark.put(phase === "pick" && !drag ? null : drag ? slot : null);
    }
  };
  function seat(r) {
    const p = lugs()[screwing];
    if (r === "loose") {
      b.pop("Not there yet.", false, p);
      return;
    }
    if (r === "crushed") {
      score -= 0.12;
      b.sfx("snap");
      b.pop("Too tight. Start over on that one.", false, p);
      return;
    }
    b.sfx("good");
    b.pop("Click. Right on the number.", true, p);
    screwing++;
    if (screwing < lugs().length) return;
    phase = "done";
    run.parts = [3, 3];
    b.rest();
    mark.put(null);
    void set;
    b.after(0.7, () => {
      run.over = { score: clamp3(score, 0.1, 1), faults };
    });
  }
  return run;
};
var energize = (b, s, e) => {
  b.backdrop(true, -0.92);
  b.frame(3.8, 5.4, 0, 0.3);
  b.power = 0;
  b.add(model((k2) => {
    k2.box(7173760, 0, 0, -0.7, 4.6, 7, 0.4, { r: 0.08 });
    k2.box(tone.coal, 0, 0, -0.42, 2.6, 3.9, 0.2, { r: 0.1 });
  }));
  const label = lettering(s.circuit ?? "ON", 2, 0.5, { fg: "#1b1d21", bg: "#f7f5ef", radius: 0.15 });
  b.add(label, 0, 2.45, 0);
  b.add(lettering("ON", 0.7, 0.36, { fg: "#fff" }), 0, 1.42, 0);
  b.add(lettering("OFF", 0.7, 0.36, { fg: "#8b95a0" }), 0, -1.42, 0);
  const g = new Group();
  b.add(g, 0, 0, 0);
  g.add(model((k2) => {
    k2.box(2303531, 0, 0, -0.1, 1.5, 2.3, 0.6, { r: 0.12 });
    k2.box(3422271, 0, 0, 0.2, 0.9, 1.7, 0.14, { r: 0.08 });
  }));
  const handle = new Group();
  handle.add(model((k2) => {
    k2.box(tone.black, 0, 0, 0.3, 0.72, 0.5, 0.75, { r: 0.14, f: "gloss" });
    k2.box(tone.white, 0, 0, 0.69, 0.36, 0.09, 0.02, { r: 0.02 });
  }));
  g.add(handle);
  const L = lock();
  L.scale.setScalar(1.05);
  b.add(L, 0, -0.62, 1);
  const place = (k2) => {
    handle.position.y = lerp2(-0.5, 0.5, k2);
    handle.rotation.x = lerp2(0.45, -0.45, k2);
  };
  place(0);
  let phase = "unlock", drag = false, from = 0, k = 0, tries = 0;
  const mark = ring(b, 0.5, blue3);
  const run = {
    hint: "Your lock, your key. Take it off.",
    parts: [0, 2],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      return phase === "unlock" ? { from: { x: 0, y: -0.8 } } : { from: { x: 0, y: -0.5 }, to: { x: 0, y: 1.3 } };
    },
    down(p) {
      if (phase === "unlock") {
        if (!near(p, { x: 0, y: -0.8 }, 1.1)) return;
        b.hold("key");
        b.reach(0, -0.8, 1.2);
        b.sfx("click");
        b.after(0.3, () => {
          b.sfx("snap");
          b.tween(0.7, (q) => {
            L.position.set(q * 1, -0.62 - q * q * 5, 1 + q);
            L.rotation.z = -q * 2;
          });
          b.rest();
          b.hold("none");
          phase = "throw";
          run.parts = [1, 2];
          run.hint = "Say \u201Cclear!\u201D Then push it up.";
        });
        phase = "wait";
      } else if (phase === "throw") {
        drag = near(p, { x: 0, y: -0.4 }, 1.3);
        from = p.y;
      }
    },
    move(p) {
      if (!drag || phase !== "throw") return;
      k = clamp3((p.y - from) / 1.5, 0, 1);
      place(k < 0.75 ? k * 0.42 : k);
      b.reach(0.1, handle.position.y - 0.2, 1.4);
      if (k > 0.82) on();
    },
    up() {
      if (drag && phase === "throw") {
        drag = false;
        b.rest();
        b.tween(0.12, (q) => place(lerp2(handle.position.y + 0.5, 0, q)));
      }
    },
    tick(dt, t) {
      mark.beat(t);
      mark.put(phase === "unlock" ? { x: 0, y: -0.8 } : null);
    }
  };
  function on() {
    drag = false;
    phase = "done";
    b.rest();
    b.tween(0.07, (q) => place(lerp2(0.6, 1, q)));
    b.sfx("clunk", 0.8);
    b.shake = 0.8;
    tries++;
    const bad = e.wiring === "short" || e.wiring === "open";
    if (e.wiring === "short") {
      b.after(0.12, () => {
        b.sfx("boom");
        b.shake = 2.4;
        b.burst(0, 0.4, "spark", 40);
        b.burst(0, 0.8, "smoke", 14);
        b.tween(0.1, (q) => place(lerp2(1, 0.45, q)));
        b.pop("BANG. It tripped. That\u2019s the breaker saving your life.", false, { x: 0, y: 1.9 });
      });
    } else if (bad) b.after(0.2, () => {
      b.sfx("bad");
      b.pop("Nothing. A wire\u2019s in the wrong place.", false, { x: 0, y: 1.9 });
    });
    else b.after(0.1, () => {
      b.power = 1;
      b.sfx("hum");
      b.sfx("great");
      b.burst(0, 1, "confetti", 46);
      b.pop(pick2(["Let there be light!", "It\u2019s alive!", "Power to the people!"]), true, { x: 0, y: 2.2 });
    });
    run.parts = [2, 2];
    b.after(bad ? 2 : 1.5, () => {
      run.over = { score: 1, faults: [], trip: bad, wiring: e.wiring };
    });
  }
  return run;
};
var gfci = (b, s, e) => {
  b.frame(4.1, 5.1, 0, -0.35);
  const d = device("gfci"), Y = -0.1;
  b.add(model((k) => {
    k.box(tone.white, 0, Y, -0.02, 1.95, 3.2, 0.14, { r: 0.12, f: "gloss" });
  }));
  d.group.scale.setScalar(1.12);
  b.add(d.group, 0, Y, -0.02);
  d.screws.forEach((q) => {
    q.mesh.visible = false;
  });
  d.group.children.forEach((c) => {
    if (c.material && c !== d.test && c !== d.reset && Math.abs(c.position.x) > 0.8) c.visible = false;
  });
  const p = plugTester();
  b.add(p.group, 1.42, -2.2, 0.5);
  p.group.scale.setScalar(0.95);
  const wiringOf = e.wiring ?? "ok", seat = { x: 0, y: Y + 0.66 * 1.12 - 0.06 };
  const lamp = new Mesh(new CircleGeometry(0.05, 16), glow2(7069834));
  lamp.position.set(0.42, 0, 0.2);
  d.group.add(lamp);
  let phase = "plug", drag = false;
  const mark = ring(b, 0.34, blue3);
  const T0 = { x: 0, y: Y + 0.118 }, R0 = { x: 0, y: Y - 0.118 };
  const run = {
    hint: "Plug in the tester",
    parts: [0, 3],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      return phase === "plug" ? { from: { x: p.group.position.x, y: p.group.position.y }, to: seat } : { from: phase === "test" ? T0 : R0 };
    },
    down(q) {
      if (phase === "plug") {
        drag = near(q, p.group.position, 0.9);
        return;
      }
      if (phase === "test" && near(q, T0, 0.55)) {
        b.reach(T0.x, T0.y - 0.1, 0.7);
        press(d.test);
        b.sfx("click");
        b.after(0.35, () => b.rest());
        if (wiringOf === "load") {
          b.sfx("bad");
          b.pop("No click. LINE and LOAD are swapped. It isn\u2019t protecting anybody.", false, { x: 0, y: 2.4 });
          phase = "done";
          b.after(1.9, () => {
            run.over = { score: 0.6, faults: [], trip: true, wiring: "load" };
          });
          return;
        }
        p.show([0, 0, 0]);
        lamp.visible = false;
        b.sfx("snap");
        b.pop("Snap! It cut the power in a blink.", true, { x: 0, y: 2.4 });
        phase = "reset";
        run.parts = [2, 3];
        run.hint = "Press RESET to bring it back";
      } else if (phase === "reset" && near(q, R0, 0.55)) {
        b.reach(R0.x, R0.y - 0.1, 0.7);
        press(d.reset);
        b.sfx("clunk", 1.3);
        p.show([0, 1, 1]);
        lamp.visible = true;
        phase = "done";
        run.parts = [3, 3];
        b.sfx("great");
        b.burst(0, 1, "confetti", 30);
        b.pop("Works exactly like it should.", true, { x: 0, y: 2.4 });
        b.after(0.4, () => b.rest());
        b.after(1.4, () => {
          run.over = { score: 1, faults: [] };
        });
      }
    },
    move(q) {
      if (drag) {
        p.group.position.set(q.x, q.y + 0.15, 0.7);
        b.reach(q.x + 0.5, q.y - 0.4, 1.4);
      }
    },
    up() {
      if (!drag) return;
      drag = false;
      b.rest();
      if (!near(p.group.position, seat, 0.7)) return;
      b.tween(0.15, (k) => p.group.position.lerp(v(seat.x, seat.y + 0, 0.12), k));
      b.sfx("thud");
      p.group.position.y = seat.y;
      b.after(0.25, () => {
        if (wiringOf === "reversed") {
          p.show([1, 0, 1]);
          b.sfx("buzz");
          b.pop("Red light. Hot and neutral are reversed.", false, { x: 0, y: 2.4 });
          phase = "done";
          b.after(1.9, () => {
            run.over = { score: 0.6, faults: [], trip: true, wiring: "reversed" };
          });
          return;
        }
        p.show([0, 1, 1]);
        b.sfx("good");
        b.pop("Two ambers. Wired right.", true, { x: 0, y: 2.4 });
        p.group.position.set(1.42, -2, 0.4);
        b.tween(0.3, () => {
        });
        p.group.scale.setScalar(0.8);
        phase = "test";
        run.parts = [1, 3];
        run.hint = "Press TEST. It should trip.";
      });
    },
    tick(dt, t) {
      mark.beat(t);
      mark.put(phase === "plug" ? drag ? seat : null : phase === "test" ? T0 : phase === "reset" ? R0 : null, 0.7);
    }
  };
  const press = (m) => {
    const z = m.position.z;
    b.tween(0.16, (k) => {
      m.position.z = z - 0.05 * Math.sin(k * Math.PI);
    });
  };
  return run;
};
function lit(on, s1, s2) {
  const link = /* @__PURE__ */ new Map(), join = (a, b) => {
    if (!a || !b) return;
    (link.get(a) ?? link.set(a, []).get(a)).push(b);
    (link.get(b) ?? link.set(b, []).get(b)).push(a);
  };
  join("hot", on.feed);
  join("lamp", on.leg);
  join(on.t1a, on.t1b);
  join(on.t2a, on.t2b);
  join("1common", s1 ? "1a" : "1b");
  join("2common", s2 ? "2a" : "2b");
  const seen = /* @__PURE__ */ new Set(["hot"]), q = ["hot"];
  while (q.length) {
    const n = q.shift();
    if (n === "lamp") return true;
    for (const m of link.get(n) ?? []) if (!seen.has(m)) {
      seen.add(m);
      q.push(m);
    }
  }
  return false;
}
var threeway = (b, s, e) => {
  b.frame(4.5, 6.8, 0, 0.15);
  const A = threeWay(), B = threeWay(), X = 1.12, Y = -0.15;
  b.add(model((k) => {
    for (const x of [-X, X]) k.box(4872810, x, Y, -0.45, 1.75, 2.7, 0.5, { r: 0.08 });
    k.rod(4872810, 0, 3, -0.3, 0.55, 0.4, { rx: half5 });
  }));
  b.add(A.group, -X, Y, 0.1);
  b.add(B.group, X, Y, 0.1);
  b.add(lettering("DOWNSTAIRS", 1.5, 0.26, { fg: "#1b1d21" }), -X, -1.75, 0.1);
  b.add(lettering("UPSTAIRS", 1.5, 0.26, { fg: "#1b1d21" }), X, -1.75, 0.1);
  const lamp = bulb();
  b.add(lamp.group, 0, 3, 0.4);
  lamp.group.scale.setScalar(0.72);
  const mk = (id, h2, side, root, x, y) => Object.assign(loose(b, h2, root, v(x, y, 0.65), 0.055, 1.12), { id, side });
  const leads = [mk("feed", "black", 1, v(-2.4, -2.2, 0), -1.9, -2.5), mk("t1a", "red", 1, v(0, 1.55, -0.2), -0.35, 1.75), mk("t2a", "white", 1, v(-0.1, 1.75, -0.2), -1, 1.95), mk("leg", "black", 2, v(0.5, 3, 0), 1.8, 2.2), mk("t1b", "red", 2, v(0, 1.55, -0.2), 0.35, 1.55), mk("t2b", "white", 2, v(0.1, 1.75, -0.2), 1.05, 1.85)];
  const spots = [...A.screws.map((q) => ({ id: "1" + q.id, x: -X + q.x, y: Y + q.y, side: 1 })), ...B.screws.map((q) => ({ id: "2" + q.id, x: X + q.x, y: Y + q.y, side: 2 }))];
  const note = (t, p) => b.add(lettering(t, 1, 0.24, { fg: "#fff", bg: "#1b1d21", radius: 0.3 }), p.x, p.y, 0.9);
  note("HOT IN", { x: -1.5, y: -2.95 });
  note("TO LIGHT", { x: 1.45, y: 2.62 });
  let held = null, s1 = true, s2 = true, phase = "wire", tried = /* @__PURE__ */ new Set(), score = 1, seenOn = false, seenOff = false, flips = 0;
  const mark = ring(b, 0.24, blue3);
  const map = () => Object.fromEntries(leads.map((x) => [x.id, x.spot ?? ""]));
  const good = (x) => x.id === "feed" ? "1common" : x.id === "leg" ? "2common" : spots.find((q) => q.side === x.side && !q.id.endsWith("common") && !leads.some((o) => o !== x && o.spot === q.id)).id;
  const right = () => {
    const m = map();
    return m.feed === "1common" && m.leg === "2common" && ["1a", "1b"].includes(m.t1a) && ["1a", "1b"].includes(m.t2a) && ["2a", "2b"].includes(m.t1b) && ["2a", "2b"].includes(m.t2b);
  };
  const pose = () => {
    A.toggle.rotation.x = s1 ? 0 : 0.95;
    B.toggle.rotation.x = s2 ? 0 : 0.95;
    A.toggle.position.y = s1 ? 0 : -0.24;
    B.toggle.position.y = s2 ? 0 : -0.24;
    const on = phase === "test" && lit(map(), s1, s2);
    lamp.set(on ? 1 : 0);
    if (phase === "test") {
      if (on) seenOn = true;
      else seenOff = true;
    }
    return on;
  };
  const run = {
    hint: "Hot goes on one dark screw. The light goes on the other. Travelers on brass.",
    parts: [0, 3],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      const wrong = leads.find((x2) => x2.spot && (x2.id === "feed" ? x2.spot !== "1common" : x2.id === "leg" ? x2.spot !== "2common" : x2.spot.endsWith("common")));
      const x = wrong ?? leads.find((q) => !q.spot);
      if (x && phase === "wire") {
        const id = good(x), q = spots.find((z) => z.id === id);
        return { from: { x: x.at.x, y: x.at.y }, to: q };
      }
      const n = flips % 2;
      return { from: { x: n ? X : -X, y: Y } };
    },
    down(p) {
      if (phase === "test") {
        const one = near(p, { x: -X, y: Y }, 0.6), two = near(p, { x: X, y: Y }, 0.6);
        if (one || two) {
          if (one) s1 = !s1;
          else s2 = !s2;
          flips++;
          b.sfx("click");
          b.reach(one ? -X : X, Y, 0.6);
          const on = pose();
          tried.add(+s1 + "" + +s2);
          if (on) b.sfx("hum");
          if (flips >= 4) {
            b.rest();
            if (right() && tried.size === 4) win();
            else fail();
          }
        }
        return;
      }
      held = [...leads].sort((a, c) => Math.hypot(a.at.x - p.x, a.at.y - p.y) - Math.hypot(c.at.x - p.x, c.at.y - p.y)).find((q) => near(p, q.at, 0.45)) ?? null;
      if (held) held.spot = null;
    },
    move(p) {
      if (held) {
        held.at.set(p.x, p.y + 0.18, 0.8);
        b.reach(p.x, p.y + 0.12, 1);
      }
    },
    up() {
      if (!held) return;
      const x = held;
      held = null;
      b.rest();
      const q = spots.filter((z) => z.side === x.side && !leads.some((o) => o.spot === z.id)).map((z) => ({ z, d: Math.hypot(z.x - x.at.x, z.y - x.at.y) })).sort((a, c) => a.d - c.d)[0];
      if (q && q.d < 0.42) {
        x.spot = q.z.id;
        x.at.set(q.z.x, q.z.y, 0.2);
        b.sfx("click");
      }
      const n = leads.filter((k) => k.spot).length;
      run.parts = [n === 6 ? 1 : 0, 3];
      if (n === 6) {
        phase = "test";
        flips = 0;
        tried = /* @__PURE__ */ new Set();
        b.power = 0.6;
        run.parts = [1, 3];
        run.hint = "Flip both switches. Each flip should change the light.";
        b.pop("Moment of truth. Temporary power on.", true, { x: 0, y: 0.95 });
        pose();
      }
    },
    tick(dt, t) {
      mark.beat(t);
      for (const x2 of leads) if (!x2.spot && x2 !== held) spring(x2, x2.home, dt);
      const x = held ?? leads.find((q) => !q.spot);
      mark.put(e.tala && x && phase === "wire" ? spots.find((q) => q.id === good(x)) : null);
    }
  };
  function win() {
    phase = "done";
    run.parts = [3, 3];
    b.sfx("great");
    b.burst(0, 2.6, "confetti", 36);
    b.pop("Every flip works. Rest easy, Harold.", true, { x: 0, y: 0.95 });
    lamp.set(1);
    b.after(1.4, () => {
      b.power = 0;
      run.over = { score: clamp3(score, 0.1, 1), faults: [] };
    });
  }
  function fail() {
    score -= 0.14;
    b.sfx("bad");
    b.power = 0;
    b.pop(seenOn ? "It only works sometimes. A traveler and a common are swapped." : "No light at all. Check the dark screws.", false, { x: 0, y: 0.95 });
    phase = "wire";
    seenOn = seenOff = false;
    lamp.set(0);
    run.parts = [1, 3];
    run.hint = "Move a wire. Dark screw: hot on one, light on the other.";
    void seenOff;
  }
  pose();
  return run;
};
var mount = (b, s, e) => {
  const what = s.what ?? "light";
  b.frame(...what === "light" ? [4.5, 3.8, 0, -0.35] : what === "panel" ? [4.2, 5.6, 0, -0.3] : [3.9, 4.8, 0, -0.3]);
  const g = new Group(), W = what === "light" ? 3.7 : what === "panel" ? 2.6 : 2.2, H = what === "light" ? 0.95 : what === "panel" ? 3.9 : 2.9;
  if (what === "light") g.add(model((k) => {
    k.box(tone.white, 0, 0, 0.05, W, H, 0.3, { r: 0.1, f: "gloss" });
    k.box(16643807, 0, 0, 0.22, W - 0.3, H - 0.24, 0.06, { r: 0.1 });
  }));
  else if (what === "panel") g.add(model((k) => {
    k.box(9279394, 0, 0, 0, W, H, 0.4, { r: 0.06 });
    k.box(tone.coal, 0, 0, 0.2, W - 0.5, H - 0.6, 0.06, { r: 0.04 });
    for (let i2 = 0; i2 < 8; i2++) for (const x of [-0.5, 0.5]) k.box(3093306, x, 1.25 - i2 * 0.34, 0.25, 0.86, 0.3, 0.08, { r: 0.03 });
    k.box(tone.white, 0, 1.68, 0.24, 1, 0.2, 0.02, { r: 0.02 });
  }));
  else g.add(model((k) => {
    k.box(tone.white, 0, 0, 0.1, W, H, 0.42, { r: 0.34, f: "gloss" });
    k.box(tone.black, 0, 0.35, 0.32, W - 0.5, 1.1, 0.05, { r: 0.2, f: "gloss" });
    k.rod(tone.coal, 0, -1.02, 0.32, 0.3, 0.2, { rx: half5 });
  }));
  const screwsAt = what === "light" ? [{ x: -1.5, y: 0 }, { x: 1.5, y: 0 }] : [{ x: -W / 2 + 0.24, y: H / 2 - 0.24 }, { x: W / 2 - 0.24, y: H / 2 - 0.24 }, { x: W / 2 - 0.24, y: -H / 2 + 0.24 }, { x: -W / 2 + 0.24, y: -H / 2 + 0.24 }];
  const caps = screwsAt.map((p) => {
    const m = screw("silver", 0.11);
    m.position.set(p.x, p.y, 0.42);
    g.add(m);
    m.visible = false;
    return m;
  });
  b.add(g, 0, -0.55, 0.1);
  const vial = new Group();
  vial.add(model((k) => {
    k.box(tone.coal, 0, 0, 0, 2.6, 0.44, 0.24, { r: 0.08 });
    k.box(blue3, 0, 0, 0, 2.7, 0.18, 0.2, { r: 0.05 });
    k.box(13624232, 0, 0, 0.12, 1.3, 0.26, 0.06, { r: 0.1 });
    for (const x of [-0.18, 0.18]) k.box(tone.black, x, 0, 0.155, 0.025, 0.26, 0.01, { r: 0 });
  }));
  const bub = new Mesh(new SphereGeometry(0.11, 14, 10).scale(1.5, 1, 0.5), new MeshBasicMaterial({ color: 16318438 }));
  bub.position.z = 0.17;
  vial.add(bub);
  vial.position.set(0, H / 2 + 0.26, 0.2);
  g.add(vial);
  const band = e.laser ? 0.095 : 0.07, need = e.driver ? 0.62 : 0.85, shocks = shuffle(["ACHOO!", "A bee. An actual bee.", "Your phone buzzes. It\u2019s your mom.", "Somebody slams a door.", "Your nose itches. Of course it does.", "\u201CNeed any help?\u201D says someone, not helping."]);
  let ang = (Math.random() < 0.5 ? -1 : 1) * 0.17, spin = 0, grab = null, lift = 0, i = 0, drive = 0, out = 0, drops = 0, sore = 0, next = 2.4 + Math.random() * 1.4, clock = 0, tick0 = 0, done = false, score = 1;
  const faults = [], mark = ring(b, 0.3, blue3);
  const at = (p) => ({ x: p.x * Math.cos(ang) - p.y * Math.sin(ang), y: p.x * Math.sin(ang) + p.y * Math.cos(ang) - 0.55 });
  const bar = new Mesh(new RingGeometry(0.34, 0.44, 40, 1, half5, 1e-3), glow2(blue3));
  bar.renderOrder = 21;
  b.root.add(bar);
  let shown = -1;
  const run = {
    hint: "It\u2019s heavy. Drag the low side up and keep the bubble centered.",
    parts: [0, screwsAt.length],
    over: null,
    focus: { x: 0, y: -0.2 },
    cue() {
      if (done) return null;
      const u = clamp3(-(ang * 7 + spin * 2.1) / 3.4, -0.75, 0.75);
      return { from: { x: 1.3, y: -0.75 }, to: { x: 1.3, y: -0.75 + u } };
    },
    down(p) {
      grab = p;
      lift = 0;
      b.sfx("tick");
    },
    move(p) {
      if (grab) lift = clamp3((p.y - grab.y) * (grab.x >= 0 ? 1 : -1), -1.1, 1.1);
    },
    up() {
      grab = null;
      lift = 0;
    },
    tick(dt, t) {
      clock += dt;
      sore = Math.max(0, sore - dt);
      const calm = clamp3((clock - 16) / 22, 0, 1), left = (1 - i / screwsAt.length) * (1 - 0.55 * calm);
      if (!done) for (let q = Math.ceil(dt / 0.01), h2 = dt / q, n2 = 0; n2 < q; n2++) {
        spin += (2.3 * Math.sin(ang) * (0.25 + 0.75 * left) + lift * 3.6 - spin * 1.7 + (Math.sin(t * 2.3) + Math.sin(t * 3.7)) * 0.1 * left) * h2;
        ang += spin * h2;
        if (Math.abs(ang) > 0.3) {
          ang = Math.sign(ang) * 0.3;
          if (Math.abs(spin) > 0.35 && !sore) {
            sore = 1.4;
            drops++;
            b.sfx("thud");
            b.sfx("bad");
            b.shake = 0.9;
            b.pop(pick2(["Whoa! Whoa. Okay.", "That was almost a toe.", "It\u2019s heavier on that side. It\u2019s heavier on both sides."]), false, { x: 0, y: 1.5 });
          }
          spin *= -0.25;
        }
      }
      if (!done && clock > next && left > 0.2 && shocks.length && i < screwsAt.length) {
        next = clock + 3.4 + Math.random() * 2;
        spin += (ang >= 0 ? 1 : -1) * (0.55 + 0.35 * Math.random());
        b.sfx("squeak", 0.8);
        b.shake = 0.6;
        b.pop(shocks.pop(), false, { x: 0, y: 1.75 });
      }
      const level = Math.abs(ang) < band * (1 + 0.8 * calm);
      if (!done) {
        if (level) {
          drive += dt / need;
          tick0 -= dt;
          if (tick0 <= 0) {
            tick0 = 0.075;
            b.sfx("ratchet", 0.85 + 0.5 * drive);
          }
          const p = at(screwsAt[i]);
          b.hold("driver");
          b.reach(p.x, p.y, 0.35, 0, drive * 16);
          caps[i].visible = true;
          caps[i].rotation.z = -drive * 11;
          caps[i].position.z = 0.62 - 0.2 * Math.min(1, drive);
          if (drive >= 1) {
            drive = 0;
            b.sfx("good");
            b.burst(p.x, p.y, "dust", 6);
            i++;
            run.parts = [i, screwsAt.length];
            if (i < screwsAt.length) b.pop(["One.", "Two.", "Three."][i - 1], true, p);
            else finish2();
          }
        } else {
          out += dt;
          b.rest();
        }
      }
      g.rotation.z = ang;
      g.position.y = -0.55 - 0.05 * left * Math.abs(Math.sin(t * 1.4)) * (done ? 0 : 1);
      bub.position.x = clamp3(-ang * 3.4, -0.5, 0.5);
      bub.material.color.setHex(level || done ? 16318438 : 16756900);
      const n = Math.round(drive * 40);
      if (n !== shown) {
        shown = n;
        bar.geometry.dispose();
        bar.geometry = new RingGeometry(0.34, 0.44, 40, 1, half5 - n / 40 * 2 * Math.PI, Math.max(1e-3, n / 40 * 2 * Math.PI));
      }
      bar.visible = !done && n > 0;
      if (!done) {
        const p = at(screwsAt[i]);
        bar.position.set(p.x, p.y, 0.95);
      }
      mark.beat(t);
      mark.put(done || level ? null : { x: ang < 0 ? W * 0.36 : -W * 0.36, y: -0.55 + (ang < 0 ? -1 : 1) * Math.sin(ang) * W * 0.36 }, 0.95);
    }
  };
  function finish2() {
    done = true;
    spin = 0;
    const a0 = ang;
    b.rest();
    b.tween(0.25, (k) => {
      ang = a0 * (1 - k);
    });
    score = clamp3(1 - Math.max(0, out - 3.2) * 0.035 - drops * 0.05, 0.3, 1);
    if (score < 0.66) faults.push("tilt");
    b.sfx("great");
    b.sfx("clunk");
    b.shake = 0.5;
    b.pop(score > 0.94 ? "Level, solid and nobody got hurt." : "Solid as a rock. A slightly tired rock.", true, { x: 0, y: 1.6 });
    b.after(1, () => {
      run.over = { score, faults };
    });
  }
  return run;
};
var hammer = (b, s) => {
  b.backdrop(false);
  b.frame(4.3, 7.4, 0, -0.6);
  const G = -1.3, rods = s.n ?? 2;
  const land2 = model((k) => {
    k.box(9421798, 0, 8, -1.4, 60, 30, 0.1, { r: 0, f: "glow" });
    k.box(8368988, 0, G - 0.02, -0.4, 60, 0.35, 1.6, { r: 0.06 });
    k.box(9068351, 0, G - 8.1, -0.5, 60, 16, 1.2, { r: 0 });
    for (let i = 0; i < 90; i++) k.ball([7358765, 10910293, 10129799][i % 3], i % 3 ? -3 + Math.random() * 6 : -14 + Math.random() * 28, G - 0.6 - Math.random() * (i % 3 ? 3 : 8), 0.12, 0.05 + Math.random() * 0.12, { sz: 0.4 });
  });
  land2.traverse((o) => {
    o.castShadow = false;
  });
  b.add(land2);
  const depth = new Group();
  depth.add(model((k) => {
    for (let i = 0; i <= 8; i++) k.box(tone.white, 0, -i * 0.33, 0, i % 4 ? 0.2 : 0.34, 0.03, 0.02, { r: 0 });
  }));
  b.add(depth, 1.85, G, 0.4);
  b.add(lettering("8 ft", 0.6, 0.28, { fg: "#fff", bg: "#1b1d21", radius: 0.3 }), 1.62, G - 8 * 0.33 - 0.28, 0.45);
  let rod, ft = 0, n = 0, score = 1, x = -0.4, swing = 0, phase = "hit", misses = 0, t0 = 0;
  const aim = new Mesh(new RingGeometry(0.92, 1, 48), glow2(16777215)), goal = new Mesh(new RingGeometry(0.4, 0.56, 48), glow2(blue3, 0.9));
  aim.renderOrder = goal.renderOrder = 20;
  b.root.add(aim, goal);
  b.hold("hammer");
  const put2 = () => {
    rod = b.add(model((k) => {
      k.rod(12614213, 0, -1.32, 0, 0.075, 2.64, { f: "metal" });
      k.rod(11035700, 0, -2.72, 0, 0.07, 0.2, { top: 0.075, f: "metal" });
      k.rod(13802083, 0, 0, 0, 0.11, 0.08, { f: "metal" });
    }), x, G + 2.64, 0.35);
    ft = 0;
  };
  put2();
  const top = () => G + 2.64 - ft * 0.33;
  const run = {
    hint: "Tap when the white ring meets the blue one",
    parts: [0, rods],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      return { from: { x, y: top() } };
    },
    down() {
      if (phase !== "hit" || swing > 0) return;
      const r = ringAt();
      swing = 0.28;
      const good = r > 0.36 && r < 0.62, great = r > 0.42 && r < 0.53;
      b.reach(x, top() + 0.05, 0.4, 0);
      if (good) {
        const add = great ? 1.7 : 1.1;
        const from = ft;
        ft = Math.min(8, ft + add);
        b.tween(0.09, (k) => {
          rod.position.y = G + 2.64 - lerp2(from, ft, k) * 0.33;
        });
        b.sfx("hammer", great ? 0.85 : 1);
        b.shake = great ? 1.2 : 0.7;
        b.burst(x, top() + 0.1, "spark", great ? 12 : 5);
        if (great) b.pop(pick2(["CLANG!", "Beautiful!", "The neighbors felt that."]), true, { x, y: top() + 1.1 });
      } else {
        misses++;
        score -= 0.03;
        b.sfx("squeak");
        b.shake = 0.6;
        b.pop(pick2(["Thumb. That was a thumb.", "OW. Who put that there?", "You hit... mostly air."]), false, { x, y: top() + 1.1 });
      }
      if (ft >= 8) {
        phase = "wait";
        n++;
        run.parts = [n, rods];
        b.sfx("great");
        b.pop("Eight feet. All the way down.", true, { x: 0, y: 1.6 });
        if (n >= rods) {
          b.rest();
          b.after(1.1, () => {
            run.over = { score: clamp3(score, 0.3, 1), faults: [] };
          });
        } else b.after(0.9, () => {
          b.pop("Second rod, at least 6 feet away.", true, { x: 0, y: 1.6 });
          x = 1;
          put2();
          phase = "hit";
        });
      }
    },
    tick(dt, t) {
      t0 += dt;
      swing = Math.max(0, swing - dt);
      const y = top(), show = phase === "hit";
      aim.visible = goal.visible = show;
      aim.position.set(x, y, 0.9);
      goal.position.set(x, y, 0.9);
      aim.scale.setScalar(ringAt());
      if (show && !swing) {
        const r = ringAt();
        b.reach(x + 0.25 + 0.7 * Math.max(0, r - 0.5), y + 0.1 + 1.5 * Math.max(0, r - 0.45), 0.9, -0.5 * Math.max(0, r - 0.4));
      }
      void t;
    }
  };
  const ringAt = () => 1.5 - t0 * 1.05 % 1.25;
  return run;
};
var clamps = (b) => {
  b.backdrop(false);
  b.frame(4.3, 7, 0, -0.15);
  const X = [-1.25, 0, 1.25], hues = [["black", "A"], ["red", "B"], ["blue", "C"]];
  b.add(model((k) => {
    k.box(8226705, 0, 0, -0.6, 60, 30, 0.3, { r: 0 });
    for (const x of [-7.2, -2.6, 2.6, 7.2]) k.box(6252915, x, 0, -0.44, 0.05, 30, 0.03, { r: 0 });
    k.box(tone.coal, 0, 2.7, -0.3, 3.9, 1.1, 0.4, { r: 0.06 });
    k.box(tone.coal, 0, -3.1, -0.3, 3.9, 0.9, 0.4, { r: 0.06 });
    X.forEach((x, i) => {
      k.rod(insulation[hues[i][0]], x, -0.2, 0, 0.23, 5.4);
      k.rod(tone.silver, x, 2.15, 0, 0.26, 0.35, { f: "metal" });
    });
  }));
  b.add(lettering("FROM THE UTILITY", 2.6, 0.32, { fg: "#fff" }), 0, 2.75, 0);
  b.add(lettering("TO THE BUILDING", 2.6, 0.32, { fg: "#fff" }), 0, -3.1, 0);
  hues.forEach(([, n], i) => b.add(lettering("Phase " + n, 0.9, 0.3, { fg: "#1b1d21", bg: "#f7f5ef", radius: 0.3 }), X[i], 1.72, 0.32));
  const bad = Math.floor(Math.random() * 3), cts = X.map((_, i) => {
    const g = new Group(), flip = new Group();
    flip.add(model((k) => {
      k.ring(tone.coal, 0, 0, 0, 0.42, 0.15, { rx: half5 });
      k.box(tone.coal, 0, 0, 0.44, 0.52, 0.44, 0.2, { r: 0.06 });
    }));
    const l = new Mesh(new CircleGeometry(0.19, 3, -half5), new MeshBasicMaterial({ color: 16777215 }));
    l.position.set(0, 0, 0.56);
    flip.add(l);
    flip.children[0].add(model((k) => k.box(blue3, 0, 0, 0.54, 0.46, 0.4, 0.02, { r: 0.05 })));
    g.add(flip);
    if (i === bad) flip.rotation.z = Math.PI;
    b.add(g, (i - 1) * 1.2, -2.2, 0.75);
    return { g, flip, up: i === bad, on: -1 };
  });
  let held = -1, moved = 0, score = 1, nudged = false, from = { x: 0, y: 0 };
  const mark = ring(b, 0.4, blue3);
  const done = () => {
    const wrong = cts.some((c) => c.up);
    run.button = null;
    if (wrong) {
      score -= 0.3;
      b.pop("One\u2019s reading backward. Phase power would come out wrong.", false, { x: 0, y: 1 });
      b.sfx("bad");
    } else {
      b.sfx("great");
      b.pop("All three, arrows toward the load.", true, { x: 0, y: 1 });
    }
    b.after(1.2, () => {
      run.over = { score: clamp3(score, 0.1, 1), faults: wrong ? ["phase"] : [] };
    });
  };
  const run = {
    hint: "Clamp a sensor around each phase. Arrows point to the building. Tap one to flip it.",
    parts: [0, 3],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      const w = cts.findIndex((c) => c.up);
      if (w >= 0) return { from: { x: cts[w].g.position.x, y: cts[w].g.position.y } };
      const i = cts.findIndex((c) => c.on < 0), f = [0, 1, 2].find((p) => !cts.some((c) => c.on === p));
      return i >= 0 && f !== void 0 ? { from: { x: cts[i].g.position.x, y: cts[i].g.position.y }, to: { x: X[f], y: 0.35 } } : null;
    },
    down(p) {
      held = cts.findIndex((c) => near(p, c.g.position, 0.62));
      moved = 0;
      from = p;
    },
    move(p) {
      if (held < 0) return;
      moved = Math.max(moved, Math.hypot(p.x - from.x, p.y - from.y));
      if (moved < 0.16) return;
      cts[held].on = -1;
      cts[held].g.position.set(p.x, p.y + 0.2, 1.1);
      b.reach(p.x + 0.4, p.y - 0.2, 1.5);
    },
    up() {
      if (held < 0) return;
      const c = cts[held], at = held;
      held = -1;
      b.rest();
      if (moved < 0.16) {
        c.up = !c.up;
        const a = c.flip.rotation.z;
        b.tween(0.2, (k) => {
          c.flip.rotation.z = lerp2(a, c.up ? Math.PI : 0, k);
        });
        b.sfx("click");
      } else {
        const i = X.findIndex((x, n2) => Math.abs(c.g.position.x - x) < 0.5 && c.g.position.y > -1.6 && !cts.some((q) => q.on === n2));
        if (i >= 0) {
          c.on = i;
          b.tween(0.14, (k) => c.g.position.lerp(v(X[i], 0.35, 0), k));
          b.sfx("snap");
        } else b.tween(0.25, (k) => c.g.position.lerp(v((at - 1) * 1.2, -2.2, 0.75), k));
      }
      const n = cts.filter((q) => q.on >= 0).length;
      run.parts = [n, 3];
      run.button = n === 3 ? { label: "Start recording", press: done } : null;
      if (n === 3 && cts.some((q) => q.up) && !nudged) {
        nudged = true;
        run.hint = "Check every arrow before you start recording";
      }
    },
    tick(dt, t) {
      mark.beat(t);
      const f = [0, 1, 2].find((p) => !cts.some((c) => c.on === p));
      mark.put(held >= 0 && f !== void 0 ? { x: X[f], y: 0.35 } : null, 1.2);
    }
  };
  return run;
};
var COUNTER = { from: -2, to: 2, inches: 144, sink: [-0.35, 0.45] };
function covered(xs) {
  const { from, to, inches, sink } = COUNTER, k = (to - from) / inches;
  let miss = 0, all = 0;
  for (let i = 0; i <= inches; i++) {
    const x = from + i * k;
    if (x > sink[0] && x < sink[1]) continue;
    all++;
    const wall = x <= sink[0] ? -1 : 1;
    if (!xs.some((q) => (q <= (sink[0] + sink[1]) / 2 ? -1 : 1) === wall && Math.abs(q - x) <= 24 * k + 1e-6)) miss++;
  }
  return 1 - miss / all;
}
var spacing = (b) => {
  b.frame(4.7, 5.9, 0, -0.35);
  const k = (COUNTER.to - COUNTER.from) / COUNTER.inches, top = -0.7;
  b.add(model((m) => {
    m.box(14673640, 0, 0.35, -0.02, 4.6, 2.1, 0.04, { r: 0 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) m.box((i + j) % 2 ? 16054521 : 15331570, -2.05 + i * 0.51, -0.42 + j * 0.5, 0.01, 0.48, 0.47, 0.03, { r: 0.02 });
    m.box(tone.oak, 0, top - 0.12, 0.35, 4.6, 0.2, 0.9, { r: 0.05 });
    m.box(tone.sage, 0, top - 1.35, 0.2, 4.6, 2.2, 0.6, { r: 0.04 });
    for (let i = 0; i < 4; i++) {
      m.box(12111024, -1.62 + i * 1.08, top - 1.3, 0.52, 0.98, 1.8, 0.05, { r: 0.05 });
      m.box(tone.brass, -1.62 + i * 1.08 + (i % 2 ? -0.36 : 0.36), top - 0.65, 0.58, 0.05, 0.3, 0.05, { f: "metal" });
    }
    m.box(tone.silver, 0.05, top - 0.01, 0.4, 0.78, 0.06, 0.6, { f: "metal", r: 0.05 });
    m.pipe(tone.chrome, [[0.05, top, 0.12], [0.05, top + 0.7, 0.12], [0.05, top + 0.85, 0.3], [0.05, top + 0.7, 0.45]], 0.05, { f: "metal" });
    m.box(tone.red, -1.5, top + 0.22, 0.4, 0.55, 0.42, 0.36, { r: 0.1, f: "gloss" });
    m.rod(tone.blue, 1.55, top + 0.25, 0.4, 0.22, 0.46, { top: 0.16, f: "gloss" });
  }));
  const cover = new Group();
  b.root.add(cover);
  const items = [];
  const need = 4;
  let held = -1;
  const add = (x) => {
    const g = new Group();
    g.add(model((m) => {
      m.box(tone.white, 0, 0, 0.06, 0.34, 0.52, 0.07, { r: 0.04, f: "gloss" });
      for (const y of [0.12, -0.12]) {
        m.box(tone.black, -0.05, y, 0.1, 0.025, 0.09, 0.01, { r: 0 });
        m.box(tone.black, 0.05, y, 0.1, 0.025, 0.09, 0.01, { r: 0 });
      }
    }));
    b.add(g, x, 0.55, 0.05);
    const bar = new Mesh(new PlaneGeometry(48 * k, 0.12), glow2(blue3, 0.55));
    bar.position.set(0, -1.06, 0.8);
    bar.renderOrder = 8;
    g.add(bar);
    items.push({ g, bar });
  };
  const gap = new Group();
  b.root.add(gap);
  const redraw = () => {
    for (const c of [...gap.children]) {
      c.geometry.dispose();
      gap.remove(c);
    }
    const xs = items.map((i) => i.g.position.x), s = COUNTER.sink;
    for (let i = 0; i < 48; i++) {
      const x = COUNTER.from + (i + 0.5) * (4 / 48);
      if (x > s[0] && x < s[1]) continue;
      const wall = x <= s[0] ? -1 : 1;
      if (xs.some((q) => (q <= (s[0] + s[1]) / 2 ? -1 : 1) === wall && Math.abs(q - x) <= 24 * k)) continue;
      const m = new Mesh(new PlaneGeometry(0.07, 0.13), glow2(14172987));
      m.position.set(x, -0.51, 0.82);
      m.renderOrder = 9;
      gap.add(m);
    }
    const pct = Math.round(covered(xs) * 100);
    run.parts = [Math.floor(pct / 10), 10];
    run.hint = pct >= 100 ? "Every inch is covered" : "Tap to add. Drag to move. No spot more than 24 inches from a receptacle.";
    run.button = items.length ? { label: pct >= 100 ? "Looks right" : "Done at " + pct + "%", press: () => {
      const ok = pct >= 100, extra = Math.max(0, items.length - need);
      run.button = null;
      b.sfx(ok ? "great" : "bad");
      b.pop(ok ? extra ? "Covered. With a few spares." : "Covered, with nothing wasted." : "The blender lives in a dead zone.", ok);
      b.after(1, () => {
        run.over = { score: clamp3((ok ? 1 : 0.35 + pct / 250) - extra * 0.08, 0.1, 1), faults: ok ? [] : ["spacing"] };
      });
    } } : null;
  };
  const ideal = [-1.62, -0.72, 0.95, 1.62];
  const run = {
    hint: "Tap to add. Drag to move. No spot more than 24 inches from a receptacle.",
    parts: [0, 10],
    over: null,
    focus: { x: 0, y: 0 },
    cue() {
      return items.length < 4 ? { from: { x: ideal[items.length], y: 0.55 } } : null;
    },
    down(p) {
      held = items.findIndex((i) => Math.abs(i.g.position.x - p.x) < 0.32 && Math.abs(p.y - 0.3) < 1.4);
      if (held < 0 && items.length < 6 && p.y > -1.4 && p.y < 1.8 && (p.x < COUNTER.sink[0] || p.x > COUNTER.sink[1])) {
        add(clamp3(p.x, -1.95, 1.95));
        held = items.length - 1;
        b.sfx("click");
        redraw();
      }
    },
    move(p) {
      if (held < 0) return;
      let x = clamp3(p.x, -1.95, 1.95);
      const s = COUNTER.sink;
      if (x > s[0] && x < s[1]) x = x < (s[0] + s[1]) / 2 ? s[0] : s[1];
      items[held].g.position.x = x;
      b.reach(x + 0.2, 0.3, 0.8);
      redraw();
    },
    up() {
      held = -1;
      b.rest();
    },
    tick() {
    }
  };
  b.add(lettering("12 feet of counter", 2.4, 0.34, { fg: "#1b1d21" }), 0, 2.3, 0.1);
  redraw();
  return run;
};
var bench = { lockout, probe, box, pull, strip, device: wiring, tuck, fish, attic, splice, breaker: land, energize, gfci, threeway, mount, hammer, clamp: clamps, spacing };
export {
  Bench,
  Stage,
  bench as makers
};
