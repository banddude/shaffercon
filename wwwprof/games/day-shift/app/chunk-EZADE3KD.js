import {
  AdditiveBlending,
  Bone,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  Euler,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LatheGeometry,
  Line,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  Quaternion,
  SRGBColorSpace,
  ShaderMaterial,
  Skeleton,
  SkinnedMesh,
  Sphere,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  assemble,
  drawLogo,
  frame,
  home,
  inks,
  kit,
  material
} from "./chunk-ROUCXPMF.js";

// app/games/day-shift/crew/gait.ts
var { clamp, lerp, smoothstep } = MathUtils;
var { sin, cos, hypot, atan2, sqrt, exp, max, min, abs, PI: pi } = Math;
var wrap = (a) => atan2(sin(a), cos(a));
var Spring = class {
  constructor(x, w, z) {
    this.x = x;
    this.w = w;
    this.z = z;
    this.v = 0;
  }
  to(goal, dt) {
    const n = max(1, Math.ceil(dt * this.w * 2.5)), h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += ((goal - this.x) * this.w * this.w - 2 * this.z * this.w * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  set(x) {
    this.x = x;
    this.v = 0;
  }
};
var read = (c, x) => {
  for (let i = 1; i < c.length; i++) if (x < c[i][0]) {
    const [a, b] = c[i - 1], [p, q] = c[i];
    return lerp(b, q, clamp((x - a) / (p - a), 0, 1));
  }
  return c[c.length - 1][1];
};
var duty = [[0, 0.66], [1.3, 0.6], [2.2, 0.47], [3, 0.39], [4.5, 0.31], [7, 0.25], [10, 0.21]];
var travel = [[0, 0.24], [0.6, 0.44], [1.4, 0.64], [2.2, 0.72], [3, 0.76], [7, 0.79]];
var LEG = 0.701;
var KNEE = 0.045;
var WIDE = 0.112;
var TOE = 0.103;
function ankle(roll, out) {
  const c = cos(roll), s = sin(roll);
  if (roll >= 0) {
    out.y = 0.1 * c + 0.115 * s;
    out.z = 0.1 * s - 0.115 * c;
  } else {
    out.y = 0.1 * c - 0.055 * s;
    out.z = -0.17 + 0.1 * s + 0.055 * c;
  }
  return out;
}
var joint = { y: 0, z: 0 };
var boot = (side) => ({ side, x: 0, z: 0, yaw: 0, y: 0, roll: 0, down: true, k: 0, at: 0.5, dur: 0.2, high: 0.05, fx: 0, fz: 0, fyaw: 0, froll: 0, load: 1, lx: side * WIDE, lz: TOE });
var Gait = class {
  constructor() {
    /** Called the moment a boot meets the ground. */
    this.land = null;
    this.feet = [boot(-1), boot(1)];
    this.move = 0;
    this.run = 0;
    this.lean = 0;
    this.bank = 0;
    this.twist = 0;
    this.arms = [0, 0];
    this.hip = { x: 0, y: 0.85, z: 0, yaw: 0, roll: 0 };
    this.phase = 0;
    this.walking = false;
    this.up = false;
    this.skidAt = 0;
    this.clock = 0;
    this.px = NaN;
    this.pz = 0;
    this.pyaw = 0;
    this.vx = 0;
    this.vz = 0;
    this.ax = 0;
    this.az = 0;
    this.spun = 0;
    this.rest = { side: 1, next: 3 };
    this.s = {
      x: new Spring(0, 12, 0.72),
      y: new Spring(0.85, 30, 0.46),
      z: new Spring(0, 12, 0.6),
      yaw: new Spring(0, 24, 0.8),
      roll: new Spring(0, 16, 0.6),
      lean: new Spring(0, 10.5, 0.4),
      bank: new Spring(0, 9.5, 0.48),
      twist: new Spring(0, 15, 0.52),
      arms: [new Spring(0, 15, 0.5), new Spring(0, 15, 0.5)]
    };
  }
  /** Set both boots under the body, for a cut or a first frame. */
  place(x, z, yaw, size) {
    const sx = cos(yaw), sz = -sin(yaw), fx = sin(yaw), fz = cos(yaw);
    for (const f of this.feet) Object.assign(f, { x: x + (sx * WIDE * f.side + fx * TOE) * size, z: z + (sz * WIDE * f.side + fz * TOE) * size, yaw: yaw + f.side * 0.1, y: 0, roll: 0, down: true, k: 0, at: 0.5 });
    this.vx = this.vz = this.ax = this.az = this.spun = 0;
    this.pyaw = yaw;
    this.walking = false;
  }
  raise(f) {
    f.down = false;
    f.k = 0;
    f.fx = f.x;
    f.fz = f.z;
    f.fyaw = f.yaw;
    f.froll = f.roll;
  }
  plant(f, x, z, yaw, force) {
    f.x = x;
    f.z = z;
    f.yaw = yaw;
    f.y = 0;
    f.down = true;
    f.at = 0;
    this.s.y.v -= force * 0.55;
    this.land?.({ x, z, side: f.side, force });
  }
  /** speed is what the controls asked for. The rest is measured, so a wall really stops you. */
  update(dt, x, z, yaw, size, speed, air, heavy) {
    if (!(dt > 0)) return;
    dt = min(dt, 0.1);
    this.clock += dt;
    const { feet, s } = this;
    const dx = x - this.px, dz = z - this.pz;
    if (!(hypot(dx, dz) < max(0.3, 15 * dt))) this.place(x, z, yaw, size);
    else {
      const cap = (speed * 1.25 + 0.35) * dt, d = hypot(dx, dz), g = d > cap ? cap / d : 1, k = 1 - exp(-dt * 22), q = 1 - exp(-dt * 13), ux2 = this.vx, uz2 = this.vz;
      this.vx += (dx * g / dt - this.vx) * k;
      this.vz += (dz * g / dt - this.vz) * k;
      this.ax += ((this.vx - ux2) / dt - this.ax) * q;
      this.az += ((this.vz - uz2) / dt - this.az) * q;
      this.spun += (clamp(wrap(yaw - this.pyaw) / dt, -9, 9) - this.spun) * k;
    }
    this.px = x;
    this.pz = z;
    this.pyaw = yaw;
    const fx = sin(yaw), fz = cos(yaw), sx = cos(yaw), sz = -sin(yaw), pace = hypot(this.vx, this.vz), v = pace / size;
    const push = (this.ax * fx + this.az * fz) / size, shove = (this.ax * sx + this.az * sz) / size;
    const m = this.move = smoothstep(v, 0.1, 0.95), r = this.run = smoothstep(v, 2.5, 5.4), stay = read(duty, v), stride = read(travel, v) * (1 - 0.14 * heavy);
    const ux = pace > 0.01 ? this.vx / pace : fx, uz = pace > 0.01 ? this.vz / pace : fz;
    const off = lerp(0.6, 0.96, r) * m, strike = lerp(-0.36, -0.06, r) * m;
    if (air) {
      this.up = true;
      this.walking = false;
    } else if (this.up) {
      this.up = false;
      const vx = this.vx, vz = this.vz;
      this.place(x, z, yaw, size);
      this.vx = vx;
      this.vz = vz;
      s.y.v -= 1.9;
      for (const f of feet) this.land?.({ x: f.x, z: f.z, side: f.side, force: 0.75 });
    }
    if (!air) {
      if (!this.walking && v > 0.26) {
        const back = feet.map((f) => (f.x - x) * ux + (f.z - z) * uz + (f.down ? 0 : -9)), i = back[0] <= back[1] ? 0 : 1;
        this.walking = true;
        this.phase = (stay + (feet[i].down ? 0 : (1 - stay) * feet[i].k) + 1 - i * 0.5) % 1;
      } else if (this.walking && v < 0.14) {
        this.walking = false;
        for (const f of feet) if (!f.down) {
          f.dur = 0.21;
          f.high = 0.05;
        }
      }
    }
    let phaseLeft = 1;
    if (this.walking && !air) {
      const cycle = clamp(stride / (max(v, 0.05) * stay), 0.33, 1.02);
      let hurry = 1;
      for (const f of feet) if (f.down) {
        const late = -((f.x - x) * ux + (f.z - z) * uz) / size - stride * 0.5 - 0.05;
        if (late > 0) hurry = max(hurry, 1 + late * 8);
      }
      this.phase = (this.phase + dt / cycle * hurry) % 1;
      feet.forEach((f, i) => {
        const p = (this.phase + i * 0.5) % 1, left = p < stay ? 0 : (1 - p) * cycle, ty = yaw + this.spun * left * 0.75 + f.side * 0.1 * (1 - r);
        const wide = lerp(WIDE, 0.064, m) * f.side * size, far = (stride * 0.5 + lerp(0.055, 5e-3, r)) * size, tx = x + this.vx * left + ux * far + cos(ty) * wide, tz = z + this.vz * left + uz * far - sin(ty) * wide;
        if (p < stay) {
          if (!f.down) this.plant(f, tx, tz, ty, lerp(0.3, 0.95, r) * lerp(0.5, 1, m) * (1 + 0.35 * heavy));
          f.at = p / stay;
        } else {
          if (f.down) this.raise(f);
          const k = f.k = (p - stay) / (1 - stay), e = k * k * (3 - 2 * k);
          phaseLeft = min(phaseLeft, 1 - p);
          f.x = lerp(f.fx, tx, e);
          f.z = lerp(f.fz, tz, e);
          f.yaw = f.fyaw + wrap(ty - f.fyaw) * e;
          const tuck = sin(pi * min(1, k / 0.74));
          f.y = lerp(0.055, 0.15, r) * clamp(v / 1.2, 0.4, 1) * sin(pi * Math.pow(k, 0.82)) + r * 0.17 * tuck * tuck;
          f.roll = lerp(f.froll, strike, smoothstep(k, 0.22, 0.94)) + r * 0.62 * tuck;
        }
        if (f.down) f.roll = f.at < 0.17 ? strike * (1 - f.at / 0.17) : off * Math.pow(max(0, (f.at - 0.54) / 0.46), 1.5);
      });
    } else if (!air) {
      const wants = feet.map((f) => {
        const tx = x + (sx * WIDE * f.side + fx * TOE) * size, tz = z + (sz * WIDE * f.side + fz * TOE) * size, ty = yaw + f.side * 0.1, d = hypot(f.x - tx, f.z - tz) / size, a = abs(wrap(ty - f.yaw));
        return { tx, tz, ty, d, a, bad: d + a * 0.24 };
      });
      feet.forEach((f, i) => {
        const w = wants[i], o = 1 - i;
        if (f.down) {
          f.at = 0.5;
          f.roll *= exp(-dt * 16);
          if (feet[o].down && (w.d > 0.07 || w.a > 0.4) && w.bad >= wants[o].bad) {
            this.raise(f);
            f.dur = 0.18 + 0.14 * min(1, w.d / 0.45);
            f.high = 0.03 + 0.1 * min(1, w.d / 0.45);
          }
        } else {
          f.k = min(1, f.k + dt / f.dur);
          const k = f.k, e = k * k * (3 - 2 * k);
          f.x = lerp(f.fx, w.tx, e);
          f.z = lerp(f.fz, w.tz, e);
          f.yaw = f.fyaw + wrap(w.ty - f.fyaw) * e;
          f.y = max(f.y * (1 - k), f.high * sin(pi * k));
          f.roll = lerp(f.froll, 0, smoothstep(k, 0.1, 0.9)) + 0.28 * sin(pi * k);
          if (k >= 1) {
            f.roll = 0;
            this.plant(f, w.tx, w.tz, w.ty, 0.22);
          }
        }
      });
    }
    if (this.walking && v > 2.8 && push < -15 && this.clock > this.skidAt) {
      this.skidAt = this.clock + 0.7;
      const f = feet.find((q) => q.down) ?? feet[0];
      this.land?.({ x: f.x, z: f.z, side: f.side, force: 1, skid: true });
    }
    let weight = 0, lean = 0, limit = 9, held = -1;
    feet.forEach((f, i) => {
      f.lx = ((f.x - x) * sx + (f.z - z) * sz) / size;
      f.lz = ((f.x - x) * fx + (f.z - z) * fz) / size;
      f.load = !f.down ? 0 : this.walking ? smoothstep(f.at, 0, 0.24) * (1 - smoothstep(f.at, 0.78, 1)) + 0.03 : 1;
      weight += f.load;
      lean += f.load * f.lx;
      if (f.down) {
        ankle(f.roll, joint);
        const d = hypot(f.lz + joint.z, f.lx - f.side * 0.098);
        limit = min(limit, joint.y + sqrt(max(0.05, LEG * LEG - d * d)) + KNEE);
        if (this.walking) held = i;
      }
    });
    if (!this.walking && this.clock > this.rest.next) {
      this.rest.side *= -1;
      this.rest.next = this.clock + 3.2 + Math.random() * 4.5;
    }
    limit = max(limit, 0.63);
    const both = weight || 1, hang = 1 - smoothstep(stay, 0.34, 0.5), idle = 1 - m;
    let bounce = 0;
    if (this.walking && hang > 0) {
      const gap = 0.5 - stay;
      if (held >= 0) bounce = -lerp(0.04, 0.066, r) * sin(pi * feet[held].at) * hang;
      else if (gap > 0) {
        const q = clamp(1 - phaseLeft / gap, 0, 1);
        bounce = lerp(0.026, 0.058, r) * 4 * q * (1 - q) * hang;
      }
    }
    const stand = 0.853 - 0.022 * m - 0.026 * r - 0.018 * heavy - clamp(-push * 32e-4, 0, 0.062) * m, goal = min(stand + bounce, limit), h = this.hip;
    h.y = min(s.y.to(goal, dt), limit + 0.01);
    h.x = s.x.to(m * (lean / both) * lerp(0.62, 0.26, r) + idle * this.rest.side * 0.03, dt);
    h.z = s.z.to(clamp(push * 42e-4, -0.055, 0.05), dt);
    const apart = clamp((feet[1].lz - feet[0].lz) / 0.8, -1, 1);
    h.yaw = s.yaw.to(-apart * lerp(0.16, 0.27, r) * m, dt);
    h.roll = s.roll.to((feet[1].load - feet[0].load) / both * 0.06 * m + idle * this.rest.side * 0.038, dt);
    this.twist = s.twist.to(apart * lerp(0.34, 0.62, r) * m, dt);
    this.lean = s.lean.to(0.035 * m + 0.125 * r + clamp(push * 0.03, -0.32, 0.36) - 0.085 * heavy, dt);
    this.bank = s.bank.to(clamp(-shove * 0.028, -0.24, 0.24), dt);
    for (const i of [0, 1]) this.arms[i] = s.arms[i].to(clamp((feet[1 - i].lz - 0.06) / 0.42, -1.1, 1.1) * lerp(0.46, 1, r) * m + clamp(-push * 0.026, -0.34, 0.55), dt);
  }
  /** The ankle a boot needs, measured from the body, and which way the toes point. */
  reach(i, yaw) {
    const f = this.feet[i];
    ankle(f.roll, joint);
    const a = wrap(f.yaw - yaw);
    return { x: f.lx + sin(a) * joint.z, y: f.y + joint.y, z: f.lz + cos(a) * joint.z, yaw: a, roll: f.roll };
  }
};

// app/games/day-shift/decal.ts
var made = /* @__PURE__ */ new Map();
function logoTexture(part = "full", ink = inks.light, px = 512, bg) {
  const id = [part, ink.blue, ink.dark, ink.car, px, bg].join(), old = made.get(id);
  if (old) return old;
  const [, , w, h] = frame[part], c = document.createElement("canvas"), pad = bg ? 0.06 : 0.01;
  c.width = px;
  c.height = Math.round(px * (h / w * (1 - 2 * pad) + 2 * pad));
  const g = c.getContext("2d");
  if (bg) {
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
  }
  drawLogo(g, c.width * pad, c.width * pad, c.width * (1 - 2 * pad), c.height - c.width * 2 * pad, part, ink);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.ratio = c.height / c.width;
  made.set(id, t);
  return t;
}
function logoDecal(w, o = {}) {
  const map = logoTexture(o.part, o.ink, o.px, o.bg), m = o.glow ? new MeshBasicMaterial({ map, transparent: !o.bg, toneMapped: false }) : new MeshStandardMaterial({ map, transparent: !o.bg, roughness: o.rough ?? 0.5 });
  if (!o.bg) {
    m.polygonOffset = true;
    m.polygonOffsetFactor = -2;
    m.polygonOffsetUnits = -2;
    m.depthWrite = false;
  }
  const mesh = new Mesh(new PlaneGeometry(w, w * map.userData.ratio), m);
  mesh.userData.soft = true;
  return mesh;
}

// app/games/day-shift/crew/patch.ts
var shapes = /* @__PURE__ */ new Map();
var skins = /* @__PURE__ */ new Map();
function lay(s, key) {
  const old = shapes.get(key);
  if (old !== void 0) return old;
  const nx = 10, ny = 6, z = new Float32Array((nx + 1) * (ny + 1)).fill(-9), ax = (i) => s.x + (i / nx - 0.5) * s.w, ay = (j) => s.y + (j / ny - 0.5) * s.h;
  for (const name of s.parts) {
    const k = home(name), p = k?.head.parts[name];
    if (!k || !p) continue;
    const [va, , ia, ic] = p.l[0], v = (i) => {
      const a = (va + k.index[ia + i]) * 3;
      return [k.pos[a] / 16e3, k.pos[a + 1] / 16e3, k.pos[a + 2] / 16e3 * s.dir];
    };
    for (let t = 0; t < ic; t += 3) {
      const a = v(t), b = v(t + 1), c = v(t + 2);
      if (Math.max(a[2], b[2], c[2]) < 0) continue;
      const x0 = Math.min(a[0], b[0], c[0]), x1 = Math.max(a[0], b[0], c[0]), y0 = Math.min(a[1], b[1], c[1]), y1 = Math.max(a[1], b[1], c[1]);
      if (x1 < ax(0) || x0 > ax(nx) || y1 < ay(0) || y0 > ay(ny)) continue;
      const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(d) < 1e-10) continue;
      for (let j = 0; j <= ny; j++) {
        const y = ay(j);
        if (y < y0 || y > y1) continue;
        for (let i = 0; i <= nx; i++) {
          const x = ax(i);
          if (x < x0 || x > x1) continue;
          const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d;
          if (u < -1e-3 || w < -1e-3 || u + w > 1.001) continue;
          const h = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * w, n = i + j * (nx + 1);
          if (h > z[n]) z[n] = h;
        }
      }
    }
  }
  if (z.filter((h) => h > -5).length < z.length * 0.6) {
    shapes.set(key, null);
    return null;
  }
  for (let r = 0; r < 3; r++) for (let i = 0; i < z.length; i++) if (z[i] < -5) {
    const c = i % (nx + 1);
    z[i] = Math.max(c ? z[i - 1] : -9, c < nx ? z[i + 1] : -9, z[i - nx - 1] ?? -9, z[i + nx + 1] ?? -9);
  }
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    let sum = 0, n = 0;
    for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) {
      const a = i + q, b = j + r;
      if (a >= 0 && b >= 0 && a <= nx && b <= ny) {
        sum += z[a + b * (nx + 1)];
        n++;
      }
    }
    pos.push(ax(i), ay(j), (Math.max(sum / n, z[i + j * (nx + 1)]) + 45e-4) * s.dir);
    uv.push(s.dir > 0 ? i / nx : 1 - i / nx, j / ny);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = i + j * (nx + 1), b = a + nx + 1;
    if (s.dir > 0) idx.push(a, a + 1, b + 1, a, b + 1, b);
    else idx.push(a, b + 1, a + 1, a, b, b + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  shapes.set(key, g);
  return g;
}
var print = (s) => {
  const id = [s.part, s.ink.blue, s.ink.dark, s.bg].join(), old = skins.get(id);
  if (old) return old;
  const m = new MeshStandardMaterial({ map: logoTexture(s.part, s.ink, s.px, s.bg), transparent: !s.bg, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.name = "shared";
  skins.set(id, m);
  return m;
};
var cloth = ["vest", "shirt", "stripe", "belly"];
function patches(parts, rest) {
  const vest = parts.includes("vest"), out = [], on = cloth.filter((p) => parts.includes(p)), list = [];
  list.push({ parts: on, x: 0, y: 1.265, w: 0.235, h: 0.082, dir: -1, bone: "chest", part: "full", ink: inks.light, bg: vest ? "#ffffff" : void 0, px: 512 });
  list.push({ parts: on, x: 0.078, y: 1.29, w: 0.062, h: 0.066, dir: 1, bone: "chest", part: "mark", ink: inks.light, bg: vest ? "#ffffff" : void 0, px: 128 });
  if (parts.includes("hat_hard")) list.push({ parts: ["hat_hard"], x: 0, y: 0, w: 0.072, h: 0.077, dir: 1, bone: "head", part: "mark", ink: inks.light, bg: "#ffffff", px: 128 });
  for (const s of list) {
    const key = [s.bone, s.dir, s.part, s.x, ...s.parts].join();
    if (s.bone === "head") {
      const k = home("hat_hard");
      if (!k) continue;
      const p = k.head.parts.hat_hard.l[0];
      let top = -9;
      for (let i = 0; i < p[1]; i++) top = Math.max(top, k.pos[(p[0] + i) * 3 + 1] / 16e3);
      s.y = top - 0.052;
    }
    const g = lay(s, key);
    if (!g) continue;
    const m = new Mesh(g, print(s)), r = rest[s.bone];
    m.position.set(-r.x, -r.y, -r.z);
    m.receiveShadow = true;
    out.push({ bone: s.bone, mesh: m });
  }
  return out;
}

// app/games/day-shift/crew/body.ts
var pi2 = Math.PI;
var half = pi2 / 2;
var { clamp: clamp2, lerp: lerp2, smoothstep: smoothstep2 } = MathUtils;
var Y = new Vector3(0, 1, 0);
var X = new Vector3(1, 0, 0);
var v1 = new Vector3();
var v2 = new Vector3();
var v3 = new Vector3();
var v4 = new Vector3();
var v5 = new Vector3();
var q1 = new Quaternion();
var q2 = new Quaternion();
var q3 = new Quaternion();
var m1 = new Matrix4();
var m2 = new Matrix4();
var euler = new Euler();
var sides = [-1, 1];
var wave = (t) => Math.sin(t * 2 * pi2);
function aim(out, rest, restHinge, dir, hinge) {
  const basis = (m, d, h) => {
    v3.copy(d).normalize();
    v4.crossVectors(h, v3).normalize();
    v5.crossVectors(v3, v4);
    return m.makeBasis(v5, v3, v4);
  };
  basis(m1, rest, restHinge).invert();
  return out.setFromRotationMatrix(basis(m2, dir, hinge).multiply(m1));
}
var Person = class {
  constructor(style) {
    this.style = style;
    this.root = new Group();
    this.bone = {};
    this.rest = {};
    this.act = "none";
    this.actAt = 0;
    this.mood = "calm";
    /** 0 is standing, 1 is loaded like a spring. */
    this.squat = 0;
    this.gaze = null;
    // world point to look at
    this.hand = null;
    // root-space point the right hand works on
    this.look2 = { x: 0, y: 0 };
    this.blinkAt = 1.4;
    this.blink = 0;
    this.dart = { x: 0, y: 0, next: 0 };
    this.gait = new Gait();
    this.blend = { air: 0, kneel: 0, carry: 0 };
    this.lastPush = 0;
    this.headYaw = 0;
    this.arch = 0;
    this.shown = "none";
    this.seed = Math.random() * 20;
    this.cell = null;
    this.prints = [];
    const list = [];
    for (const [name, parent, at] of kit().head.bones) {
      const b = new Bone();
      b.name = name;
      const here = new Vector3(...at);
      this.rest[name] = here;
      if (parent >= 0) {
        const up = list[parent];
        b.position.copy(here).sub(this.rest[up.name]);
        up.add(b);
      } else {
        b.position.copy(here);
        this.root.add(b);
      }
      list.push(b);
      this.bone[name] = b;
    }
    this.mesh = new SkinnedMesh(assemble(style.parts, style.colors, style.far), material());
    this.root.add(this.mesh);
    this.root.updateMatrixWorld(true);
    this.mesh.bind(new Skeleton(list));
    this.bone.head.scale.setScalar(1.09);
    for (const s of ["L", "R"]) this.bone["hand" + s].scale.setScalar(1.1);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.boundingSphere = new Sphere(new Vector3(0, 0.95, 0), 1.5);
    this.mesh.geometry.boundingSphere = this.mesh.boundingSphere;
    this.root.scale.setScalar(style.height ?? 1);
    this.badge();
    const chain = (u, l, e, side) => {
      const a = this.rest[l].clone().sub(this.rest[u]), b = this.rest[e].clone().sub(this.rest[l]);
      return { upper: this.bone[u], lower: this.bone[l], end: this.bone[e], a, b, la: a.length(), lb: b.length(), side };
    };
    this.legs = sides.map((s) => {
      const n = s > 0 ? "L" : "R";
      return chain("thigh" + n, "shin" + n, "foot" + n, s);
    });
    this.arms = sides.map((s) => {
      const n = s > 0 ? "L" : "R";
      return chain("arm" + n, "fore" + n, "hand" + n, s);
    });
  }
  badge() {
    for (const m of this.prints) m.removeFromParent();
    this.prints = [];
    if (!this.style.crew) return;
    for (const { bone, mesh } of patches(this.style.parts, this.rest)) {
      this.bone[bone].add(mesh);
      this.prints.push(mesh);
    }
  }
  restyle(style) {
    this.style = style;
    this.mesh.geometry.dispose();
    this.mesh.geometry = assemble(style.parts, style.colors, style.far);
    this.mesh.geometry.boundingSphere = this.mesh.boundingSphere;
    this.root.scale.setScalar(style.height ?? 1);
    this.badge();
  }
  dispose() {
    if (this.cell) {
      this.cell.geometry.dispose();
      this.cell.material.dispose();
    }
    this.mesh.geometry.dispose();
    this.mesh.skeleton.dispose();
  }
  play(act, mood) {
    if (this.act !== act) {
      this.act = act;
      this.actAt = 0;
    }
    if (mood) this.mood = mood;
  }
  // ---------------------------------------------------------------- helpers
  spin(b, out) {
    out.identity();
    for (let o = b; o && o !== this.root; o = o.parent) out.premultiply(o.quaternion);
    return out;
  }
  at(b, out) {
    out.set(0, 0, 0);
    for (let o = b; o && o !== this.root; o = o.parent) out.applyQuaternion(o.quaternion).add(o.position);
    return out;
  }
  /** Two-link IK in root space. The pole says which way the knee or elbow points. */
  reach(c, goal, pole, end) {
    const from = this.at(c.upper, new Vector3()), dir = v1.subVectors(goal, from);
    const d = clamp2(dir.length(), 0.06, c.la + c.lb - 3e-3);
    dir.normalize();
    const hinge = v2.crossVectors(pole, dir);
    if (hinge.lengthSq() < 1e-6) hinge.copy(X);
    hinge.normalize();
    const along = (d * d + c.la * c.la - c.lb * c.lb) / (2 * d), off = Math.sqrt(Math.max(0, c.la * c.la - along * along));
    const bend = new Vector3().crossVectors(dir, hinge).normalize();
    const knee = new Vector3().copy(dir).multiplyScalar(along).addScaledVector(bend, off);
    const tip = new Vector3().copy(dir).multiplyScalar(d).sub(knee);
    const h = hinge.clone();
    const up = aim(new Quaternion(), c.a, X, knee, h), low = aim(new Quaternion(), c.b, X, tip, h);
    this.spin(c.upper.parent, q1).invert();
    c.upper.quaternion.copy(q1).multiply(up);
    c.lower.quaternion.copy(up).invert().multiply(low);
    if (end) c.end.quaternion.copy(low).invert().multiply(end);
  }
  arm(i, swing, spread, bend, twist = 0, wrist = 0, k = 1) {
    const a = this.arms[i], s = a.side;
    q1.setFromEuler(euler.set(-swing, twist * s, spread * s, "YXZ"));
    a.upper.quaternion.slerp(q1, k);
    q1.setFromEuler(euler.set(-bend, 0, 0));
    a.lower.quaternion.slerp(q1, k);
    q1.setFromEuler(euler.set(-wrist, 0, 0));
    a.end.quaternion.slerp(q1, k);
  }
  armTo(i, x, y, z, k = 1, out = 0.7) {
    const a = this.arms[i], s = a.side;
    const u = a.upper.quaternion.clone(), l = a.lower.quaternion.clone();
    this.reach(a, new Vector3(x, y, z), new Vector3(s * out, -1, -0.35));
    a.upper.quaternion.slerp(u, 1 - k);
    a.lower.quaternion.slerp(l, 1 - k);
  }
  // ---------------------------------------------------------------- face
  face(t, dt) {
    const b = this.bone, m = this.mood;
    if (t > this.blinkAt) {
      this.blink = 0.16;
      this.blinkAt = t + 1.6 + Math.random() * 3.4;
    }
    this.blink = Math.max(0, this.blink - dt);
    if (t > this.dart.next) {
      this.dart = { x: (Math.random() - 0.5) * 0.5, y: (Math.random() - 0.5) * 0.22, next: t + 0.7 + Math.random() * 2.6 };
    }
    let ex = this.dart.x * 0.6, ey = this.dart.y * 0.6;
    if (this.gaze) {
      ex = clamp2(this.look2.x * 1.1, -0.55, 0.55);
      ey = clamp2(this.look2.y, -0.35, 0.35);
    }
    const wide = m === "wow" || m === "zap", narrow = m === "smug" || m === "grit";
    const shut = this.blink > 0 ? Math.sin(this.blink / 0.16 * pi2) : 0;
    const open = wide ? -1.05 : narrow ? -0.38 : m === "sad" ? -0.36 : m === "happy" ? -0.6 : -0.68;
    for (const s of sides) {
      const n = s > 0 ? "L" : "R";
      b["eye" + n].rotation.set(-ey, ex, 0);
      b["lid" + n].rotation.x = lerp2(open, 1, shut) + ey * -0.35;
      const brow = b["brow" + n], raise = wide ? 0.02 : m === "happy" ? 0.012 : m === "talk" ? 5e-3 : m === "grit" ? -0.01 : m === "sad" ? 4e-3 : m === "smug" && s > 0 ? 0.014 : 0;
      brow.position.y = this.rest["brow" + n].y - this.rest.head.y + raise + 25e-4 * Math.sin(t * 1.3 + this.seed);
      brow.rotation.z = s * (m === "grit" ? 0.34 : m === "sad" ? -0.36 : m === "smug" ? -0.12 : -0.02);
    }
    const talk = m === "talk" || this.act === "talk", beat = Math.abs(Math.sin(t * 13) * 0.6 + Math.sin(t * 21.7) * 0.4);
    let sx = 1, sy = 0, flip = 0, line = 1;
    if (talk) {
      sx = 0.7 + 0.2 * Math.sin(t * 9);
      sy = 0.22 + 0.58 * beat;
    } else if (m === "happy") {
      sx = 1.08;
      sy = 0.86;
    } else if (m === "wow") {
      sx = 0.56;
      sy = 0.95;
    } else if (m === "zap") {
      sx = 1.18;
      sy = 0.62 + 0.3 * wave(t * 9);
    } else if (m === "sad") {
      line = 0.82;
      flip = 1;
    } else if (m === "grit") {
      sx = 0.98;
      sy = 0.42;
    } else if (m === "smug") line = 0.9;
    const mouth = b.mouth, k = 1 - Math.exp(-dt * 24), smile = b.smile, shows = sy < 0.12;
    mouth.scale.x += (sx - mouth.scale.x) * k;
    mouth.scale.y += (sy - mouth.scale.y) * k;
    mouth.visible = true;
    if (shows) mouth.scale.setScalar(1e-3);
    else {
      if (mouth.scale.x < 0.1) mouth.scale.set(sx, sy, 1);
      mouth.scale.z = mouth.scale.x ** 2;
    }
    smile.scale.setScalar(shows ? line : 1e-3);
    smile.rotation.z = flip ? pi2 : m === "smug" ? 0.22 : 0;
  }
  /** Turn the neck and eyes toward a world point without breaking the neck. */
  lookAt(dt, base) {
    let yaw = 0, pitch = 0;
    if (this.gaze) {
      v1.copy(this.gaze);
      this.root.worldToLocal(v1);
      v1.sub(this.rest.head);
      yaw = clamp2(Math.atan2(v1.x, v1.z) - base, -1.15, 1.15);
      pitch = clamp2(Math.atan2(v1.y - 0.1, Math.hypot(v1.x, v1.z)), -0.6, 0.6);
      if (Math.abs(Math.atan2(v1.x, v1.z) - base) > 2.3) yaw = 0;
    }
    const k = 1 - Math.exp(-7 * dt);
    this.look2.x += (yaw - this.look2.x) * k;
    this.look2.y += (pitch - this.look2.y) * k;
    const b = this.bone;
    b.neck.rotation.set(-this.look2.y * 0.35, this.look2.x * 0.35, 0);
    b.head.rotation.set(-this.look2.y * 0.5, this.look2.x * 0.5, 0);
  }
  // ---------------------------------------------------------------- on foot
  /** speed is world units per second. air runs 0..1 through a jump, or -1 on the ground. */
  update(t, dt, speed = 0, air = -1) {
    const b = this.bone, f = this.blend, ease = (k) => 1 - Math.exp(-dt * k);
    t += this.seed;
    this.actAt += dt;
    f.air += ((air >= 0 ? 1 : 0) - f.air) * ease(air >= 0 ? 26 : 15);
    f.kneel += ((this.act === "kneel" ? 1 : 0) - f.kneel) * ease(8);
    f.carry += ((this.act === "carry" ? 1 : 0) - f.carry) * ease(9);
    this.root.updateWorldMatrix(true, false);
    const e = this.root.matrixWorld.elements, yaw = Math.atan2(e[8], e[10]), g = this.gait;
    g.update(dt, e[12], e[14], yaw, Math.max(0.5, Math.hypot(e[0], e[2])), speed, air >= 0, f.carry);
    const m = g.move, r = g.run, h = g.hip, breathe = Math.sin(t * 2.1);
    const low = this.squat;
    b.hips.position.set(h.x, h.y + breathe * 25e-4 - 0.3 * f.kneel - 0.23 * low, h.z - 0.05 * low);
    b.hips.rotation.set(g.lean * 0.3, h.yaw, h.roll + g.bank * 0.4, "YXZ");
    b.spine.rotation.set(g.lean * 0.42 + 0.3 * f.kneel + 0.42 * low + breathe * 6e-3, g.twist * 0.42, -h.roll * 0.9 + g.bank * 0.35);
    b.chest.rotation.set(g.lean * 0.28 - breathe * 0.012, g.twist * 0.58, -h.roll * 0.45 + g.bank * 0.25);
    this.lookAt(dt, 0);
    b.head.rotation.x -= g.lean * 0.78 + (h.y - 0.85) * 0.5 - 0.1 * f.kneel + 0.34 * low;
    b.head.rotation.y -= (h.yaw + g.twist) * 0.86;
    b.head.rotation.z -= g.bank * 0.6;
    this.legs.forEach((leg, i) => {
      const s = leg.side, q = g.reach(i, yaw), goal = new Vector3(q.x, q.y, q.z);
      let roll = q.roll, turn = q.yaw;
      if (f.air > 0.01) {
        const up = Math.sin(pi2 * clamp2(air < 0 ? 1 : air, 0, 1));
        v3.set(s * 0.12, 0.1 + 0.2 * up * (i ? 1 : 0.55), -0.012 + (i ? 0.15 : -0.17) * up);
        goal.lerp(v3, f.air);
        roll = lerp2(roll, 0.45 * up, f.air);
        turn *= 1 - f.air;
      }
      if (f.kneel > 0.01) {
        v3.set(s * 0.13, i ? 0.1 : 0.13, i ? 0.24 : -0.33);
        goal.lerp(v3, f.kneel);
        roll = lerp2(roll, i ? 0 : 1.15, f.kneel);
      }
      q3.setFromEuler(euler.set(roll, turn, 0, "YXZ"));
      this.reach(leg, goal, new Vector3(s * 0.1 + Math.sin(turn) * 0.6, 0.05, 1), q3.clone());
    });
    this.arms.forEach((a, i) => {
      const swing = g.arms[i];
      this.arm(i, swing + 0.03 * breathe * (1 - m) - 0.1 * r, 0.075 + 0.05 * r + 0.012 * breathe + Math.abs(g.bank) * 0.5, 0.16 + lerp2(0.14, 1.36, r) * m + Math.max(0, swing) * 0.3, 0, 0.06);
      if (f.air > 0.02) this.arm(i, 0.35, 0.62 + 0.3 * Math.sin(pi2 * clamp2(air, 0, 1)), 0.55, 0, 0, f.air * 0.85);
      if (f.carry > 0.01) this.armTo(i, a.side * 0.155, 1.075 + (h.y - 0.85), 0.33, f.carry, 0.9);
      if (low > 0.01) this.arm(i, -0.95, 0.22, 0.3, 0, 0, low);
    });
    if (this.act !== "kneel" && this.act !== "carry" && this.act !== "none") this.gesture(t, dt);
    else this.shown = "none";
    if (this.hand) this.armTo(0, this.hand.x, this.hand.y, this.hand.z, 1, 0.55);
    if (this.act === "phone" && !this.cell) {
      const r2 = this.rest.head;
      this.cell = new Mesh(new BoxGeometry(0.016, 0.17, 0.082), new MeshStandardMaterial({ color: 1776929, roughness: 0.35 }));
      this.cell.position.set(-0.172 - r2.x, 1.545 - r2.y, 0.05 - r2.z);
      this.cell.rotation.set(-0.35, 0.12, 0.1);
      this.bone.head.add(this.cell);
    }
    if (this.cell) this.cell.visible = this.act === "phone";
    this.face(t, dt);
  }
  // ---------------------------------------------------------------- acting
  gesture(t, dt) {
    const b = this.bone, a = this.actAt, k = smoothstep2(a, 0, 0.22), A = this.act;
    if (this.shown !== A) this.shown = A;
    const s = Math.sin, big = Math.sin(t * 7.5);
    switch (A) {
      case "wave":
        this.arm(0, 0.35, 2.45 + 0.3 * s(t * 11), 0.55, 0, 0, k);
        b.spine.rotation.z += 0.05 * k;
        break;
      case "talk": {
        const g = s(t * 2.3) * 0.5 + 0.5, h = s(t * 3.1 + 1) * 0.5 + 0.5;
        this.arm(0, 0.42 + 0.35 * g, 0.24, 1.05 + 0.45 * h, 0.35, 0.2, k * 0.92);
        this.arm(1, 0.36 + 0.3 * h, 0.2, 0.85 + 0.4 * g, 0.35, 0.2, k * 0.72);
        b.chest.rotation.y += 0.07 * s(t * 1.7) * k;
        b.head.rotation.x += 0.05 * s(t * 4.4) * k;
        b.head.rotation.z = 0.06 * s(t * 1.9) * k;
        break;
      }
      case "think":
        this.armTo(0, 0.03, 1.4, 0.16, k, 0.2);
        this.armTo(1, -0.1, 1.13, 0.2, k, 0.6);
        b.head.rotation.z = 0.11 * k;
        b.head.rotation.x -= 0.06 * k;
        break;
      case "phone":
        this.armTo(0, -0.165, 1.52, 0.055, k, 0.8);
        b.head.rotation.z = -0.07 * k;
        break;
      case "write":
        this.armTo(1, 0.1, 1.12, 0.27, k, 0.8);
        this.armTo(0, 0.03 + 0.03 * s(t * 9), 1.17 + 0.012 * s(t * 13), 0.27, k, 0.8);
        b.head.rotation.x += 0.34 * k;
        break;
      case "inspect":
        this.armTo(0, -0.05 + 0.05 * s(t * 2), 1.36 + 0.03 * s(t * 3), 0.36, k, 0.5);
        this.armTo(1, 0.13, 1.12, 0.22, k, 0.8);
        b.spine.rotation.x += 0.2 * k;
        b.head.rotation.x += 0.08 * s(t * 1.6) * k;
        break;
      case "point":
        this.arm(0, 1.5, 0.1, 0.08, 0, 0, k);
        b.chest.rotation.y += 0.16 * k;
        break;
      case "thumbs":
        this.armTo(0, -0.17, 1.24, 0.35, k, 0.7);
        break;
      case "shrug": {
        const e = k * (1 - smoothstep2(a, 1.1, 1.6) * 0.6);
        this.arm(0, 0.55, 0.52, 1.35, -0.9, 0.2, e);
        this.arm(1, 0.55, 0.52, 1.35, -0.9, 0.2, e);
        b.head.rotation.z = 0.16 * e;
        b.chest.position.y = 0.14 + 0.014 * e;
        break;
      }
      case "facepalm":
        this.armTo(0, -0.01, 1.53, 0.175, k, 0.9);
        b.head.rotation.x += 0.36 * k;
        b.head.rotation.y = 0.1 * s(t * 3) * k;
        b.spine.rotation.x += 0.12 * k;
        break;
      case "arms":
        this.armTo(0, 0.115, 1.155, 0.185, k, 1.2);
        this.armTo(1, -0.115, 1.115, 0.2, k, 1.2);
        break;
      case "cheer": {
        const hop = Math.abs(s(t * 8));
        b.hips.position.y += 0.085 * hop * k;
        this.arm(0, 0.3, 2.75 + 0.16 * big, 0.35, 0, 0, k);
        this.arm(1, 0.3, 2.75 - 0.16 * big, 0.35, 0, 0, k);
        this.legs.forEach((l) => this.reach(l, new Vector3(l.side * 0.13, 0.1 + 0.075 * hop * k, -0.012), new Vector3(l.side * 0.2, 0, 1)));
        break;
      }
      case "high":
        this.arm(0, 2.9, 0.25, 0.12, 0, 0, k);
        break;
      case "dance": {
        const beat = t * 2, x = s(beat * pi2), y = Math.abs(s(beat * 2 * pi2)), n = Math.floor(beat / 4) % 3;
        b.hips.position.x += 0.075 * x * k;
        b.hips.position.y -= (0.03 + 0.055 * y) * k;
        b.hips.rotation.z = 0.15 * x * k;
        b.hips.rotation.y = 0.24 * x * k;
        b.spine.rotation.z = -0.17 * x * k;
        b.chest.rotation.y = -0.3 * x * k;
        b.head.rotation.z = 0.14 * x * k;
        b.head.rotation.x += 0.1 * y * k;
        if (n === 0) {
          this.arm(0, 0.6 + 0.9 * y, 0.35, 1.55, 0, 0, k);
          this.arm(1, 0.6 + 0.9 * (1 - y), 0.35, 1.55, 0, 0, k);
        } else if (n === 1) {
          this.arm(0, 0.2, 1.55 + 0.35 * x, 0.95 * (1 + x * 0.5), 0, 0, k);
          this.arm(1, 0.2, 1.55 - 0.35 * x, 0.95 * (1 - x * 0.5), 0, 0, k);
        } else {
          this.arm(0, 0.25, 2.6 + 0.25 * x, 0.45, 0, 0, k);
          this.arm(1, 0.3, 0.55, 1.75, 0.6, 0, k);
        }
        this.legs.forEach((l) => {
          const up = Math.max(0, l.side * x) * 0.075 * k;
          this.reach(l, new Vector3(l.side * (0.15 + 0.02 * y), 0.1 + up, -0.012 + 0.03 * l.side * x), new Vector3(l.side * 0.28, 0, 1));
        });
        break;
      }
      case "zap": {
        const j = () => (Math.random() - 0.5) * 0.17;
        b.hips.position.x += j() * 0.4;
        b.hips.position.y += 0.06 + j() * 0.3;
        b.spine.rotation.set(-0.12 + j(), j(), j());
        b.head.rotation.set(-0.12 + j(), j(), j());
        this.arm(0, 0.5 + j(), 1.55 + j(), 0.35 + j(), 0, 0, 1);
        this.arm(1, 0.5 + j(), 1.55 + j(), 0.35 + j(), 0, 0, 1);
        this.legs.forEach((l) => this.reach(l, new Vector3(l.side * 0.21 + j() * 0.3, 0.15, j() * 0.4), new Vector3(l.side * 0.6, 0, 1)));
        break;
      }
      case "work": {
        const r = a * 8.5;
        this.armTo(0, -0.05 + 0.018 * s(r), 1.22 + 0.018 * Math.cos(r), 0.4, k, 0.55);
        this.armTo(1, 0.12, 1.2, 0.38, k, 0.6);
        b.spine.rotation.x += 0.09 * k;
        b.head.rotation.x += 0.13 * k;
        break;
      }
      case "hammer": {
        const c = a * 1.55 % 1, h = c < 0.55 ? smoothstep2(c, 0, 0.55) : 1 - smoothstep2(c, 0.55, 0.7);
        this.arm(0, 1 + 1.5 * h, 0.18, 1.1 * h + 0.25, 0, 0, k);
        this.armTo(1, 0.08, 0.98, 0.34, k, 0.6);
        b.spine.rotation.x += (0.22 - 0.2 * h) * k;
        break;
      }
      case "slam": {
        const down = smoothstep2(a, 0, 0.16), up = smoothstep2(a, 0.7, 1.02), lie = down * (1 - up), kick = smoothstep2(a, 0.1, 0.24) * (1 - smoothstep2(a, 0.34, 0.62));
        b.hips.position.y = lerp2(b.hips.position.y, 0.19, lie);
        b.hips.position.z += 0.3 * lie;
        b.hips.rotation.set(1.52 * lie, 0, 0.06 * s(a * 30) * lie * (1 - smoothstep2(a, 0.3, 0.6)));
        b.spine.rotation.set(-0.1 * lie - 0.25 * kick, 0, 0);
        b.chest.rotation.set(-0.12 * lie, 0, 0);
        b.head.rotation.set(-0.55 * lie, 0.12 * s(a * 9) * up, 0);
        this.arm(0, 2.55, 0.55, 0.35, 0, 0, lie);
        this.arm(1, 2.55, 0.55, 0.35, 0, 0, lie);
        this.legs.forEach((l) => {
          const g = new Vector3(l.side * lerp2(0.112, 0.16, lie), lerp2(0.1, lerp2(0.12, 0.86, kick), lie), lerp2(-0.012, lerp2(-0.52, -0.12, kick), lie));
          q3.setFromEuler(euler.set(lerp2(0, 1.5 + 1.2 * kick, lie), 0, 0));
          this.reach(l, g, new Vector3(l.side * 0.2, -1, -0.3).lerp(new Vector3(l.side * 0.1, 0.05, 1), 1 - lie), q3.clone());
        });
        break;
      }
      case "sit": {
        b.hips.position.y = 0.5;
        b.hips.position.z = -0.1;
        this.legs.forEach((l) => this.reach(l, new Vector3(l.side * 0.13, 0.1, 0.34), new Vector3(l.side * 0.12, 1, 0.6)));
        this.arm(0, 0.72, 0.1, 0.8, 0, 0, k);
        this.arm(1, 0.72, 0.1, 0.8, 0, 0, k);
        break;
      }
    }
    void dt;
  }
  // ---------------------------------------------------------------- on the board
  /** Ride in the board's travel frame. Feet stay glued to the grip unless the deck is flipping. */
  ride(p, speed, steer, t, dt) {
    const b = this.bone;
    this.actAt += dt;
    const pushing = p.air || p.locked ? 0 : clamp2(p.push, 0, 1), stroke = Math.asin(pushing) / pi2, phase = pushing < this.lastPush ? 1 - stroke : stroke;
    this.lastPush = pushing;
    const stance = Math.cos(p.yaw), lead = stance >= 0 ? 1 : -1, coast = clamp2(Math.abs(speed) / 8, 0, 1), carve = steer * coast;
    const weight = p.air ? 0 : clamp2(p.pitch / 0.235, -1, 1), low = Math.max(p.crouch, p.locked ? 0.42 : 0.3 * Math.abs(weight)), tuck = p.tuck, grab = p.grab ?? 0, grip = p.grip ?? { toe: 1, nose: 0, lead: true };
    const face = p.yaw - half, bal = p.locked ? Math.sin(t * 5) * 0.13 : 0, breathe = Math.sin(3.4 * t);
    const yaw = Math.atan2(-Math.sin(face), Math.cos(face)), want = clamp2(yaw + steer * 0.34, -1.7, 1.7);
    this.headYaw = lerp2(this.headYaw, want, 1 - Math.exp(-14 * dt));
    const open = 0.6 * pushing * lead, look = this.headYaw;
    b.hips.rotation.set(0, face + open, 0);
    b.hips.position.set(0.085 + 0.09 * low + 0.05 * tuck + 0.05 * grab - 0.15 * pushing, 0.885 - 0.27 * low - 0.21 * tuck - 0.07 * coast - 0.1 * grab + 6e-3 * breathe, 0.012 * stance).applyAxisAngle(Y, p.yaw);
    b.hips.position.x += 0.085 * carve * (1 - pushing);
    b.hips.position.z += 0.07 * pushing + 0.15 * weight;
    b.hips.position.y -= 0.15 * pushing;
    b.spine.rotation.set(0.2 + 0.42 * low + 0.3 * tuck + 0.16 * pushing + coast * 0.13 + 0.4 * grab, look * 0.28 + bal - open, -0.06 * look * coast - 0.18 * pushing * lead + 0.16 * carve + bal, "YXZ");
    b.chest.rotation.set(0.05 + 0.12 * low, look * 0.24, 0, "YXZ");
    b.neck.rotation.set(-0.1 - 0.2 * low - 0.15 * tuck, look * 0.22, 0, "YXZ");
    b.head.rotation.set(-0.12 - 0.22 * low - 0.18 * tuck - 0.2 * grab, look * 0.24, 0.06 * carve, "YXZ");
    const loose = p.air && (p.flip || Math.abs(Math.sin(p.spin - p.yaw)) > 1e-3) ? smoothstep2(p.air, 0.06, 0.24) * (1 - smoothstep2(p.air, 0.6, 0.79)) : 0;
    const deck = new Quaternion().setFromEuler(euler.set(p.pitch, p.spin, p.roll, "YXZ")).multiply(q1.setFromAxisAngle(Y, p.yaw - p.spin)).slerp(q2.setFromAxisAngle(Y, p.yaw), loose);
    const flick = smoothstep2(p.air, 0.06, 0.25) * (1 - smoothstep2(p.air, 0.25, 0.54));
    this.legs.forEach((leg) => {
      const side = leg.side, front = 0.5 + 0.5 * side * stance, drag = p.nollie ? 1 - front : front, kick = drag * flick * p.flip, toe = side * lerp2(0.1, 0.46, front);
      const sole = new Vector3(kick * 0.17, 0.031, side * (lerp2(0.36, 0.31, front) + lerp2(-0.05 * tuck, 0.09 * flick, drag))).applyQuaternion(deck);
      sole.y += 0.165 + loose * lerp2(0.24, 0.3, drag);
      const turn = new Quaternion().setFromEuler(euler.set(0.3 * kick, -half + toe, kick * 0.3, "YXZ")).premultiply(deck);
      if (pushing) {
        if (side === lead) {
          sole.z -= pushing * 0.03;
          turn.slerp(q1.identity(), pushing * 0.9);
        } else {
          const st = smoothstep2(pushing, 0, 0.62), drive = smoothstep2(phase, 0.29, 0.72), plant = smoothstep2(phase, 0.21, 0.34) * (1 - smoothstep2(phase, 0.63, 0.81)), off = smoothstep2(phase, 0.52, 0.73) * (1 - smoothstep2(phase, 0.73, 0.94));
          sole.x = lerp2(sole.x, -lead * 0.34, st);
          sole.z = lerp2(sole.z, 0.25 - 0.72 * drive, smoothstep2(pushing, 0, 0.81));
          sole.y = lerp2(sole.y + 0.09 * st, 0, plant) + 0.12 * off;
          turn.slerp(q1.setFromEuler(euler.set(0.7 * off, 0, 0)), st);
        }
      }
      const ankle2 = new Vector3(0, 0.1, -0.045).applyQuaternion(turn).add(sole);
      this.reach(leg, ankle2, new Vector3(side * 0.42, 0.05, 1).applyQuaternion(turn), turn);
    });
    this.arch += ((p.air ? 1 : 0) - this.arch) * (1 - Math.exp(-dt * 12));
    const flap = Math.sin(t * 6.4) * 0.06 * coast, air = this.arch, sw = 0.38 * pushing * Math.cos(pi2 * phase);
    this.arm(0, 0.16 + 0.25 * low + sw + bal, 0.62 + 0.52 * air + 0.3 * Math.abs(bal) * 3 + flap + 0.18 * low, 0.5 - 0.12 * air, 0, 0);
    this.arm(1, 0.16 + 0.25 * low - sw - bal, 0.62 + 0.52 * air + 0.3 * Math.abs(bal) * 3 - flap + 0.18 * low, 0.5 - 0.12 * air, 0, 0);
    if (grab > 0.02) {
      const front = lead > 0 ? 1 : 0, i = grip.lead ? front : 1 - front, edge = new Vector3(grip.toe * 0.2 * lead, 0.05, grip.nose * 0.6).applyQuaternion(deck);
      edge.y += 0.165;
      this.armTo(i, edge.x, edge.y + 0.05, edge.z, grab, 0.4);
      this.arm(1 - i, 0.3, 2.05, 0.35, 0, 0, grab * 0.8);
    }
    this.mood = p.locked || p.air ? "grit" : this.mood === "zap" ? "calm" : this.mood === "wow" || this.mood === "grit" ? "happy" : this.mood;
    this.face(t, dt);
  }
};

// node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js
var _tempNormal = new Vector3();
function getUv(faceDirVector, normal, uvAxis, projectionAxis, radius, sideLength) {
  const totArcLength = 2 * Math.PI * radius / 4;
  const centerLength = Math.max(sideLength - 2 * radius, 0);
  const halfArc = Math.PI / 4;
  _tempNormal.copy(normal);
  _tempNormal[projectionAxis] = 0;
  _tempNormal.normalize();
  const arcUvRatio = 0.5 * totArcLength / (totArcLength + centerLength);
  const arcAngleRatio = 1 - _tempNormal.angleTo(faceDirVector) / halfArc;
  if (Math.sign(_tempNormal[uvAxis]) === 1) {
    return arcAngleRatio * arcUvRatio;
  } else {
    const lenUv = centerLength / (totArcLength + centerLength);
    return lenUv + arcUvRatio + arcUvRatio * (1 - arcAngleRatio);
  }
}
var RoundedBoxGeometry = class _RoundedBoxGeometry extends BoxGeometry {
  /**
   * Constructs a new rounded box geometry.
   *
   * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
   * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
   * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
   * @param {number} [segments=2] - Number of segments that form the rounded corners.
   * @param {number} [radius=0.1] - The radius of the rounded corners.
   */
  constructor(width = 1, height = 1, depth = 1, segments = 2, radius = 0.1) {
    const totalSegments = segments * 2 + 1;
    radius = Math.min(width / 2, height / 2, depth / 2, radius);
    super(1, 1, 1, totalSegments, totalSegments, totalSegments);
    this.type = "RoundedBoxGeometry";
    this.parameters = {
      width,
      height,
      depth,
      segments,
      radius
    };
    if (totalSegments === 1) return;
    const geometry2 = this.toNonIndexed();
    this.index = null;
    this.attributes.position = geometry2.attributes.position;
    this.attributes.normal = geometry2.attributes.normal;
    this.attributes.uv = geometry2.attributes.uv;
    const position = new Vector3();
    const normal = new Vector3();
    const box = new Vector3(width, height, depth).divideScalar(2).subScalar(radius);
    const positions = this.attributes.position.array;
    const normals = this.attributes.normal.array;
    const uvs = this.attributes.uv.array;
    const faceTris = positions.length / 6;
    const faceDirVector = new Vector3();
    const halfSegmentSize = 0.5 / totalSegments;
    for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
      position.fromArray(positions, i);
      normal.copy(position);
      normal.x -= Math.sign(normal.x) * halfSegmentSize;
      normal.y -= Math.sign(normal.y) * halfSegmentSize;
      normal.z -= Math.sign(normal.z) * halfSegmentSize;
      normal.normalize();
      positions[i + 0] = box.x * Math.sign(position.x) + normal.x * radius;
      positions[i + 1] = box.y * Math.sign(position.y) + normal.y * radius;
      positions[i + 2] = box.z * Math.sign(position.z) + normal.z * radius;
      normals[i + 0] = normal.x;
      normals[i + 1] = normal.y;
      normals[i + 2] = normal.z;
      const side = Math.floor(i / faceTris);
      switch (side) {
        case 0:
          faceDirVector.set(1, 0, 0);
          uvs[j + 0] = getUv(faceDirVector, normal, "z", "y", radius, depth);
          uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "z", radius, height);
          break;
        case 1:
          faceDirVector.set(-1, 0, 0);
          uvs[j + 0] = 1 - getUv(faceDirVector, normal, "z", "y", radius, depth);
          uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "z", radius, height);
          break;
        case 2:
          faceDirVector.set(0, 1, 0);
          uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "z", radius, width);
          uvs[j + 1] = getUv(faceDirVector, normal, "z", "x", radius, depth);
          break;
        case 3:
          faceDirVector.set(0, -1, 0);
          uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "z", radius, width);
          uvs[j + 1] = 1 - getUv(faceDirVector, normal, "z", "x", radius, depth);
          break;
        case 4:
          faceDirVector.set(0, 0, 1);
          uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "y", radius, width);
          uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "x", radius, height);
          break;
        case 5:
          faceDirVector.set(0, 0, -1);
          uvs[j + 0] = getUv(faceDirVector, normal, "x", "y", radius, width);
          uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "x", radius, height);
          break;
      }
    }
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @returns {RoundedBoxGeometry} A new instance.
   */
  static fromJSON(data) {
    return new _RoundedBoxGeometry(
      data.width,
      data.height,
      data.depth,
      data.segments,
      data.radius
    );
  }
};

