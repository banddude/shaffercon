import {
  makeGrid,
  readBoard
} from "./chunk-ZSNRDUFJ.js";
import {
  Walker
} from "./chunk-P75GN5BC.js";
import {
  HALF_H,
  HALF_W,
  boots,
  build,
  byId,
  canPark,
  clamp,
  clear,
  curbPickup,
  distance,
  garageCurb,
  lakes,
  lots,
  nearby,
  parks,
  path,
  places,
  rampAt,
  rampBlocks,
  ramps,
  recoverPosition,
  river,
  roads,
  segment,
  vanRadius,
  visible
} from "./chunk-P4CBWHVE.js";

// app/games/day-shift/streetLayout.ts
function frame(line, width, index) {
  return line.slice(1).map(([x2, z2], i) => {
    const [ax, az] = line[i], len = Math.hypot(x2 - ax, z2 - az);
    return { ax, az, len, dx: (x2 - ax) / len, dz: (z2 - az) / len, half: width / 2, road: index };
  });
}
function at(l, u, v, y) {
  return [l.ax + l.dx * u - l.dz * v, y, l.az + l.dz * u + l.dx * v];
}
function clearance(x2, z2, l) {
  const t = Math.max(0, Math.min(l.len, (x2 - l.ax) * l.dx + (z2 - l.az) * l.dz));
  const dx = x2 - l.ax - t * l.dx, dz = z2 - l.az - t * l.dz;
  return Math.sqrt(dx * dx + dz * dz) - l.half;
}
var streetLines = roads.flatMap((road, i) => frame(road.points, road.width, i));
var channel = frame(river, 7, -1);
var SQ = 10;
var blocks = /* @__PURE__ */ new Map();
var none = [];
var square = (x2, z2) => Math.floor(x2 / SQ) * 4096 + Math.floor(z2 / SQ);
for (const l of streetLines) {
  const e = l.half + 3, bx = l.ax + l.dx * l.len, bz = l.az + l.dz * l.len;
  for (let i = Math.floor((Math.min(l.ax, bx) - e) / SQ); i <= Math.floor((Math.max(l.ax, bx) + e) / SQ); i++) for (let j = Math.floor((Math.min(l.az, bz) - e) / SQ); j <= Math.floor((Math.max(l.az, bz) + e) / SQ); j++) {
    const list2 = blocks.get(i * 4096 + j);
    if (list2) list2.push(l);
    else blocks.set(i * 4096 + j, [l]);
  }
}
var streetDistance = (x2, z2, except = -1) => {
  let d = 3;
  for (const l of blocks.get(square(x2, z2)) ?? none) {
    if (l.road === except) continue;
    d = Math.min(d, clearance(x2, z2, l));
    if (d < 0) break;
  }
  return d;
};
var onWater = (x2, z2, safe = 0) => {
  for (const l of lakes) {
    const a = (x2 - l.x) / (l.rx + safe), b = (z2 - l.z) / (l.rz + safe);
    if (a * a + b * b < 1) return true;
  }
  for (const l of channel) {
    const e = l.len + l.half + safe;
    if (Math.abs(x2 - l.ax) <= e && Math.abs(z2 - l.az) <= e && clearance(x2, z2, l) < safe) return true;
  }
  return false;
};
function layout(practice) {
  let state = 6381;
  function rand() {
    state = Math.imul(state, 1664525) + 1013904223 >>> 0;
    return state / 4294967296;
  }
  const lines = [...practice];
  const solids = [];
  const flowers = [];
  const taken2 = /* @__PURE__ */ new Map(), busy = { push(p) {
    const k = Math.floor(p[0] / 4) * 4096 + Math.floor(p[1] / 4), l = taken2.get(k);
    if (l) l.push(p);
    else taken2.set(k, [p]);
  } };
  function crowded(x2, z2, r) {
    const q = (1.74 + r) ** 2, i = Math.floor(x2 / 4), j = Math.floor(z2 / 4);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const p of taken2.get(a * 4096 + b) ?? []) if ((p[0] - x2) ** 2 + (p[1] - z2) ** 2 < q) return true;
    return false;
  }
  const approaches = practice.map(({ a, b }) => {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    return { a, length, dx: (b.x - a.x) / length, dz: (b.z - a.z) / length };
  });
  function reserved(x2, z2, r) {
    return places.some((h) => Math.abs(x2 - h.x) < 7.4 + r && Math.abs(z2 - h.z - 1.6) < 7.6 + r) || approaches.some(({ a, length, dx, dz }) => {
      const along = (x2 - a.x) * dx + (z2 - a.z) * dz;
      return along >= -9 - r && along <= length + 9 + r && Math.abs((z2 - a.z) * dx - (x2 - a.x) * dz) < 1.48 + r;
    });
  }
  function free(x2, z2, r) {
    return Math.abs(x2) < HALF_W - 1 && Math.abs(z2) < HALF_H - 1 && !onWater(x2, z2, r) && !reserved(x2, z2, r) && !lots.some((l) => Math.abs(x2 - l.x) < l.w * 0.5 + r && Math.abs(z2 - l.z) < l.d * 0.5 + r) && !crowded(x2, z2, r);
  }
  function tree(x2, z2, tall) {
    const height = tall ? 5.9 + rand() * 3.47 : 3.1 + rand() * 2.19;
    solids.push({ x: x2, z: z2, height, radius: tall ? 0.19 : 0.21, kind: tall ? "palm" : "tree" });
    busy.push([x2, z2]);
  }
  function seat(x2, z2, kind, length = 2.2) {
    const bench = kind === "bench";
    lines.push({
      id: kind + "-" + x2.toFixed(2) + "-" + z2.toFixed(2),
      name: bench ? "Park bench" : "Planter ledge",
      kind,
      a: { x: x2 - length / 2, z: z2 },
      b: { x: x2 + length / 2, z: z2 },
      height: bench ? 0.5 : 0.46,
      width: bench ? 0.63 : 0.72
    });
    busy.push([x2, z2]);
  }
  seat(99, -49.72, "bench", 3.8);
  seat(107.6, -58.72, "planter", 3.6);
  seat(70, 48.5, "bench", 3.2);
  seat(117, 26.5, "planter", 4.2);
  seat(-68, -98.5, "bench", 3.8);
  function edge(l, side, kind, crossings) {
    const neighbors = streetLines.filter((other) => other !== l && Math.abs(l.ax - other.ax) < l.len + other.len + 12 && Math.abs(l.az - other.az) < l.len + other.len + 12);
    const bridge = kind === "bridge";
    const offset2 = side * (l.half - (bridge ? 0.82 : 0));
    function point(u) {
      const [x2, , z2] = at(l, u, offset2, 0);
      return { x: x2, z: z2 };
    }
    let start = -1;
    const count = Math.ceil(l.len / 0.5), step = l.len / count;
    for (let i = 0; i <= count; i++) {
      const u = i * step, { x: x2, z: z2 } = point(u);
      const valid2 = (bridge ? onWater(x2, z2, 0.75) : !onWater(x2, z2, 1.05)) && !crossings.some((v) => Math.abs(u - v) < 0.69) && !reserved(x2, z2, 0.45) && clear(x2, z2, 0.55) && !neighbors.some((other) => clearance(x2, z2, other) < (other.road === l.road ? Math.abs(offset2) - l.half - 5e-3 : 1.9));
      if (valid2 && start < 0) start = u;
      if (start < 0 || valid2 && i < count) continue;
      const end = valid2 ? u : u - step;
      if (end - start >= 2) {
        const a = point(start), b = point(end);
        lines.push({
          a,
          b,
          kind,
          id: kind + "-" + a.x.toFixed(2) + "-" + a.z.toFixed(2),
          name: roads[l.road].name + (bridge ? " bridge" : " curb"),
          width: bridge ? 0.22 : 0.19,
          height: bridge ? 0.86 : 0.1
        });
      }
      start = -1;
    }
  }
  const crosswalks2 = /* @__PURE__ */ new Map();
  const named = /* @__PURE__ */ new Map(), signals = [];
  for (const l of streetLines) {
    const { len, half: half2, road } = l;
    const crossings = [];
    crosswalks2.set(l, crossings);
    let prev = streetDistance(l.ax, l.az, road), lastCross = -10;
    for (let v = 0; v < len; v += 0.8) {
      const [x2, , z2] = at(l, v, 0, 0), d = streetDistance(x2, z2, road);
      const cross = prev < 1.33 && d >= 1.33 || prev > 1.33 && d <= 1.33;
      if (cross && v - lastCross > 5.8 && v > 0.82 && v < len - 0.88 && !onWater(x2, z2)) {
        crossings.push(v);
        lastCross = v;
      }
      prev = d;
      const old = named.get(road);
      const shouldSign = !old || Math.hypot(old[0] - x2, old[1] - z2) > 31;
      const nearSignal = signals.some(([cx, cz]) => Math.hypot(cx - x2, cz - z2) < 14);
      if (d >= 0.75 && d < 2.4 && (shouldSign || !nearSignal) || !old && v > 5) {
        for (const side of [-1, 1]) {
          const offset2 = (half2 + 0.87) * side;
          const [sx, , sz] = at(l, v, offset2, 0);
          if (streetDistance(sx, sz) > 0.67 && free(sx, sz, 0.32)) {
            if (shouldSign) {
              solids.push({ kind: "sign", x: sx, z: sz, lane: l, u: v, v: offset2, radius: 0.11, height: 3.335 });
              busy.push([sx, sz]);
              named.set(road, [sx, sz]);
            } else if (half2 >= 3.72) {
              solids.push({ kind: "signal", x: sx, z: sz, radius: 0.105, height: 3.86 });
              busy.push([sx, sz]);
              signals.push([sx, sz]);
            }
            break;
          }
        }
      }
    }
    for (const side of [-1, 1]) {
      edge(l, side, "curb", crossings);
      edge(l, side, "bridge", crossings);
      for (let u = 3.3; u < len - 1; u += 8.9) {
        const v = (half2 + 1.24) * side;
        const [x2, , z2] = at(l, u, v, 0);
        if (!free(x2, z2, 0.48) || streetDistance(x2, z2) < 0.9) continue;
        if (rand() > 0.79) {
          solids.push({ kind: "lamp", x: x2, z: z2, lane: l, u, v, radius: 0.12, height: 4.04 });
          busy.push([x2, z2]);
        } else tree(x2, z2, true);
      }
    }
  }
  for (let j = 0; j < HALF_W * HALF_H / 26; j++) {
    const x2 = (rand() * 2 - 1) * (HALF_W - 3), z2 = (rand() * 2 - 1) * (HALF_H - 3);
    const park = parks.some((a) => Math.hypot((x2 - a.x) / a.rx, (z2 - a.z) / a.rz) < 0.96);
    if (!park && rand() > 0.33) continue;
    if (free(x2, z2, 1.6) && streetDistance(x2, z2) > 2.48) {
      tree(x2, z2, rand() < 0.24);
    }
  }
  for (const l of streetLines) {
    for (let u = 4; u < l.len; u += 6.8) {
      const side = rand() > 0.5 ? 1 : -1;
      const [x2, , z2] = at(l, u, side * (l.half + 2.92), 0);
      if (!free(x2, z2, 1.1) || streetDistance(x2, z2) < 2.34) continue;
      const pick = rand();
      if (pick < 0.26) seat(x2, z2, "planter", 2);
      else if (pick < 0.81) {
        flowers.push({ x: x2, z: z2, pink: rand() > 0.5 });
        busy.push([x2, z2]);
      } else {
        solids.push({ kind: "hydrant", x: x2, z: z2, radius: 0.22, height: 0.69 });
        busy.push([x2, z2]);
      }
    }
  }
  for (const v of parks) {
    for (let i = 0; i < 18; i++) {
      const a = Math.PI * i / 9, x2 = v.x + v.rx * 0.69 * Math.cos(a), z2 = v.z + v.rz * 0.69 * Math.sin(a);
      if (!free(x2, z2, 1.2) || streetDistance(x2, z2) < 2.3) continue;
      if (i % 4 === 1) seat(x2, z2, "bench");
      else {
        flowers.push({ x: x2, z: z2, pink: i % 2 !== 0 });
        busy.push([x2, z2]);
      }
    }
  }
  return { lines, solids, flowers, crosswalks: crosswalks2 };
}

