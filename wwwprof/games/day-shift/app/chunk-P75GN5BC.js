// app/games/day-shift/crew/walk.ts
var { hypot, sin, cos, atan2, abs, min, max, exp, ceil, sign } = Math;
var wrap = (a) => atan2(sin(a), cos(a));
var hit = { d: 9, nx: 0, nz: 1 };
var Walker = class {
  constructor(r = 0.3) {
    this.r = r;
    this.x = 0;
    this.z = 0;
    this.vx = 0;
    this.vz = 0;
    this.yaw = 0;
    /** How fast you are really getting anywhere. */
    this.speed = 0;
    /** Seconds spent leaning on something that will not move. */
    this.stuck = 0;
    /** True while the boots are sliding to turn around. */
    this.skid = false;
  }
  stop() {
    this.vx = this.vz = this.speed = this.stuck = 0;
    this.skid = false;
  }
  place(x, z, yaw = this.yaw) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.stop();
  }
  /** `dx,dz` is where to, `pace` is how fast, `grip` below 1 is heavy or slippery. */
  step(dt, dx, dz, pace, solid, others = [], grip = 1) {
    if (!(dt > 0)) return;
    const n = hypot(dx, dz), want = n > 1e-4 ? pace : 0;
    let v = hypot(this.vx, this.vz);
    if (want) {
      dx /= n;
      dz /= n;
      const to = atan2(dx, dz);
      let way = v > 0.25 ? atan2(this.vx, this.vz) : to;
      const off = wrap(to - way);
      if (v > 2.2 && abs(off) > 2 || this.skid && v > 0.7 && abs(off) > 1.2) {
        this.skid = true;
        v = max(0, v - (30 + v * 3) * grip * dt);
      } else {
        this.skid = false;
        const turn = (v < 2 ? 20 : max(9.5, 17 - v * 0.95)) * grip * dt, q = abs(off) <= turn ? off : sign(off) * turn;
        way += q;
        const face = v < 1.2 ? max(0.3, cos(wrap(way - this.yaw))) : 1, goal = want * (1 - 0.22 * min(1, abs(off) / 1.6)) * face;
        v = v < goal ? min(goal, v + (19 + goal * 1.6) * grip * dt) : max(goal, v - 26 * grip * dt);
      }
      this.vx = sin(way) * v;
      this.vz = cos(way) * v;
    } else {
      this.skid = false;
      const w = max(0, v - (17 + v * 2.6) * grip * dt);
      if (v) {
        this.vx *= w / v;
        this.vz *= w / v;
      }
      v = w;
    }
    if (v > 0.05 || want) {
      const to = v > 0.35 ? atan2(this.vx, this.vz) : atan2(dx, dz), q = wrap(to - this.yaw);
      this.yaw = wrap(this.yaw + q * (1 - exp(-dt * (this.skid ? 5 : v < 1.5 ? 15 : 13))));
    }
    const ox = this.x, oz = this.z, far = v * dt, steps = max(1, ceil(far / (this.r * 0.45))), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.x += this.vx * h;
      this.z += this.vz * h;
      for (const o of others) {
        const ax = this.x - o.x, az = this.z - o.z, d = hypot(ax, az), gap = this.r + o.r - d;
        if (gap <= 0) continue;
        const ux = d > 0.01 ? ax / d : sin(this.yaw + 1.57), uz = d > 0.01 ? az / d : cos(this.yaw + 1.57);
        o.push(-ux * gap * 0.8, -uz * gap * 0.8);
        this.x += ux * gap * 0.3;
        this.z += uz * gap * 0.3;
      }
      for (let k = 0; k < 4; k++) {
        solid(this.x, this.z, hit);
        if (hit.d >= this.r) break;
        const { nx, nz } = hit, out = this.r - hit.d;
        this.x += nx * out;
        this.z += nz * out;
        const into = this.vx * nx + this.vz * nz;
        if (into >= 0) continue;
        this.vx -= nx * into;
        this.vz -= nz * into;
        const slide = hypot(this.vx, this.vz), keep = v * (slide > v * 0.34 ? 0.9 : 0);
        if (slide > 0.01 && slide < keep) {
          this.vx *= keep / slide;
          this.vz *= keep / slide;
        }
      }
    }
    const got = hypot(this.x - ox, this.z - oz) / dt;
    this.speed = want || v > 0.05 ? got : 0;
    this.stuck = want && got < want * 0.18 ? this.stuck + dt : 0;
    if (this.stuck > 0.12) {
      const w = hypot(this.vx, this.vz);
      if (w > 0.6) {
        this.vx *= 0.6 / w;
        this.vz *= 0.6 / w;
      }
    }
    if (!want && this.speed < 0.04) this.stop();
  }
};
var Floor = class {
  constructor(x0, z0, x1, z1, shut, cell) {
    this.x0 = x0;
    this.z0 = z0;
    this.cell = cell;
    this.solid = (x, z, o) => {
      const e = this.cell * 1.5;
      o.d = this.at(x, z);
      const gx = this.at(x + e, z) - this.at(x - e, z), gz = this.at(x, z + e) - this.at(x, z - e), l = hypot(gx, gz);
      if (l > 1e-5) {
        o.nx = gx / l;
        o.nz = gz / l;
      } else {
        const cx = this.x0 + this.w * this.cell / 2 - x, cz = this.z0 + this.d * this.cell / 2 - z, m = hypot(cx, cz) || 1;
        o.nx = cx / m;
        o.nz = cz / m;
      }
      return o;
    };
    this.w = Math.round((x1 - x0) / cell);
    this.d = Math.round((z1 - z0) / cell);
    const out = spread(shut, this.w, this.d, 1), inn = spread(shut, this.w, this.d, 0);
    this.grid = new Float32Array(this.w * this.d);
    for (let i = 0; i < this.grid.length; i++) this.grid[i] = (out[i] - inn[i] + (shut[i] ? 0.5 : -0.5)) * cell;
  }
  raw(i, j) {
    return this.grid[max(0, min(this.w - 1, i)) + this.w * max(0, min(this.d - 1, j))];
  }
  at(x, z) {
    const u = (x - this.x0) / this.cell - 0.5, v = (z - this.z0) / this.cell - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    return (this.raw(i, j) * (1 - a) + this.raw(i + 1, j) * a) * (1 - b) + (this.raw(i, j + 1) * (1 - a) + this.raw(i + 1, j + 1) * a) * b;
  }
  /** The closest spot with room for a body. */
  open(x, z, r) {
    if (this.at(x, z) >= r) return [x, z];
    let best = [x, z], least = 1e9;
    for (let j = 0; j < this.d; j++) for (let i = 0; i < this.w; i++) if (this.grid[i + j * this.w] >= r) {
      const a = this.x0 + (i + 0.5) * this.cell, b = this.z0 + (j + 0.5) * this.cell, q = (a - x) ** 2 + (b - z) ** 2;
      if (q < least) {
        least = q;
        best = [a, b];
      }
    }
    return best;
  }
  /** Around the furniture, corners cut. */
  route(ax, az, bx, bz, r) {
    const { w, d, cell } = this, c = 2, W = ceil(w / c), D = ceil(d / c), mid = (i2) => [this.x0 + (i2 % W + 0.5) * cell * c, this.z0 + (Math.floor(i2 / W) + 0.5) * cell * c];
    const at = (x, z) => max(0, min(W - 1, Math.floor((x - this.x0) / cell / c))) + W * max(0, min(D - 1, Math.floor((z - this.z0) / cell / c)));
    const room = new Float32Array(W * D);
    for (let i2 = 0; i2 < room.length; i2++) room[i2] = this.at(...mid(i2));
    const from = at(ax, az), cost = new Float32Array(W * D).fill(1e9), back = new Int32Array(W * D).fill(-1);
    cost[from] = 0;
    let edge = [from];
    while (edge.length) {
      const next = [];
      for (const i2 of edge) for (let q = 0; q < 9; q++) {
        const dx = q % 3 - 1, dz = Math.floor(q / 3) - 1, a = i2 % W + dx, b = Math.floor(i2 / W) + dz, j = a + b * W;
        if (!dx && !dz || a < 0 || b < 0 || a >= W || b >= D || room[j] < r) continue;
        const k = cost[i2] + (dx && dz ? 1.414 : 1) * (1 + max(0, r + 0.22 - room[j]) * 3);
        if (k < cost[j] - 1e-4) {
          cost[j] = k;
          back[j] = i2;
          next.push(j);
        }
      }
      edge = next;
    }
    let goal = from, least = 1e9;
    for (let i2 = 0; i2 < cost.length; i2++) if (cost[i2] < 1e8) {
      const [a, b] = mid(i2), q = hypot(a - bx, b - bz) + cost[i2] * 2e-3;
      if (q < least) {
        least = q;
        goal = i2;
      }
    }
    const line = [];
    for (let i2 = goal; i2 !== from && i2 >= 0; i2 = back[i2]) line.unshift(mid(i2));
    if (this.at(bx, bz) >= r && hypot(line.length ? line[line.length - 1][0] - bx : ax - bx, line.length ? line[line.length - 1][1] - bz : az - bz) < 0.6) line.push([bx, bz]);
    const see = (a, b) => {
      const n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
      for (let i2 = 1; i2 <= n; i2++) if (this.at(a[0] + (b[0] - a[0]) * i2 / n, a[1] + (b[1] - a[1]) * i2 / n) < r - 0.01) return false;
      return true;
    };
    const out = [];
    let here = [ax, az], i = 0;
    while (i < line.length) {
      let j = line.length - 1;
      while (j > i && !see(here, line[j])) j--;
      out.push(line[j]);
      here = line[j];
      i = j + 1;
    }
    return out;
  }
};
function spread(map, w, d, to) {
  const f = new Float32Array(w * d), n = max(w, d), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  for (let i = 0; i < f.length; i++) f[i] = map[i] === to ? 0 : 1e8;
  const line = (o, s, m) => {
    for (let q = 0; q < m; q++) g[q] = f[o + q * s];
    let k = 0;
    v[0] = 0;
    z[0] = -1e9;
    z[1] = 1e9;
    for (let q = 1; q < m; q++) {
      let t;
      do {
        const p = v[k];
        t = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p);
      } while (t <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = t;
      z[k + 1] = 1e9;
    }
    k = 0;
    for (let q = 0; q < m; q++) {
      while (z[k + 1] < q) k++;
      f[o + q * s] = (q - v[k]) ** 2 + g[v[k]];
    }
  };
  for (let x = 0; x < w; x++) line(x, w, d);
  for (let y = 0; y < d; y++) line(y * w, 1, w);
  for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(min(f[i], 1e6));
  return f;
}

export {
  Walker,
  Floor
};
