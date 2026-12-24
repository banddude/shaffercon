import {
  skateLines,
  skateSolids
} from "./chunk-Y2ZFL3LI.js";
import {
  clamp,
  clear,
  distance
} from "./chunk-P4CBWHVE.js";

// app/games/day-shift/skateCollision.ts
var grid = /* @__PURE__ */ new Map();
var cell = (x, z) => Math.floor(x / 10) + Math.floor(z / 10) * 2048;
var near = (p) => grid.get(cell(p.x, p.z));
function insert(a, b, margin, edge, post) {
  for (let x = Math.floor((Math.min(a.x, b.x) - margin) / 10); x <= Math.floor((Math.max(a.x, b.x) + margin) / 10); x++) {
    for (let z = Math.floor((Math.min(a.z, b.z) - margin) / 10); z <= Math.floor((Math.max(a.z, b.z) + margin) / 10); z++) {
      const key = x + 2048 * z;
      let bucket = grid.get(key);
      if (!bucket) {
        bucket = { edges: [], posts: [] };
        grid.set(key, bucket);
      }
      if (edge) bucket.edges.push(edge);
      if (post) bucket.posts.push(post);
    }
  }
}
for (const rail of skateLines()) {
  const { a, b } = rail, len = Math.hypot(b.x - a.x, b.z - a.z);
  if (len > 0.01) insert(a, b, 15, { rail, dx: (b.x - a.x) / len, dz: (b.z - a.z) / len, length: len });
}
for (const post of skateSolids()) insert(post, post, post.radius + 1, void 0, post);
function approach(player, angle, only, reach = 1) {
  let best = null;
  const area = near(player);
  if (!area) return null;
  const sx = Math.sin(angle), sz = Math.cos(angle);
  let rank = Infinity;
  for (const { rail, length, dx, dz } of area.edges) {
    if (only && rail.id !== only) continue;
    const alignment = dx * sx + dz * sz;
    const marked = rail.kind === "bar" || rail.kind === "ledge";
    const curb = rail.kind === "curb", wide = curb ? 1 : reach;
    if (Math.abs(alignment) < (wide > 1 ? 0.68 : marked ? 0.78 : 0.86)) continue;
    const dir = alignment > 0 ? 1 : -1, ux = dir * dx, uz = dir * dz, origin = dir > 0 ? rail.a : rail.b;
    const x = player.x - origin.x, z = player.z - origin.z;
    const along = x * ux + z * uz, offset = x * uz - z * ux, gap = Math.abs(offset);
    if (along < -14 || along >= length || gap > (marked ? 0.87 : 0.42 + (rail.width ?? 0.16) * 0.5) * wide) continue;
    const low = reach > 1 && curb ? 1.2 : 0;
    const score = gap + Math.max(0, -along) * 0.16 + (1 - Math.abs(alignment)) * 2 + low;
    if (score < rank) {
      best = { rail, length, dir, ux, uz, along, gap, offset };
      rank = score;
    }
  }
  return best;
}
var names = {
  palm: "palm",
  tree: "tree",
  hydrant: "hydrant",
  lamp: "lamp post",
  sign: "sign",
  signal: "signal",
  bar: "rail",
  ledge: "ledge",
  bench: "bench",
  bridge: "bridge rail",
  planter: "planter"
};
function apart(p, id) {
  const e = near(p)?.edges.find((x2) => x2.rail.id === id);
  if (!e) return true;
  const x = p.x - e.rail.a.x, z = p.z - e.rail.a.z, u = clamp(x * e.dx + z * e.dz, 0, e.length);
  return Math.hypot(x - u * e.dx, z - u * e.dz) > 1.05;
}
var fleet = (r) => !r ? [] : Array.isArray(r) ? r : [r];
function hopped(from, to, height, rigs) {
  const out = [], area = near(to);
  for (const r of fleet(rigs)) if (height > (r.h ?? 1.75) && Math.hypot(to.x - r.x, to.z - r.z) < 1.05) out.push(r.kind ?? "van");
  for (const p of area?.posts ?? []) if (p.kind === "hydrant" && height > p.height && Math.hypot(to.x - p.x, to.z - p.z) < 0.62) out.push("hydrant");
  for (const e of area?.edges ?? []) {
    const r = e.rail;
    if (!["bench", "planter", "bar", "ledge"].includes(r.kind) || height < r.height) continue;
    const side = (p) => (p.x - r.a.x) * e.dz - (p.z - r.a.z) * e.dx, u = (to.x - r.a.x) * e.dx + (to.z - r.a.z) * e.dz;
    if (u > -0.2 && u < e.length + 0.2 && side(from) * side(to) <= 0 && side(from) !== side(to)) out.push(r.kind === "bar" ? "rail" : r.kind);
  }
  return out;
}
function sweepBoard(from, to, angle, heightAt, landing, departing, rigs) {
  const area = near(from), around = fleet(rigs).filter((r) => Math.hypot(r.x - to.x, r.z - to.z) < 9);
  if (!area && !around.length) return null;
  const dx = to.x - from.x, dz = to.z - from.z, dist = Math.hypot(dx, dz);
  if (dist < 1e-6) return null;
  const steps = Math.ceil(dist / 0.12), vx = dx / steps, vz = dz / steps;
  const ax = Math.sin(angle), az = Math.cos(angle);
  let x = from.x, z = from.z, impact = 0, hit = "";
  function resolve(px, pz, radius, kind, t) {
    const nx = x + ax * t - px, nz = z + az * t - pz, d2 = nx * nx + nz * nz;
    if (d2 >= radius * radius) return;
    const d = Math.sqrt(d2), ux = d > 1e-7 ? nx / d : -dx / dist, uz = d > 1e-7 ? nz / d : -dz / dist;
    const normal = -(ux * dx + uz * dz) / dist;
    if (normal < -1e-3) return;
    x += ux * (radius - d);
    z += uz * (radius - d);
    if (normal > impact) {
      impact = normal;
      hit = names[kind] ?? kind;
    }
  }
  for (let n = 1; n <= steps; n++) {
    const ox = x, oz = z;
    x += vx;
    z += vz;
    const height = heightAt(n / steps);
    for (const r of around) {
      const w = r.w ?? 1.14, d = r.d ?? 2.12;
      if (height >= (r.h ?? 1.75) || Math.abs(x - r.x) > d + 1.5 || Math.abs(z - r.z) > d + 1.5) continue;
      const sx = Math.sin(r.angle), sz = Math.cos(r.angle);
      const u = clamp((x - r.x) * sz - (z - r.z) * sx, -w, w);
      const v = clamp((x - r.x) * sx + (z - r.z) * sz, -d, d);
      resolve(r.x + u * sz + v * sx, r.z - u * sx + v * sz, 0.46, r.kind ?? "van", 0);
    }
    for (const post of area?.posts ?? []) {
      if (height >= post.height || Math.abs(x - post.x) > 1.1 || Math.abs(z - post.z) > 1.1) continue;
      resolve(post.x, post.z, post.radius + 0.34, post.kind, 0);
      resolve(post.x, post.z, post.radius + 0.18, post.kind, 0.43);
    }
    for (const e of area?.edges ?? []) {
      const r = e.rail;
      if (r.kind === "curb" || height >= r.height - 0.04 || landing === r.id || departing === r.id) continue;
      const along = (x - r.a.x) * e.dx + (z - r.a.z) * e.dz;
      if (along < -1.3 || along > e.length + 1.3) continue;
      const half2 = (r.width ?? 0.16) * 0.5;
      if (Math.abs((x - r.a.x) * e.dz - (z - r.a.z) * e.dx) > half2 + 1) continue;
      for (const t of [0, 0.43, -0.43]) {
        const u = clamp(along + t * (ax * e.dx + az * e.dz), 0, e.length);
        resolve(r.a.x + e.dx * u, r.a.z + e.dz * u, half2 + (t === 0 ? 0.32 : 0.17), r.kind, t);
      }
    }
    if (!clear(x, z, 0.43, false)) {
      x = ox;
      z = oz;
      break;
    }
  }
  to.x = x;
  to.z = z;
  return hit ? { hit, impact } : null;
}

