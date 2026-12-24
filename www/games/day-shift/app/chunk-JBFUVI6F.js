import {
  dress
} from "./chunk-VGMV726U.js";
import {
  allFound,
  areaOf,
  boss,
  canHire,
  examReady,
  favorOf,
  find,
  finish,
  firstTime,
  fresh,
  has,
  help,
  helpers,
  inspected,
  inspection,
  jobOf,
  jobs,
  lend,
  load,
  loaded,
  mark,
  met,
  nextLoot,
  permit,
  popQuiz,
  popReady,
  quality,
  quote,
  ranks,
  rework,
  saw,
  settle,
  sit,
  sleep,
  spare,
  spots,
  stepNow,
  storyLeft,
  streak,
  surveyed,
  take,
  tick,
  titleFor,
  train,
  twistOf,
  wear,
  where
} from "./chunk-OIKHIKJ5.js";
import {
  byId,
  clear,
  distance,
  distanceTo,
  fromLatLng,
  lots,
  nearby,
  places,
  reachable,
  roads,
  roomy
} from "./chunk-MIWX3GSK.js";
import {
  agree,
  board,
  bye,
  cost,
  credits,
  deal,
  hello,
  intro,
  jo,
  larry,
  lent,
  parrot,
  pell,
  people,
  phoneTips,
  promo,
  quiz,
  trouble
} from "./chunk-AXF74LCT.js";