// app/games/day-shift/rails.ts
var rails = [
  { id: "frogtown", name: "Frogtown Flat", a: { x: 97, z: -55.22 }, b: { x: 108.75, z: -55.22 }, height: 0.6, kind: "bar", width: 0.16 },
  { id: "marsh", name: "Marsh Park Bank", a: { x: 117.75, z: -48 }, b: { x: 121.75, z: -32 }, height: 0.54, kind: "ledge", width: 0.76 },
  { id: "echo", name: "Echo Park Curb", a: { x: 62, z: 52 }, b: { x: 72, z: 52 }, height: 0.52, kind: "ledge", width: 0.76 },
  { id: "elysian", name: "Ravine Rail", a: { x: 111, z: 30 }, b: { x: 125, z: 30 }, height: 0.65, kind: "bar", width: 0.16 },
  { id: "griffith", name: "Griffith Vista", a: { x: -73, z: -102 }, b: { x: -63, z: -102 }, height: 0.57, kind: "ledge", width: 0.76 },
  { id: "broadway", name: "Market Alley", a: { x: 83, z: 118 }, b: { x: 83, z: 126 }, height: 0.56, kind: "bar", width: 0.16 }
];
var dropIn = { x: rails[0].a.x - 9, z: rails[0].a.z, angle: Math.PI / 2 };
var city = layout(rails);
var { x, z } = byId.river;
var riverBar = {
  id: "river-apron",
  kind: "bar",
  name: "River flat bar",
  a: { x: x - 2.87, z: z + 3.257 },
  b: { x: x + 2.87, z: z + 3.257 },
  height: 0.87,
  width: 0.13
};
city.lines.push(riverBar);
var skateLines = () => city.lines;
var skateSolids = () => city.solids;
var flowerBeds = city.flowers;
var crosswalks = city.crosswalks;