// app/games/day-shift/skate.ts
var tail = [
  { name: "Ollie", hint: "Tap", key: "Space", points: 65, flip: 0, shove: 0, turn: 0 },
  { name: "Kickflip", hint: "\u2190", key: "J", points: 125, flip: 1, shove: 0, turn: 0 },
  { name: "Heelflip", hint: "\u2192", key: "L", points: 135, flip: -1, shove: 0, turn: 0 },
  { name: "BS pop shove-it", hint: "\u2193", key: "K", points: 115, flip: 0, shove: -1, turn: 0 },
  { name: "Frontside 180", hint: "\u2191", key: "I", points: 145, flip: 0, shove: 1, turn: 1 },
  { name: "Tre flip", hint: "\u2199", key: "U", points: 220, flip: 1, shove: -2, turn: 0 },
  { name: "Varial heelflip", hint: "\u2198", key: "O", points: 185, flip: -1, shove: 1, turn: 0 },
  { name: "Varial kickflip", hint: "\u2196", key: "H", points: 165, flip: 1, shove: -1, turn: 0 },
  { name: "Hardflip", hint: "\u2197", key: "N", points: 200, flip: 1, shove: 1, turn: 0 }
];
var bank = tail.length;
var noseMap = [0, 2, 1, 3, 4, 6, 5, 8, 7];
function trickIndex(dir, nose = false, switched = false) {
  return (nose ? bank : 0) + (nose !== switched ? noseMap[dir] : dir);
}
var tricks = [...tail, ...tail.map((item, i) => ({
  ...item,
  shove: item.turn ? item.shove : -item.shove,
  hint: tail[noseMap[i]].hint,
  key: "Shift + " + tail[noseMap[i]].key,
  points: item.points + 40,
  name: ["Nollie", "Nollie kickflip", "Nollie heelflip", "Nollie BS pop shove-it", "Nollie FS 180", "Nollie 360 flip", "Nollie varial heelflip", "Nollie varial kickflip", "Nollie hardflip"][i]
}))];
var perSetup = 15;
var bookSize = perSetup * 4;
function resolveTrick(index, switched = false, direction = 0) {
  const nose = index >= bank, kind = index % bank;
  const prefix = switched ? nose ? "Fakie " : "Switch " : nose ? "Nollie " : "";
  const t = tricks[index];
  const body = kind === 4 ? direction || 1 : kind < 3 ? direction : 0;
  const scoop = kind === 3 ? direction || -1 : 0;
  const fs = switched && !nose ? -1 : 1;
  const turn = body * fs;
  const shove = turn || scoop * fs || t.shove * (switched ? -1 : 1);
  let slot = kind, name = switched ? prefix + tail[kind].name.toLowerCase() : t.name;
  if (body) {
    const part = kind === 4 ? 0 : kind;
    slot = part === 0 ? body > 0 ? 4 : 9 : part === 1 ? body > 0 ? 11 : 12 : body > 0 ? 13 : 14;
    if (switched && nose) name = (body > 0 ? "FS " : "") + "Half Cab" + ["", " flip", " heel"][part];
    else name = (prefix ? prefix + (body > 0 ? "FS " : "BS ") : body > 0 ? "Frontside " : "Backside ") + ["180", "flip", "heelflip"][part];
  } else if (scoop) {
    slot = scoop > 0 ? 10 : 3;
    name = prefix + (scoop > 0 ? "FS" : "BS") + " pop shove-it";
  }
  const code = (Number(switched) * 2 + Number(nose)) * perSetup + slot;
  const base = body && kind === 0 ? index + 4 : index;
  return { code, base, name, turn, shove, flip: t.flip, points: tricks[base].points + (body && t.flip ? 105 : 0) };
}
function trickName(index, switched = false, direction = 0) {
  return resolveTrick(index, switched, direction).name;
}
var truck = 0.393;
var grinds = [
  { name: "50-50", pitch: 0, turn: 0, on: 0, slide: false, hard: 0, points: 60, how: "Both trucks" },
  { name: "5-0", pitch: -0.235, turn: 0, on: -truck, slide: false, hard: 0.4, points: 85, how: "Back truck, nose up" },
  { name: "Nosegrind", pitch: 0.235, turn: 0, on: truck, slide: false, hard: 0.5, points: 95, how: "Front truck, tail up" },
  { name: "Boardslide", pitch: 0, turn: -1, on: 0, slide: true, hard: 0.35, points: 95, how: "Middle of the deck, nose over the rail" },
  { name: "Lipslide", pitch: 0, turn: 1, on: 0, slide: true, hard: 0.5, points: 125, how: "Middle of the deck, tail over the rail" },
  { name: "Smith grind", pitch: 0.2, turn: 0.2, on: -truck, slide: false, hard: 0.7, points: 135, how: "Back truck, nose dips on your side" },
  { name: "Feeble grind", pitch: 0.13, turn: -0.2, on: -truck, slide: false, hard: 0.65, points: 130, how: "Back truck, nose hangs over the far side" },
  { name: "Crooked grind", pitch: 0.27, turn: -0.27, on: truck, slide: false, hard: 0.75, points: 145, how: "Front truck, tail kicked out on your side" },
  { name: "Overcrook", pitch: 0.27, turn: 0.27, on: truck, slide: false, hard: 0.8, points: 155, how: "Front truck, tail over the far side" },
  { name: "Noseslide", pitch: -0.09, turn: -1, on: 0.47, slide: true, hard: 0.5, points: 120, how: "On the nose, sideways" },
  { name: "Tailslide", pitch: 0.09, turn: 1, on: -0.47, slide: true, hard: 0.6, points: 140, how: "On the tail, sideways" },
  { name: "Bluntslide", pitch: -0.98, turn: 1, on: -0.42, slide: true, hard: 1, points: 230, how: "Wheels on top, board up against the edge" }
];
var grindNames = grinds.map((g) => g.name);
var moveId = (kind) => kind < 4 ? kind : kind + 2;
var moveCount = grinds.length + 2;
var manuals = ["Manual", "Nose manual"];
var grabs = [
  { name: "", toe: 0, nose: 0, lead: false },
  { name: "Melon", toe: -1, nose: 0.12, lead: true },
  { name: "Indy", toe: 1, nose: -0.12, lead: false },
  { name: "Tailgrab", toe: 0, nose: -1, lead: false },
  { name: "Nosegrab", toe: 0, nose: 1, lead: true },
  { name: "Stalefish", toe: -1, nose: -0.4, lead: false },
  { name: "Crail", toe: 1, nose: 0.72, lead: false },
  { name: "Method", toe: -1, nose: 0.5, lead: true },
  { name: "Mute", toe: 1, nose: 0.4, lead: true }
];
var airtime = 0.82;
var half = 0.29;
var slamTime = 1.05;
var maxStreak = 8;
var smooth = (n) => {
  const t = clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
};
function flick(dx, dy) {
  if (Math.hypot(dx, dy) < 14) return 0;
  const octant = Math.round(Math.atan2(dy, dx) * 4 / Math.PI);
  return [1, 7, 4, 8, 2, 6, 3, 5, 1][octant + 4];
}
var crossAngle = (kind, side, switched, hand) => grinds[kind].turn * (kind === 3 ? (side === 1 ? 1 : -1) * (switched ? -1 : 1) : hand || 1) * Math.PI / 2;
var railPitch = (kind) => grinds[kind].pitch;
var baseHeight = (height, kind) => Math.max(0.012, height - (grinds[kind].slide ? 0.122 : 0.038) + Math.sin(grinds[kind].pitch) * grinds[kind].on + (kind === 11 ? 0.08 : 0));
var StreetSkate = class {
  constructor(collection = [], switched = false) {
    this.collection = collection;
    this.trick = 0;
    this.start = null;
    this.streak = 0;
    this.score = 0;
    this.line = 0;
    this.chain = 0;
    this.best = 0;
    this.last = -1;
    this.perfect = false;
    this.switched = false;
    this.landing = 0;
    this.label = "";
    this.show = 0;
    this.mode = 0;
    this.lock = null;
    this.manual = 0;
    this.queued = 0;
    this.balance = 0;
    this.nearby = null;
    this.railMoves = [];
    this.landed = [];
    this.spots = [];
    this.lean = 0;
    /** Stick to the right of the direction of travel, for manuals. */
    this.tilt = 0;
    this.charging = false;
    this.load = 0;
    this.push = 0;
    this.kick = 0;
    this.kickDelay = 0;
    this.airFrom = 0;
    this.offAngle = 0;
    this.offPitch = 0;
    this.ignore = "";
    this.bail = 0;
    this.manualRun = 0;
    this.holdTime = 0;
    this.descent = 0;
    this.dropFrom = 0;
    this.exitSpin = 0;
    this.exitPitch = 0;
    this.railSide = 0;
    this.aim = 0;
    this.startStance = false;
    this.lateAt = 0;
    this.pivot = 0;
    this.current = resolveTrick(0);
    this.armed = 0;
    /** Length of the current jump. A loaded pop and a ramp both hang longer. */
    this.span = airtime;
    /** Tricks in the line you are building right now. */
    this.names = [];
    this.beat = 0;
    /** Short-lived events for the camera, the sound and the people watching. */
    this.fx = [];
    /** What the last landing was made of. The skate list reads this. */
    this.feat = { turns: 0, grab: "", over: [], kind: -1, spot: "", run: 0, flip: false };
    this.grabbing = 0;
    this.grabFor = 0;
    this.grabK = 0;
    this.turns = [];
    this.spinHold = 0;
    this.chose = false;
    this.over = [];
    this.wide = 0;
    this.skid = 0;
    this.skidSide = 1;
    this.slowed = 1;
    this.railHand = 0;
    this.exitShift = 0;
    this.offShift = 0;
    this.launch = false;
    this.left = 0;
    this.at = { x: 0, z: 0 };
    this.kept = 0;
    this.spinAt = 0;
    this.keep = false;
    this.shift = 0;
    this.switched = switched;
  }
  checkpoint() {
    const l = this.lock;
    return l ? { rail: l.rail.id, side: l.side, hand: l.hand, travel: l.distance, pace: l.pace, time: l.time, balance: this.balance, line: this.line, streak: this.streak } : null;
  }
  restoreRide(c, player, angle) {
    if (!c || ![c.travel, c.pace, c.time, c.balance, c.line, c.streak].every(Number.isFinite)) return;
    const rail = approach(player, angle, c.rail);
    if (!rail || rail.rail.id !== c.rail || rail.along < 0 || rail.gap > 0.06) return;
    this.lock = {
      ...rail,
      kind: this.mode,
      pace: clamp(c.pace, 5.5, 9),
      time: clamp(c.time, 0, 10),
      centered: true,
      side: c.side === 1 || c.side === -1 ? c.side : 0,
      hand: c.hand === -1 ? -1 : 1,
      tip: 1,
      distance: clamp(c.travel, 0, rail.along)
    };
    this.balance = clamp(c.balance, -1, 1);
    this.line = clamp(c.line, 0, this.score);
    this.streak = clamp(Math.floor(c.streak), 1, maxStreak);
    this.chain = 2.35;
  }
  get bailed() {
    return this.bail > 0;
  }
  stride() {
    this.kick = 0.62;
    this.kickDelay = 1.28;
  }
  /** The edge this jump is headed for. In the air it can be a good step to the side. */
  prey(p, angle, remaining, speed) {
    if (!this.start || speed <= 2.25) return null;
    const r = approach(p, angle, void 0, 1.75);
    if (!r || r.rail.id === this.ignore || r.along >= r.length - 0.32) return null;
    const short = -(r.along + remaining * speed);
    return short > 1.9 || r.along + remaining * speed > r.length - 0.1 && r.along < -1.5 ? null : { ...r, short };
  }
  // Test the same approach and deck height used by the landing solver.
  target(p, angle, remaining, speed) {
    const r = remaining >= 0.31 ? null : this.prey(p, angle, remaining, speed);
    return r && r.along + remaining * speed >= -0.54 ? r : null;
  }
  move(from, to, angle, remaining, dt, speed, wallImpact = 0, van) {
    if (this.lock) return null;
    const target = this.prey(to, angle, remaining, speed);
    if (this.start) {
      for (const id of hopped(from, to, this.pose(remaining).height, van)) if (!this.over.includes(id)) this.over.push(id);
    }
    const contact = sweepBoard(
      from,
      to,
      angle,
      (t) => this.start ? this.pose(remaining + dt * (1 - t)).height : 0,
      target?.rail.id ?? "",
      this.ignore,
      van
    );
    if (!contact && wallImpact < 4.6) return null;
    if (!contact || wallImpact >= 4.6 || speed * contact.impact > 3.25) {
      this.clear();
      this.slam(contact ? "Clipped a " + contact.hit : "Hard stop");
      return 0;
    }
    return speed * (1 - contact.impact * 0.78);
  }
  slam(text) {
    this.bail = slamTime;
    this.show = 1.5;
    this.label = text;
    this.beat++;
    this.cue({ kind: "slam", power: 1, text });
  }
  cue(f) {
    this.fx.push(f);
    if (this.fx.length > 9) this.fx.shift();
  }
  get slump() {
    return this.bail > 0 ? 1 - this.bail / slamTime : 0;
  }
  /** Time slows for a breath at the top of a big moment. Pass real seconds. */
  tempo(dt) {
    const air = this.start ? 1 - this.left / this.span : 0;
    const big = !!this.start && air > 0.2 && air < 0.62 && (this.streak >= 3 || this.span > 1.2 || this.turns.length > 1);
    this.slowed += ((big ? 0.42 : 1) - this.slowed) * (1 - Math.exp(-dt * (big ? 13 : 7)));
    return this.slowed;
  }
  get caught() {
    return !!this.start && this.perfect;
  }
  get balancing() {
    return !!this.lock || !!this.manual;
  }
  get spot() {
    return this.lock?.rail || this.nearby?.rail;
  }
  get railName() {
    const side = this.lock?.side;
    return (side === 1 ? "FS " : side === -1 ? "BS " : "") + grindNames[this.chosen];
  }
  get railTime() {
    return this.lock?.time || 0;
  }
  get manualDistance() {
    return this.manualRun;
  }
  get grounded() {
    return !this.start && !this.lock && !this.descent;
  }
  get chosen() {
    return this.lock?.kind ?? this.mode;
  }
  get aimed() {
    return this.chose;
  }
  /** Just left a ramp. The next swipe is still a trick, not a grab. */
  get fresh() {
    return this.launch && this.left > this.span * 0.58;
  }
  get airborne() {
    return !!this.start;
  }
  get stance() {
    return this.switched ? "Switch" : "Regular";
  }
  get name() {
    return this.current.name;
  }
  /** The full name of what is happening in the air, spins and grabs included. */
  get title() {
    const spin = this.turns.length, side = this.current.turn * (this.startStance && this.trick < bank ? -1 : 1) > 0 ? "Frontside " : "Backside ";
    let name = spin ? side + (spin + 1) * 180 + (this.trick % bank ? " " + tail[this.trick % bank].name.toLowerCase() : "") : this.launch && !this.trick ? "Air" : this.current.name;
    const g = grabs[this.grabbing]?.name;
    if (g) name = name === "Air" || name === "Ollie" ? g : name + " " + g.toLowerCase();
    return name;
  }
  get canSwitch() {
    return this.grounded && !this.manual && !this.bail && !this.charging;
  }
  changeStance() {
    if (!this.canSwitch) return false;
    this.switched = !this.switched;
    this.pivot = 0.28;
    this.push = this.kick = 0;
    return true;
  }
  canTurn(remaining) {
    return !this.current.turn && this.trick % bank < 3 && remaining > 0.39 && !this.grabFor;
  }
  preview(index, remaining) {
    if (!this.start) return trickName(index, this.switched, this.armed);
    const k = index % bank;
    return (k === 3 || k === 4) && this.canTurn(remaining) ? trickName(this.trick, this.startStance, k === 4 ? 1 : -1) : "Catch";
  }
  direct(direction, remaining) {
    if (!this.start) {
      this.armed = this.armed === direction ? 0 : direction;
      return;
    }
    if (this.canTurn(remaining)) {
      this.current = resolveTrick(this.trick, this.startStance, direction);
      this.lateAt = 1 - remaining / this.span;
    }
  }
  setMode(i) {
    if (!this.lock && grindNames[i]) {
      this.mode = i;
      this.chose = true;
    }
  }
  /** Swipe in the air to call a grind. Down again from a tailslide is a blunt. */
  call(dir, p, angle, remaining, speed) {
    const r = this.prey(p, angle, remaining, speed);
    if (!r || !dir) return "";
    const hand = this.handOf(r), block = ["ledge", "planter", "bench", "curb"].includes(r.rail.kind), right = dir === 2 || dir === 6 || dir === 8, toward = right === hand > 0;
    const kind = dir === 4 ? 2 : dir === 3 ? this.mode === 10 ? 11 : 1 : dir < 3 ? toward ? block ? 9 : 3 : block ? 10 : 4 : dir < 7 ? toward ? 6 : 5 : toward ? 7 : 8;
    this.setMode(kind);
    return grindNames[kind];
  }
  handOf(r) {
    return !this.start ? 1 : Math.sign(r.offset + (this.start.x - this.at.x) * r.uz - (this.start.z - this.at.z) * r.ux) || 1;
  }
  /** Hold a grab until the thumb lets go or the ground gets close. */
  grab(dir) {
    if (!this.start || !dir) return "";
    const flip = this.switched ? [0, 2, 1, 3, 4, 6, 5, 8, 7][dir] : dir;
    this.grabbing = flip;
    return grabs[flip].name;
  }
  release() {
    this.grabbing = this.grabFor > 0.12 ? -this.grabbing : 0;
    if (this.grabbing < 0) this.kept = -this.grabbing;
    this.grabbing = 0;
  }
  /** Turn from the stick. side is -1 to 1, right is positive, as seen from behind. */
  twist(dt, side, remaining) {
    if (!this.start || Math.abs(side) < 0.55) {
      this.spinHold = 0;
      return;
    }
    this.spinHold += dt;
    if (this.spinHold < 0.045) return;
    const way = side > 0 ? -1 : 1, air = 1 - remaining / this.span;
    if (!this.current.turn) {
      if (this.canTurn(remaining)) {
        this.direct(this.startStance && this.trick < bank ? -way : way, remaining);
        this.spinAt = air;
      }
    } else if (Math.sign(this.current.turn) === way && air - this.spinAt > half / this.span && remaining > half + 0.05) {
      this.turns.push(air);
      this.spinAt = air;
    }
  }
  toggleManual(side) {
    if (this.manual) {
      this.stopManual(false);
      return;
    }
    this.queued = this.queued === side ? 0 : side;
  }
  clear() {
    this.armed = 0;
    this.pivot = 0;
    this.start = null;
    this.chain = 0;
    this.streak = 0;
    this.line = 0;
    this.landing = 0;
    this.show = 0;
    this.lock = null;
    this.manual = this.queued = this.balance = this.manualRun = this.descent = 0;
    this.lean = 0;
    this.charging = false;
    this.load = this.kick = this.push = this.aim = 0;
    this.ignore = "";
    this.nearby = null;
    this.bail = this.kickDelay = 0;
    this.perfect = false;
    this.names = [];
    this.turns = [];
    this.over = [];
    this.grabbing = this.grabFor = this.grabK = this.kept = this.skid = this.wide = this.exitShift = this.offShift = 0;
    this.launch = this.chose = false;
    this.mode = this.keep ? this.mode : 0;
  }
  add(code, base, name, moving = true) {
    if (!this.chain || !moving) {
      this.streak = 0;
      this.line = 0;
      this.names = [];
    }
    this.streak = moving && this.last !== code ? Math.min(maxStreak, this.streak + 1) : Math.max(1, this.streak - 1);
    this.last = code;
    this.chain = moving ? 2.35 : 0;
    const bonus = Math.round(base * this.streak * (moving ? 1 : 0.25));
    this.line += bonus;
    this.score += bonus;
    this.best = Math.max(this.best, this.line);
    this.label = name + " +" + bonus;
    this.show = 1.22;
    this.beat++;
    this.names = [...this.names.slice(-7), name];
  }
  bankRide(id, distance2) {
    if (distance2 < 0.8) return;
    const rail = id < 4 || id > 5, name = rail ? this.railName : manuals[id - 4];
    this.feat = { turns: 0, grab: "", over: [], kind: id, spot: this.lock?.rail.id ?? "", run: distance2, flip: false };
    this.add(100 + id, Math.round((rail ? grinds[id < 4 ? id : id - 2].points : 25) + Math.min(20, distance2) * (rail ? 16 : 8)), name);
    if (!this.railMoves.includes(id)) this.railMoves.push(id);
  }
  stopManual(failed) {
    if (!failed) this.bankRide(this.manual === 1 ? 4 : 5, this.manualRun);
    this.manual = this.manualRun = this.queued = this.balance = this.lean = 0;
  }
  endRail(failed, popping = false) {
    const l = this.lock;
    if (!failed) {
      this.bankRide(moveId(l.kind), l.distance);
      if (l.distance >= 0.8 && !this.spots.includes(l.rail.id)) this.spots.push(l.rail.id);
    }
    this.ignore = l.rail.id;
    this.lock = null;
    this.balance = this.lean = 0;
    if (!popping) {
      this.descent = 0.32;
      this.dropFrom = baseHeight(l.rail.height, l.kind);
      this.exitSpin = this.cross(l);
      this.exitPitch = railPitch(l.kind);
      this.exitShift = this.shiftOf(l.kind, this.exitSpin);
    }
    if (!this.keep) this.mode = 0;
    this.chose = false;
  }
  cross(l) {
    return crossAngle(l.kind, l.side, this.switched, l.hand);
  }
  /** How far the board sits to the right of the edge while it rides it. */
  shiftOf(kind, cross) {
    return Math.abs(grinds[kind].turn) < 0.01 ? 0 : grinds[kind].on * Math.sin(cross);
  }
  slip() {
    const rail = !!this.lock;
    if (this.lock) this.endRail(true);
    else this.stopManual(true);
    this.chain = 0;
    this.streak = 0;
    this.line = 0;
    this.names = [];
    if (rail) this.slam("Lost balance");
    else {
      this.label = "Lost balance";
      this.show = 1;
      this.beat++;
    }
  }
  /** Leave the lip of a ramp. The first swipe in the air still picks the trick. */
  ramp(p, height, power) {
    if (!this.pick(0, p, 0, power)) return false;
    this.airFrom = height;
    this.launch = true;
    return true;
  }
  pick(index, p, remaining, power = 0) {
    this.charging = false;
    if (!tricks[index] || this.bail > 0.45) return false;
    if (this.start && this.launch && index && remaining > this.span * 0.5 && !this.current.turn) {
      this.current = resolveTrick(index, this.startStance);
      this.trick = index;
      this.launch = false;
      this.shift = 1 - remaining / this.span;
      return false;
    }
    if (this.start) {
      if (this.canTurn(remaining) && (index % bank === 4 || index % bank === 3)) {
        this.direct(index % bank === 4 ? 1 : -1, remaining);
        return false;
      }
      if (remaining > 0.18 && remaining < 0.55) this.perfect = true;
      return false;
    }
    const l = this.lock;
    this.airFrom = l ? baseHeight(l.rail.height, l.kind) : this.manual ? 0.076 : this.descent ? this.dropFrom * (this.descent / 0.32) : 0;
    this.offAngle = l ? this.cross(l) : this.exitSpin * smooth(this.descent / 0.32);
    this.offShift = l ? this.shiftOf(l.kind, this.offAngle) : this.exitShift * smooth(this.descent / 0.32);
    this.offPitch = l ? railPitch(l.kind) : this.manual * -0.19;
    if (l) this.endRail(false, true);
    if (this.manual) this.stopManual(false);
    this.descent = this.pivot = this.lateAt = this.aim = 0;
    this.current = resolveTrick(index, this.switched, this.armed);
    this.armed = 0;
    this.start = { ...p };
    this.trick = index;
    this.startStance = this.switched;
    this.perfect = false;
    this.landing = 0;
    this.bail = 0;
    this.span = airtime * (1 + 0.36 * clamp(power, 0, 2));
    this.left = this.span;
    this.turns = [];
    this.over = [];
    this.spinHold = this.spinAt = this.grabbing = this.grabFor = this.kept = this.shift = 0;
    this.launch = false;
    this.skid = 0;
    this.cue({ kind: "pop", power: this.span / airtime });
    return true;
  }
  land(player) {
    if (!this.start) return;
    const run = distance(this.start, player), spins = this.turns.length, grabbed = this.kept || (this.grabFor > 0.12 ? this.grabbing : 0);
    this.grabbing = grabbed;
    const name = this.title, tall = this.span / airtime, cleared = [...this.over];
    this.start = null;
    this.landing = 0.22;
    this.wide = 0;
    const { turn, code, points, base, flip } = this.current;
    if (turn && spins % 2 === 0) this.switched = !this.switched;
    this.feat = { turns: turn ? spins + 1 : 0, grab: grabbed ? grabs[grabbed].name : "", over: cleared, kind: -1, spot: "", run, flip: !!flip };
    const extra = spins * 160 + Math.round(grabbed ? 60 + 190 * this.grabFor : 0) + cleared.length * 45 + (cleared.includes("van") ? 400 : 0) + (cleared.includes("bus") ? 900 : 0) + (cleared.some((c) => c === "car" || c === "taxi") ? 300 : 0) + Math.round((tall - 1) * 160);
    this.grabbing = this.grabFor = this.grabK = this.kept = 0;
    this.turns = [];
    this.over = [];
    this.add(spins ? code + 1e3 * spins : grabbed ? code + 100 * grabbed + 200 : code, points + (this.perfect ? 75 : 0) + extra, (this.perfect ? "Clean " : "") + name, run > 1.6);
    if (cleared.length) {
      const what = cleared.includes("van") ? "the van" : "a " + cleared[cleared.length - 1];
      this.names[this.names.length - 1] += " over " + what;
      this.cue({ kind: "over", power: cleared.some((c) => ["van", "car", "taxi", "bus"].includes(c)) ? 3 : 1, text: what });
    }
    if (this.perfect) this.cue({ kind: "clean", power: 1 });
    if (!this.landed.includes(base)) this.landed.push(base);
    if (!this.collection.includes(code)) this.collection.push(code);
  }
  // Rail motion is a one-dimensional constraint. Holding the approach
  // direction through entry is neutral until the stick first centres.
  grind(dt, player, x, z) {
    const l = this.lock;
    l.time += dt;
    if (Math.abs(x) < 0.24 || Math.abs(z) > 0.58) l.centered = true;
    const lean = this.lean || (l.centered ? clamp(x, -1, 1) : 0);
    const g = grinds[l.kind], warm = smooth(l.time / 0.9), drift = l.tip * warm * (0.13 + 0.24 * g.hard + 0.05 * Math.min(4, l.time)) + 0.17 * Math.sin(4 * l.time);
    this.balance = clamp(this.balance + dt * (drift + this.balance * 0.34 + lean * 2.1), -1, 1);
    const delta = Math.min(l.length - l.along, l.pace * dt);
    l.along += delta;
    l.distance += delta;
    const origin = l.dir > 0 ? l.rail.a : l.rail.b;
    player.x = origin.x + l.along * l.ux;
    player.z = origin.z + l.along * l.uz;
    if (Math.abs(this.balance) >= 1) this.slip();
    else if (l.along >= l.length - 1e-3) this.endRail(false);
  }
  step(dt, remaining, player, angle, speed, moved) {
    this.pivot = Math.max(0, this.pivot - dt);
    this.at = player;
    this.left = remaining;
    this.landing = Math.max(0, this.landing - dt);
    this.show = Math.max(0, this.show - dt);
    this.bail = Math.max(0, this.bail - dt);
    this.descent = Math.max(0, this.descent - dt);
    this.load = clamp(this.load + dt * (this.charging ? 4 : -8), 0, 1);
    this.kickDelay = Math.max(0, this.kickDelay - dt);
    if (!this.lock && !this.start && !this.manual && !this.descent && speed > 1 && !this.kickDelay) {
      this.stride();
    }
    this.kick = Math.max(0, this.kick - dt);
    if (this.start || this.lock || this.manual || this.pivot || speed < 0.5) this.kick = 0;
    this.push = Math.sin(this.kick * Math.PI / 0.62);
    this.nearby = approach(player, angle);
    if (this.ignore && !this.descent && !this.start && this.nearby?.rail.id !== this.ignore && apart(player, this.ignore)) this.ignore = "";
    if (!this.balancing && !this.start && this.chain) {
      this.chain = Math.max(0, this.chain - dt);
      if (!this.chain) {
        if (this.names.length > 1) this.cue({ kind: "bank", power: this.names.length, text: String(this.line) });
        this.names = [];
      }
    }
    if (this.start) {
      const air = 1 - remaining / this.span, busy = this.current.flip && air < 0.56;
      const hold = this.grabbing > 0 && !busy && remaining > 0.13 ? 1 : 0;
      if (hold) this.grabFor += dt;
      this.grabK += (hold - this.grabK) * (1 - Math.exp(-dt * (hold ? 15 : 20)));
    } else this.grabK = 0;
    if (this.start) {
      const far = remaining >= 0.31 ? this.prey(player, angle, remaining, speed) : null;
      if (far && far.gap > 0.05) {
        const k = far.offset * (1 - Math.exp(-dt * (3.1 + 1.2 / Math.max(0.3, remaining))));
        player.x -= k * far.uz;
        player.z += k * far.ux;
      }
      const rail = this.target(player, angle, remaining, speed);
      if (rail) {
        const level = baseHeight(rail.rail.height, this.mode);
        if (!this.aim) {
          const offset = rail.offset + (this.start.x - player.x) * rail.uz - (this.start.z - player.z) * rail.ux;
          this.railSide = Math.abs(offset) < 0.04 ? 0 : Math.sign(offset) * (this.startStance ? -1 : 1);
          this.railHand = Math.sign(offset) || 1;
        }
        const prior = this.aim;
        this.aim = smooth((0.31 - remaining) / 0.16);
        const shift = rail.offset * (this.aim - prior) / Math.max(1e-3, 1 - prior);
        player.x -= shift * rail.uz;
        player.z += shift * rail.ux;
        if (rail.along >= (rail.rail.kind === "bar" || rail.rail.kind === "ledge" ? -1.42 : -0.56) && this.pose(remaining).height <= level + 0.025) {
          this.land(player);
          this.lock = { ...rail, side: this.railSide, hand: this.railHand, tip: Math.random() < 0.5 ? -1 : 1, along: Math.max(0, rail.along), kind: this.mode, pace: clamp(speed * 0.84, 5.5, 9), time: 0, centered: false, distance: 0 };
          this.cue({ kind: "rail", power: 1, text: this.railName });
          this.balance = 0;
          this.grind(0, player, 1, 0);
          return true;
        }
      } else this.aim = 0;
      if (!remaining) {
        this.land(player);
        if (!this.keep) this.mode = 0;
        this.chose = false;
        this.cue({ kind: "land", power: this.span / airtime * (0.7 + 0.12 * this.streak) });
      }
    }
    if (this.grounded && !this.manual && this.queued && speed > 1.5) {
      this.manual = this.queued;
      this.queued = 0;
      this.holdTime = this.manualRun = 0;
    }
    if (this.manual) {
      this.holdTime += dt;
      this.manualRun += moved;
      this.balance = clamp(this.balance + dt * (this.manual * (0.1 + 0.06 * Math.min(5, this.holdTime)) + 0.2 * Math.sin(this.holdTime * 4) + this.balance * 0.5 + (this.lean || this.tilt) * 1.9), -1, 1);
      if (Math.abs(this.balance) >= 1) this.slip();
      else if (speed < 0.4) this.stopManual(false);
    }
    return false;
  }
  pose(remaining) {
    const tr = this.current, air = this.start ? clamp(1 - remaining / this.span, 0, 1) : 0, tall = (this.span / airtime) ** 2;
    const stance = this.switched ? -1 : 1, nollie = this.trick >= bank;
    const hop = 4 * air * (1 - air), t0 = this.shift || 0.08, flips = Math.min(0.71, 0.71 * airtime / this.span * 1.25), spin = smooth((air - t0) / (this.shift ? Math.min(0.5, 0.86 - t0) : flips)), rotation = this.lateAt ? smooth((air - this.lateAt) / (this.turns.length || this.span > 1 ? half / this.span * 1.25 : 0.79 - this.lateAt)) : spin;
    const pitch = (nollie ? 1 : -1) * Math.sin(Math.PI * clamp(air / 0.51, 0, 1)) * 0.32;
    const bend = Math.sin(Math.PI * this.landing / 0.22);
    const kind = this.lock?.kind ?? this.mode, slide = grinds[kind].slide && (!!this.lock || !!this.start && this.aim > 0);
    const exit = smooth(this.descent / 0.32), more = this.turns.reduce((n, a) => n + smooth((air - a) / (half / this.span * 1.25)), 0) * Math.sign(tr.turn);
    const contact = this.lock ? 1 : this.start ? this.aim : 0;
    const landingSwitch = this.start && tr.turn ? !this.switched : this.switched;
    const full = contact ? crossAngle(kind, this.lock?.side ?? this.railSide, landingSwitch, this.lock?.hand ?? this.railHand) : 0, across = full * contact;
    const skid = this.skid * this.skidSide * Math.PI * 0.46;
    const cross = across + this.offAngle * (this.start ? 1 - smooth(air * 4) : 0) + this.exitSpin * exit + skid;
    const pivot = stance * Math.PI * smooth(this.pivot / 0.28);
    const turn = (tr.turn * rotation + (this.start ? more : 0)) * Math.PI + pivot;
    const yaw = Math.PI * Number(this.switched) + turn + cross;
    const lift = this.manual ? 0.076 : this.lock ? baseHeight(this.lock.rail.height, kind) : this.start ? 1.29 * hop * tall + this.airFrom * (1 - air) : this.dropFrom * (1 - (1 - this.descent / 0.32) ** 2);
    const tilt = this.manual * -0.19 + railPitch(kind) * contact + this.exitPitch * exit;
    return {
      height: lift,
      roll: -tr.flip * stance * spin * 2 * Math.PI + (this.lock || this.manual ? this.balance * 0.095 : 0),
      spin: (tr.shove * (tr.turn || !this.lateAt ? rotation : spin) + (this.start ? more : 0)) * Math.PI + cross + pivot,
      shift: contact ? this.shiftOf(kind, full) * contact : this.start ? this.offShift * (1 - smooth(air * 4)) : this.exitShift * exit,
      grab: this.grabK,
      grip: grabs[this.grabbing || this.kept] ?? grabs[0],
      pitch: pitch + tilt + this.offPitch * (this.start ? 1 - smooth(air * 5) : 0),
      yaw,
      tuck: hop * Math.min(1.25, Math.sqrt(tall)),
      crouch: clamp(bend * 0.75 * Math.min(1.3, Math.sqrt(tall)) + this.load * 0.68 + this.skid * 0.3, 0, 1),
      air,
      flip: this.start ? tr.flip : 0,
      nollie,
      locked: !!this.lock,
      sliding: !!slide,
      push: this.push
    };
  }
};