// app/games/day-shift/company/ops.ts
var names = { jo: "Jo", larry: "Lightning Larry", pell: "Inspector Pell", nana: "Nana Dot", gigi: "Chef Gigi", you: "You" };
var nameOf = (id) => names[id] ?? favorOf(id)?.name ?? id[0].toUpperCase() + id.slice(1);
var pick = (a) => a[Math.floor(Math.random() * a.length)];
function curb(at) {
  const [x, z] = fromLatLng(...at), lot = lots.reduce((p, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(p.x - x, p.z - z) ? q : p);
  const tries = [[lot.x, lot.z + lot.d / 2 + 1.5], [lot.x + lot.w / 2 + 1.5, lot.z], [lot.x - lot.w / 2 - 1.5, lot.z], [lot.x, lot.z - lot.d / 2 - 1.5]];
  for (const [a2, b2] of tries) if (clear(a2, b2, 0.6) && reachable({ x: a2, z: b2 })) return { x: a2, z: b2 };
  const [a, b] = tries[0];
  for (let k = 0.5; k < 14; k += 0.5) for (let i = 0; i < 24; i++) {
    const q = { x: a + k * Math.sin(i * Math.PI / 12), z: b + k * Math.cos(i * Math.PI / 12) };
    if (reachable(q)) return q;
  }
  return nearby({ x: a, z: b });
}
var Ops = class {
  constructor(game) {
    this.game = game;
    this.c = fresh();
    this.mode = "city";
    this.where = "hq";
    this.panel = null;
    /** The door you went in through. You come back out of the same one. */
    this.from = { x: 0, z: 0 };
    this.stage = null;
    this.bench = null;
    this.talk = null;
    this.script = [];
    this.then = null;
    this.card = null;
    this.cardDone = null;
    this.pops = [];
    this.wipe = 0;
    this.bill = null;
    this.night = null;
    this.verdict = "";
    this.toast = "";
    this.toastAt = 0;
    this.wiring = "ok";
    this.step = null;
    this.flash = 0;
    /** Pages learned on this job. The report card lists them. */
    this.learned = [];
    /** Jo is on the phone, not in the room. */
    this.wire = false;
    this.strolled = 0;
    this.guests = /* @__PURE__ */ new Set();
    this.actions = [];
    this.objective = "";
    this.stick = { x: 0, z: 0 };
    this.n = 0;
    this.busy = false;
    this.saved = "";
    this.door = null;
    this.spoken = "";
    /** The big word after a step. */
    this.stamp = null;
    this.stamps = 0;
    this.change = () => {
    };
    this.sfx = () => {
    };
    this.babble = () => {
    };
    this.mute = () => {
    };
    this.hooks = { skate: () => {
    }, exit: () => {
    } };
    this.crowd = "";
    this.eager = false;
    /** A tap in the room. Tap a thing and you walk over and use it. */
    /** Holding shift, or the stick pushed all the way for a while. */
    this.run = false;
    this.queue = [];
    /** Set once, when the story is over and the city should have its moment. */
    this.finale = false;
    // ---------------------------------------------------------------- favors on the street
    this.favor = null;
  }
  // ---------------------------------------------------------------- saves and money
  load() {
    const raw = this.game.company ? JSON.stringify(this.game.company) : null, c = load(raw);
    this.c = c ?? fresh();
    this.c.cash = this.game.data.money;
    this.saved = raw ?? "";
    this.gather();
    return !!c && c.seen.includes("me");
  }
  set(c, quiet = false) {
    const base = this.game.data.money, delta = c.cash - this.c.cash;
    this.c = { ...c, cash: Math.max(0, Math.round(base + delta)) };
    if (delta) {
      this.game.data.money = this.c.cash;
      this.game.save();
    }
    this.gather();
    this.keep();
    if (!quiet) this.change();
  }
  keep() {
    const s = JSON.stringify(this.c);
    if (s === this.saved) return;
    this.saved = s;
    this.game.company = this.c;
    this.game.save();
  }
  /** Classes, puzzles and other people's problems all count toward the license. */
  study() {
    const r = train(this.c);
    if (!r.hours) return;
    this.set(r.c);
    this.note("+" + r.hours + " hours toward your license");
  }
  /** Sidewalk with a building behind it, a street in front and room for a cart. */
  get walk() {
    const steps = this.seats ? [] : [...jobs.map((j) => curb(j.at)), ...spots.map((q) => curb([q[0], q[1]]))];
    return this.seats ?? (this.seats = lots.flatMap((l) => {
      const sides = [[0, 1, l.d / 2], [1, 0, l.w / 2], [-1, 0, l.w / 2], [0, -1, l.d / 2]].map(([a, b, h]) => ({ x: l.x + a * (h + 1.5), z: l.z + b * (h + 1.5), yaw: Math.atan2(a, b), a, b })).filter((p) => [-1.6, 0, 1.6].every((k) => clear(p.x + p.b * k, p.z - p.a * k, 0.55)) && clear(p.x + p.a * 1.4, p.z + p.b * 1.4, 0.5) && roomy(p.x - p.a * 0.42, p.z - p.b * 0.42, 0.85) && roomy(p.x + p.b * 1.16, p.z - p.a * 1.16, 0.34) && reachable({ x: p.x + p.a * 1.4, z: p.z + p.b * 1.4 }) && !places.some((o) => distance(o, p) < 10));
      const [best] = sides.map((p) => ({ p, gap: Math.min(...roads.map((r) => distanceTo(p.x, p.z, r.points) - r.width / 2)) })).filter((q) => q.gap > 1.9 && q.gap < 7).sort((p, q) => p.gap - q.gap);
      return best ? [{ x: best.p.x, z: best.p.z, yaw: best.p.yaw }] : [];
    }).filter((p) => !steps.some((q) => distance(p, q) < 8)));
  }
  /** Put today's favors on the map: one near the shop, one a walk away, one across town. */
  gather() {
    const key = this.c.street.map((s) => s.id + s.at).join();
    if (key !== this.crowd) {
      this.crowd = key;
      const list = [], shop = this.shop;
      this.c.street.forEach((s, i) => {
        const [a, b] = [[10, 40], [32, 78], [62, 145]][i] ?? [10, 145], pool = this.walk.filter((p2) => {
          const d = distance(p2, shop);
          return d >= a && d <= b && !list.some((q) => distance(q, p2) < 16);
        }), p = pool[s.at % Math.max(1, pool.length)], favor = favorOf(s.id);
        if (!p || !favor) return;
        const nx = Math.sin(p.yaw), nz = Math.cos(p.yaw);
        list.push({ id: s.id, favor, x: p.x + nz * 1.16 + nx * 0.16, z: p.z - nx * 1.16 + nz * 0.16, yaw: p.yaw, cart: { x: p.x - nx * 0.42, z: p.z - nz * 0.42 }, done: s.done, mood: "ask" });
      });
      this.game.folk = list;
    } else for (const f of this.game.folk) f.done = this.c.street.find((s) => s.id === f.id)?.done ?? f.done;
  }
  sync() {
    if (this.c.cash !== this.game.data.money) this.c = { ...this.c, cash: this.game.data.money };
  }
  get job() {
    return this.c.active ? jobOf(this.c.active.call.job) : null;
  }
  get atShop() {
    const a = this.c.active;
    return !!a && a.call.job === "garage" && a.call.at < 0;
  }
  /** The curb in front of today's customer, or the shop when there is nothing on. */
  get call() {
    const shop = this.shop, a = this.c.active;
    if (!a || this.atShop) return shop;
    const key = a.call.job + a.call.at;
    if (this.door?.key !== key) this.door = { key, p: { ...curb(where(a.call)), name: titleFor(a.call) } };
    return { ...this.door.p, job: true };
  }
  ready(stage, bench, makers) {
    this.stage = stage;
    this.bench = bench;
    this.makers = makers;
    bench.sfx = (s, r) => this.sfx(s, r);
    bench.pop = (t, g = true, at) => {
      const p = bench.screen(at ?? { x: 0, y: 1.7 });
      this.pop(t, g, p.x, p.y);
    };
  }
  begin(mode) {
    if (mode === "city") this.guests.clear();
    this.wipe = 1;
    this.sfx("whoosh");
    this.mode = mode;
    this.pops = [];
    this.actions = [];
  }
  dress(fixed) {
    const q = this.where === "job" ? this.c.active?.call : null;
    return { upgrades: this.c.upgrades, rank: this.c.rank, fixed, look: q && !q.story ? 1 + q.at % 3 : 0, who: q ? nameOf(q.client) : void 0 };
  }
  start() {
    this.sync();
    if (!this.c.seen.includes("me")) {
      this.hq();
      this.panel = "newme";
      this.stage.shot = { kind: "hero" };
      this.stage.angle = 0.25;
      this.stage.cut();
      return true;
    }
    if (this.c.active && this.c.active.beat !== "meet") {
      this.enter();
      return true;
    }
    return false;
  }
  get shop() {
    return { x: byId.shop.x + 1.3, z: byId.shop.z + 6.3, name: "Shaffer garage", job: false };
  }
  hq() {
    const s = this.stage;
    this.from = this.shop;
    this.sync();
    this.begin("site");
    this.where = "hq";
    s.restyle(this.c.me, this.c.rank);
    s.enter("garage", this.dress("garage" in this.c.best), { client: "jo" });
    this.c.crew.forEach((id, i) => s.add(id, [2.9, -2.2, -0.2][i] ?? 1, [-1.7, 2, 1.6][i] ?? 1, [-0.9, 1.2, 0.4][i] ?? 0));
    this.refresh();
  }
  enter() {
    if (!this.c.active) {
      this.hq();
      return;
    }
    const s = this.stage, a = this.c.active, j = jobOf(a.call.job);
    this.from = this.call;
    this.begin("site");
    this.where = "job";
    s.restyle(this.c.me, this.c.rank);
    s.enter(j.room, this.dress(false), { client: a.call.client, parrot: a.call.twist === "parrot", tape: a.call.twist === "larry", dark: a.call.twist === "dark" });
    if (!this.atShop) {
      const q = s.set;
      this.c.crew.filter((id) => id !== a.call.client).slice(0, 2).forEach((id, i) => s.add(id, q.start[0] + (i ? -0.9 : 0.85), q.start[1] - 0.1, Math.PI));
    }
    const list = j.steps, at = a.back ?? a.step, off = list.findIndex((x) => x.kind === "lockout"), on = list.map((x) => x.kind).lastIndexOf("energize");
    s.power = a.beat === "work" && off >= 0 && at > off && at <= on || twistOf(a.call.twist).blind && a.beat !== "pay" && a.beat !== "inspect" ? 0 : 1;
    if (a.call.twist === "parrot") setTimeout(() => {
      if (this.mode === "site" && !this.talk && !this.panel && !this.card) this.heckle();
    }, 2200);
    this.refresh();
    if (a.beat === "quote") this.panel = "quote";
    if (a.beat === "permit") this.panel = "permit";
    if (a.beat === "inspect" || a.beat === "pay") this.inspect(a.beat === "pay");
  }
  leave() {
    this.stage?.leave();
    this.bench?.clear();
    this.panel = null;
    this.talk = null;
    this.card = null;
    this.script = [];
    this.begin("city");
    this.hooks.exit();
    this.change();
  }
  // ---------------------------------------------------------------- talking
  say(lines, then) {
    if (!lines.length) {
      then?.();
      return;
    }
    this.script = [...lines];
    this.then = then ?? null;
    this.actions = [];
    const s = this.stage;
    this.wire = !!s?.set && !s.cast.has("jo") && lines.some((l) => l[0] === "jo") && !lines.some((l) => l[0] === "larry");
    this.advance(true);
  }
  advance(first = false) {
    const n = this.talk ? this.talk.n : this.script.length, i = first ? 0 : this.talk.i + 1, line = this.script.shift();
    if (!line) {
      const f = this.then;
      for (const id of [this.spoken]) this.stage?.act(id, "none", "calm");
      if (this.wire) {
        this.wire = false;
        this.stage?.act("you", "none", "happy");
      }
      this.talk = null;
      this.then = null;
      if (this.stage) this.stage.shot = null;
      f?.();
      if (!this.talk) this.refresh();
      this.change();
      return;
    }
    if (first) this.talk = null;
    const [who, , act, mood] = line, s = this.stage;
    if (this.spoken && this.spoken !== who) s?.act(this.spoken, "none", "calm");
    this.spoken = who;
    if (s?.set && this.wire && who === "jo") {
      s.act("you", "phone", "happy");
      s.angle = 0.3;
      s.shot = { kind: "hero" };
    } else if (s?.set) {
      if (this.wire) s.act("you", "none", "calm");
      if (!s.cast.has(who)) {
        const c = s.set.client;
        s.add(who, c[0] + 1.5, c[1] + 0.35, -0.35);
        this.guests.add(who);
      }
      s.meet(who);
      s.shot = { kind: "talk", who };
      s.act(who, act ?? "talk", mood ?? "talk");
    }
    this.talk = { line, i, n: first ? this.script.length + 1 : n, shown: 0 };
    this.babble(who);
    this.change();
  }
  /** Tap: finish the sentence first, then move on. */
  next() {
    if (this.card) {
      const f = this.cardDone;
      this.card = null;
      this.cardDone = null;
      if (this.stage) this.stage.shot = null;
      f?.();
      this.refresh();
      this.change();
      return;
    }
    if (!this.talk) return;
    if (this.talk.shown < this.talk.line[1].length) {
      this.talk.shown = 999;
      this.change();
      return;
    }
    this.sfx("tick");
    this.advance();
  }
  pop(text, good = true, x = 0.5, y = 0.36) {
    this.pops = [{ id: ++this.n, text, good, x: Math.min(0.74, Math.max(0.26, x)), y: Math.min(0.7, Math.max(0.2, y)), until: performance.now() + Math.max(1900, text.length * 62) }];
    this.change();
  }
  note(t) {
    this.toast = t;
    this.toastAt = performance.now() + 3400;
    this.change();
  }
  // ---------------------------------------------------------------- what to do next
  refresh() {
    const s = this.stage, c = this.c, a = c.active;
    if (!s?.set || this.mode !== "site") return;
    const spot = (id) => s.set.spots[id];
    s.hint([]);
    s.target(null);
    if (this.talk || this.card || this.busy) return;
    if (this.where === "hq") {
      const exam = examReady(c);
      this.objective = exam ? "Jo has your exam papers" : c.worked ? "Good work today. Rest up on the couch." : c.active && !this.atShop ? "Head out to " + areaOf(c.active.call) : "Check the board for today\u2019s calls";
      if (exam) {
        const j2 = s.cast.get("jo");
        s.target({ stand: [j2.x, j2.z + 0.7], look: [j2.x, 1.85, j2.z] }, "talk");
      } else if (c.worked) s.target(spot("couch"));
      else if (!c.active) s.target(spot("board"));
      else s.target({ stand: s.set.exit, look: [s.set.exit[0], 1.2, s.set.exit[1]] });
      return;
    }
    if (!a) return;
    const j = jobOf(a.call.job), client = () => {
      const p = s.cast.get(a.call.client);
      return p ? { stand: [p.x + Math.sin(p.yaw) * 0.8, p.z + Math.cos(p.yaw) * 0.8], look: [p.x, 1.9, p.z] } : null;
    };
    if (a.beat === "meet") {
      this.objective = "Say hello to " + nameOf(a.call.client);
      s.target(client(), "talk");
    } else if (a.beat === "find") {
      const left = j.finds.filter((f) => !a.found.includes(f.id)), bad = j.finds.filter((f) => f.bad), got = bad.filter((f) => a.found.includes(f.id)).length;
      if (allFound(c)) {
        this.objective = "Tell " + nameOf(a.call.client) + " what you found";
        s.target(client(), "talk");
      } else {
        this.objective = "Look around. Problems found: " + got + " of " + bad.length;
        s.hint((has(c, "meter") ? left.filter((f) => f.bad) : left).map((f) => spot(f.id).look));
      }
    } else if (a.beat === "quote") {
      this.objective = "Write the estimate";
      s.target(client(), "talk");
    } else if (a.beat === "permit") {
      this.objective = "Pull the permit";
      s.target(client(), "talk");
    } else if (a.beat === "load") {
      if (s.carrying) {
        this.objective = "Bring the materials to the work";
        s.target(spot(j.steps[0].spot));
      } else {
        this.objective = "Get your materials from the van";
        s.target({ stand: s.set.exit, look: [s.set.exit[0], 0.9, s.set.exit[1]] });
      }
    } else if (a.beat === "work") {
      const q = stepNow(c);
      this.objective = q.say;
      s.target(spot(q.spot));
    } else this.objective = "";
  }
  tap(nx, ny) {
    const s = this.stage;
    if (this.mode !== "site" || !s?.set || s.shot || this.talk || this.card || this.panel || this.busy) return;
    const set = s.set, list = [...[...s.cast.values()].map((a) => ({ at: [a.x, 1.15, a.z], stand: [a.x + Math.sin(a.yaw) * 0.95, a.z + Math.cos(a.yaw) * 0.95] })), ...Object.values(set.spots).map((q) => ({ at: q.look, stand: q.stand })), { at: [set.exit[0], 0.7, set.exit[1]], stand: set.exit }];
    const p = s.pick(nx, ny, list);
    if (!p) return;
    this.sfx("tick");
    const moved = s.walkTo(...p.to);
    this.eager = p.thing;
    if (!moved && this.eager) this.arrive();
  }
  /** The goal bar walks you to whatever is next, the same as it does in the city. */
  follow() {
    const s = this.stage, g = s?.way;
    if (!s || !g || this.mode !== "site" || s.shot || this.talk || this.card || this.panel || this.busy) return;
    if (s.going) {
      s.stray();
      this.eager = false;
    } else {
      this.sfx("tick");
      this.eager = true;
      if (!s.walkTo(...g.stand)) this.arrive();
    }
    this.change();
  }
  arrive() {
    this.eager = false;
    const a = this.actions[0];
    if (a && !["leave", "bed", "skate"].includes(a.icon)) a.run();
  }
  choices() {
    const s = this.stage, c = this.c, a = c.active, set = s.set, at = (id, r) => !!set.spots[id] && s.near(set.spots[id], r), out = [], exit = Math.hypot(s.x - set.exit[0], s.z - set.exit[1]) < 1;
    if (this.talk || this.card || this.panel || this.busy) return [];
    if (this.where === "hq") {
      if (s.nearPerson("jo")) out.push({ label: examReady(c) ? "Take the exam" : "Talk to Jo", icon: "talk", run: () => this.jo() });
      for (const h of c.crew) if (s.nearPerson(h)) out.push({ label: "Talk to " + helpers[h].name, icon: "talk", run: () => this.say([[h, pick(chat[h]), pick(["talk", "shrug", "thumbs"]), "happy"]]) });
      if (at("board")) out.push({ label: "Call board", icon: "phone", run: () => this.open("phone") });
      if (at("couch")) out.push({ label: c.active ? "Finish today\u2019s job first" : "End the day", icon: "bed", run: () => c.active ? this.note("There\u2019s a job waiting. The couch will be here.") : this.sleep() });
      if (at("locker")) out.push({ label: "Locker", icon: "locker", run: () => {
        this.open("locker");
        s.shot = { kind: "hero" };
        s.angle = 0.3;
      } });
      if (at("shelf")) out.push({ label: "Upgrades", icon: "shop", run: () => this.open("shop") });
      if (has(c, "ramp") && at("ramp", 1.4)) out.push({ label: "Skate", icon: "skate", run: () => this.hooks.skate() });
      if (at("fridge", 0.8)) out.push({ label: "Open the fridge", icon: "look", run: () => this.sandwich() });
      if (exit) out.push({ label: "Go outside", icon: "leave", run: () => this.leave() });
      return out.slice(0, 2);
    }
    if (!a) return exit ? [{ label: "Head out", icon: "leave", run: () => this.leave() }] : [];
    const j = jobOf(a.call.job), near = s.nearPerson(a.call.client);
    if (a.beat === "meet" && near) out.push({ label: "Talk", icon: "talk", run: () => this.meet() });
    if (a.beat === "find") {
      const f = j.finds.filter((q) => !a.found.includes(q.id) && at(q.id, 1)).sort((p, q) => dist(s, set.spots[p.id]) - dist(s, set.spots[q.id]))[0];
      if (f) out.push({ label: "Look: " + f.name, icon: "look", run: () => this.look(f.id) });
      if (near) out.push({ label: allFound(c) ? "Explain the problem" : "Talk", icon: "talk", run: () => this.explain() });
    }
    if ((a.beat === "quote" || a.beat === "permit") && near) out.push({ label: a.beat === "quote" ? "Estimate" : "Permit", icon: "work", run: () => this.open(a.beat) });
    if (a.beat === "load") {
      if (!s.carrying && exit) out.push({ label: "Grab the materials", icon: "carry", run: () => {
        s.carry(true);
        this.sfx("thud");
        this.refresh();
        this.change();
      } });
      else if (s.carrying && at(j.steps[0].spot, 1.15)) out.push({ label: "Set it down", icon: "carry", run: () => {
        s.carry(false);
        this.sfx("thud", 0.8);
        this.set(loaded(c));
        this.refresh();
        this.change();
      } });
    }
    if (a.beat === "work") {
      const q = stepNow(c);
      if (at(q.spot, 1.15)) {
        out.push({ label: q.say, icon: "work", run: () => this.work() });
        const h = spare(c);
        if (h) out.push({ label: "Let " + helpers[h].name + " do it", icon: "lend", run: () => this.handOff(h) });
      }
    }
    if (exit && a.beat !== "load" && !this.atShop) out.push({ label: "Step outside", icon: "leave", run: () => this.leave() });
    return out.slice(0, 2);
  }
  open(p) {
    this.panel = p;
    this.sfx("click");
    this.change();
  }
  shut() {
    this.panel = null;
    if (this.stage) this.stage.shot = null;
    this.sfx("click", 0.9);
    this.refresh();
    this.change();
  }
  // ---------------------------------------------------------------- job beats
  meet() {
    const a = this.c.active, j = jobOf(a.call.job), t = twistOf(a.call.twist);
    const lines = a.call.story ? j.meet : [[a.call.client, pick([...people[a.call.client]?.hello ?? [], ...people[a.call.client]?.hello ?? [], pick(hello)]), "wave", "happy"], [a.call.client, pick(trouble[j.id] ?? [j.teaser]), "talk", "talk"], ...t.text ? [[a.call.client, { rush: "One thing. My guests get here soon. Like, soon soon.", vip: "I should warn you. I notice everything. Everything.", parrot: "Ignore the parrot. He learned that word from my uncle.", dark: "I\u2019m sorry about the dark. It\u2019s sort of the reason I called.", larry: "I had a guy out here first. Pink shirt. He left a lot of tape." }[t.id] ?? t.text, "shrug", "wow"]] : []];
    this.say(lines, () => {
      this.set(met(this.c));
      if (!this.c.seen.includes("tut-find")) {
        this.set(saw(this.c, "tut-find"));
        this.note("Tap a white dot to look closer");
      }
    });
  }
  look(id) {
    const j = this.job, f = j.finds.find((x) => x.id === id), before = this.c.known.length;
    this.stage.shot = { kind: "spot", id };
    this.stage.hero.play("none");
    this.sfx(f.bad ? "good" : "click");
    this.set(find(this.c, id));
    this.actions = [];
    const learned = f.page && this.c.known.length > before ? f.page : void 0;
    const twice = !this.c.active.call.story && f.again;
    this.card = { title: f.name, text: twice || f.text, bad: f.bad, page: learned };
    if (learned) this.learned.push(learned);
    this.cardDone = () => {
      if (f.larry && this.c.seen.filter((x) => x.startsWith("tape:")).length === 3 && !this.c.seen.includes("larry2")) this.set(saw(this.c, "larry2-due"));
    };
    this.change();
  }
  explain() {
    const a = this.c.active, boss2 = boss(this.c), j = jobOf(a.call.job);
    if (!allFound(this.c)) {
      this.say([boss2 && this.atShop ? ["jo", pick(jo.missing), "think", "smug"] : [a.call.client, "Find anything yet? Take your time. But, you know. Not too much time.", "shrug", "calm"]]);
      return;
    }
    const done = () => {
      this.set(surveyed(this.c));
      const b = this.c.active.beat;
      if (b === "quote") this.panel = "quote";
      if (b === "permit") this.panel = "permit";
      if (b === "load" && !this.c.seen.includes("tut-load")) {
        this.set(saw(this.c, "tut-load"));
      }
      this.refresh();
      this.change();
    };
    if (boss2) this.say(this.atShop ? [["jo", pick(jo.ready), "thumbs", "happy"]] : [[a.call.client, a.call.story && j.agree || pick(agree), "think", "wow"], ["jo", pick(jo.ready), "thumbs", "happy"]], done);
    else this.say([[a.call.client, a.call.story && j.cost || pick(cost), "arms", "calm"]], done);
  }
  price(n) {
    const r = quote(this.c, n), a = this.c.active, who = a.call.client, j = jobOf(a.call.job);
    if (r.reply === "deal") {
      this.panel = null;
      this.set(r.c);
      this.sfx("coin");
      this.say([[who, a.call.story && j.deal || pick(deal), "thumbs", "happy"]], () => {
        if (this.c.active?.beat === "permit") this.panel = "permit";
      });
    } else {
      this.sfx("bad");
      this.verdict = r.reply === "high" ? pick(["\u201COof. That\u2019s more than the car.\u201D", "\u201CMy cousin knows a guy in a pink shirt...\u201D", "\u201CCan you sharpen the pencil a little?\u201D"]) : "That\u2019s below your cost. You\u2019d be paying to work here.";
      this.change();
    }
  }
  permit() {
    this.panel = null;
    this.set(permit(this.c));
    this.sfx("coin", 0.8);
    this.note("Permit pulled. The city knows, and the city approves.");
    this.refresh();
  }
  work() {
    const q = stepNow(this.c);
    this.step = q;
    this.stage.hero.play("none");
    if (q.kind === "loadcalc" || q.kind === "demand") {
      this.open(q.kind);
      return;
    }
    const a = this.c.active, e = { laser: has(this.c, "laser"), driver: has(this.c, "driver"), tala: this.c.crew.includes("tala"), dark: this.stage.power < 0.5, wall: this.stage.set.wall, wiring: this.wiring ?? "ok", glove: 0, look: dress(this.c.me, this.c.rank), loot: nextLoot(this.c), voice: () => {
    } };
    this.begin("bench");
    this.toast = "";
    this.bench.start(this.makers[q.kind], q, e);
    if (a.call.twist === "parrot" && Math.random() < 0.65) setTimeout(() => {
      if (this.mode === "bench") this.heckle();
    }, 2600);
    this.change();
  }
  heckle() {
    this.stage?.squawk();
    this.sfx("squeak", 1.5);
    this.pop("\u201CSQUAWK! " + pick(parrot) + "\u201D", false, 0.5, 0.24);
  }
  /** A helper takes this one. You get to stand there with your arms crossed. */
  handOff(id) {
    const s = this.stage, q = stepNow(this.c), spot = s.set.spots[q.spot];
    if (!s.cast.has(id)) s.add(id, s.set.start[0] + 0.85, s.set.start[1], Math.PI);
    this.wipe = 1;
    this.sfx("whoosh");
    s.cut();
    this.busy = true;
    this.actions = [];
    s.target(null);
    const side = s.x >= spot.stand[0] ? 1 : -1;
    s.x = spot.stand[0] + side * 1;
    s.z = Math.min(s.z + 0.25, spot.stand[1] + 0.5);
    s.face(spot.look[0], spot.look[2]);
    s.act("you", "arms", "smug");
    this.change();
    s.walk(id, spot.stand[0] - side * 0.1, spot.stand[1], () => {
      const a = s.cast.get(id);
      if (a) a.yaw = Math.atan2(spot.look[0] - a.x, spot.look[2] - a.z);
      s.act(id, q.kind === "hammer" ? "hammer" : "work", "calm");
      const noise = { pull: ["drill", "drill", "slide"], strip: ["snap", "zip", "zip"], hammer: ["hammer", "hammer", "hammer"], box: ["saw", "saw", "thud"] }[q.kind] ?? ["click", "ratchet", "clunk"];
      noise.forEach((n, i) => setTimeout(() => {
        if (this.busy) this.sfx(n);
      }, 250 + i * 620));
      setTimeout(() => {
        this.busy = false;
        if (!this.c.active || stepNow(this.c) !== q) return;
        s.act(id, "none", "happy");
        s.act("you", "none", "happy");
        if (q.kind === "device") this.wiring = "ok";
        const before = new Set(this.c.known);
        this.set(lend(this.c, id), true);
        this.sfx("good");
        const fresh2 = this.c.known.find((k) => !before.has(k));
        if (fresh2) this.learned.push(fresh2);
        this.say([[id, pick(lent[id]), pick(["thumbs", "talk", "shrug"]), "happy"]], () => this.after());
      }, 2300);
    });
  }
  result(r) {
    if (this.favor) {
      this.repay(r);
      return;
    }
    const q = this.step, s = this.stage, was = this.mode;
    this.step = null;
    this.panel = null;
    if (was === "bench") {
      this.bench.clear();
      this.begin("site");
      s.cut();
    }
    if (q.kind === "device") this.wiring = r.wiring ?? "ok";
    if (r.trip) {
      this.wiring = "ok";
      s.power = 0;
      s.act("you", r.wiring === "short" ? "zap" : "facepalm", r.wiring === "short" ? "zap" : "sad");
      s.shake = r.wiring === "short" ? 1.6 : 0;
      s.angle = 0.25;
      s.shot = { kind: "hero" };
      this.busy = true;
      setTimeout(() => {
        this.busy = false;
        s.act("you", "none", "calm");
        this.say([["jo", pick(jo.trip), "talk", "smug"]], () => {
          this.set(rework(this.c, q.kind === "probe" || q.kind === "energize" || q.kind === "gfci" ? "device" : q.kind));
        });
      }, 1500);
      this.change();
      return;
    }
    const paid = this.c.active?.extra ?? 0, before = new Set(this.c.known);
    this.set(finish(this.c, r), true);
    this.slam(r, (this.c.active?.extra ?? 0) - paid);
    const fresh2 = this.c.known.find((k) => !before.has(k));
    if (q.kind === "lockout") s.power = 0;
    if (q.kind === "energize") {
      s.power = 1;
      s.party();
      s.act("you", "cheer", "happy");
      this.sfx("cheer");
      s.cast.forEach((p) => p.p.play("cheer", "happy"));
      s.shot = { kind: "wide" };
      this.busy = true;
      setTimeout(() => {
        this.busy = false;
        s.shot = null;
        s.act("you", "none", "happy");
        s.cast.forEach((p) => p.p.play("none", "happy"));
        this.after(fresh2);
      }, 2300);
      this.change();
      return;
    }
    s.act("you", "thumbs", "happy");
    setTimeout(() => {
      if (s.hero.act === "thumbs") s.act("you", "none", "calm");
    }, 1100);
    this.after(fresh2);
  }
  slam(r, bonus) {
    const k = r.faults.length ? Math.min(r.score, 0.7) : r.score, run = streak(this.c.active?.marks ?? []), great = k > 0.94;
    const text = great ? run > 4 ? "FLAWLESS" : "PERFECT" : k > 0.8 ? "CLEAN" : k > 0.55 ? "IT WORKS" : "YIKES";
    this.stamp = { id: ++this.stamps, text, sub: bonus ? run + " in a row. +$" + bonus : great ? "" : k > 0.8 ? "" : r.faults.length ? "Pell will notice" : "", good: k > 0.8, until: performance.now() + 1500 };
    this.sfx(great ? "great" : k > 0.8 ? "good" : "bad", great ? Math.min(1.35, 1 + 0.06 * (run - 1)) : 1);
    if (run === 4 || run === 7) this.sfx("cheer");
  }
  after(page) {
    if (page) this.learned.push(page);
    if (this.c.active?.beat === "inspect") {
      this.inspect(false);
      return;
    }
    this.refresh();
    this.change();
  }
  inspect(late) {
    const s = this.stage, set = s.set, a = this.c.active;
    s.power = 1;
    this.busy = true;
    this.actions = [];
    s.target(null);
    if (late) {
      this.busy = false;
      this.pay();
      return;
    }
    this.guests.forEach((id) => s.remove(id));
    this.guests.clear();
    const p = s.add("pell", set.exit[0], set.exit[1], Math.PI);
    void p;
    s.shot = { kind: "wide" };
    this.objective = "The inspector is here";
    this.change();
    s.walk("pell", set.client[0] + 1.35, set.client[1] + 0.5, () => {
      this.busy = false;
      const q = s.cast.get("pell");
      if (q) q.yaw = -0.1;
      this.say([["pell", pick(pell.hello), "arms", "calm"]], () => {
        this.panel = "inspect";
        s.act("pell", "inspect", "calm");
        s.shot = { kind: "talk", who: "pell" };
        this.change();
      });
    });
    void a;
  }
  passed() {
    const bad = inspection(this.c).some((x) => !x.ok), q = quality(this.c);
    this.panel = null;
    this.say([["pell", pick(bad ? pell.fix : q > 0.93 ? pell.perfect : pell.pass), bad ? "write" : q > 0.93 ? "facepalm" : "thumbs", bad ? "grit" : "happy"]], () => {
      this.set(inspected(this.c));
      const s = this.stage;
      s.walk("pell", s.set.exit[0], s.set.exit[1], () => s.remove("pell"));
      this.pay();
    });
  }
  pay() {
    const a = this.c.active, j = jobOf(a.call.job), lines = a.call.story ? j.done : [[a.call.client, pick([...people[a.call.client]?.bye ?? [], pick(bye)]), "cheer", "happy"]];
    this.say(lines, () => {
      const first = firstTime(this.c, j.id), r = settle(this.c);
      if (!r) return;
      this.bill = r.bill;
      this.set(r.c);
      this.game.evening = true;
      this.sfx("coin");
      this.panel = "report";
      this.stage.shot = { kind: "hero" };
      this.stage.angle = 0.2;
      this.stage.act("you", r.bill.stars >= 4 ? "dance" : "thumbs", "happy");
      this.queue = [...first && j.after ? larry[j.after] : [], ...first && j.id === "garage" ? board : [], ...!(first && j.after) && this.c.seen.filter((x) => x.startsWith("tape:")).length >= 3 && !this.c.seen.includes("larry2") ? (this.set(saw(this.c, "larry2"), true), larry.larry2) : [], ...first && j.id === "study" ? larry.larry3 : [], ...r.bill.promoted ? promo[this.c.rank] : []];
      this.change();
    });
  }
  replay() {
    this.panel = null;
    this.finale = true;
    if (this.mode !== "city") this.leave();
    this.change();
  }
  collected() {
    this.panel = null;
    this.stage.act("you", "none", "calm");
    const q = this.queue;
    this.queue = [];
    this.stage.shot = null;
    const owned = this.game.data.owned;
    if (this.c.count === 1 && !owned.includes("deck")) {
      owned.push("deck");
      this.game.save();
    }
    const out = () => {
      if (this.c.rank === 4 && !this.c.seen.includes("finale")) {
        this.set(saw(this.c, "finale"));
        this.leave();
        this.finale = true;
        return;
      }
      if (this.where === "job" && this.atShopRoom) {
        this.where = "hq";
        this.hq();
        if (!this.c.seen.includes("tut-out")) {
          this.set(saw(this.c, "tut-out"));
          this.note("That\u2019s a day\u2019s work. Go outside and try the board, or rest on the couch.");
        }
      } else this.leave();
    };
    if (q.length) this.say(q, out);
    else out();
  }
  get atShopRoom() {
    return this.stage?.set?.spots.couch !== void 0;
  }
  face(f) {
    const g = this.game, nx = Math.sin(f.yaw), nz = Math.cos(f.yaw), p = { x: f.x + nx * 1.22 - nz * 0.28, z: f.z + nz * 1.22 + nx * 0.28 };
    g.stop();
    if (g.data.ride === "skate") g.data.ride = "foot";
    g.data.position = { ...p };
    g.data.angle = Math.atan2(f.x - p.x, f.z - p.z);
    g.camera = { yaw: f.yaw + 0.42, range: 3.5, at: { x: f.x - nz * 0.34, z: f.z + nx * 0.34 } };
    f.mood = "talk";
  }
  help(f) {
    if (!this.bench || f.done) return;
    this.sync();
    this.favor = f;
    this.toast = "";
    this.face(f);
    this.say([[f.id, f.favor.ask, "talk", "sad"]], () => {
      f.mood = "ask";
      this.begin("bench");
      this.fix();
    });
  }
  fix() {
    const f = this.favor, q = f.favor.step;
    this.step = q;
    this.bench.start(this.makers[q.kind], q, { laser: has(this.c, "laser"), driver: has(this.c, "driver"), tala: false, dark: false, wall: f.favor.wall, wiring: "ok", glove: 0, look: dress(this.c.me, this.c.rank), voice: () => {
    } });
    this.change();
  }
  repay(r) {
    const f = this.favor;
    if (r.trip || r.wiring && r.wiring !== "ok") {
      this.sfx(r.wiring === "short" ? "boom" : "bad");
      this.fix();
      this.pop(r.wiring === "short" ? "BANG. It tripped. Good breaker. Try again." : "Not quite. One wire\u2019s in the wrong spot.", false);
      return;
    }
    this.step = null;
    this.bench.clear();
    this.set(help(this.c, f.id), true);
    f.done = true;
    this.begin("city");
    this.change();
  }
  thank() {
    const f = this.favor;
    this.face(f);
    f.mood = "cheer";
    this.sfx("coin");
    this.sfx("cheer");
    const n = this.c.helped.length;
    this.say([[f.id, f.favor.thanks, "cheer", "happy"]], () => {
      f.mood = "cheer";
      this.favor = null;
      this.note("$" + f.favor.pay + " and 100 hours. " + (n >= 12 ? "You\u2019ve helped the whole block. New outfit in your locker." : n + " of 12 neighbors helped."));
    });
  }
  // ---------------------------------------------------------------- shop life
  jo() {
    if (popReady(this.c)) {
      this.say([["jo", pick(quiz.ask), "point", "smug"]], () => {
        this.set(popQuiz(this.c));
        this.panel = "exam";
        this.change();
      });
      return;
    }
    if (examReady(this.c)) {
      this.say([["jo", this.c.rank ? "This is it. Trade, law and business. Breathe." : "State exam. Six questions. You know this stuff. I\u2019ve watched you do it.", "talk", "happy"]], () => {
        this.set(sit(this.c));
        this.panel = "exam";
      });
      return;
    }
    const left = storyLeft(this.c), c = this.c, h = ranks[Math.min(4, c.rank + 1)].hours - c.hours;
    const tips = [...phoneTips, ...c.rank < 3 && h > 0 ? ["You need " + h.toLocaleString() + " more hours. Side gigs count for a few hundred."] : [], ...left.length ? ["There\u2019s a call on the board with your name on it. " + jobOf(left[0].id).teaser] : ["You finished every story on the board. Now you get to do it for fun."], ...canHire(c, "tala") ? ["You\u2019ve got room for a helper. Check your phone."] : []];
    this.say([["jo", pick(tips), pick(["talk", "point", "arms", "shrug"]), pick(["happy", "smug"])]]);
  }
  sandwich() {
    const n = this.c.seen.filter((x) => x.startsWith("fridge")).length, lines = [[["jo", "Hands. Off. The sandwich.", "point", "grit"]], [["jo", "I can hear the fridge open. I can ALWAYS hear the fridge open.", "arms", "grit"]], [["jo", "I put a new note in there. Read it out loud.", "arms", "smug"], ["jo", "\u201CDear apprentice. No.\u201D That\u2019s right.", "thumbs", "smug"]], [["jo", "Fine. You can have the pickle.", "facepalm", "sad"]]];
    if (n < 4) this.set(saw(this.c, "fridge" + n));
    this.say(lines[Math.min(n, 3)]);
  }
  answer(right) {
    const pop = !!this.c.quiz?.pop, r = mark(this.c, right);
    this.set(r.c);
    this.sfx(right ? "good" : "bad");
    if (pop) {
      this.panel = null;
      if (right) this.sfx("coin");
      this.say([["jo", pick(right ? quiz.yes : quiz.no), right ? "thumbs" : "arms", right ? "happy" : "smug"]]);
      return;
    }
    if (r.passed === null) return;
    this.panel = null;
    if (r.passed) {
      this.sfx("great");
      this.stage.restyle(this.c.me, this.c.rank);
      this.stage.party();
      this.say(promo[this.c.rank] ?? []);
    } else this.say([["jo", "Not today. It happens. Read the pages you missed and try again tomorrow.", "talk", "sad"]]);
  }
  sleep() {
    const r = sleep(this.c);
    this.set(r.c);
    this.game.evening = false;
    this.night = r.night;
    this.panel = "night";
    this.sfx("hum", 0.6);
    this.change();
  }
  wake() {
    this.panel = null;
    this.night = null;
    if (this.mode === "site") this.hq();
    this.note(examReady(this.c) ? "Day " + this.c.day + ". It\u2019s exam day. Jo has your papers at the shop." : "Day " + this.c.day + ". " + pick(phoneTips));
    this.change();
  }
  /** Walk over to Jo, from across the shop or from across town. */
  toExam() {
    this.shut();
    if (this.mode === "site") this.follow();
    else {
      this.game.tracking = "call";
      if (this.game.goal) this.game.guide();
    }
  }
  take(i) {
    const n = take(this.c, i);
    if (n === this.c) return;
    this.set(n);
    this.panel = null;
    this.wiring = "ok";
    this.learned = [];
    this.sfx("good");
    this.game.tracking = "call";
    if (this.atShop) {
      this.enter();
      return;
    }
    this.note(titleFor(n.active.call) + ". " + areaOf(n.active.call) + ".");
    if (this.stage) this.stage.shot = null;
    this.refresh();
  }
  made() {
    this.set(saw(this.c, "me"));
    this.panel = null;
    this.stage.shot = null;
    this.say(intro, () => {
      this.set(saw(this.c, "intro"));
      this.take(0);
      this.meet();
    });
  }
  style(p) {
    this.set(wear(this.c, p));
    this.stage?.restyle(this.c.me, this.c.rank);
    this.sfx("click");
  }
  // ---------------------------------------------------------------- frame
  tick(dt, t) {
    this.wipe = Math.max(0, this.wipe - dt * 2.1);
    let dirty = false;
    const now = performance.now();
    if (this.pops.some((p) => p.until < now)) {
      this.pops = this.pops.filter((p) => p.until >= now);
      dirty = true;
    }
    if (this.toast && this.toastAt < now) {
      this.toast = "";
      dirty = true;
    }
    if (this.stamp && this.stamp.until < now) {
      this.stamp = null;
      dirty = true;
    }
    if (this.talk && this.talk.shown < this.talk.line[1].length) {
      const was = Math.floor(this.talk.shown);
      this.talk.shown += dt * 46;
      if (Math.floor(this.talk.shown / 5) !== Math.floor(was / 5)) this.babble(this.talk.line[0]);
      dirty = true;
      if (this.talk.shown >= this.talk.line[1].length) this.stage?.act(this.talk.line[0], this.talk.line[2] === "talk" ? "none" : this.talk.line[2] ?? "none", this.talk.line[3] === "talk" ? "happy" : this.talk.line[3]);
    }
    if (this.mode === "bench") {
      const b = this.bench;
      b.tick(dt, t);
      if (!b.run) return dirty;
      this.c = tick(this.c, dt);
      if (b.run.over) {
        this.result(b.run.over);
        dirty = true;
      }
    } else if (this.mode === "site") {
      const s = this.stage, still = !!(this.talk || this.card || this.panel || this.busy);
      let { x, z } = this.stick;
      if (still || x || z) {
        s.stray();
        this.eager = false;
        [x, z] = s.steer(x, z);
      } else {
        const v = s.lead(dt);
        if (v) [x, z] = v;
      }
      s.move(dt, still ? 0 : x, still ? 0 : z, this.run);
      s.tick(dt, t);
      if (s.speed > 1 && !this.c.seen.includes("walked") && (this.strolled += dt) > 1.1) {
        this.set(saw(this.c, "walked"));
        dirty = true;
      }
      if (this.c.active?.beat === "work" && !still) this.c = tick(this.c, dt);
      const next = this.choices();
      if (next.map((a) => a.label).join() !== this.actions.map((a) => a.label).join()) dirty = true;
      this.actions = next;
      if (this.eager && !s.going) this.arrive();
    }
    return dirty;
  }
};
var dist = (s, at) => Math.hypot(s.x - at.stand[0], s.z - at.stand[1]);
var chat = {
  bix: ["I carried the van today. I didn\u2019t need to. It was just there.", "I labeled a panel! They\u2019re all called \u201CPanel.\u201D", "Is it AC or DC that\u2019s in the walls? Don\u2019t tell Jo I asked.", "I can lift Jo. She said not to say that."],
  tala: ["Your box in the garage is an eighth of an inch low. I\u2019m not saying anything. I\u2019m just saying.", "I color-coded the wire shelf. Then I color-coded the colors.", "I torqued my car\u2019s lug nuts to the printed value. Slept like a baby.", "I have a spreadsheet about your spreadsheets."],
  larry: ["I read the whole code book. It has a TWIST ending. Everybody gets a ground.", "Someone offered me pink tape today. I walked away. I walked away, boss.", "Did you know wires come in SIZES?", "I called all my old customers. I said sorry. Then I said \u201Cturn it off at the main.\u201D"]
};
var lamps = () => credits.filter((c) => c[0]).map((c) => curb(jobOf(c[0]).at));

export {
  nameOf,
  Ops,
  lamps
};