// app/games/day-shift/infill.ts
var s = 90125;
var roll = () => {
  s = Math.imul(1664525, s) + 1013904223 >>> 0;
  return s / 4294967296;
};
var G = 2;
var W = HALF_W * 2 * G + 1;
var H = HALF_H * 2 * G + 1;
var taken = new Uint16Array(W * H);
var ix = (x2) => Math.round((x2 + HALF_W) * G);
var iz = (z2) => Math.round((z2 + HALF_H) * G);
function each(x0, x1, z0, z1, f) {
  for (let j = Math.max(0, iz(z0)); j <= Math.min(H - 1, iz(z1)); j++) for (let i = Math.max(0, ix(x0)); i <= Math.min(W - 1, ix(x1)); i++) f(j * W + i, i / G - HALF_W, j / G - HALF_H);
}
var set = (k, v) => {
  const q = taken[k];
  if (q === 1) return;
  taken[k] = v === 1 ? 1 : v === 2 ? q || 2 : q > 2 && q !== v ? 1 : v;
};
function strip(a, b, r, v = 1) {
  const ax = a[0], az = a[1], dx = b[0] - ax, dz = b[1] - az, n = dx * dx + dz * dz || 1, q = r * r, near = q * (1 - 1e-12), far = q * (1 + 1e-12);
  each(Math.min(ax, b[0]) - r, Math.max(ax, b[0]) + r, Math.min(az, b[1]) - r, Math.max(az, b[1]) + r, (k, x2, z2) => {
    const t = Math.min(1, Math.max(0, ((x2 - ax) * dx + (z2 - az) * dz) / n)), u = x2 - ax - t * dx, w = z2 - az - t * dz, d = u * u + w * w;
    if (d < near || d <= far && Math.hypot(u, w) < r) set(k, v);
  });
}
function rect(q, e, f) {
  const c = Math.cos(q.turn), n = Math.sin(q.turn), a = q.w / 2 + e, b = q.d / 2 + e, rx2 = Math.abs(c) * a + Math.abs(n) * b, rz2 = Math.abs(n) * a + Math.abs(c) * b;
  each(q.x - rx2, q.x + rx2, q.z - rz2, q.z + rz2, (k, x2, z2) => {
    const dx = x2 - q.x, dz = z2 - q.z;
    if (Math.abs(dx * c - dz * n) <= a && Math.abs(dx * n + dz * c) <= b) f(k);
  });
}
for (const road of roads) for (let i = 1; i < road.points.length; i++) {
  strip(road.points[i - 1], road.points[i], road.width / 2 + 2.7);
  strip(road.points[i - 1], road.points[i], road.width / 2 + 4.4, 2);
}
for (let i = 1; i < river.length; i++) strip(river[i - 1], river[i], 6.4);
for (const [list2, e] of [[parks, 1], [lakes, 3]]) for (const p of list2) each(p.x - p.rx - e, p.x + p.rx + e, p.z - p.rz - e, p.z + p.rz + e, (k, x2, z2) => {
  if (((x2 - p.x) / (p.rx + e)) ** 2 + ((z2 - p.z) / (p.rz + e)) ** 2 < 1) set(k, 1);
});
for (const p of places) {
  const e = p.id === "stadium" ? 15 : p.id === "shop" ? 12.5 : 9.6;
  each(p.x - e, p.x + e, p.z - e, p.z + e + 4, (k) => set(k, 1));
}
for (const p of ramps) {
  const a = Math.sin(p.angle), b = Math.cos(p.angle);
  strip([p.x - a * 9, p.z - b * 9], [p.x + a * 12, p.z + b * 12], 4.2);
}
for (const l of rails) {
  const n = Math.hypot(l.b.x - l.a.x, l.b.z - l.a.z), a = (l.b.x - l.a.x) / n * 10, b = (l.b.z - l.a.z) / n * 10;
  strip([l.a.x - a, l.a.z - b], [l.b.x + a, l.b.z + b], 3.1);
}
for (const l of skateLines()) if (l.kind !== "curb") strip([l.a.x, l.a.z], [l.b.x, l.b.z], 1.7);
for (const p of skateSolids()) strip([p.x, p.z], [p.x, p.z], p.kind === "tree" ? 2.1 : 1.5);
each(-HALF_W, HALF_W, -HALF_H, HALF_H, (k, x2, z2) => {
  if (Math.abs(x2) > HALF_W - 3 || Math.abs(z2) > HALF_H - 4) taken[k] = 1;
});
var busyAt = (x2, z2, mine = 0) => {
  if (Math.abs(x2) > HALF_W - 3 || Math.abs(z2) > HALF_H - 4) return true;
  const v = taken[iz(z2) * W + ix(x2)];
  return !!v && v !== 2 && v !== mine;
};
var corners = [0, 0, -1, -1, 1, -1, 1, 1, -1, 1, 1, 0, -1, 0, 0, 1, 0, -1];
var blocked = (r, mine) => {
  const c = Math.cos(r.turn), q = Math.sin(r.turn), a = r.w / 2 - 0.3, b = r.d / 2 - 0.3;
  for (let i = 0; i < 18; i += 2) {
    const u = corners[i] * a, v = corners[i + 1] * b;
    if (busyAt(r.x + u * c + v * q, r.z - u * q + v * c, mine)) return true;
  }
  return false;
};
var main = /Hollywood|Sunset|Santa Monica|Wilshire|Vermont|Western|Beverly|Third|Melrose|Figueroa|Broadway|Main|Chavez|First|Alameda|Vine|Glendale/;
var downtown = (x2, z2) => x2 > 34 && x2 < 128 && z2 > 88;
var hall = byId.downtown;
var settled = lots.map((l, i) => {
  const near = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map((t) => {
    const a = Math.sin(t), b = Math.cos(t), k = (Math.abs(a) > 0.5 ? l.w : l.d) / 2 + 1.2, x2 = l.x + a * k, z2 = l.z + b * k;
    let n = 0, d = 1e9;
    roads.forEach((r, q) => {
      for (let j = 1; j < r.points.length; j++) {
        const e = segment(x2, z2, r.points[j - 1], r.points[j]) - r.width / 2;
        if (e < d) {
          d = e;
          n = q;
        }
      }
    });
    return { t, n, d };
  }).sort((p, q) => p.d - q.d)[0];
  const busy = main.test(roads[near.n].name) && near.d < 7, kind = l.h > 13 ? "tower" : l.h > 7.2 ? downtown(l.x, l.z) ? "loft" : "flats" : busy ? l.style % 3 === 1 ? "flats" : "shop" : l.h > 5.6 ? "flats" : l.style === 2 ? "shop" : "house";
  return { ...l, turn: near.t, kind, seed: (i * 37 + 11) % 250, busy };
});
settled.forEach((l, i) => rect({ ...l, turn: 0 }, l.kind === "house" ? 1.5 : 1.4, (k) => set(k, i + 3)));
settled.forEach((l, i) => {
  const lot = lots[i], most = l.kind === "house" ? [9.4, 8.4] : l.kind === "tower" ? [11, 11] : [13.5, 11.5], own = i + 3, yard = l.kind === "house", m = l.kind === "house" ? 1.5 : 1.4;
  let x0 = l.x - l.w / 2, x1 = l.x + l.w / 2, z0 = l.z - l.d / 2, z1 = l.z + l.d / 2;
  const open = (a, b, c, d) => {
    let ok = true;
    each(a, b, c, d, (k) => {
      const v = taken[k];
      if (v && v !== own && !(v === 2 && !yard)) ok = false;
    });
    return ok;
  }, across = Math.abs(Math.sin(l.turn)) > 0.5, mw = across ? most[1] : most[0], md = across ? most[0] : most[1];
  for (let n = 0; n < 16; n++) {
    if (x1 - x0 < mw && open(x1, x1 + 0.5, z0, z1)) x1 += 0.5;
    if (x1 - x0 < mw && open(x0 - 0.5, x0, z0, z1)) x0 -= 0.5;
    if (z1 - z0 < md && open(x0, x1, z1, z1 + 0.5)) z1 += 0.5;
    if (z1 - z0 < md && open(x0, x1, z0 - 0.5, z0)) z0 -= 0.5;
  }
  lot.x = l.x = (x0 + x1) / 2;
  lot.z = l.z = (z0 + z1) / 2;
  lot.w = l.w = x1 - x0;
  lot.d = l.d = z1 - z0;
  rect({ ...l, turn: 0 }, m, (k) => set(k, own));
  if (across) [l.w, l.d] = [l.d, l.w];
  if (l.kind === "house") l.h = Math.min(l.h, 4.6);
});
build(lots);
var sites = [];
var id = lots.length + 3;
for (const pass of [0, 1]) for (const lane of streetLines) {
  const busy = main.test(roads[lane.road].name);
  for (const side of [-1, 1]) {
    const turn = Math.atan2(side * lane.dz, -side * lane.dx);
    let row = 0, back = 0, mine = id++;
    for (let u = 1; u < lane.len - 3; ) {
      const [px, , pz] = at(lane, u, side * (lane.half + 6), 0), city2 = downtown(px, pz), pick = roll();
      const kind = city2 ? pick < 0.36 && !pass ? "tower" : pick < 0.78 ? "loft" : "shop" : busy ? pick < 0.62 ? "shop" : pick < 0.82 ? "flats" : "house" : pick < 0.66 ? "house" : pick < 0.9 ? "flats" : "shop";
      const k = pass ? 0.72 : 1, w = (kind === "house" ? 6.4 + roll() * 2.4 : kind === "flats" ? 7 + roll() * 2.6 : kind === "shop" ? 5.8 + roll() * 3.4 : 8 + roll() * 2.6) * k, d = (kind === "house" ? 6 + roll() * 1.8 : 7 + roll() * 2.2) * k, base = kind === "house" ? 2.8 : 1.05, joined = kind === "shop" && row > 0 && row < 3;
      let hit = null;
      if (u + w < lane.len + 2) for (const b of joined ? [back] : [0, 1, 2, 3.2]) {
        const [x2, , z2] = at(lane, u + w / 2, side * (lane.half + 1.85 + base + b + d / 2), 0), q = { x: x2, z: z2, w, d, turn };
        if (blocked(q, joined ? mine : 0)) continue;
        let ok = true;
        rect(q, -0.2, (c) => {
          const v = taken[c];
          if (v && v !== 2 && !(joined && v === mine)) ok = false;
        });
        if (ok) {
          hit = q;
          back = b;
          break;
        }
      }
      if (hit) {
        if (!joined) mine = id++;
        const { x: x2, z: z2 } = hit, near = Math.max(0, 1 - Math.hypot(x2 - hall.x, z2 - hall.z) / 70);
        rect(hit, 1.45, (c) => set(c, mine));
        const h = kind === "tower" ? 14 + roll() * 12 + near * 12 : kind === "loft" ? 7.4 + roll() * 4.6 : kind === "flats" ? 6.1 + roll() * 2.7 : kind === "shop" ? 3.7 + (roll() < 0.35 ? 2.9 : 0) + roll() * 0.5 : roll() < 0.24 ? 6.2 : 4.1;
        sites.push({ x: x2, z: z2, w, d, h, style: Math.floor(roll() * 6), turn, kind, seed: Math.floor(roll() * 250), busy });
        row = kind === "shop" ? row + 1 : 0;
        u += w + (kind === "shop" && row < 3 ? 0.14 : 2.9);
      } else {
        row = 0;
        u += pass ? 0.7 : 1.2;
      }
    }
  }
}
build(sites);
var town = [...settled, ...sites];
var parked = [];
var cars = new Uint8Array(W * H);
for (const l of town) rect(l, 1.25, (k) => {
  cars[k]++;
});
for (const l of town) {
  if (l.kind !== "house" && l.kind !== "flats" || roll() < 0.35) continue;
  for (const side of roll() < 0.5 ? [-1, 1] : [1, -1]) {
    const c = Math.cos(l.turn), q = Math.sin(l.turn), u = side * (l.w / 2 + 1.5), v = l.d / 2 - 1, r = { x: l.x + u * c + v * q, z: l.z - u * q + v * c, w: 1.9, d: 4.1, turn: l.turn };
    if (Math.abs(r.x) > HALF_W - 5 || Math.abs(r.z) > HALF_H - 5) continue;
    let ok = true;
    rect(r, 0.1, (k) => {
      if (cars[k] > 1 || taken[k] === 1) ok = false;
    });
    rect({ ...r, x: r.x + side * c * 1.1, z: r.z - side * q * 1.1 }, 0.1, (k) => {
      if (cars[k] && !ok) ok = false;
    });
    if (!ok) continue;
    rect(r, 1.3, (k) => {
      cars[k] += 2;
    });
    parked.push({ x: r.x, z: r.z, turn: l.turn + (roll() < 0.3 ? Math.PI : 0), seed: Math.floor(roll() * 999) });
    break;
  }
}
build(parked.map((p) => ({ x: p.x, z: p.z, w: 1.9, d: 4.1, h: 0.4, turn: p.turn })));
var poles = [];
{
  const solids = skateSolids(), near = (x2, z2, r) => solids.some((p) => Math.abs(p.x - x2) < r && Math.abs(p.z - z2) < r) || poles.some((p) => Math.hypot(p.x - x2, p.z - z2) < 9);
  for (const lane of streetLines) {
    if (main.test(roads[lane.road].name) || downtown(lane.ax, lane.az)) continue;
    const side = lane.road % 2 ? 1 : -1;
    let last = -1;
    for (let u = 7.7; u < lane.len - 2; u += 2.2) {
      const v = side * (lane.half + 1.72), [x2, , z2] = at(lane, u, v, 0), k = iz(z2) * W + ix(x2);
      if (Math.abs(x2) > HALF_W - 3 || Math.abs(z2) > HALF_H - 4 || cars[k] || near(x2, z2, 1.1) || streetDistance(x2, z2) < 1.4) continue;
      if (last >= 0 && Math.hypot(poles[last].x - x2, poles[last].z - z2) < 15) continue;
      if (last >= 0) poles[last].next = poles.length;
      last = poles.length;
      poles.push({ x: x2, z: z2, turn: Math.atan2(lane.dx, lane.dz), next: -1 });
    }
  }
}

