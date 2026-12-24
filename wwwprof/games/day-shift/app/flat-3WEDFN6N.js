import {
  paint
} from "./chunk-GC3ATRJO.js";
import {
  crosswalks,
  door,
  parked,
  riverBar,
  shoreline,
  sites,
  skateLines,
  skateSolids
} from "./chunk-UHFZT7LL.js";
import "./chunk-ZSNRDUFJ.js";
import "./chunk-P75GN5BC.js";
import {
  HALF_H,
  HALF_W,
  lakes,
  lots,
  parks,
  places,
  river,
  roads
} from "./chunk-MIWX3GSK.js";

// app/games/day-shift/flat.ts
var colors = Object.fromEntries(Object.entries(paint).map(([name, value]) => [name, "#" + value.toString(16).padStart(6, "0")]));
var { edge, deck, steel, aluminum, gold, white, mint, hot, blue, sun, violet, lamp, under, hemi } = colors;
var tau = Math.PI * 2;
var shadow = edge + "44";
var roofs = [sun, under, white, mint, lamp, hemi];
var stops = [blue, mint, hot, gold, lamp, blue, violet, hot, white, mint, sun];
function flat(canvas, game) {
  const screen = canvas.getContext("2d", { alpha: false });
  if (!screen) throw new Error("A fresh canvas is needed for the 2D city");
  const terrain = document.createElement("canvas");
  const grid = 8, tw = HALF_W + 38, th = HALF_H + 38;
  terrain.width = 2 * tw * grid;
  terrain.height = 2 * th * grid;
  let c = terrain.getContext("2d", { alpha: false });
  let w = 0, h = 0, scale = 1, cx = 0, cz = 0;
  const visible = (x, z, r = 8) => Math.abs(cx - x) < w / (2 * scale) + r && Math.abs(cz - z) < h / (2 * scale) + r;
  function fill(color, border = 0, stroke = edge) {
    c.fillStyle = color;
    c.fill();
    if (border) {
      c.strokeStyle = stroke;
      c.lineWidth = border;
      c.stroke();
    }
  }
  function box(x, z, a, b, color, r = 0, border = 0) {
    c.beginPath();
    if (r && c.roundRect) c.roundRect(x - a / 2, z - b / 2, a, b, r);
    else c.rect(x - a / 2, z - b / 2, a, b);
    fill(color, border);
  }
  function oval(x, z, a, b, color, border = 0, stroke = edge) {
    c.beginPath();
    c.ellipse(x, z, a, b, 0, 0, tau);
    fill(color, border, stroke);
  }
  function chain(p) {
    c.beginPath();
    c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) c.lineTo(...p[i]);
  }
  function line(p, width, color) {
    chain(p);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function poly(p, color, border = 0) {
    chain(p);
    c.closePath();
    fill(color, border);
  }
  function text(title, x, z, size, color, maxWidth) {
    c.font = "900 " + size * 32 + "px Arial,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.save();
    c.translate(x, z);
    c.scale(1 / 32, 1 / 32);
    c.fillText(title, 0, 0, maxWidth * 32);
    c.restore();
  }
  function bolt(x, z, k, color) {
    c.save();
    c.translate(x, z);
    c.scale(k, k);
    poly([[0.09, -1], [-0.62, 0.17], [-0.12, 0.17], [-0.22, 1], [0.65, -0.25], [0.12, -0.25], [0.42, -1]], color, 0.08);
    c.restore();
  }
  function palm(x, z, k) {
    c.save();
    c.translate(x, z);
    c.scale(k, k);
    oval(0.4, 0.45, 1.18, 0.91, shadow);
    for (let i = 0; i < 7; i++) {
      c.rotate(tau / 7);
      poly([[0, 0], [0.46, -0.31], [0.88, -0.27], [1.32, 0.16], [0.74, 0.05], [0.6, 0.19], [0.21, 0.26]], i % 2 ? mint : steel, 0.075);
      line([[0.08, 0], [0.72, -0.09]], 0.08, white + "86");
    }
    oval(0, 0, 0.21, 0.21, gold, 0.06);
    c.restore();
  }
  function drawLine(rail, active = false) {
    const { a: u, b: v, kind } = rail;
    const axis = [[u.x, u.z], [v.x, v.z]];
    const dx = v.x - u.x, dz = v.z - u.z, len = Math.hypot(dx, dz);
    const width = Math.max(rail.width ?? 0.16, kind === "bar" ? 0.34 : 0.21);
    c.save();
    c.lineCap = "butt";
    const tint = kind === "curb" ? sun : kind === "bench" ? gold : kind === "planter" ? mint : kind === "bridge" ? blue : aluminum;
    if (kind !== "curb") line([[u.x + 0.22, u.z + 0.3], [v.x + 0.22, v.z + 0.3]], width + 0.13, shadow);
    line(axis, width + 0.14, edge);
    line(axis, width, active ? mint : tint);
    if (active || kind !== "curb") line(axis, 0.08, white);
    c.translate(u.x, u.z);
    c.rotate(Math.atan2(dz, dx));
    if (kind === "curb" && !active) {
      const tip = Math.min(1.7, len * 0.21);
      for (const x of [tip / 2, len - tip / 2]) box(x, 0, tip, width, hot);
    } else if (kind === "bar" || kind === "ledge") {
      for (const x of [0.2, len * 0.5, len - 0.2]) box(x, 0, 0.22, width + 0.14, gold);
      if (rail.id !== "river-apron") for (const x of [-6.8, -6.1]) line([[x - 0.33, -0.45], [x + 0.04, 0], [x - 0.33, 0.45]], 0.21, hot);
    } else if (kind === "bench" || kind === "planter") {
      for (const z of [-0.23, 0.23]) box(len / 2, z, len, 0.1, kind === "bench" ? steel : sun);
    }
    c.restore();
  }
  function ground() {
    c.setTransform(grid, 0, 0, grid, tw * grid, th * grid);
    c.lineCap = "round";
    c.lineJoin = "round";
    box(0, 0, 2 * tw, 2 * th, mint);
    for (let z = -th; z < th; z += 5) for (let x = -tw; x < tw; x += 5) {
      if (Math.abs(z) < HALF_H + 2 && Math.abs(x) < HALF_W + 2) continue;
      oval(x, z, 3.8, 3.8, steel + "32");
      if ((x + z) % 3 === 0) palm(x, z, 0.84);
    }
    box(0, 0, 2 * HALF_W, 2 * HALF_H, sun, 0.5, 0.25);
    for (let x = -HALF_W; x < HALF_W; x += 4) line([[x, -HALF_H], [x, HALF_H]], 0.11, white + "94");
    for (let z = -HALF_H; z < HALF_H; z += 4) line([[-HALF_W, z], [HALF_W, z]], 0.11, white + "94");
    for (const p of parks) {
      oval(p.x, p.z, p.rx, p.rz, white);
      oval(p.x, p.z, p.rx - 0.55, p.rz - 0.55, mint);
      oval(p.x, p.z, p.rx - 0.55, p.rz - 0.55, steel + "38");
    }
    line(river, 8.6, white);
    line(river, 7.1, blue);
    c.setLineDash([0.4, 2.4]);
    line(river, 0.24, white);
    c.setLineDash([]);
    for (const [extra, paint2] of [[2.3, white], [0.64, aluminum], [0, steel]])
      for (const r of roads) line(r.points, r.width + extra, paint2);
    c.lineCap = "butt";
    c.setLineDash([1.6, 1.3]);
    for (const r of roads) line(r.points, 0.15, lamp);
    c.setLineDash([]);
    for (const r of roads) {
      const [x, z] = r.points[0], [u, v] = r.points[1], len = Math.hypot(u - x, v - z);
      if (len < 19) continue;
      c.save();
      c.translate((u + x) / 2, (v + z) / 2);
      c.rotate(Math.atan2(v - z, u - x));
      if (u < x) c.rotate(Math.PI);
      text(r.name.toUpperCase(), 0, -1.7, 0.86, hemi + "94", len * 0.65);
      c.restore();
    }
    for (const p of lakes) {
      oval(p.x, p.z, p.rx, p.rz, blue, 0.5, white);
      oval(p.x, p.z, p.rx - 0.7, p.rz - 0.7, steel + "30");
      for (let i = 0; i < 20; i++) {
        const x = p.x + Math.sin(i * 5) * p.rx * 0.57, z = p.z + Math.cos(i * 3) * p.rz * 0.67;
        line([[x - 0.76, z], [x - 0.36, z + 0.1], [x, z - 0.08], [x + 0.51, z]], 0.13, white + "bb");
      }
    }
    c.strokeStyle = gold;
    c.lineWidth = 0.4;
    c.setLineDash([1, 1]);
    c.strokeRect(-119, -98, 238, 196);
    c.setLineDash([]);
    for (const [lane, crossings] of crosswalks) {
      c.save();
      c.translate(lane.ax, lane.az);
      c.rotate(Math.atan2(lane.dz, lane.dx));
      for (const u of crossings) {
        for (let z = -lane.half + 0.57; z < lane.half - 0.32; z += 0.72) box(u, z + 0.17, 1.12, 0.34, white);
      }
      c.restore();
    }
    for (const { x, z, kind, radius: r } of skateSolids()) {
      if (kind === "palm") palm(x, z, 0.76);
      else if (kind === "tree") {
        oval(x, z, 0.87, 0.82, mint, 0.09, steel);
        oval(x, z, r, r, gold, 0.08);
      } else {
        oval(x + 0.12, z + 0.12, 0.32, 0.3, shadow);
        oval(x, z, r + 0.09, r + 0.09, kind === "hydrant" ? hot : kind === "lamp" ? lamp : blue, 0.11);
        if (kind === "sign") box(x, z, 0.73, 0.21, mint, 0.05, 0.06);
        if (kind === "signal") box(x, z, 0.16, 0.37, hot, 0.06, 0.06);
      }
    }
    for (const rail of skateLines()) drawLine(rail);
  }
  ground();
  c = screen;
  function building(x, z, a, b, roof, style, turn = 0) {
    c.save();
    c.translate(x, z);
    if (turn) c.rotate(-turn);
    box(0.54, 0.72, a, b, shadow, 0.45);
    box(0, 0, a, b, deck, 0.33, 0.18);
    box(0, -0.5, a, b - 0.93, roof, 0.26, 0.16);
    box(0, -0.48, a - 0.74, b - 1.69, edge + "22", 0.14);
    for (let i = 0; i < 4; i++) box((i - 1.5) * a * 0.23, b / 2 - 0.48, a * 0.18, 0.45, i === style % 4 ? lamp : blue, 0.04);
    if (style % 2) {
      box(-0.45, -0.4, a * 0.58, b * 0.46, steel, 0.06, 0.14);
      for (let i = -1; i <= 1; i++) box(-0.45 + i * a * 0.18, -0.43, a * 0.15, b * 0.39, blue + "88");
      box(-0.45, -0.43, a * 0.58, 0.13, hemi);
    } else {
      box(-a * 0.18, -0.33, 1.85, 1.93, hemi, 0.15, 0.12);
      oval(-a * 0.18, -0.33, 0.64, 0.64, steel);
      for (let i = -1; i <= 1; i++) box(-a * 0.18, -0.33 + i * 0.26, 0.99, 0.1, aluminum);
      box(a * 0.26, -b * 0.19, 0.73, 0.73, deck, 0.1);
    }
    c.restore();
  }
  function landmark(i, t) {
    const p = places[i], a = game.data, done = a.completed.includes(p.id);
    const tracked = a.track === p.id && !game.objectives.length;
    const tint = tracked ? gold : done ? mint : stops[i];
    c.save();
    c.translate(p.x, p.z);
    box(0.5, 0.72, 12, 9, shadow, 0.6);
    box(0, 0, 12, 9, deck, 0.4, 0.2);
    box(0, -1, 12, 7, stops[i], 0.38, 0.22);
    box(0, -1, 11.25, 6.25, white + "78", 0.3);
    for (let k = -4; k <= 4; k++) box(k * 1.2, 3.48, 0.9, 1.19, k === -1 || k === -2 ? edge : blue, 0.08);
    for (let k = -5; k <= 5; k++) box(k, 2.64, 1, 0.7, k % 2 ? white : stops[i], 0.12);
    switch (p.id) {
      case "shop":
        box(0, -0.68, 7.5, 3.1, blue, 0.4, 0.17);
        text("SHAFFER", 0, -0.57, 1.38, edge, 6.4);
        for (const side of [-1, 1]) bolt(4.64 * side, -0.72, 1.14, gold);
        break;
      case "griffith":
        for (const k of [-1, 0, 1]) {
          const r = k ? 1.21 : 1.94;
          oval(3.72 * k, -0.48, r, r, steel, 0.16);
          oval(3.72 * k - 0.22, -0.78, r * 0.68, r * 0.63, blue);
        }
        line([[-0.7, 0.46], [0.97, -1.46]], 0.37, edge);
        break;
      case "hollywood":
        box(0, -0.51, 9.65, 3.31, hot, 0.21, 0.1);
        for (let j = -5; j <= 5; j++) for (const row of [-1.8, 0.8]) oval(j * 0.84, row, 0.16, 0.16, lamp);
        text("CINEMA", 0, -0.45, 1.54, white, 7);
        break;
      case "lake":
        oval(0, -0.45, 2.65, 1.76, white, 0.12);
        oval(0, -0.45, 1.85, 1.42, deck, 0.14);
        oval(0.12, -0.46, 0.72, 0.45, sun);
        break;
      case "tacos":
        for (const x of [-2.55, 0, 2.55]) {
          oval(x, -0.5, 0.94, 1.58, gold, 0.14);
          oval(x, -0.56, 0.44, 1.27, hot);
          box(x, -0.56, 0.35, 1.1, mint, 0.17);
        }
        break;
      case "echo":
        oval(0, -0.58, 4.17, 1.56, blue, 0.14);
        oval(-0.5, -0.54, 1.9, 0.8, white, 0.1);
        line([[0.88, -0.58], [1.34, -1.54], [1.96, -1.54]], 0.48, white);
        line([[2, -1.54], [2.48, -1.54]], 0.37, gold);
        break;
      case "river":
        box(0, -0.5, 7.8, 2.7, violet, 1.33, 0.19);
        for (const k of [-1, 1]) box(k * 2.34, -0.5, 0.52, 2.92, deck, 0.11);
        bolt(0, -0.48, 1.08, white);
        break;
      case "stadium":
        oval(0, -0.5, 4.1, 1.95, steel, 0.17);
        oval(0, -0.48, 3.42, 1.56, mint);
        poly([[0, 0.8], [1.76, -0.46], [0, -1.75], [-1.76, -0.46]], sun, 0.08);
        break;
      case "market":
        for (let j = -3; j <= 3; j++) box(j * 1.37, -0.28, 1.37, 2.87, j % 2 ? hot : white, 0.18, 0.08);
        break;
      case "station":
        oval(0, -0.5, 1.77, 1.77, white, 0.25);
        line([[0, -1.81], [0, -0.5], [0.87, -0.5]], 0.23, edge);
        break;
      default:
        for (let j = 0; j < 3; j++) box(0, -0.5, 7 - j * 2.22, 3.55 - j, white, 0.21, 0.11);
    }
    const size = Math.max(1, Math.min(1.45, 15 / scale));
    box(0, -3.85, 12.25, 1.95 * size, edge, 0.4);
    text(p.name, 0, -3.8, size * 1.13, tint, 11.72);
    const y = 5.85;
    oval(-1.65, y, 1.08, 1.08, tint, 0.18);
    if (tracked) oval(-1.65, y, 1.62 + 0.19 * Math.sin(t * 4), 1.62 + 0.19 * Math.sin(t * 4), gold + "38", 0.16, gold);
    if (done) line([[-2.23, y], [-1.88, y + 0.41], [-1, y - 0.55]], 0.23, edge);
    else bolt(-1.65, y, 0.83, edge);
    c.restore();
  }
  function van() {
    const v = game.data.van;
    c.save();
    c.translate(v.x, v.z);
    c.rotate(-v.angle);
    box(0.21, 0.27, 2.66, 4.93, shadow, 0.36);
    for (const x of [-1.22, 1.22]) for (const z of [-1.44, 1.44]) box(x, z, 0.46, 0.91, edge, 0.1);
    box(0, 0, 2.57, 4.76, white, 0.38, 0.2);
    box(0, 0.23, 2.52, 2.85, blue, 0.28, 0.08);
    box(0, 1.12, 2.1, 0.88, deck, 0.21);
    box(0, -0.86, 2.14, 2.34, white, 0.18);
    bolt(0, -0.86, 0.83, gold);
    for (const x of [-0.83, 0.83]) {
      box(x, 2.14, 0.54, 0.34, lamp, 0.07, 0.08);
      box(x, -2.13, 0.56, 0.32, hot, 0.08);
    }
    c.restore();
  }
  function crew(t) {
    const a = game.data, p = a.position;
    const height = a.ride === "skate" ? game.skate.pose(game.jump).height : 1.5 * Math.sin(game.jump * Math.PI / 0.62);
    const step = Math.sin(t * 14) * Math.min(0.29, game.speed * 0.08);
    c.save();
    c.translate(p.x, p.z);
    oval(0.16, 0.17, 1.02, 0.74, shadow);
    c.translate(0, -height);
    c.rotate(-a.angle);
    if (game.boating) {
      oval(0, 0, 1.1, 1.83, white, 0.14);
      oval(0, 0, 0.76, 1.3, blue, 0.14);
      oval(0, 1.55, 0.51, 0.67, white, 0.13);
      oval(0, 2.18, 0.32, 0.3, gold, 0.07);
      for (const x of [-0.22, 0.22]) oval(x, 1.77, 0.08, 0.08, edge);
    } else if (a.ride === "skate") {
      const style = game.skate.pose(game.jump);
      c.save();
      c.rotate(-style.spin);
      c.scale(0.3 + 0.7 * Math.abs(Math.cos(style.roll)), 1);
      box(0, 0, 0.83, 2.63, hot, 0.37, 0.15);
      for (const z of [-0.8, 0.8]) box(0, z, 1.18, 0.33, edge, 0.13);
      c.restore();
      c.rotate(-style.yaw + Math.PI / 2);
      for (const side of [-1, 1]) box(side * 0.56, 0, 0.35, 0.7, edge, 0.12);
    }
    for (const side of [-1, 1]) {
      box(side * 0.27, side * step, 0.4, 1.11, edge, 0.18);
      oval(side * 0.64, -side * step, 0.26, 0.4, blue, 0.13);
      oval(side * 0.64, 0.26 - side * step, 0.2, 0.21, sun, 0.09);
    }
    box(0, 0, 1.07, 1.09, blue, 0.33, 0.12);
    oval(0, 0.35, 0.46, 0.47, sun, 0.1);
    oval(0, -0.07, 0.66, 0.64, gold, 0.11);
    box(0, 0.36, 1.25, 0.24, gold, 0.11, 0.075);
    box(0, -0.15, 0.23, 0.8, lamp, 0.1);
    for (const x of [-0.19, 0.19]) oval(x, 0.584, 0.066, 0.091, edge);
    c.restore();
  }
  function puppy(p, t) {
    c.save();
    c.translate(p.x, p.z);
    oval(0.16, 0.21, 0.84, 0.68, shadow);
    oval(0, 0.19, 0.59, 0.72, sun, 0.09);
    line([[0, 0.64], [0.59 * Math.sin(t * 11), 1.09]], 0.22, gold);
    box(0, 0.23, 1.17, 0.24, hot, 0.1);
    oval(0, -0.29, 0.74, 0.71, white, 0.13);
    for (const side of [-1, 1]) {
      oval(side * 0.67, -0.59, 0.28, 0.48, gold, 0.11);
      oval(side * 0.27, -0.35, 0.078, 0.115, edge);
    }
    oval(0, -0.06, 0.16, 0.1, edge);
    c.restore();
  }
  function draw(t, _dt, _intro) {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.65, 1800 / Math.max(w, h));
    const pw = Math.round(w * ratio), ph = Math.round(h * ratio);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const a = game.data, player = game.player;
    scale = Math.min(w / 27, h / 25, 34) * (game.driving ? 0.78 : 1);
    const race = game.race;
    const center = race ? race.course.pose(race.data.at) : player;
    cx = center.x;
    cz = center.z;
    if (race) scale = Math.min(w / 18, h / 31, 37);
    else if (game.jam) {
      scale *= 1.48;
      cx += Math.sin(a.angle) * game.speed * 0.16;
      cz += h <= 420 && w > h ? -1.5 : Math.cos(a.angle) * game.speed * 0.16;
    }
    c.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    c.fillStyle = deck;
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h * (race ? 0.67 : 0.5));
    c.scale(scale, scale);
    if (race) c.rotate(Math.PI + a.angle);
    c.translate(-cx, -cz);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.drawImage(terrain, -tw, -th, 2 * tw, 2 * th);
    for (const b of lots) if (visible(b.x, b.z)) building(b.x, b.z, b.w, b.d, roofs[b.style], b.style);
    for (const b of sites) if (visible(b.x, b.z)) building(b.x, b.z, b.w, b.d, roofs[b.seed % roofs.length], b.seed, b.turn);
    for (const b of parked) if (visible(b.x, b.z)) {
      c.save();
      c.translate(b.x, b.z);
      c.rotate(-b.turn);
      box(0.2, 0.3, 1.8, 3.9, shadow, 0.5);
      box(0, 0, 1.8, 3.9, [white, steel, blue, hot][b.seed % 4], 0.5, 0.1);
      box(0, 0.1, 1.5, 1.9, edge, 0.3);
      c.restore();
    }
    for (let i = 0; i < places.length; i++) if (visible(places[i].x, places[i].z)) landmark(i, t);
    if (visible(riverBar.a.x, riverBar.a.z)) drawLine(riverBar);
    if (a.ride === "skate" && game.skate.spot) drawLine(game.skate.spot, true);
    if (a.night) {
      box(0, 0, 2 * tw, 2 * th, edge + "74");
      for (const p of places) if (visible(p.x, p.z)) {
        for (let i = 0; i < 9; i++) oval(p.x - 5 + i * 1.25, p.z + 4.3 + 0.22 * Math.sin(i), 0.19, 0.19, [lamp, gold, mint][i % 3]);
      }
    }
    if (race) {
      const course = race.course;
      for (const lane of [-1.52, 1.52]) {
        const strip = [];
        for (let at = Math.max(0, race.data.at - 10); at < Math.min(race.data.at + 32, course.length); at += 0.6) {
          const q = course.pose(at, lane);
          strip.push([q.x, q.z]);
        }
        if (strip.length > 1) line(strip, 0.16, mint);
      }
      for (const m of course.marks.slice(race.data.next, race.data.next + 3)) {
        const q = course.pose(m.at, m.lane), b = course.pose(m.at, m.block);
        c.save();
        c.translate(q.x, q.z);
        c.rotate(-a.angle - Math.PI);
        oval(0, 0, 1, 1, gold, 0.14);
        bolt(0, 0, 0.82, edge);
        c.restore();
        c.save();
        c.translate(b.x, b.z);
        c.rotate(-a.angle - Math.PI);
        poly([[-0.8, 0.68], [0.8, 0.68], [0.1, -1], [-0.1, -1]], hot, 0.16);
        box(0, 0.1, 0.87, 0.24, white);
        c.restore();
      }
    }
    if (game.route.length) {
      const path = [[player.x, player.z], ...game.route.map(({ x, z }) => [x, z])];
      line(path, 0.43, edge + "a0");
      c.setLineDash([0.46, 0.55]);
      c.lineDashOffset = -t * 1.7;
      line(path, 0.22, lamp);
      c.setLineDash([]);
      c.lineDashOffset = 0;
      const end = game.route[game.route.length - 1];
      oval(end.x, end.z, 0.55, 0.55, gold, 0.14);
    }
    const pulse = 0.16 * Math.sin(t * 5);
    if (game.boating) {
      shoreline.forEach((p, i) => {
        if (i < a.boat) return;
        const now = i === a.boat;
        oval(p.x, p.z, 1.43, 1.43, now ? gold + "70" : white + "33", 0.36, now ? gold : white + "bb");
        if (now) oval(p.x, p.z, 1.91 + pulse, 1.91 + pulse, white + "0a", 0.12, white);
        text(String(i + 1), p.x, p.z, 1.45, edge, 1.65);
      });
    } else for (const p of game.objectives) {
      oval(p.x, p.z, 1.59 + pulse, 1.59 + pulse, gold + "66", 0.16, gold);
      if (a.track === "stadium") {
        c.save();
        c.translate(p.x, p.z - pulse);
        c.rotate(-0.42);
        box(0, 0, 1.88, 1.13, gold, 0.21, 0.13);
        box(0.43, 0, 0.14, 1.12, deck);
        bolt(-0.22, 0, 0.41, white);
        c.restore();
      }
    }
    if (game.dog) puppy(game.dog, t);
    if (game.following) puppy({ x: cx - 2.5 * Math.sin(a.angle), z: cz - 2.5 * Math.cos(a.angle) }, t);
    if (!game.jam) van();
    if (!game.driving) crew(t);
    const goal = game.goal;
    if (goal && !game.camera) {
      const dx = goal.x - cx, dz = goal.z - cz;
      const d = Math.min(w * 0.36 / (scale * Math.abs(dx)), h * 0.27 / (scale * Math.abs(dz)));
      if (d < 1 && Math.hypot(dx, dz) * (1 - d) > 3.25) {
        c.save();
        c.translate(cx + dx * d, cz + dz * d);
        c.rotate(Math.atan2(dz, dx));
        const k = Math.max(0.76, 12 / scale);
        c.scale(k, k);
        poly([[1.3, 0], [-0.8, -0.86], [-0.39, 0], [-0.8, 0.86]], gold, 0.19);
        c.restore();
      }
    }
    if (a.ride === "skate" && game.skate.landing > 0 && game.skate.perfect) {
      const k = 1 - game.skate.landing / 0.22;
      for (let i = 0; i < 14; i++) {
        const u = i * tau / 14, r = 1.2 + k * 1.23;
        oval(player.x + Math.cos(u) * r, player.z + Math.sin(u) * r, 0.19, 0.19, i % 2 ? white : gold);
      }
    }
    if (game.win || race?.finished || game.jam?.left === 0) {
      for (let i = 0; i < 48; i++) {
        const drop = (i * 0.71 + t * 0.48) % 1;
        c.save();
        c.translate(cx + Math.sin(i * 5 + t * 0.5) * (2 + i % 7), cz + (drop - 0.5) * 16);
        c.rotate(i + drop * 9);
        box(0, 0, 0.31, 0.52, stops[i % stops.length], 0, 0.06);
        c.restore();
      }
    }
  }
  function pick(clientX, clientY) {
    const b = canvas.getBoundingClientRect();
    if (!b.width || !b.height || !w || !h) return null;
    const x = cx + ((clientX - b.left) / b.width - 0.5) * w / scale;
    const z = cz + ((clientY - b.top) / b.height - 0.5) * h / scale;
    if (Math.abs(x) > HALF_W || Math.abs(z) > HALF_H) return null;
    if (!game.boating) {
      const stop = places.find((p) => Math.abs(x - p.x) < 6.2 && Math.abs(z - p.z) < 4.95);
      if (stop) return door(stop.id);
    }
    return { x, z };
  }
  return { draw, pick, close() {
    terrain.width = terrain.height = 0;
  } };
}
export {
  flat
};
