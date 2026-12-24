import {
  bookSize,
  deckFor,
  decks,
  grabs,
  grindNames,
  grinds,
  manuals,
  moveCount,
  moveId,
  perSetup,
  resolveTrick,
  skateList,
  trickIndex,
  tricks
} from "./chunk-NEUVLKBS.js";
import {
  rails,
  skateLines
} from "./chunk-UHFZT7LL.js";
import {
  clamp,
  distance,
  roads
} from "./chunk-MIWX3GSK.js";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Footprints,
  ListChecks,
  RotateCcw,
  d,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/rally.ts
var link = (name, start, end) => {
  const line = roads.find((r) => r.name === name).points;
  const a = line.slice(Math.min(start, end), Math.max(start, end) + 1);
  return start > end ? a.reverse() : a;
};
var routes = [
  { name: "Sunset Sprint", district: "Hollywood", pace: 10.4, spacing: 20, line: [
    ...link("Sunset Blvd", 0, 3),
    ...link("Vermont Ave", 3, 3),
    ...link("Santa Monica Blvd", 2, 1),
    ...link("Vine St", 2, 1),
    ...link("Hollywood Blvd", 2, 2)
  ] },
  { name: "Last Train", district: "Downtown", pace: 12.2, spacing: 17, line: [
    ...link("Beverly Blvd", 0, 8),
    ...link("First St", 1, 1),
    ...link("Broadway", 5, 2),
    ...link("Stadium Way", 7, 0)
  ] },
  { name: "Hills at Dusk", district: "Griffith Park", pace: 13.7, spacing: 15, line: [
    ...link("Santa Monica Blvd", 0, 2),
    ...link("Western Ave", 2, 0),
    ...link("Observatory Rd", 8, 0),
    ...link("Los Feliz Blvd", 2, 6),
    ...link("Riverside Dr", 2, 7)
  ] }
];
var mix = (a, b, t) => ({ x: a.x + t * (b.x - a.x), z: a.z + t * (b.z - a.z) });
function course({ name, district, pace, spacing, line }, id) {
  const path = line.map(([x, z]) => ({ x, z }));
  const runIn = distance(path[0], path[1]);
  if (path[0].x < -163) path[0] = mix(path[0], path[1], Math.min(0.6, 17 / runIn));
  const samples = [{ ...path[0], at: 0 }];
  const push = (p) => {
    const last = samples[samples.length - 1], d2 = distance(last, p);
    if (d2 > 1e-4) samples.push({ ...p, at: last.at + d2 });
  };
  for (let i = 1; i < path.length - 1; i++) {
    const a = path[i - 1], b = path[i], c = path[i + 1], da = distance(a, b), dc = distance(b, c);
    const r = Math.min(7, da * 0.45, dc * 0.45), entry = mix(b, a, r / da), exit = mix(b, c, r / dc);
    push(entry);
    for (let step = 1; step <= 20; step++) {
      const t = step / 20;
      push(mix(mix(entry, b, t), mix(b, exit, t), t));
    }
  }
  push(path[path.length - 1]);
  const length = samples[samples.length - 1].at;
  function center(at) {
    if (at <= 0) return samples[0];
    if (at >= length) return samples[samples.length - 1];
    let lo = 0, hi = samples.length - 1;
    while (lo + 1 < hi) {
      const m = lo + hi >> 1;
      if (samples[m].at > at) hi = m;
      else lo = m;
    }
    const a = samples[lo], b = samples[hi];
    return mix(a, b, (at - a.at) / (b.at - a.at));
  }
  function pose(at, lane = 0) {
    const p = center(at), a = center(at - 0.85), b = center(at + 0.85);
    const angle = Math.atan2(b.x - a.x, b.z - a.z), shift = lane * 2.32;
    return { x: p.x - Math.cos(angle) * shift, z: p.z + Math.sin(angle) * shift, angle };
  }
  const marks = [];
  const pattern = [-1, 0, 1, 0, -1, 1, 1, 0, -1, -1, 1, 0, 1, 0, -1, 1, 0, 1];
  for (let at = 18; at < length - 6; at += spacing) {
    const n = marks.length, lane = pattern[(n + id * 3) % pattern.length];
    const block = (lane + 2 + (n + id) % 2) % 3 - 1;
    marks.push({ at, lane, block });
  }
  return { id, name, district, length, pace, marks, pose };
}
var courses = routes.map(course);
var laneNumber = (v) => clamp(Math.round(v), -1, 1);
var raceTime = (s) => s.toFixed(2) + "s";
var medal = (s) => {
  const n = courses[s.id].marks.length;
  return s.pickups === n && !s.hits ? "Gold" : s.pickups >= Math.ceil(n * 0.65) && s.hits <= 2 ? "Silver" : "Bronze";
};
var Rally = class {
  constructor(id, saved) {
    this.countdown = 2.65;
    this.flash = "";
    this.flashFor = 0;
    const course2 = courses[id];
    this.data = { id, at: 0, lane: 0, side: 0, clock: 0, charge: 0, burst: 0, slow: 0, hits: 0, pickups: 0, run: 0, longest: 0, next: 0 };
    if (saved) {
      const d2 = this.data;
      const n = (key, max, min = 0) => Number.isFinite(saved[key]) ? clamp(Number(saved[key]), min, max) : 0;
      d2.at = n("at", course2.length - 0.01);
      d2.side = n("side", 1, -1);
      d2.lane = laneNumber(n("lane", 1, -1));
      d2.next = course2.marks.filter((m) => m.at <= d2.at).length;
      d2.clock = n("clock", 3600);
      d2.pickups = Math.floor(n("pickups", d2.next));
      d2.hits = Math.floor(n("hits", d2.next - d2.pickups));
      d2.charge = Math.floor(n("charge", 3));
      d2.slow = n("slow", 1.1);
      d2.burst = n("burst", 1.85);
      d2.longest = Math.floor(n("longest", d2.pickups));
      d2.run = Math.floor(n("run", d2.longest));
    }
  }
  get course() {
    return courses[this.data.id];
  }
  get finished() {
    return this.data.at >= this.course.length;
  }
  get pose() {
    return this.course.pose(this.data.at, this.data.side);
  }
  get speed() {
    return this.countdown > 0 || this.finished ? 0 : this.course.pace * (this.data.slow > 0 ? 0.46 : this.data.burst > 0 ? 1.54 : 1);
  }
  steer(direction) {
    this.data.lane = laneNumber(this.data.lane + direction);
  }
  boost() {
    const d2 = this.data;
    if (this.finished || this.countdown > 0 || d2.charge < 3 || d2.burst > 0) return false;
    d2.burst = 1.85;
    d2.charge = 0;
    d2.slow = 0;
    this.flash = "Boost!";
    this.flashFor = 0.7;
    return true;
  }
  tick(dt) {
    const d2 = this.data;
    this.flashFor = Math.max(0, this.flashFor - dt);
    if (this.finished) return;
    if (this.countdown > 0) {
      const n = Math.ceil(this.countdown);
      this.countdown = Math.max(0, this.countdown - dt);
      if (n !== Math.ceil(this.countdown)) return this.countdown ? "warning" : "start";
      return;
    }
    d2.clock += dt;
    d2.at = Math.min(this.course.length, d2.at + dt * this.speed);
    d2.side += clamp(d2.lane - d2.side, -dt * 5.75, dt * 5.75);
    d2.slow = Math.max(0, d2.slow - dt);
    d2.burst = Math.max(0, d2.burst - dt);
    const gate = this.course.marks[d2.next];
    if (!gate || d2.at < gate.at) return;
    d2.next++;
    if (Math.abs(d2.side - gate.lane) < 0.56) {
      d2.pickups++;
      d2.run++;
      d2.longest = Math.max(d2.longest, d2.run);
      d2.charge = Math.min(3, d2.charge + 1);
      this.flash = d2.charge === 3 ? "Boost ready" : d2.run > 1 ? d2.run + " in a row!" : "+1 bolt";
      this.flashFor = 0.68;
      return d2.charge === 3 ? "perfect" : "chip";
    }
    d2.run = 0;
    if (Math.abs(d2.side - gate.block) < 0.58) {
      d2.slow = 1.1;
      d2.hits++;
      d2.burst = 0;
      this.flash = "Cone!";
      this.flashFor = 0.58;
      return "miss";
    }
  }
};