// app/games/day-shift/skateList.ts
var last = (f) => f.skate.feat;
var rode = (kind, run = 1) => (f) => last(f).kind === kind && last(f).run >= run;
var skateList = [
  { id: "ollie", text: "Land an ollie", tip: "Tap the board", pay: 5, done: (f) => last(f).kind < 0 },
  { id: "kickflip", text: "Land a kickflip", tip: "Swipe the tail left", pay: 10, done: (f) => f.skate.last % 1e3 % 15 === 1 && last(f).kind < 0 },
  { id: "grind", text: "Grind anything", tip: "Jump at a curb, a bench or a rail", pay: 10, done: (f) => last(f).kind >= 0 && last(f).kind !== 4 && last(f).kind !== 5 },
  { id: "turn", text: "Spin a 180", tip: "Hold the stick sideways in the air", pay: 10, done: (f) => last(f).turns >= 1 },
  { id: "line3", text: "Put 3 tricks in one line", tip: "Keep going before the bar runs out", pay: 15, done: (f) => f.skate.streak >= 3 },
  { id: "manual", text: "Hold a manual for 8 meters", tip: "Press and hold the board", pay: 15, done: (f) => (last(f).kind === 4 || last(f).kind === 5) && last(f).run >= 8 },
  { id: "frogtown", text: "Ride the Frogtown rail", tip: "It\u2019s right by the river", pay: 20, done: (f) => last(f).spot === "frogtown" },
  { id: "boardslide", text: "Boardslide a rail", tip: "In the air, swipe toward the rail", pay: 20, done: rode(3) },
  { id: "bench", text: "Clear a bench", tip: "Come at it from the side and pop", pay: 20, done: (f) => last(f).over.includes("bench") },
  { id: "full", text: "Spin a 360", tip: "Load the pop, then hold the stick", pay: 25, done: (f) => last(f).turns >= 2 },
  { id: "grab", text: "Grab off a ramp", tip: "In the air, swipe and hold", pay: 25, done: (f) => !!last(f).grab },
  { id: "tail", text: "Tailslide a ledge", tip: "In the air, swipe away from the ledge", pay: 30, done: rode(12) },
  { id: "smith", text: "Smith grind", tip: "In the air, swipe down and away", pay: 30, done: rode(7) },
  { id: "crook", text: "Crooked grind", tip: "In the air, swipe up and toward the rail", pay: 30, done: rode(9) },
  { id: "line1k", text: "Score 1,500 in one line", tip: "Mix it up. Repeats pay less.", pay: 30, done: (f) => f.skate.line >= 1500 },
  { id: "learn", text: "Learn 20 tricks", tip: "Your trick book keeps count", pay: 40, done: (f) => f.skate.collection.length >= 20 },
  { id: "spots", text: "Ride 25 different edges", tip: "The whole city counts", pay: 40, done: (f) => f.spots >= 25 },
  { id: "van", text: "Jump over the van", tip: "Ramp, or a fully loaded pop", pay: 60, done: (f) => last(f).over.includes("van") },
  { id: "line8", text: "Put 8 tricks in one line", tip: "Manuals hold a line together", pay: 60, done: (f) => f.skate.streak >= 8 },
  { id: "blunt", text: "Bluntslide", tip: "Swipe away from a ledge, then down", pay: 75, done: rode(13) },
  { id: "spin540", text: "Spin a 540", tip: "Find a ramp", pay: 75, done: (f) => last(f).turns >= 3 },
  { id: "line6k", text: "Score 6,000 in one line", tip: "Now you\u2019re just showing off", pay: 100, done: (f) => f.skate.line >= 6e3 }
];
var reached = (have, skate, spots) => skateList.filter((g) => !have.includes(g.id) && g.done({ skate, spots }));
var decks = [{ at: 0, name: "Shop deck", color: 2850749 }, { at: 5, name: "Orange cone", color: 15691597 }, { at: 9, name: "High voltage", color: 16761372 }, { at: 14, name: "Pink tape", color: 16743340 }, { at: 18, name: "Blackout", color: 1908516 }, { at: 22, name: "Solid gold", color: 15247644 }];
var deckFor = (n) => decks.reduce((a, d) => n >= d.at ? d : a);

export {
  approach,
  trickIndex,
  tricks,
  perSetup,
  bookSize,
  resolveTrick,
  grinds,
  grindNames,
  moveId,
  moveCount,
  manuals,
  grabs,
  flick,
  StreetSkate,
  skateList,
  reached,
  decks,
  deckFor
};
