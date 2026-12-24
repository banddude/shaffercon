import {
  skateSolids
} from "./chunk-UHFZT7LL.js";
import {
  clear,
  places
} from "./chunk-MIWX3GSK.js";

// app/games/day-shift/tape.ts
var posts = skateSolids().filter((s) => (s.kind === "lamp" || s.kind === "signal") && [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].every(([x, z]) => clear(s.x + x, s.z + z)));
function spread(n) {
  const shop = places.find((p) => p.id === "shop"), near = (p) => Math.abs(p.x) < 150 && Math.abs(p.z) < 135, pool = posts.filter(near);
  const out = [pool.reduce((a, b) => Math.hypot(b.x - shop.x, b.z - shop.z - 14) < Math.hypot(a.x - shop.x, a.z - shop.z - 14) ? b : a)];
  while (out.length < n && out.length < pool.length) out.push(pool.reduce((best, p) => {
    const d = (q) => Math.min(...out.map((o) => Math.hypot(o.x - q.x, o.z - q.z)));
    return d(p) > d(best) ? p : best;
  }));
  return out.map((p) => ({ x: p.x, z: p.z, r: p.radius }));
}
var tape = spread(20);
var tapePay = 15;
var tapePrize = 300;
var peel = (have, p) => tape.findIndex((t, i) => !have.includes(i) && Math.hypot(t.x - p.x, t.z - p.z) < 1.5);
var texts = { 1: "Pink tape! On a lamp post. That\u2019s 1 of 20.", 5: "Text from Larry: \u201CIs someone following me? It feels like someone is following me.\u201D", 10: "Text from Larry: \u201CThat tape was holding up MORALE.\u201D", 15: "Text from Larry: \u201COkay, funny story, I\u2019m out of tape. Where do YOU get tape?\u201D", 19: "One left. It has to be somewhere.", 20: "All 20! Larry\u2019s spare shirt is in your locker. He wants you to have it." };

export {
  tape,
  tapePay,
  tapePrize,
  peel,
  texts
};