// node_modules/three/examples/jsm/utils/BufferGeometryUtils.js
function mergeGeometries(geometries, useGroups = false) {
  const isIndexed = geometries[0].index !== null;
  const attributesUsed = new Set(Object.keys(geometries[0].attributes));
  const morphAttributesUsed = new Set(Object.keys(geometries[0].morphAttributes));
  const attributes = {};
  const morphAttributes = {};
  const morphTargetsRelative = geometries[0].morphTargetsRelative;
  const mergedGeometry = new BufferGeometry();
  let offset = 0;
  for (let i = 0; i < geometries.length; ++i) {
    const geometry = geometries[i];
    let attributesCount = 0;
    if (isIndexed !== (geometry.index !== null)) {
      console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.");
      return null;
    }
    for (const name in geometry.attributes) {
      if (!attributesUsed.has(name)) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + '. All geometries must have compatible attributes; make sure "' + name + '" attribute exists among all geometries, or in none of them.');
        return null;
      }
      if (attributes[name] === void 0) attributes[name] = [];
      attributes[name].push(geometry.attributes[name]);
      attributesCount++;
    }
    if (attributesCount !== attributesUsed.size) {
      console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". Make sure all geometries have the same number of attributes.");
      return null;
    }
    if (morphTargetsRelative !== geometry.morphTargetsRelative) {
      console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". .morphTargetsRelative must be consistent throughout all geometries.");
      return null;
    }
    for (const name in geometry.morphAttributes) {
      if (!morphAttributesUsed.has(name)) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ".  .morphAttributes must be consistent throughout all geometries.");
        return null;
      }
      if (morphAttributes[name] === void 0) morphAttributes[name] = [];
      morphAttributes[name].push(geometry.morphAttributes[name]);
    }
    if (useGroups) {
      let count;
      if (isIndexed) {
        count = geometry.index.count;
      } else if (geometry.attributes.position !== void 0) {
        count = geometry.attributes.position.count;
      } else {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". The geometry must have either an index or a position attribute");
        return null;
      }
      mergedGeometry.addGroup(offset, count, i);
      offset += count;
    }
  }
  if (isIndexed) {
    let indexOffset = 0;
    const mergedIndex = [];
    for (let i = 0; i < geometries.length; ++i) {
      const index = geometries[i].index;
      for (let j = 0; j < index.count; ++j) {
        mergedIndex.push(index.getX(j) + indexOffset);
      }
      indexOffset += geometries[i].attributes.position.count;
    }
    mergedGeometry.setIndex(mergedIndex);
  }
  for (const name in attributes) {
    const mergedAttribute = mergeAttributes(attributes[name]);
    if (!mergedAttribute) {
      console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + name + " attribute.");
      return null;
    }
    mergedGeometry.setAttribute(name, mergedAttribute);
  }
  for (const name in morphAttributes) {
    const numMorphTargets = morphAttributes[name][0].length;
    if (numMorphTargets === 0) break;
    mergedGeometry.morphAttributes = mergedGeometry.morphAttributes || {};
    mergedGeometry.morphAttributes[name] = [];
    for (let i = 0; i < numMorphTargets; ++i) {
      const morphAttributesToMerge = [];
      for (let j = 0; j < morphAttributes[name].length; ++j) {
        morphAttributesToMerge.push(morphAttributes[name][j][i]);
      }
      const mergedMorphAttribute = mergeAttributes(morphAttributesToMerge);
      if (!mergedMorphAttribute) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + name + " morphAttribute.");
        return null;
      }
      mergedGeometry.morphAttributes[name].push(mergedMorphAttribute);
    }
  }
  return mergedGeometry;
}
function mergeAttributes(attributes) {
  let TypedArray;
  let itemSize;
  let normalized;
  let gpuType = -1;
  let arrayLength = 0;
  for (let i = 0; i < attributes.length; ++i) {
    const attribute = attributes[i];
    if (TypedArray === void 0) TypedArray = attribute.array.constructor;
    if (TypedArray !== attribute.array.constructor) {
      console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.");
      return null;
    }
    if (itemSize === void 0) itemSize = attribute.itemSize;
    if (itemSize !== attribute.itemSize) {
      console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.");
      return null;
    }
    if (normalized === void 0) normalized = attribute.normalized;
    if (normalized !== attribute.normalized) {
      console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.");
      return null;
    }
    if (gpuType === -1) gpuType = attribute.gpuType;
    if (gpuType !== attribute.gpuType) {
      console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.");
      return null;
    }
    arrayLength += attribute.count * itemSize;
  }
  const array = new TypedArray(arrayLength);
  const result = new BufferAttribute(array, itemSize, normalized);
  let offset = 0;
  for (let i = 0; i < attributes.length; ++i) {
    const attribute = attributes[i];
    if (attribute.isInterleavedBufferAttribute) {
      const tupleOffset = offset / itemSize;
      for (let j = 0, l = attribute.count; j < l; j++) {
        for (let c = 0; c < itemSize; c++) {
          const value = attribute.getComponent(j, c);
          result.setComponent(j + tupleOffset, c, value);
        }
      }
    } else {
      array.set(attribute.array, offset);
    }
    offset += attribute.count * itemSize;
  }
  if (gpuType !== void 0) {
    result.gpuType = gpuType;
  }
  return result;
}