// app/games/day-shift/skating.module.css
var skating_default = { "surface": "skating-surface", "deck": "skating-deck", "side": "skating-side", "coach": "skating-coach", "combo": "skating-combo", "banner": "skating-banner", "balance": "skating-balance", "book": "skating-book", "tabs": "skating-tabs", "record": "skating-record" };

// app/games/day-shift/SkateHUD.tsx
var lessons = [
  { text: "Push the stick to roll", done: (g) => g.speed > 5 },
  { text: "Tap the board to ollie", done: (g) => g.log.goals.includes("ollie") },
  { text: "Swipe the tail left for a kickflip", done: (g) => g.skate.feat.flip },
  { text: "Hold the stick sideways in the air to spin", done: (g) => g.log.goals.includes("turn") },
  { text: "Jump at a curb or a bench. The board finds the edge.", done: (g) => g.log.goals.includes("grind") },
  { text: "Keep the needle in the middle with the stick", done: (g) => g.skate.feat.kind >= 0 && g.skate.feat.run > 4 },
  { text: "Press and hold the board to manual", done: (g) => g.skate.feat.kind === 4 || g.skate.feat.kind === 5 },
  { text: "In the air, swipe to pick your grind", done: (g) => g.skate.feat.kind > 0 && g.skate.feat.kind !== 4 && g.skate.feat.kind !== 5 },
  { text: "Blue arrows point at ramps. Swipe and hold to grab.", done: (g) => g.log.goals.includes("grab") }
];
var coach = (game) => {
  const l = lessons[game.log.coach];
  if (l?.done(game)) {
    game.log.coach++;
    return true;
  }
  return false;
};
function SkateControls({ game, off, list }) {
  const jam = game.jam;
  return /* @__PURE__ */ u("div", { className: skating_default.side, children: [
    off && /* @__PURE__ */ u("button", { "aria-label": "Walk", title: "Walk (B)", onClick: off, children: /* @__PURE__ */ u(Footprints, { size: 20 }) }),
    /* @__PURE__ */ u("button", { "aria-label": "Skate list and trick book", title: "Skate list", onClick: list, children: /* @__PURE__ */ u(ListChecks, { size: 20 }) }),
    jam && /* @__PURE__ */ u("button", { onClick: () => game.resetLine(), "aria-label": "Line up again", title: "Line up again (R)", children: /* @__PURE__ */ u(RotateCcw, { size: 19 }) }),
    jam?.practice && /* @__PURE__ */ u("button", { onClick: () => game.resetLine((jam.mark + 1) % rails.length), "aria-label": "Next spot", title: "Next spot (T)", children: /* @__PURE__ */ u(ChevronRight, { size: 22 }) })
  ] });
}
function SkateMeter({ game, banner }) {
  const st = game.skate, tip = lessons[game.log.coach], line = st.names;
  const now = st.airborne ? st.title : st.lock ? st.railName : st.manual ? manuals[st.manual === 1 ? 0 : 1] : "";
  const live = now || line[line.length - 1] || "", mult = Math.max(1, st.streak);
  const [last, setLast] = d(null);
  y(() => {
    if (!banner) return;
    setLast(banner);
    const t = setTimeout(() => setLast(null), 2100);
    return () => clearTimeout(t);
  }, [banner]);
  return /* @__PURE__ */ u(k, { children: [
    tip && !last && game.hold <= 0 && !st.airborne && !st.balancing && line.length < 2 && /* @__PURE__ */ u("div", { className: skating_default.coach, role: "status", children: tip.text }),
    /* @__PURE__ */ u("div", { className: skating_default.combo, "data-on": !!(now || st.chain > 0), children: (now || st.chain > 0) && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("strong", { className: "sc-display", children: live }, st.beat + (st.airborne ? "a" : "")),
      st.airborne && st.aimed && /* @__PURE__ */ u("em", { children: grindNames[st.mode] }),
      st.line > 0 && /* @__PURE__ */ u("p", { children: [
        /* @__PURE__ */ u("b", { children: st.line.toLocaleString() }),
        /* @__PURE__ */ u("span", { children: [
          "\xD7",
          mult
        ] }, mult)
      ] }),
      line.length > 1 && /* @__PURE__ */ u("small", { children: line.slice(-4).join(" + ") }),
      /* @__PURE__ */ u("i", { style: { transform: "scaleX(" + (st.airborne || st.balancing ? 1 : st.chain / 2.35) + ")" } })
    ] }) }),
    !now && st.chain <= 0 && st.show > 0 && !last && /* @__PURE__ */ u("div", { className: skating_default.combo, "data-on": "true", "data-bad": st.bailed, children: /* @__PURE__ */ u("strong", { className: "sc-display", children: st.label.replace(/ \+\d+$/, "") }, st.beat) }),
    last && /* @__PURE__ */ u("div", { className: skating_default.banner, role: "status", children: [
      /* @__PURE__ */ u("strong", { className: "sc-display", children: last.title }),
      last.sub && /* @__PURE__ */ u("span", { children: last.sub })
    ] }, last.id),
    st.balancing && /* @__PURE__ */ u("svg", { className: skating_default.balance, viewBox: "-100 -84 200 92", "aria-hidden": "true", children: [
      /* @__PURE__ */ u("path", { d: "M-78 0A78 78 0 0 1 78 0", pathLength: "100" }),
      /* @__PURE__ */ u("path", { "data-safe": "", d: "M-39 -67.5A78 78 0 0 1 39 -67.5" }),
      /* @__PURE__ */ u("g", { style: { transform: "rotate(" + st.balance * 84 + "deg)" }, "data-low": Math.abs(st.balance) > 0.62, children: /* @__PURE__ */ u("path", { d: "M0 -92L10 -66H-10Z" }) })
    ] })
  ] });
}
var directions = ["tap", "left", "right", "down", "up", "down left", "down right", "up left", "up right"];
var angles = [0, 180, 0, 90, -90, 135, 45, -135, -45];
var Arrow = ({ i }) => i ? /* @__PURE__ */ u(ArrowRight, { role: "img", "aria-label": "Swipe " + directions[i], size: 20, strokeWidth: 3, style: { transform: "rotate(" + angles[i] + "deg)" } }) : /* @__PURE__ */ u(k, { children: "Tap" });
function TrickBook({ game }) {
  const st = game.skate, [tab, setTab] = d(0), [setup, setSetup] = d(st.switched ? 2 : 0);
  const nose = setup === 1 || setup === 3, switched = setup >= 2, got = game.log.goals, deck = deckFor(got.length), next = decks.find((d2) => d2.at > got.length);
  const moves = [[0, 0], [1, 0], [2, 0], [3, 0], [5, 0], [6, 0], [7, 0], [8, 0], [4, 0], [0, -1], [3, 1], [1, 1], [1, -1], [2, 1], [2, -1]];
  return /* @__PURE__ */ u("div", { className: skating_default.book, children: [
    /* @__PURE__ */ u("div", { className: skating_default.tabs, children: ["List", "Flips", "Grinds", "Grabs"].map((name, i) => /* @__PURE__ */ u("button", { "aria-pressed": tab === i, onClick: () => setTab(i), children: name }, name)) }),
    tab === 0 && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("p", { children: [
        got.length,
        " of ",
        skateList.length,
        " done. You\u2019re riding the ",
        deck.name.toLowerCase(),
        next ? ". " + (next.at - got.length) + " more for " + next.name.toLowerCase() + "." : "."
      ] }),
      skateList.map((g) => /* @__PURE__ */ u("div", { "data-earned": got.includes(g.id), children: [
        /* @__PURE__ */ u("b", { children: got.includes(g.id) ? /* @__PURE__ */ u(Check, { size: 20 }) : "$" + g.pay }),
        /* @__PURE__ */ u("span", { children: [
          g.text,
          /* @__PURE__ */ u("small", { children: g.tip })
        ] })
      ] }, g.id))
    ] }),
    tab === 1 && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("p", { children: "Swipe the bottom half of the board to pop off the tail. Swipe the top half to pop off the nose. Hold the stick to the side in the air to add a turn." }),
      /* @__PURE__ */ u("div", { className: skating_default.tabs, children: ["Regular", "Nollie", "Switch", "Fakie"].map((name, i) => /* @__PURE__ */ u("button", { "aria-pressed": setup === i, onClick: () => setSetup(i), children: name }, name)) }),
      moves.map(([i, side]) => {
        const move = resolveTrick(trickIndex(i, nose, switched), switched, side), have = st.collection.includes(move.code);
        return /* @__PURE__ */ u("div", { "data-earned": have, children: [
          /* @__PURE__ */ u("b", { children: [
            i === 4 ? /* @__PURE__ */ u(k, { children: "Stick" }) : /* @__PURE__ */ u(Arrow, { i }),
            side !== 0 && /* @__PURE__ */ u("em", { children: "+ stick" })
          ] }),
          /* @__PURE__ */ u("span", { children: move.name }),
          have && /* @__PURE__ */ u(Check, { size: 18 })
        ] }, move.code);
      }),
      /* @__PURE__ */ u("p", { children: [
        st.collection.length,
        " of ",
        bookSize,
        " landed. Ride away from a 180 and your stance flips. On a keyboard: Space, J, K, L, U, I, O, H and N. Shift pops off the nose. Q and E spin. C changes stance."
      ] })
    ] }),
    tab === 2 && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("p", { children: "Jump at any curb, bench, planter, ledge or rail. In the air, swipe to pick how you land on it." }),
      grinds.map((g, k2) => /* @__PURE__ */ u("div", { "data-earned": st.railMoves.includes(moveId(k2)), children: [
        /* @__PURE__ */ u("b", { children: ["None", "Down", "Up", "Toward a rail", "Away from a rail", "Down, away", "Down, toward", "Up, toward", "Up, away", "Toward a ledge", "Away from a ledge", "Away, then down"][k2] }),
        /* @__PURE__ */ u("span", { children: [
          g.name,
          /* @__PURE__ */ u("small", { children: g.how })
        ] }),
        st.railMoves.includes(moveId(k2)) && /* @__PURE__ */ u(Check, { size: 18 })
      ] }, g.name)),
      manuals.map((m, i) => /* @__PURE__ */ u("div", { "data-earned": st.railMoves.includes(4 + i), children: [
        /* @__PURE__ */ u("b", { children: [
          "Hold ",
          i ? "the nose" : "the tail"
        ] }),
        /* @__PURE__ */ u("span", { children: [
          m,
          /* @__PURE__ */ u("small", { children: i ? "Front wheels only" : "Back wheels only" })
        ] })
      ] }, m)),
      /* @__PURE__ */ u("p", { children: [
        st.railMoves.length,
        " of ",
        moveCount,
        " ridden this session. ",
        game.log.spots.length,
        " of ",
        skateLines().length,
        " edges in the city. Come in with the rail in front of your toes and it\u2019s frontside. Behind your heels, backside."
      ] })
    ] }),
    tab === 3 && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("p", { children: "Get some air off a ramp, or load the pop by holding for a beat. Then swipe and keep your thumb down." }),
      grabs.slice(1).map((g, i) => /* @__PURE__ */ u("div", { children: [
        /* @__PURE__ */ u("b", { children: /* @__PURE__ */ u(Arrow, { i: i + 1 }) }),
        /* @__PURE__ */ u("span", { children: g.name })
      ] }, g.name)),
      /* @__PURE__ */ u("p", { children: "Longer grabs score more. They let go on their own before you land." })
    ] }),
    /* @__PURE__ */ u("p", { className: skating_default.record, children: [
      "Best line ",
      game.data.bestLine.toLocaleString(),
      " \xB7 ",
      perSetup * 4 === bookSize ? st.collection.length : 0,
      " tricks \xB7 ",
      tricks.length,
      " ways off the ground"
    ] })
  ] });
}

export {
  courses,
  raceTime,
  medal,
  Rally,
  skating_default,
  coach,
  SkateControls,
  SkateMeter,
  TrickBook
};