// app/games/day-shift/footing.ts
var block = (x2, z2, w, d, turn = 0, h = 9) => ({ k: 0, x: x2, z: z2, w: w / 2, d: d / 2, c: Math.cos(turn), s: Math.sin(turn), h });
var post = (x2, z2, r, h = 9) => ({ k: 1, x: x2, z: z2, r, h });
var beam = (ax, az, bx, bz, r, h) => {
  const l = Math.hypot(bx - ax, bz - az) || 1;
  return { k: 2, x: ax, z: az, u: (bx - ax) / l, v: (bz - az) / l, l, r, h };
};
var CELL = 8;
var grid = /* @__PURE__ */ new Map();
var key = (i, j) => i + 64 + (j + 64) * 256;
var all = [];
function add(a) {
  all.push(a);
  const e = 1.8, q = a.k === 0 ? Math.hypot(a.w, a.d) : a.k === 1 ? a.r : 0, x0 = a.k === 2 ? Math.min(a.x, a.x + a.u * a.l) - a.r : a.x - q, x1 = a.k === 2 ? Math.max(a.x, a.x + a.u * a.l) + a.r : a.x + q, z0 = a.k === 2 ? Math.min(a.z, a.z + a.v * a.l) - a.r : a.z - q, z1 = a.k === 2 ? Math.max(a.z, a.z + a.v * a.l) + a.r : a.z + q;
  for (let i = Math.floor((x0 - e) / CELL); i <= Math.floor((x1 + e) / CELL); i++) for (let j = Math.floor((z0 - e) / CELL); j <= Math.floor((z1 + e) / CELL); j++) {
    const n = key(i, j), l = grid.get(n);
    if (l) l.push(a);
    else grid.set(n, [a]);
  }
}
var ready = false;
function survey() {
  ready = true;
  for (const l of lots) add(block(l.x, l.z, l.w, l.d));
  for (const l of sites) add(block(l.x, l.z, l.w, l.d, l.turn));
  for (const l of poles) add(post(l.x, l.z, 0.17));
  for (const l of parked) add(block(l.x, l.z, 1.9, 4.1, l.turn, 1.5));
  for (const p of places) add(p.id === "river" ? block(p.x, p.z - 1.14, 12, 6.72) : block(p.x, p.z, 12, 9));
  for (const q of skateSolids()) add(post(q.x, q.z, q.radius + 0.02, q.height));
  for (const r of skateLines()) if (r.kind !== "curb") add(beam(r.a.x, r.a.z, r.b.x, r.b.z, (r.width ?? 0.16) / 2 + 0.02, r.height));
  for (const r of ramps) {
    const a = block(r.x, r.z, r.w, r.len, r.angle, r.h);
    if (a.k === 0) a.ramp = true;
    add(a);
  }
}
function measure(a, x2, z2, o) {
  if (a.k === 1) {
    const dx2 = x2 - a.x, dz2 = z2 - a.z, d = Math.hypot(dx2, dz2);
    o.d = d - a.r;
    if (d > 1e-4) {
      o.nx = dx2 / d;
      o.nz = dz2 / d;
    } else {
      o.nx = 1;
      o.nz = 0;
    }
    return o;
  }
  if (a.k === 2) {
    const px = x2 - a.x, pz = z2 - a.z, t = Math.max(0, Math.min(a.l, px * a.u + pz * a.v)), dx2 = px - a.u * t, dz2 = pz - a.v * t, d = Math.hypot(dx2, dz2);
    o.d = d - a.r;
    if (d > 1e-4) {
      o.nx = dx2 / d;
      o.nz = dz2 / d;
    } else {
      o.nx = -a.v;
      o.nz = a.u;
    }
    return o;
  }
  const dx = x2 - a.x, dz = z2 - a.z, u = dx * a.c - dz * a.s, v = dx * a.s + dz * a.c, p = Math.abs(u) - a.w, q = Math.abs(v) - a.d;
  let m, n;
  if (p > 0 || q > 0) {
    m = Math.max(p, 0);
    n = Math.max(q, 0);
    o.d = Math.hypot(m, n);
    m /= o.d;
    n /= o.d;
  } else {
    o.d = Math.max(p, q);
    m = p > q ? 1 : 0;
    n = p > q ? 0 : 1;
  }
  m *= Math.sign(u) || 1;
  n *= Math.sign(v) || 1;
  o.nx = m * a.c + n * a.s;
  o.nz = -m * a.s + n * a.c;
  return o;
}
var half = roads.map((r) => r.width / 2);
var tmp = { d: 9, nx: 0, nz: 1 };
var BANK = 3.55;
var onDeck = (x2, z2) => roads.some((r, i) => r.points.some((b, n) => n > 0 && segment(x2, z2, r.points[n - 1], b) < half[i] + 0.15));
function footing(x2, z2, o, over = 0, extra = [], climb = false) {
  if (!ready) survey();
  o.d = 9;
  const take = () => {
    if (tmp.d < o.d) {
      o.d = tmp.d;
      o.nx = tmp.nx;
      o.nz = tmp.nz;
    }
  };
  for (const a of grid.get(key(Math.floor(x2 / CELL), Math.floor(z2 / CELL))) ?? []) if (a.h > over && !(climb && a.k === 0 && a.ramp)) {
    measure(a, x2, z2, tmp);
    take();
  }
  for (const a of extra) if (a.h > over) {
    measure(a, x2, z2, tmp);
    take();
  }
  for (const l of lakes) {
    const u = (x2 - l.x) / l.rx, v = (z2 - l.z) / l.rz, k = Math.hypot(u, v);
    if (k > 1.6) continue;
    const nx = u / l.rx, nz = v / l.rz, m = Math.hypot(nx, nz) || 1;
    tmp.d = (k - 1) * k / m;
    tmp.nx = nx / m;
    tmp.nz = nz / m;
    take();
  }
  for (let i = 1; i < river.length; i++) {
    const [ax, az] = river[i - 1], [bx, bz] = river[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x2 - ax) * dx + (z2 - az) * dz) / (dx * dx + dz * dz))), qx = x2 - ax - dx * t, qz = z2 - az - dz * t, d = Math.hypot(qx, qz);
    if (d > BANK + 1.2 || onDeck(x2, z2)) continue;
    tmp.d = d - BANK;
    tmp.nx = d > 1e-4 ? qx / d : 1;
    tmp.nz = d > 1e-4 ? qz / d : 0;
    take();
  }
  const ex = HALF_W - 1 - Math.abs(x2), ez = HALF_H - 2 - Math.abs(z2);
  if (ex < o.d) {
    o.d = ex;
    o.nx = -Math.sign(x2);
    o.nz = 0;
  }
  if (ez < o.d) {
    o.d = ez;
    o.nx = 0;
    o.nz = -Math.sign(z2);
  }
  return o;
}
var probe = { d: 9, nx: 0, nz: 1 };
boots.room = (x2, z2) => footing(x2, z2, probe).d;
boots.tight = (r, at2, size) => {
  if (!ready) survey();
  const out = new Uint8Array(size);
  const look = (x0, x1, z0, z1, close) => {
    for (let z2 = Math.max(-HALF_H, Math.ceil(z0 - r)); z2 <= Math.min(HALF_H, z1 + r); z2++) for (let x2 = Math.max(-HALF_W, Math.ceil(x0 - r)); x2 <= Math.min(HALF_W, x1 + r); x2++) {
      const i = at2(x2, z2);
      if (!out[i] && close(x2, z2)) out[i] = 1;
    }
  };
  for (const a of all) {
    const q = a.k === 0 ? Math.hypot(a.w, a.d) : a.k === 1 ? a.r : 0, bx = a.k === 2 ? a.x + a.u * a.l : a.x, bz = a.k === 2 ? a.z + a.v * a.l : a.z, e = a.k === 2 ? a.r : q;
    look(Math.min(a.x, bx) - e, Math.max(a.x, bx) + e, Math.min(a.z, bz) - e, Math.max(a.z, bz) + e, (x2, z2) => measure(a, x2, z2, tmp).d < r);
  }
  for (const l of lakes) look(l.x - l.rx * 1.6, l.x + l.rx * 1.6, l.z - l.rz * 1.6, l.z + l.rz * 1.6, (x2, z2) => {
    const u = (x2 - l.x) / l.rx, v = (z2 - l.z) / l.rz, k = Math.hypot(u, v);
    return k <= 1.6 && (k - 1) * k / (Math.hypot(u / l.rx, v / l.rz) || 1) < r;
  });
  for (let i = 1; i < river.length; i++) {
    const a = river[i - 1], b = river[i];
    look(Math.min(a[0], b[0]) - BANK, Math.max(a[0], b[0]) + BANK, Math.min(a[1], b[1]) - BANK, Math.max(a[1], b[1]) + BANK, (x2, z2) => segment(x2, z2, a, b) - BANK < r && !onDeck(x2, z2));
  }
  look(-HALF_W, HALF_W, -HALF_H, HALF_H, (x2, z2) => HALF_W - 1 - Math.abs(x2) < r || HALF_H - 2 - Math.abs(z2) < r);
  return out;
};

// app/games/day-shift/crew/drive.ts
var wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
var clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
var Drive = class {
  constructor() {
    this.x = 0;
    this.z = 0;
    this.a = 0;
    this.vx = 0;
    this.vz = 0;
    /** Height of the wheels, and how fast they are leaving the ground. */
    this.y = 0;
    this.vy = 0;
    this.floor = 0;
    this.steer = 0;
    /** Speed along the nose. Negative is backing up. */
    this.pace = 0;
    /** How hard the back end is sliding. */
    this.slip = 0;
    this.pitch = 0;
    /** What it just ran into, 0 to 1. */
    this.hit = 0;
    /** Seconds in the air, handed over on landing. */
    this.landed = 0;
    this.air = 0;
    this.spin = 0;
    this.near = { d: 9, nx: 0, nz: 1 };
  }
  /** How fast it is turning. */
  get yaw() {
    return this.spin;
  }
  place(x2, z2, a) {
    this.x = x2;
    this.z = z2;
    this.a = a;
    this.vx = this.vz = this.y = this.vy = this.floor = this.spin = this.steer = this.pace = this.slip = this.pitch = this.air = 0;
  }
  get flying() {
    return this.y > this.floor + 0.03;
  }
  step(dt, wx, wz, hand, top, bump, ramp) {
    this.hit = 0;
    this.landed = 0;
    const norm = Math.min(1, Math.hypot(wx, wz)), n = Math.max(1, Math.ceil(dt * 60 * (1 + Math.abs(this.pace) / 12))), h = dt / n;
    let gas = 0, want = 0;
    if (norm > 0.08) {
      const d = wrap(Math.atan2(wx, wz) - this.a), c = Math.cos(d);
      if (c > -0.35 || this.pace > 1.2 && c > -0.6) {
        gas = norm * clamp2(c * 1.1 + 0.42, 0, 1);
        want = clamp2(d / 0.75, -1, 1);
      } else {
        gas = -norm;
        want = this.pace > 0.8 ? clamp2(d / 0.75, -1, 1) * 0.4 : -clamp2(wrap(d + Math.PI) / 0.75, -1, 1);
      }
    }
    for (let i = 0; i < n; i++) this.sub(h, gas, want, hand, top, bump, ramp);
  }
  sub(dt, gas, want, hand, top, bump, ramp) {
    let s2 = Math.sin(this.a), c = Math.cos(this.a), f = this.vx * s2 + this.vz * c, l = -this.vx * c + this.vz * s2;
    const v = Math.abs(f), share = Math.min(1, v / top), down = !this.flying;
    this.steer += (want - this.steer) * (1 - Math.exp(-dt * (want ? 7.5 : 10)));
    if (down) {
      if (gas > 0) f += dt * (f < -0.2 ? 17 : 9.4 * gas * Math.max(0, 1 - share * share));
      else if (gas < 0) f += f > 0.3 ? -dt * 17 : -dt * 6.5 * Math.max(0, 1 - v / 5.2);
      f -= f * dt * (gas ? 0.16 : 0.62);
      if (!gas && v < 0.35) f *= Math.exp(-dt * 9);
      if (hand) f -= Math.sign(f) * Math.min(v, dt * 4.4);
      const lock = 0.62 - 0.4 * Math.min(1, v / 15), limit = (hand ? 22 : 12.5) / Math.max(2.4, v);
      let turn = clamp2(f * Math.tan(this.steer * lock) / 2.55, -limit, limit);
      if (hand && v > 3) turn *= 1.75;
      this.spin += (turn - this.spin) * (1 - Math.exp(-dt * (hand ? 6 : 10)));
      const loose = hand && v > 3 || Math.abs(l) > 3.1, grip = loose ? 1.35 : 9.5;
      l *= Math.exp(-dt * grip);
      this.slip += (Math.min(1, Math.abs(l) / 4.5) - this.slip) * (1 - Math.exp(-dt * 14));
    } else {
      this.slip *= Math.exp(-dt * 6);
      this.spin *= Math.exp(-dt * 0.4);
    }
    this.vx = f * s2 - l * c;
    this.vz = f * c + l * s2;
    this.a = wrap(this.a + this.spin * dt);
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    this.pace = f;
    const g = ramp(this.x, this.z), was = this.floor;
    this.floor = g && this.y > g.height - 0.55 ? g.height : 0;
    if (down && this.floor > 0 && this.floor >= was - 0.02) {
      this.vy = clamp2((this.floor - was) / dt, 0, 8.5);
      this.y = this.floor;
      this.pitch += ((g?.slope ?? 0) * Math.sign(f || 1) - this.pitch) * (1 - Math.exp(-dt * 16));
      this.air = 0;
    } else {
      if (down && was > 0.05 && this.floor < was - 0.05) this.vy = Math.max(this.vy, 1);
      this.vy -= dt * 16;
      this.y += this.vy * dt;
      if (this.y <= this.floor) {
        if (this.vy < -2.2) {
          this.hit = Math.max(this.hit, Math.min(1, -this.vy / 11));
          this.landed = Math.max(this.landed, this.air);
        }
        this.y = this.floor;
        this.vy = 0;
        this.air = 0;
      } else this.air += dt;
      const level = this.y > 0.04 ? clamp2(Math.atan2(this.vy, Math.max(3, Math.abs(f))) * 0.7, -0.42, 0.5) : 0;
      this.pitch += (level - this.pitch) * (1 - Math.exp(-dt * (this.y > 0.04 ? 5 : 12)));
    }
    s2 = Math.sin(this.a);
    c = Math.cos(this.a);
    const on = !!g || this.y > 0.2;
    for (const o of [1.28, 0, -1.28]) {
      const q = bump(this.x + s2 * o, this.z + c * o, this.near, this.y, on), r = 0.97;
      if (q.d >= r) continue;
      const push = r - q.d;
      this.x += q.nx * push;
      this.z += q.nz * push;
      const into = this.vx * q.nx + this.vz * q.nz;
      if (into < 0) {
        this.vx -= q.nx * into * 1.22;
        this.vz -= q.nz * into * 1.22;
        this.vx *= 0.985;
        this.vz *= 0.985;
        this.hit = Math.max(this.hit, Math.min(1, -into / 11));
        this.spin += (c * q.nx - s2 * q.nz) * Math.sign(o) * Math.min(4, -into) * 0.16;
      }
    }
    this.pace = this.vx * Math.sin(this.a) + this.vz * Math.cos(this.a);
  }
};