// app/games/day-shift/site/clay.ts
var tone = {
  white: 16250351,
  paper: 15723232,
  cream: 15852488,
  black: 1776929,
  coal: 2764083,
  steel: 9147808,
  chrome: 14015456,
  blue: 2850749,
  deep: 1925010,
  wood: 12158290,
  oak: 13870444,
  walnut: 7620908,
  brass: 14263361,
  copper: 13136956,
  silver: 13489112,
  green: 3840603,
  leaf: 5216855,
  orange: 15759918,
  red: 14172987,
  yellow: 16041008,
  pink: 16092088,
  concrete: 11117725,
  floor: 13154204,
  drywall: 15328215,
  stud: 14201468,
  sage: 11124640,
  sky: 11129834,
  terracotta: 13201738,
  teal: 3116939,
  plum: 8015238
};
var mats = {};
function finish(f) {
  return mats[f] ?? (mats[f] = f === "glow" ? new MeshBasicMaterial({ vertexColors: true, toneMapped: false }) : f === "glass" ? new MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false }) : new MeshStandardMaterial({ vertexColors: true, roughness: f === "matte" ? 0.82 : f === "gloss" ? 0.32 : 0.34, metalness: f === "metal" ? 0.72 : 0 }));
}
var euler2 = new Euler();
var quat = new Quaternion();
var place = new Matrix4();
var one = new Vector3(1, 1, 1);
var spot = new Vector3();
var shade = new Color();
function paint(g, color, k = 1) {
  const n = g.getAttribute("position").count, a = new Float32Array(n * 3);
  shade.setHex(color).multiplyScalar(k);
  for (let i = 0; i < n; i++) a.set([shade.r, shade.g, shade.b], i * 3);
  g.setAttribute("color", new BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g.index ? g.toNonIndexed() : g;
}
var Batch = class {
  constructor() {
    this.bins = {};
    this.stack = [new Matrix4()];
  }
  /** Build in a local frame, for example a cabinet turned to face the room. */
  at(x, y, z, ry, make, s = 1) {
    const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, ry, 0)), new Vector3(s, s, s));
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
    make();
    this.stack.pop();
    return this;
  }
  add(g, color, x, y, z, o = {}) {
    var _a, _b;
    const p = paint(g, color, o.s ?? 1);
    place.compose(spot.set(x, y, z), quat.setFromEuler(euler2.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, "YXZ")), one).premultiply(this.stack[this.stack.length - 1]);
    p.applyMatrix4(place);
    ((_a = this.bins)[_b = o.f ?? "matte"] ?? (_a[_b] = [])).push(p);
    return this;
  }
  box(c, x, y, z, w, h, d, o = {}) {
    const r = Math.min(o.r ?? 0.02, w * 0.49, h * 0.49, d * 0.49);
    return this.add(r > 1e-3 ? new RoundedBoxGeometry(w, h, d, 2, r) : new BoxGeometry(w, h, d), c, x, y, z, o);
  }
  /** Stands on y instead of being centred on it. */
  slab(c, x, y, z, w, h, d, o = {}) {
    return this.box(c, x, y + h / 2, z, w, h, d, o);
  }
  rod(c, x, y, z, r, h, o = {}) {
    return this.add(new CylinderGeometry(o.top ?? r, r, h, o.n ?? 18), c, x, y, z, o);
  }
  pipe(c, pts, r, o = {}) {
    const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, "catmullrom", 0.35);
    return this.add(new TubeGeometry(curve, Math.max(6, pts.length * 7), r, o.n ?? 8, false), c, 0, 0, 0, o);
  }
  ball(c, x, y, z, r, o = {}) {
    return this.add(new SphereGeometry(r, 18, 12).scale(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1), c, x, y, z, o);
  }
  ring(c, x, y, z, R, r, o = {}) {
    return this.add(new TorusGeometry(R, r, 8, 26), c, x, y, z, o);
  }
  lathe(c, x, y, z, profile, o = {}) {
    return this.add(new LatheGeometry(profile.map((p) => new Vector2(...p)), 24), c, x, y, z, o);
  }
  flat(c, x, y, z, w, h, o = {}) {
    return this.add(new PlaneGeometry(w, h), c, x, y, z, o);
  }
  build(shadow = true) {
    const g = new Group();
    for (const [f, list] of Object.entries(this.bins)) {
      const m = new Mesh(mergeGeometries(list), finish(f));
      list.forEach((x) => x.dispose());
      if (shadow && f !== "glow" && f !== "glass") m.castShadow = m.receiveShadow = true;
      if (f === "glass") m.renderOrder = 5;
      g.add(m);
    }
    this.bins = {};
    return g;
  }
};
function model(make) {
  const b = new Batch();
  make(b);
  return b.build();
}
function lettering(text, w, h, o = {}) {
  const k = Math.min(256, 640 / Math.max(w, h)), c = document.createElement("canvas");
  c.width = Math.max(8, Math.round(w * k));
  c.height = Math.max(8, Math.round(h * k));
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  const g = c.getContext("2d");
  const draw = (t, ink = o) => {
    const s = { ...o, ...ink };
    g.clearRect(0, 0, c.width, c.height);
    if (s.bg) {
      g.fillStyle = s.bg;
      g.beginPath();
      g.roundRect(0, 0, c.width, c.height, (s.radius ?? 0) * c.height);
      g.fill();
    }
    if (s.border) {
      g.strokeStyle = s.border;
      g.lineWidth = c.height * 0.05;
      g.beginPath();
      g.roundRect(g.lineWidth / 2, g.lineWidth / 2, c.width - g.lineWidth, c.height - g.lineWidth, (s.radius ?? 0) * c.height);
      g.stroke();
    }
    const lines = t.split("\n");
    let size = (s.size ?? 0.62) * c.height / lines.length;
    const set = () => {
      g.font = `${s.weight ?? 800} ${size}px ${s.font ?? "Manrope,Arial,sans-serif"}`;
    };
    set();
    const wide = Math.max(...lines.map((l) => g.measureText(l).width));
    if (wide > c.width * 0.92) {
      size *= c.width * 0.92 / wide;
      set();
    }
    g.fillStyle = s.fg ?? "#1b1d21";
    g.textAlign = s.align ?? "center";
    g.textBaseline = "middle";
    const x = s.align === "left" ? c.width * 0.05 : s.align === "right" ? c.width * 0.95 : c.width / 2;
    lines.forEach((l, i) => g.fillText(l, x, c.height * (i + 0.5) / lines.length + size * 0.04));
    tex.needsUpdate = true;
  };
  draw(text);
  const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: !!o.bg }));
  return Object.assign(mesh, { write: draw });
}
var fade = null;
function crease(w, d, o = 0.34) {
  if (!fade) {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 64;
    const g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, 64);
    l.addColorStop(0, "rgba(30,18,12,1)");
    l.addColorStop(0.35, "rgba(30,18,12,.38)");
    l.addColorStop(1, "rgba(30,18,12,0)");
    g.fillStyle = l;
    g.fillRect(0, 0, 4, 64);
    fade = new CanvasTexture(c);
  }
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: fade, transparent: true, opacity: o, depthWrite: false }));
  m.renderOrder = 2;
  return m;
}
var blobTex = null;
function blob(w, d, o = 0.4) {
  if (!blobTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d"), l = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    l.addColorStop(0, "rgba(25,15,12,1)");
    l.addColorStop(0.55, "rgba(25,15,12,.5)");
    l.addColorStop(1, "rgba(25,15,12,0)");
    g.fillStyle = l;
    g.fillRect(0, 0, 64, 64);
    blobTex = new CanvasTexture(c);
  }
  const m = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: blobTex, transparent: true, opacity: o, depthWrite: false }));
  m.renderOrder = 2;
  return m;
}
function windowLight(w, d) {
  const time = { value: 0 }, power = { value: 1 }, g = new Group();
  const m = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: { time, power },
    vertexShader: "varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: `varying vec3 at;uniform float time,power;
  float leaf(vec2 p,float a){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p;return smoothstep(1.,.35,length(p*vec2(1.,3.1)));}
  void main(){
   // Follow the light back to a window frame that hangs in front of the room.
   vec2 q=vec2(at.x-(at.z-3.)*.42-.42-at.y*.10,(at.z-1.1)*.66+at.y*.92);
   vec2 pane=abs(q-vec2(-.25,-.85))-vec2(1.18,.92);float soft=.10,lit=(1.-smoothstep(-soft,soft,pane.x))*(1.-smoothstep(-soft,soft,pane.y));
   lit*=smoothstep(.02,.09,abs(q.x+.25))*smoothstep(.02,.08,abs(q.y+.85));
   float wind=sin(time*.8)*.10+sin(time*1.7)*.04,shade=0.;
   for(int i=0;i<5;i++){float f=float(i);shade=max(shade,leaf(q-vec2(.05+f*.27+wind*(1.+f*.25),-1.35+.30*f+.05*sin(time*1.3+f)),.6+f*.5+wind*1.4)*.75);}
   gl_FragColor=vec4(vec3(1.,.70,.36)*.62*lit*(1.-shade)*power,1.);
  }`
  });
  const floor = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), m);
  floor.position.y = 0.012;
  floor.renderOrder = 3;
  g.add(floor);
  const n = 46, p = new Float32Array(n * 3), k = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (Math.random() - 0.5) * w * 0.8;
    p[i * 3 + 1] = 0.3 + Math.random() * 2.1;
    p[i * 3 + 2] = -d * 0.3 + Math.random() * d * 0.75;
    k[i] = Math.random() * 6.3;
  }
  const b = new BufferGeometry();
  b.setAttribute("position", new BufferAttribute(p, 3));
  b.setAttribute("k", new BufferAttribute(k, 1));
  const dust = new Points(b, new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: { time, power },
    vertexShader: `attribute float k;uniform float time;varying float a;void main(){vec3 p=position+vec3(.22*sin(time*.21+k),.16*sin(time*.17+k*2.),.2*cos(time*.19+k*1.7));vec4 v=modelViewMatrix*vec4(p,1.);a=.35+.65*pow(.5+.5*sin(time*.9+k*3.),2.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(16./-v.z,1.5,5.);}`,
    fragmentShader: "varying float a;uniform float power;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.62)*.55*a*power*smoothstep(.5,.1,r),1.);}"
  }));
  dust.frustumCulled = false;
  dust.renderOrder = 6;
  g.add(dust);
  return { g, time, power };
}
function discard(o) {
  o.traverse((x) => {
    if (x instanceof Mesh || x instanceof Points || x instanceof Line) {
      if (!(x instanceof SkinnedMesh)) x.geometry.dispose();
      const list = Array.isArray(x.material) ? x.material : [x.material];
      for (const m of list) if (!Object.values(mats).includes(m) && m.name !== "shared") {
        const map = m.map;
        if (map && map !== fade && map !== blobTex) map.dispose();
        if (!(x instanceof SkinnedMesh)) m.dispose();
      }
    }
  });
  o.removeFromParent();
}

// app/games/day-shift/crew/puffs.ts
var tone2 = { stone: [0.86, 0.78, 0.66], wood: [0.8, 0.68, 0.52], tile: [0.92, 0.92, 0.9], grass: [0.6, 0.66, 0.36] };
var rubber = [0.9, 0.9, 0.92];
var indoors = { uSun: { value: new Vector3(0.4, 0.8, 0.45) }, uSunC: { value: new Vector3(1.5, 1.4, 1.25) }, uSkyC: { value: new Vector3(0.5, 0.51, 0.54) } };
var Puffs = class {
  constructor(max2 = 40, light = indoors) {
    this.max = max2;
    this.list = [];
    this.g = new InstancedBufferGeometry();
    this.g.setIndex([0, 1, 2, 0, 2, 3]);
    this.g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    const make = (n) => new InstancedBufferAttribute(new Float32Array(max2 * n), n).setUsage(DynamicDrawUsage);
    this.g.setAttribute("aPos", this.pos = make(4));
    this.g.setAttribute("aInk", this.ink = make(4));
    this.g.setAttribute("aSeed", this.seed = make(1));
    this.g.instanceCount = 0;
    this.mesh = new Mesh(this.g, new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uSun: light.uSun, uSunC: light.uSunC, uSkyC: light.uSkyC },
      vertexShader: `attribute vec4 aPos,aInk;attribute float aSeed;uniform vec3 uSun;varying vec2 vP;varying vec4 vInk;varying float vS;varying vec3 vL;
void main(){vP=position.xy;vInk=aInk;vS=aSeed;vL=normalize((viewMatrix*vec4(uSun,0.)).xyz);vec4 m=viewMatrix*vec4(aPos.xyz,1.);m.xy+=position.xy*aPos.w;m.z+=aPos.w*.4;gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform vec3 uSunC,uSkyC;varying vec2 vP;varying vec4 vInk;varying float vS;varying vec3 vL;
void main(){float r=length(vP),a=atan(vP.y,vP.x),lump=.10*sin(a*3.+vS)+.07*sin(a*5.-vS*1.7)+.05*sin(a*8.+vS*2.3),k=smoothstep(1.,.25,r+lump*(.4+.6*r));if(k<.01)discard;
 vec3 n=normalize(vec3(vP*(1.+lump),sqrt(max(.05,1.-r*r))));float lit=dot(n,vL)*.5+.5;gl_FragColor=vec4(vInk.rgb*(mix(vec3(dot(uSkyC,vec3(.34))),uSkyC,.45)*1.15+uSunC*lit*lit*.40),k*vInk.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
    }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
  }
  add(p) {
    if (this.list.length >= this.max) this.list.shift();
    this.list.push({ ...p, age: 0, seed: Math.random() * 40 });
  }
  /** A boot came down. Walking barely shows, running kicks some up and a hard stop makes a cloud. */
  step(l, g, vx = 0, vz = 0) {
    const n = l.skid ? 9 : l.force > 0.55 ? 3 : l.force > 0.32 && g === "grass" ? 1 : 0, v = Math.hypot(vx, vz) || 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.3, out = l.skid ? 0.9 : 0.35;
      this.add({ x: l.x + Math.cos(a) * 0.07, y: 0.08, z: l.z + Math.sin(a) * 0.07, vx: Math.cos(a) * out + (l.skid ? vx * 0.3 : -vx / v * 0.5), vy: 0.3 + Math.random() * 0.4, vz: Math.sin(a) * out + (l.skid ? vz * 0.3 : -vz / v * 0.5), life: 0.42 + Math.random() * 0.25, size: (l.skid ? 0.2 : 0.1) + Math.random() * 0.1, ink: tone2[g], a: l.skid ? 0.5 : 0.34 });
    }
  }
  /** Something heavy came down. */
  slam(x, z, k) {
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 6.28 + Math.random() * 0.3, v = 2.2 + Math.random() * 2.4 * k;
      this.add({ x: x + Math.cos(a) * 1.1, y: 0.15, z: z + Math.sin(a) * 1.1, vx: Math.cos(a) * v, vy: 0.4 + Math.random() * 0.6, vz: Math.sin(a) * v, life: 0.7 + Math.random() * 0.5, size: 0.45 + Math.random() * 0.4 * k, ink: tone2.stone, a: 0.42 });
    }
  }
  /** Four little wheels, or one whole person, hit the ground. */
  burst(x, y, z, k) {
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.28 + Math.random() * 0.4, v = 0.8 + Math.random() * 1.1 * k;
      this.add({ x: x + Math.cos(a) * 0.16, y: y + 0.1, z: z + Math.sin(a) * 0.16, vx: Math.cos(a) * v, vy: 0.22 + Math.random() * 0.35, vz: Math.sin(a) * v, life: 0.38 + Math.random() * 0.3, size: 0.12 + Math.random() * 0.16 * k, ink: tone2.stone, a: 0.36 });
    }
  }
  scuff(x, z, vx, vz) {
    this.add({ x: x + (Math.random() - 0.5) * 0.3, y: 0.07, z: z + (Math.random() - 0.5) * 0.3, vx: vx * 0.35, vy: 0.25 + Math.random() * 0.3, vz: vz * 0.35, life: 0.45, size: 0.16 + Math.random() * 0.14, ink: tone2.stone, a: 0.34 });
  }
  /** Rubber on asphalt. */
  smoke(x, z, vx, vz, k) {
    this.add({ x: x + (Math.random() - 0.5) * 0.24, y: 0.16, z: z + (Math.random() - 0.5) * 0.24, vx: vx * 0.24 + (Math.random() - 0.5) * 0.9, vy: 0.55 + Math.random() * 0.8, vz: vz * 0.24 + (Math.random() - 0.5) * 0.9, life: 0.8 + Math.random() * 0.8 * k, size: 0.42 + 0.62 * k * Math.random(), ink: rubber, a: 0.3 + 0.18 * k });
  }
  tick(dt) {
    let i = 0;
    const p4 = this.pos.array, i4 = this.ink.array, s1 = this.seed.array;
    this.list = this.list.filter((p) => (p.age += dt) < p.life);
    for (const p of this.list) {
      const drag = Math.exp(-dt * 3.6), k = p.age / p.life;
      p.vx *= drag;
      p.vz *= drag;
      p.vy *= Math.exp(-dt * 2.2);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const size = p.size * (0.35 + 1.05 * Math.pow(k, 0.45));
      p4.set([p.x, Math.max(p.y, size * 0.55), p.z, size], i * 4);
      i4.set([p.ink[0], p.ink[1], p.ink[2], p.a * Math.min(1, k * 9) * (1 - k) * (1 - k * 0.35)], i * 4);
      s1[i] = p.seed;
      i++;
    }
    this.g.instanceCount = i;
    this.mesh.visible = i > 0;
    if (i) for (const a of [this.pos, this.ink, this.seed]) a.needsUpdate = true;
  }
};

export {
  logoDecal,
  Person,
  RoundedBoxGeometry,
  tone,
  Batch,
  model,
  lettering,
  crease,
  blob,
  windowLight,
  discard,
  Puffs
};