// app/games/day-shift/cityGame.ts
var tasks = {
  shop: { who: "Jo", title: "First call", pitch: "The crew is ready, but half the garage is dark. Route power to the block and I\u2019ll put you on the dispatch board.", verb: "Fix the outage", type: 0, pay: 45 },
  griffith: { who: "Celeste", title: "Griffith Star Hunt", pitch: "Focus the telescope and trace tonight\u2019s pattern. I promised the kids a constellation before dinner.", verb: "Look through the scope", type: "stars", pay: 70 },
  hollywood: { who: "Ray", title: "Neon Encore", pitch: "Opening night and my marquee just forgot its own light show. Watch it flash and play the sequence back.", verb: "Run the light show", type: "marquee", pay: 80 },
  lake: { who: "Iris", title: "Solar roast", pitch: "This coffee cart runs on sunshine. Help me store exactly enough energy to make the morning rush.", verb: "Charge the battery", type: 2, pay: 60 },
  tacos: { who: "Nico", title: "Taco Rush", pitch: "Our lunch line goes halfway down the block. Think you can remember two orders?", verb: "Hop behind the counter", type: "tacos", pay: 60 },
  echo: { who: "June", title: "Swan boat slalom", pitch: "Take a swan for a spin. Steer through all six floating rings in order. I\u2019ll clock your best lap.", verb: "Go paddling", type: "buoys", pay: 75 },
  river: { who: "Milo", title: "Sunset Session", pitch: "Three tricks, one line. Land it and you can keep my spare board. Ride it anywhere in the city.", verb: "Drop in", type: "skate", pay: 85 },
  stadium: { who: "Lou", title: "Seventh inning stretch", pitch: "The wind scattered three game tickets around the stadium. Track down all three before the fans get here.", verb: "Find the tickets", type: "hunt", pay: 55 },
  market: { who: "Rosa", title: "The pastry run", pitch: "These conchas are headed to Union Station. Deliver the box to the station entrance. Take the van or go on foot.", verb: "Take the delivery", type: "delivery", pay: 65 },
  station: { who: "Kai", title: "Find Pancake", pitch: "My dog Pancake chased a pigeon toward City Hall. Find her by the front steps, then bring her back here.", verb: "Look for Pancake", type: "dog", pay: 80 },
  downtown: { who: "Sam", title: "City of lights", pitch: "The neighborhoods are ready for opening night. Balance the last two grids to light the skyline and start the celebration.", verb: "Power the city", type: 4, pay: 150 }
};
var activities = ["shop", "lake", "downtown", "tacos"];
var isActivity = (id2) => activities.some((key3) => key3 === id2);
var gigs = {
  shop: { title: "Bend Bench", pitch: "Three conduit stubs for the crew before we roll out. Mark each piece, bend it and see if it fits the jig.", verb: "Try the bender", detail: "Mark and bend conduit", cash: 75, repeat: 30 },
  lake: { title: "Charge Rush", pitch: "I\u2019ve got three charging depots on the radio. Can you share the available power and get every EV out on time?", verb: "Dispatch the chargers", detail: "Share power across three EV bays", cash: 110, repeat: 45 },
  downtown: { title: "Blackout Detective", pitch: "Our City Hall light show went dark. Follow the voltage clues on the model and find the faults before opening night.", verb: "Trace the blackout", detail: "Find the fault and light City Hall", cash: 95, repeat: 35 },
  tacos: { title: "Taco Break", pitch: "The grill and blender share one little power cart. Get lunch ready, then grab a bite for a 90-second running boost.", verb: "Make lunch", detail: "Power the cart and eat for a speed boost", cash: 50, repeat: 20 }
};
var lunchPerk = "Run 20% faster for 90 seconds on foot";
var order = ["shop", "tacos", "hollywood", "griffith", "lake", "river", "stadium", "echo", "market", "station", "downtown"];
var key2 = "shaffer-day-shift-v1";
var offset = (p, x2, z2) => ({ x: p.x + x2, z: p.z + z2 });
var spawn = offset(byId.shop, 0, 6.6);
var door = (id2) => offset(byId[id2], -1.65, 5.92);
var vanStart = { ...garageCurb, angle: -Math.PI / 2 };
var tickets = [[-9, 9], [12, 14], [9, -6]].map(([x2, z2]) => nearby(offset(byId.stadium, x2, z2), vanRadius));
var dogSpot = nearby(offset(byId.downtown, -7, 6), vanRadius);
var allOtherStops = (ids) => order.every((id2) => id2 === "downtown" || ids.includes(id2));
var pond = lakes[1];
var rx = pond.rx - 0.4;
var rz = pond.rz - 0.4;
var lakeCenter = { x: pond.x, z: pond.z };
var onPond = (x2, z2) => offset(pond, x2 * rx, z2 * rz);
var shoreline = [[0, -0.79], [0.58, -0.36], [-0.58, 0.36], [0, 0.79], [0.58, 0.36], [-0.58, -0.36]].map(([x2, z2]) => onPond(x2, z2));
var lakeRadius = (p) => Math.hypot((p.x - pond.x) / rx, (p.z - pond.z) / rz);
var inLake = (p) => lakeRadius(p) <= 1 + 1e-12;
function lakePoint(p) {
  const scale = Math.max(1, lakeRadius(p));
  return offset(pond, (p.x - pond.x) / scale, (p.z - pond.z) / scale);
}
var legacyCenters = {
  shop: [0, 9],
  griffith: [-41, -76],
  hollywood: [-92, -14],
  lake: [14, -25],
  tacos: [-41, -14],
  echo: [33, 26],
  river: [63, -46],
  stadium: [66, 8],
  downtown: [77, 61],
  market: [53, 78],
  station: [102, 48]
};
function migrateLocation(p, drive) {
  let nearest = "shop", best = Infinity;
  for (const [id2, [x2, z2]] of Object.entries(legacyCenters)) {
    const d = distance(p, { x: x2 - 1.65, z: z2 + 5.92 });
    if (d < best) {
      nearest = id2;
      best = d;
    }
  }
  const target = drive ? offset(door(nearest), 2.3, 2.3) : door(nearest);
  return recoverPosition(target, drive);
}
var migrateBoat = (p) => onPond((p.x - 19) / 6.6, (p.z - 34) / 12.6);
var valid = (id2) => typeof id2 === "string" && order.includes(id2);
var list = (ids) => Array.from(new Set(Array.isArray(ids) ? ids.filter(valid) : []));
var amount = (n) => Number.isFinite(n) ? clamp(n, 0, 1e6) : 0;
var gear = [
  { id: "turbo", name: "Van tune-up", cost: 105, detail: "Higher cruising speed" },
  { id: "sprint", name: "Running shoes", cost: 65, detail: "Move 30% faster on foot" },
  { id: "deck", name: "Cruiser board", cost: 130, detail: "Skate anywhere or earn it for free at the river" }
];
function first() {
  return {
    version: 1,
    mapVersion: 2,
    position: { ...spawn },
    angle: 0,
    van: { ...vanStart },
    ride: "foot",
    elapsed: 0,
    money: 0,
    lunchBoost: 0,
    owned: [],
    completed: [],
    visited: [],
    track: "shop",
    started: [],
    found: false,
    tickets: [],
    lap: 0,
    boat: -1,
    lapTime: 0,
    moored: null,
    companion: false,
    night: false,
    bestLine: 0,
    photos: [],
    mini: {},
    current: "",
    days: 0
  };
}
function decode(raw) {
  try {
    if (!raw) return null;
    const s2 = JSON.parse(raw);
    if (s2?.version !== 1 || !Number.isFinite(s2.position?.x) || !Number.isFinite(s2.position?.z)) return null;
    const a = first();
    a.photos = list(s2.photos);
    a.completed = list(s2.completed);
    a.visited = list(s2.visited);
    a.started = list(s2.started);
    if (!allOtherStops(a.completed)) {
      a.completed = a.completed.filter((id2) => id2 !== "downtown");
      a.started = a.started.filter((id2) => id2 !== "downtown");
    }
    a.track = valid(s2.track) ? s2.track : order.find((id2) => !a.completed.includes(id2)) || "";
    if (Array.isArray(s2.owned)) for (const id2 of s2.owned) {
      if (gear.some((k) => k.id === id2) && !a.owned.includes(id2)) a.owned.push(id2);
    }
    if (s2.ride === "van" || s2.ride === "skate" && a.owned.includes("deck")) a.ride = s2.ride;
    const legacy = s2.mapVersion == null || s2.mapVersion === 1;
    const locate = legacy ? migrateLocation : recoverPosition;
    a.angle = Number.isFinite(s2.angle) ? s2.angle : 0;
    a.companion = s2.companion === true && a.completed.includes("station");
    a.night = s2.night === true && a.completed.includes("downtown");
    a.bestLine = Math.floor(amount(s2.bestLine));
    a.lunchBoost = Math.min(90, amount(s2.lunchBoost));
    a.days = Math.floor(amount(s2.days));
    a.money = Math.floor(amount(s2.money));
    a.elapsed = amount(s2.elapsed);
    a.lap = amount(s2.lap);
    a.lapTime = amount(s2.lapTime);
    a.found = s2.found === true && a.started.includes("station");
    if (a.started.includes("stadium") && Array.isArray(s2.tickets)) for (const ticket of s2.tickets) {
      if ([0, 1, 2].includes(ticket) && !a.tickets.includes(ticket) && a.tickets.length < 2) a.tickets.push(ticket);
    }
    if (a.started.includes("echo") && Number.isInteger(s2.boat) && s2.boat >= 0 && s2.boat < shoreline.length) {
      a.boat = s2.boat;
      a.ride = "foot";
      a.track = "echo";
      const p = legacy ? migrateBoat(s2.position) : s2.position;
      a.position = inLake(p) ? { x: p.x, z: p.z } : { ...lakeCenter };
    } else a.position = locate(s2.position, a.ride === "van");
    if (a.ride === "van") a.van = { ...a.position, angle: a.angle };
    else if (Number.isFinite(s2.van?.x) && Number.isFinite(s2.van?.z)) {
      a.van = { ...locate(s2.van, true), angle: Number.isFinite(s2.van.angle) ? s2.van.angle : 0 };
    }
    if (a.boat < 0 && a.started.includes("echo") && s2.moored) {
      const { boat, position, angle } = s2.moored;
      if (Number.isInteger(boat) && boat >= 0 && boat < shoreline.length && position && Number.isFinite(position.x) && Number.isFinite(position.z) && Number.isFinite(angle)) {
        const p = legacy ? migrateBoat(position) : position;
        if (inLake(p)) a.moored = { boat, position: { x: p.x, z: p.z }, angle };
      }
    }
    for (const id2 of order) {
      const save = s2.mini?.[id2], kind = tasks[id2].type;
      if (!save || !Number.isSafeInteger(save.seed) || !a.started.includes(id2)) continue;
      const resume = { seed: save.seed };
      if (isActivity(id2) && save.activity === id2) resume.activity = id2;
      if (typeof save.text === "string" && save.text.length < 2e4) resume.text = save.text;
      if (typeof kind === "number" && save.board) resume.board = readBoard(makeGrid(kind, save.seed), save.board) ?? void 0;
      a.mini[id2] = resume;
    }
    if (valid(s2.current) && a.mini[s2.current] && a.boat < 0) a.current = s2.current;
    return a;
  } catch {
    return null;
  }
}
var City = class {
  constructor() {
    this.data = first();
    this.speed = 0;
    this.steer = 0;
    this.coasting = false;
    this.wallImpact = 0;
    /** Your legs, whenever you are on them. */
    this.legs = new Walker(0.32);
    /** Holding shift, for people in a hurry. */
    this.run = false;
    /** Anything solid that moves: carts, cars, somebody's dog. */
    this.bumps = [];
    /** The view rises over the city. `lit` counts the addresses that are glowing, `at` is the one to look at. */
    this.flight = null;
    /** A framed shot. With `at` it is a conversation, without it a postcard. */
    this.camera = null;
    /** Yaw of the follow camera. The controls are read relative to it. */
    this.look = 0;
    /** How far the view is tipped and pulled back, and how long since a finger moved it. */
    this.tilt = 0;
    this.zoom = 1;
    this.swung = 9;
    /** Today's company address. It leads unless a stop was picked on the map. */
    this.call = null;
    this.tracking = "call";
    /** Golden hour after a day's work. */
    /** The hour on the clock. Eighteen real minutes make a day, and only while you are outside. */
    this.hour = 15;
    /** The closest car going by, for the ears. */
    this.passing = { far: 99, v: 0 };
    this.route = [];
    this.time = 0;
    this.message = "";
    this.hold = 0;
    this.changed = true;
    this.saving = true;
    this.win = "";
    this.jump = 0;
    this.feedback = () => {
    };
    this.spin = false;
    this.wheel = new Drive();
    /** Hand brake. */
    this.hand = false;
    this.seen = [];
    this.bump = (x2, z2, o, over, climb) => footing(x2, z2, o, over, this.seen, climb || this.lined);
    this.lined = false;
    this.off = "";
    this.slid = 0;
    this.clean = 0;
    this.solid = (x2, z2, o) => footing(x2, z2, o, this.jump > 0 ? 1.27 * Math.sin(Math.PI * this.jump / 0.62) : 0, this.bumps);
    this.parked = block(0, 0, 2.06, 4.6, 0, 2.4);
    /** On foot. Push the stick a little to stroll and all the way to run. */
    this.around = { x: 0, z: 0, side: -1 };
    this.close = { d: 9, nx: 0, nz: 1 };
  }
  orbit(dx, dy) {
    this.look += dx;
    this.tilt = clamp(this.tilt + dy, -0.42, 0.62);
    this.swung = 0;
  }
  dolly(k) {
    this.zoom = clamp(this.zoom * k, 0.45, 1.7);
  }
  get evening() {
    return this.hour >= 17.4 || this.hour < 5;
  }
  set evening(on) {
    if (on) {
      if (this.hour < 17.4 && this.hour >= 5) this.hour = 17.4;
    } else this.hour = 8.5;
  }
  get hallReady() {
    return allOtherStops(this.data.completed);
  }
  get player() {
    return this.data.position;
  }
  stamp() {
    const id2 = this.nearest;
    if (!id2 || this.data.photos.includes(id2)) return 0;
    this.data.photos.push(id2);
    const tip = this.data.photos.length === places.length ? 50 : 5;
    this.data.money += tip;
    this.save();
    this.feedback("light");
    return tip;
  }
  get following() {
    const a = this.data;
    return (a.found || a.companion && !a.started.includes("station")) && !this.boating && !this.driving;
  }
  get canBoard() {
    return distance(this.player, this.data.van) < 4.7 && visible(this.player, this.data.van, 0.43);
  }
  get driving() {
    return this.data.ride === "van";
  }
  get boating() {
    return this.data.boat >= 0;
  }
  get nearest() {
    return places.find((p) => distance(door(p.id), this.player) < 3.85)?.id || "";
  }
  get goal() {
    const a = this.data;
    if (this.call && this.tracking === "call" && !this.boating) return this.call;
    const bonus = this.objectives;
    if (bonus.length) return bonus.reduce((p, q) => distance(p, a.position) < distance(q, a.position) ? p : q);
    return valid(a.track) ? { ...door(a.track), name: byId[a.track].name } : null;
  }
  get objectives() {
    const a = this.data, id2 = a.track;
    if (this.boating) return [{ ...shoreline[a.boat], name: "Ring " + (a.boat + 1) + " / 6" }];
    if (a.started.includes(id2)) {
      if (id2 === "stadium") return tickets.flatMap((p, i) => a.tickets.includes(i) ? [] : [{ ...p, name: "Tickets " + a.tickets.length + "/3" }]);
      if (id2 === "market") return [{ ...door("station"), name: "Deliver pastries" }];
      if (id2 === "station") return a.found ? [{ ...door("station"), name: "Bring Pancake back" }] : [{ ...dogSpot, name: "Find Pancake" }];
    }
    return [];
  }
  get dog() {
    return this.data.started.includes("station") && !this.data.found ? dogSpot : null;
  }
  note(text) {
    this.message = text;
    this.hold = 2.55;
  }
  save() {
    const snapshot = JSON.stringify(this.data);
    try {
      localStorage.setItem(key2, snapshot);
      this.saving = true;
      try {
        sessionStorage.removeItem(key2);
      } catch {
      }
    } catch {
      this.saving = false;
      try {
        sessionStorage.setItem(key2, snapshot);
      } catch {
      }
    }
    this.changed = false;
  }
  load() {
    let profile = null;
    try {
      profile = decode(sessionStorage.getItem(key2));
    } catch {
    }
    this.saving = !profile;
    if (!profile) try {
      profile = decode(localStorage.getItem(key2));
    } catch {
      this.saving = false;
    }
    if (profile) {
      this.data = profile;
      this.stop();
      this.win = "";
      this.hold = 0;
      this.changed = false;
    }
    return !!profile;
  }
  select(id2) {
    if (!valid(id2) || this.boating) return;
    this.stop();
    this.data.track = id2;
    this.tracking = "place";
    this.save();
  }
  /** What is parked or standing around today. Walking routes go around it. */
  get about() {
    const v = this.data.van, s2 = Math.sin(v.angle), c = Math.cos(v.angle);
    return this.driving || this.boating ? [] : [-1.35, 0, 1.35].map((o) => ({ x: v.x + s2 * o, z: v.z + c * o, r: 1.12 }));
  }
  go(p) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return;
    const tight = this.driving && !clear(this.player.x, this.player.z, vanRadius) ? recoverPosition(this.player, true) : null;
    this.route = this.boating ? [lakePoint(p)] : tight ? [tight, ...path(tight, p, true)] : path(this.player, p, this.driving, this.about);
    if (!this.route.length) {
      const safe = recoverPosition(this.player, this.driving);
      if (!this.boating && distance(safe, this.player) > 1e-3) {
        this.data.position = safe;
        if (this.driving) this.data.van = { ...safe, angle: this.data.angle };
        this.route = path(this.player, p, this.driving, this.about);
        this.note("Back on the closest street");
      }
      if (!this.route.length) {
        this.stop();
        this.note("Try a spot on the street");
      }
    }
  }
  guide() {
    const goal = this.goal;
    if (goal) this.go(goal);
  }
  buy(id2) {
    const a = this.data, kit = gear.find((k) => k.id === id2);
    if (a.money >= kit.cost && !a.owned.includes(id2)) {
      a.money -= kit.cost;
      a.owned.push(id2);
      this.save();
      this.feedback("chip");
    }
  }
  // Search outward from the player, never dropping the van on a roof,
  // across a wall or just beyond boarding range.
  spaceBeside(driving) {
    const p = this.player;
    const rings = driving ? [2.12, 1.85, 2.78, 3.15] : [3.55, 4.18, 3.05, 4.62];
    for (const d of rings) for (let i = 0; i < 32; i++) {
      const angle = this.data.angle + Math.PI / 2 + Math.PI * Math.floor((i + 1) / 2) * (i % 2 ? 1 : -1) / 16;
      if (driving && d < 2.6 && Math.abs(Math.cos(angle - this.data.angle)) > 0.55) continue;
      const x2 = p.x + Math.sin(angle) * d, z2 = p.z + Math.cos(angle) * d;
      if (driving ? !clear(x2, z2) : !canPark({ x: x2, z: z2 }, angle + Math.PI / 2)) continue;
      if (visible(p, { x: x2, z: z2 }, 0.43)) return { x: x2, z: z2 };
    }
    return null;
  }
  toggleRide() {
    if (this.boating) return;
    const a = this.data;
    if (this.driving) {
      const exit = this.spaceBeside(true);
      if (!exit) {
        this.note("Move to an open spot to get out");
        return;
      }
      a.ride = "foot";
      a.position = exit;
      this.note("On foot");
    } else if (this.canBoard) {
      a.ride = "van";
      a.position = { x: a.van.x, z: a.van.z };
      a.angle = a.van.angle;
      this.note("Steer the van or tap your destination");
    } else {
      const point = this.spaceBeside(false);
      if (!point) {
        this.stop();
        const pickup = curbPickup(this.player);
        a.van = pickup.van;
        this.go(pickup.approach);
        this.note("Heading to the van. Tap Drive at the curb.");
        this.save();
        this.feedback("dash");
        return;
      }
      a.van = { ...point, angle: Math.atan2(point.x - a.position.x, point.z - a.position.z) + Math.PI / 2 };
      this.note("Van delivered. Tap Drive.");
    }
    this.stop();
    this.save();
    this.feedback("dash");
  }
  board() {
    if (this.boating || !this.data.owned.includes("deck")) return;
    if (this.driving) {
      this.toggleRide();
      if (this.driving) return;
    }
    this.data.ride = this.data.ride === "skate" ? "foot" : "skate";
    this.stop();
    this.save();
    if (this.data.ride === "skate") this.hold = 0;
  }
  stop() {
    this.legs.stop();
    this.wheel.place(this.player.x, this.player.z, this.data.angle);
    this.hand = false;
    this.coasting = false;
    this.spin = false;
    this.speed = 0;
    this.steer = 0;
    this.route = [];
    this.jump = 0;
  }
  jumpNow() {
    if (this.driving || this.boating || this.jump) return;
    this.jump = 0.62;
    this.feedback("dash");
  }
  mission(id2) {
    const stash = this.data.mini[id2];
    return isActivity(id2) && (!stash || stash.activity === id2) ? { ...tasks[id2], ...gigs[id2] } : tasks[id2];
  }
  get prize() {
    return this.win ? this.data.completed.length === 11 ? "All eleven stops complete!" : tasks[this.win].title : "";
  }
  complete(id2) {
    if (!valid(id2) || id2 === "downtown" && !this.hallReady) return;
    const a = this.data;
    const repeat = a.completed.includes(id2);
    if (!repeat) a.completed.push(id2);
    if (!a.visited.includes(id2)) a.visited.push(id2);
    if (id2 === "river" && !a.owned.includes("deck")) a.owned.push("deck");
    if (id2 === "station") {
      a.found = false;
      if (!repeat) a.companion = true;
    }
    if (id2 === "downtown") a.night = true;
    if (id2 === "stadium") a.tickets = [];
    const reward = repeat ? 15 : tasks[id2].pay;
    const title = this.mission(id2).title, lunch = a.mini[id2]?.activity === "tacos";
    if (lunch) a.lunchBoost = 90;
    a.money += reward;
    a.started = a.started.filter((k) => k !== id2);
    delete a.mini[id2];
    a.current = "";
    if (id2 === a.track) a.track = order.find((k) => !a.completed.includes(k)) || "";
    this.win = id2;
    this.tracking = "call";
    this.note("+$" + reward + " \xB7 " + (id2 === "river" && !repeat ? "Skateboard unlocked" : title) + (lunch ? " \xB7 " + lunchPerk : ""));
    this.stop();
    this.save();
    this.feedback(a.completed.length === 11 ? "won" : "clear");
  }
  accept(id2) {
    var _a;
    if (!valid(id2) || this.boating) return;
    if (id2 === "downtown" && !this.hallReady) {
      this.note("Finish the other ten jobs to unlock City Hall");
      return;
    }
    const a = this.data;
    this.stop();
    a.track = id2;
    this.tracking = "place";
    const type = tasks[id2].type;
    if (!a.started.includes(id2)) a.started.push(id2);
    if (type === "buoys") {
      a.current = "";
      a.ride = "foot";
      if (a.moored) {
        a.boat = a.moored.boat;
        a.position = a.moored.position;
        a.angle = a.moored.angle;
        a.moored = null;
      } else {
        a.boat = 0;
        a.lapTime = 0;
        a.position = { ...lakeCenter };
      }
    } else if (type === "hunt" || type === "delivery" || type === "dog") {
      this.note(this.goal?.name || tasks[id2].title);
    } else {
      (_a = a.mini)[id2] ?? (_a[id2] = { seed: Math.floor(Math.random() * 1e6), ...isActivity(id2) ? { activity: id2 } : {} });
      a.current = id2;
    }
    this.save();
    this.feedback("start");
  }
  dock() {
    if (!this.boating) return;
    const a = this.data;
    a.moored = a.boat < shoreline.length ? { boat: a.boat, position: { ...a.position }, angle: a.angle } : null;
    a.boat = -1;
    a.position = door("echo");
    this.stop();
    if (a.moored) this.save();
  }
  /** Four wheels left the ground at a ramp and came back down. */
  leaped(ramp, seconds) {
    void ramp;
    void seconds;
  }
  /** Something on the LA list happened. `most` keeps the best try instead of adding them up. */
  deed(id2, by = 1, most = false) {
    void id2;
    void by;
    void most;
  }
  /** You have the wheel. */
  drive(dt, x2, z2) {
    const a = this.data, p = this.player, w = this.wheel;
    if (Math.hypot(w.x - p.x, w.z - p.z) > 0.05 || Math.abs(Math.atan2(Math.sin(w.a - a.angle), Math.cos(w.a - a.angle))) > 0.05) w.place(p.x, p.z, a.angle);
    this.lined = ramps.some((r2) => {
      const dx = p.x - r2.x, dz = p.z - r2.z;
      if (dx * dx + dz * dz > 50) return false;
      const s2 = Math.sin(r2.angle), c = Math.cos(r2.angle);
      return Math.sin(a.angle) * s2 + Math.cos(a.angle) * c > 0.8 && Math.abs(dx * c - dz * s2) < 1.15 && dx * s2 + dz * c < r2.len / 2 + 0.3;
    });
    this.seen.length = 0;
    for (const q of this.bumps) if (q !== this.parked) this.seen.push(q);
    w.step(dt, x2, z2, this.hand, a.owned.includes("turbo") ? 23 : 16.7, this.bump, (u, v) => {
      const r2 = rampAt({ x: u, z: v });
      return r2 && Math.sin(w.a) * Math.sin(r2.ramp.angle) + Math.cos(w.a) * Math.cos(r2.ramp.angle) > 0.5 ? { height: r2.height, slope: r2.slope } : null;
    });
    p.x = w.x;
    p.z = w.z;
    a.angle = w.a;
    this.speed = Math.abs(w.pace);
    this.steer = w.steer;
    this.slid = w.slip > 0.4 && !w.flying && this.speed > 3 ? this.slid + dt : 0;
    if (this.slid >= 2) this.deed("slide", 2, true);
    this.clean = w.hit > 0.14 ? 0 : this.clean + this.speed * dt;
    if (this.clean >= 100) this.deed("clean", this.clean, true);
    const r = w.flying ? null : rampAt(p);
    if (r) this.off = r.ramp.id;
    else if (w.landed) {
      if (this.off && w.landed > 0.45) this.leaped(this.off, w.landed);
      this.off = "";
    } else if (!w.flying) this.off = "";
  }
  /** Wheels, blades and swans. */
  roll(dt, x2, z2, norm, guided) {
    const a = this.data, van = this.driving;
    const max = van ? a.owned.includes("turbo") ? 23 : 16.7 : this.boating ? 6.8 : 10.6;
    let move = norm > 1e-4 ? (guided ? 1 : Math.min(1, norm)) * max : 0;
    const skating = a.ride === "skate" && !guided;
    let dx = Math.sin(a.angle), dz = Math.cos(a.angle);
    if (move) {
      let bearing = Math.atan2(x2, z2);
      if (van && guided && this.route.length > 1 && norm < 3.5) {
        const here = this.route[0], next = this.route[1];
        const turn2 = Math.atan2(next.x - here.x, next.z - here.z) - bearing;
        const corner = Math.atan2(Math.sin(turn2), Math.cos(turn2));
        bearing += corner * 0.38 * (1 - norm / 3.5);
        move *= 1 - Math.min(0.46, Math.abs(corner) * 0.24) * (1 - norm / 3.5);
      }
      const turn = bearing - a.angle;
      this.steer = Math.atan2(Math.sin(turn), Math.cos(turn));
      a.angle += skating && this.speed > 1.5 ? clamp(this.steer, -dt * (this.jump ? 0.6 : Math.max(4.6, 9 - 0.42 * this.speed)), dt * (this.jump ? 0.6 : Math.max(4.6, 9 - 0.42 * this.speed))) : this.steer * (1 - Math.exp(-dt * (van ? 13 : 18)));
      a.angle = Math.atan2(Math.sin(a.angle), Math.cos(a.angle));
      if (van && !guided) {
        const alignment = Math.max(0, Math.cos(a.angle - bearing));
        move *= alignment;
        this.speed = Math.min(this.speed, max * alignment);
        dx = Math.sin(a.angle);
        dz = Math.cos(a.angle);
      } else if (skating) {
        dx = Math.sin(a.angle);
        dz = Math.cos(a.angle);
        if (!this.jump) move *= 1 - 0.53 * Math.min(1, Math.abs(this.steer) / Math.PI);
      } else {
        dx = x2 / norm;
        dz = z2 / norm;
      }
    } else this.steer *= Math.exp(-dt * 12);
    if (move || !skating || this.speed < 1.2) this.coasting = false;
    const response = guided ? 18 : van ? move < this.speed ? 11 : 6.5 : skating ? this.jump && this.speed > 1 ? 0.09 : move ? move < this.speed ? 5 : this.speed < 3.5 ? 8 : 2.7 : this.coasting ? 0.54 : 3.8 : 15;
    this.speed += (move - this.speed) * (1 - Math.exp(-dt * response));
    if (!move && this.speed < 0.05) this.speed = 0;
    let left = Math.min(this.route.length ? norm : Infinity, this.speed * dt);
    const p = this.player;
    while (left > 1e-5) {
      const step = Math.min(0.2, left), nx = p.x + dx * step, nz = p.z + dz * step;
      left -= step;
      if (this.boating) {
        const point = lakePoint({ x: nx, z: nz });
        p.x = point.x;
        p.z = point.z;
      } else {
        const radius = van ? vanRadius : 0.43;
        const board = a.ride === "skate" && !guided, open = (x3, z3) => board ? clear(x3, z3, radius, false) && !rampBlocks(x3, z3, p) : clear(x3, z3, radius) || van && !clear(p.x, p.z, radius);
        if (open(nx, p.z)) p.x = nx;
        else if (skating) this.wallImpact = Math.max(this.wallImpact, Math.abs(dx) * this.speed);
        if (open(p.x, nz)) p.z = nz;
        else if (skating) this.wallImpact = Math.max(this.wallImpact, Math.abs(dz) * this.speed);
      }
    }
  }
  /** Where a line from the feet first meets something, or Infinity. */
  meets(b, x2, z2, ux, uz, far, room) {
    const dx = b.x - x2, dz = b.z - z2;
    if (b.k === 1) {
      const r = b.r + room, along = dx * ux + dz * uz, off = dx * uz - dz * ux;
      return along < 0 || Math.abs(off) >= r ? Infinity : Math.max(0, along - Math.sqrt(r * r - off * off));
    }
    if (b.k === 2) return Infinity;
    const lx = dz * b.s - dx * b.c, lz = -dx * b.s - dz * b.c, vx = ux * b.c - uz * b.s, vz = ux * b.s + uz * b.c;
    let t0 = 0, t1 = far;
    for (const [o, v, h] of [[lx, vx, b.w + room], [lz, vz, b.d + room]]) {
      if (Math.abs(v) < 1e-5) {
        if (Math.abs(o) > h) return Infinity;
        continue;
      }
      const a = (-h - o) / v, e = (h - o) / v;
      t0 = Math.max(t0, Math.min(a, e));
      t1 = Math.min(t1, Math.max(a, e));
    }
    return t0 < t1 ? t0 : Infinity;
  }
  /** Routes are drawn on the map. Coffee carts, parked vans and people with questions are not on the map. Walk around them. */
  skirt(x2, z2, norm) {
    const p = this.player, ux = x2 / norm, uz = z2 / norm;
    let hit = null, first2 = Math.min(norm, 6);
    for (const b2 of this.bumps) {
      const t = this.meets(b2, p.x, p.z, ux, uz, first2, 0.38);
      if (t < first2) {
        first2 = t;
        hit = b2;
      }
    }
    if (!hit) return { x: x2, z: z2 };
    const b = hit, goal = this.route[0], last = this.route.length === 1;
    measure(b, goal.x, goal.z, this.close);
    if (this.close.d < 0.42) {
      if (!last) {
        this.route.shift();
        const q = this.route[0];
        return { x: q.x - p.x, z: q.z - p.z };
      }
      measure(b, p.x, p.z, this.close);
      if (this.close.d < 0.6) {
        this.stop();
        return { x: 0, z: 0 };
      }
    }
    const ways = [];
    if (b.k === 1) for (const s2 of [1, -1]) ways.push({ x: b.x + uz * s2 * (b.r + 0.6), z: b.z - ux * s2 * (b.r + 0.6) });
    else if (b.k === 0) for (const [i, j] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      const u = i * (b.w + 0.55), v = j * (b.d + 0.55);
      ways.push({ x: b.x + u * b.c + v * b.s, z: b.z - u * b.s + v * b.c });
    }
    const again = Math.hypot(this.around.x - b.x, this.around.z - b.z) < 1.5;
    let best = 0, least = Infinity;
    const wall = (a, c) => {
      const d = distance(a, c) || 0.01;
      return this.meets(b, a.x, a.z, (c.x - a.x) / d, (c.z - a.z) / d, d, 0.25) < d - 0.05 ? 30 : 0;
    };
    ways.forEach((w2, i) => {
      const d = distance(p, w2);
      if (d < 0.3) return;
      let rest = distance(w2, goal) + wall(w2, goal);
      if (rest >= 30) {
        for (const q of ways) if (q !== w2) rest = Math.min(rest, distance(w2, q) + wall(w2, q) + distance(q, goal) + wall(q, goal));
      }
      let cost = d + wall(p, w2) + rest;
      if (footing(w2.x, w2.z, this.close).d < 0.33) cost += 20;
      for (const o of this.bumps) if (o !== b) {
        measure(o, w2.x, w2.z, this.close);
        if (this.close.d < 0.34) cost += 20;
      }
      if (again && this.around.side === i) cost -= 2;
      if (cost < least) {
        least = cost;
        best = i;
      }
    });
    this.around.x = b.x;
    this.around.z = b.z;
    this.around.side = best;
    const w = ways[best];
    return w ? { x: w.x - p.x, z: w.z - p.z } : { x: x2, z: z2 };
  }
  hike(dt, x2, z2, norm, guided) {
    const a = this.data, p = this.player, l = this.legs;
    if (Math.hypot(l.x - p.x, l.z - p.z) > 0.02) l.place(p.x, p.z, a.angle);
    else if (Math.abs(Math.atan2(Math.sin(l.yaw - a.angle), Math.cos(l.yaw - a.angle))) > 0.02) l.yaw = a.angle;
    const top = (a.owned.includes("sprint") ? 8.3 : 6.6) * (a.lunchBoost > 0 ? 1.2 : 1), push = guided ? 1 : Math.min(1, norm);
    let pace = norm < 1e-4 ? 0 : push < 0.5 ? 0.8 + push * 2.6 : Math.min(1, 0.42 + push * 0.62) * top;
    if (this.run && pace) pace = Math.max(pace, top * 1.28);
    if (guided && this.route.length === 1 && norm < 1.6) pace = Math.min(pace * (0.35 + 0.65 * norm / 1.6), Math.max(0.7, norm / Math.max(dt, 1e-3) * 0.9));
    if (guided && norm > 0.01) {
      const w = this.skirt(x2, z2, norm);
      x2 = w.x;
      z2 = w.z;
      if (!this.route.length) pace = 0;
    }
    if (guided && l.stuck > 0.08 && norm > 0.01) {
      const s2 = Math.floor(this.time / 0.9) % 2 ? 1 : -1, q = 1.15 * s2, cx = x2 * Math.cos(q) + z2 * Math.sin(q), cz = z2 * Math.cos(q) - x2 * Math.sin(q);
      x2 = cx;
      z2 = cz;
    }
    const v = a.van;
    Object.assign(this.parked, { x: v.x, z: v.z, c: Math.cos(v.angle), s: Math.sin(v.angle) });
    if (!this.bumps.includes(this.parked)) this.bumps.push(this.parked);
    l.step(dt, x2, z2, pace, this.solid, [], this.jump > 0 ? 0.22 : 1);
    if (!this.jump && l.speed < l.r && pace > 4) ;
    p.x = l.x;
    p.z = l.z;
    a.angle = l.yaw;
    this.speed = l.speed;
    this.steer = 0;
    if (guided && l.stuck > 1.4) {
      this.stop();
      this.note("Try a spot on the street");
    }
  }
  tick(dt, x2, z2) {
    const a = this.data;
    dt = clamp(dt, 0, 0.1);
    this.time += dt;
    this.hour = (this.hour + dt / 45) % 24;
    if (this.hour < 0.25) this.deed("midnight");
    a.elapsed += dt;
    this.hold = Math.max(0, this.hold - dt);
    this.jump = Math.max(0, this.jump - dt);
    if (Math.hypot(x2, z2) > 0.1) this.route = [];
    else x2 = z2 = 0;
    const van = this.driving;
    if (this.route.length) {
      const walking = a.ride === "foot" && !this.boating;
      while (this.route.length) {
        const q = this.route[0], d = distance(this.player, q), last = this.route.length === 1;
        if (d >= (walking ? last ? Math.max(0.14, this.speed * dt) : Math.max(0.34, this.speed * dt * 1.25) : 1e-3)) break;
        if (walking && last) {
          a.position = { x: q.x, z: q.z };
          this.legs.place(q.x, q.z, a.angle);
        }
        this.route.shift();
      }
      if (this.route.length) {
        const p2 = this.route[0];
        x2 = p2.x - this.player.x;
        z2 = p2.z - this.player.z;
      } else {
        this.stop();
        x2 = z2 = 0;
      }
    }
    const norm = Math.hypot(x2, z2);
    const onFoot = a.ride === "foot" && !this.boating;
    const guided = this.route.length > 0, p = this.player, fromX = p.x, fromZ = p.z;
    this.wallImpact = 0;
    if (onFoot) this.hike(dt, x2, z2, norm, guided);
    else if (van && !guided) this.drive(dt, x2, z2);
    else this.roll(dt, x2, z2, norm, guided);
    if (onFoot && a.lunchBoost > 0 && Math.hypot(p.x - fromX, p.z - fromZ) > 1e-3) a.lunchBoost = Math.max(0, a.lunchBoost - dt);
    if (!onFoot && !guided && dt > 0 && Math.hypot(p.x - fromX, p.z - fromZ) < 1e-5) this.speed = 0;
    if (van) a.van = { ...p, angle: a.angle };
    for (const point of places) if (!a.visited.includes(point.id) && distance(door(point.id), p) < 6) {
      a.visited.push(point.id);
      this.changed = true;
    }
    if (this.boating) {
      a.lapTime += dt;
      if (distance(shoreline[a.boat], p) < 1.75) {
        a.boat++;
        if (this.route.length) this.stop();
        this.changed = true;
        this.feedback("chip");
        if (a.boat === shoreline.length) {
          a.lap = Math.min(a.lap || Infinity, a.lapTime);
          this.dock();
          this.complete("echo");
        }
      }
    } else {
      if (a.started.includes("stadium")) tickets.forEach((ticket, i) => {
        if (distance(p, ticket) < 1.75 && !a.tickets.includes(i)) {
          a.tickets.push(i);
          this.feedback("chip");
          this.changed = true;
          if (a.tickets.length === 3) this.complete("stadium");
          else this.note("Found " + a.tickets.length + " of 3 tickets");
        }
      });
      if (this.dog && distance(p, this.dog) < 2.55) {
        a.found = true;
        this.feedback("light");
        this.note("Pancake is following you!");
        this.changed = true;
      }
      if (distance(p, door("station")) < 3.6) {
        if (a.started.includes("market")) this.complete("market");
        else if (a.found) this.complete("station");
      }
    }
    if (this.changed) this.save();
  }
};

export {
  at,
  streetLines,
  channel,
  streetDistance,
  onWater,
  rails,
  dropIn,
  riverBar,
  skateLines,
  skateSolids,
  flowerBeds,
  crosswalks,
  sites,
  town,
  parked,
  poles,
  block,
  post,
  footing,
  tasks,
  activities,
  isActivity,
  gigs,
  lunchPerk,
  order,
  key2 as key,
  door,
  shoreline,
  gear,
  decode,
  City
};
