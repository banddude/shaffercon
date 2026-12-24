"use client";
import {
  nameOf
} from "./chunk-U4WKAH3M.js";
import {
  hairs,
  outfits,
  skins,
  styles
} from "./chunk-VGMV726U.js";
import {
  answers,
  areaOf,
  boss,
  buy,
  canHire,
  cap,
  costs,
  drop,
  examReady,
  has,
  helpers,
  hire,
  inspection,
  jobOf,
  letGo,
  page,
  pages,
  ranks,
  saw,
  send,
  titleFor,
  twistOf,
  upgrades
} from "./chunk-OIKHIKJ5.js";
import {
  lootOf
} from "./chunk-FXOGKCAM.js";
import "./chunk-P4CBWHVE.js";
import "./chunk-AXF74LCT.js";
import {
  A,
  ArrowRight,
  BedDouble,
  BookOpen,
  Check,
  ChevronRight,
  DoorOpen,
  Eye,
  Hammer,
  Hand,
  Lock,
  MessageCircle,
  Navigation2,
  Package,
  Pause,
  Phone,
  Shirt,
  Star,
  Store,
  T,
  Users,
  X,
  Zap,
  _,
  d,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/company/ops.module.css
var ops_default = { "ops": "ops-ops", "sheet": "ops-sheet", "top": "ops-top", "benchtop": "ops-benchtop", "goal": "ops-goal", "round": "ops-round", "head": "ops-head", "clock": "ops-clock", "actions": "ops-actions", "pop": "ops-pop", "finds": "ops-finds", "stamp": "ops-stamp", "toast": "ops-toast", "speech": "ops-speech", "who": "ops-who", "sr": "ops-sr", "ghost": "ops-ghost", "more": "ops-more", "card": "ops-card", "learn": "ops-learn", "shade": "ops-shade", "low": "ops-low", "primary": "ops-primary", "wide": "ops-wide", "fresh": "ops-fresh", "muted": "ops-muted", "fine": "ops-fine", "two": "ops-two", "list": "ops-list", "now": "ops-now", "tag": "ops-tag", "exam": "ops-exam", "tabs": "ops-tabs", "hours": "ops-hours", "meterbar": "ops-meterbar", "pages": "ops-pages", "locked": "ops-locked", "stars": "ops-stars", "grade": "ops-grade", "sum": "ops-sum", "price": "ops-price", "status": "ops-status", "checks": "ops-checks", "ask": "ops-ask", "loadcard": "ops-loadcard", "chart": "ops-chart", "looks": "ops-looks", "row": "ops-row", "swatch": "ops-swatch", "chip": "ops-chip", "wipe": "ops-wipe", "pips": "ops-pips", "hint": "ops-hint", "finger": "ops-finger", "walk": "ops-walk", "again": "ops-again", "big": "ops-big", "bar": "ops-bar" };

// app/games/day-shift/company/Sums.tsx
var homes = {
  dryer: { panel: 100, loads: [{ name: "Lights and outlets", va: 4500, note: "1,500 square feet, 3 VA each" }, { name: "Kitchen counter circuits", va: 3e3, note: "Two circuits, 1,500 VA each" }, { name: "The cat", va: 0, note: "Generates static. Uses none.", skip: true }, { name: "Laundry circuit", va: 1500, note: "One circuit" }, { name: "Dishwasher", va: 1200, note: "It\u2019s on the nameplate" }, { name: "New dryer", va: 5e3, note: "The reason we\u2019re here" }, { name: "Flashlight", va: 0, note: "Runs on batteries. And hope.", skip: true }, { name: "Air conditioner", va: 3800, note: "Cooling counts in full", full: true }] },
  ev: { panel: 200, loads: [{ name: "Lights and outlets", va: 6e3, note: "2,000 square feet, 3 VA each" }, { name: "Kitchen counter circuits", va: 3e3, note: "Two circuits" }, { name: "Garden gnome", va: 0, note: "Not on the grid", skip: true }, { name: "Electric range", va: 8e3, note: "It\u2019s on the nameplate" }, { name: "Laundry and dryer", va: 6500, note: "Washer circuit plus dryer" }, { name: "Dishwasher", va: 1200, note: "It\u2019s on the nameplate" }, { name: "Air conditioner", va: 5e3, note: "Cooling counts in full", full: true }, { name: "Gas water heater", va: 0, note: "It burns gas, not amps", skip: true }, { name: "Car charger", va: 7680, note: "32 amps at 240 volts, counted in full", full: true }] },
  service: { panel: 0, choose: [100, 125, 200], loads: [{ name: "Lights and outlets", va: 6600, note: "2,200 square feet, 3 VA each" }, { name: "Kitchen counter circuits", va: 3e3, note: "Two circuits" }, { name: "Electric range", va: 12e3, note: "It\u2019s a big one" }, { name: "Water heater", va: 4500, note: "Electric" }, { name: "Lawn flamingo", va: 0, note: "Decorative", skip: true }, { name: "Laundry and dryer", va: 6500, note: "Washer circuit plus dryer" }, { name: "Dishwasher", va: 1200, note: "It\u2019s on the nameplate" }, { name: "Heat pump", va: 7200, note: "Heating counts in full", full: true }, { name: "Future car charger", va: 7680, note: "Dev says \u201Csomeday.\u201D Plan for someday.", full: true }] }
};
function amps(list) {
  const part = list.filter((l) => !l.full).reduce((n, l) => n + l.va, 0), full = list.filter((l) => l.full).reduce((n, l) => n + l.va, 0), first = Math.min(1e4, part), rest = (part - first) * 0.4;
  return { first, rest, full, total: first + rest + full, amps: Math.round((first + rest + full) / 240) };
}
function LoadCalc({ step, done, sfx }) {
  const home = homes[step.what ?? "dryer"];
  const [i, setI] = d(0), [miss, setMiss] = d(0), [say, setSay] = d(""), [pick, setPick] = d(null);
  const list = home.loads, l = list[i], counted = list.slice(0, i).filter((x) => !x.skip), r = amps(counted);
  const answer = (count) => {
    const ok = count !== !!l.skip;
    sfx(ok);
    if (!ok) setMiss(miss + 1);
    setSay(ok ? l.skip ? "Right. That uses no power from the panel." : "Counted." : l.skip ? "That one doesn\u2019t use power from the panel." : "That one counts. It\u2019s in now.");
    setI(i + 1);
  };
  const options = home.choose ? home.choose.map((a) => ({ label: a + " amps", ok: a >= r.amps && home.choose.find((b) => b >= r.amps) === a })) : [{ label: "It fits", ok: r.amps <= home.panel }, { label: "Not enough room", ok: r.amps > home.panel }];
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "Load calculation", children: [
    /* @__PURE__ */ u("h2", { className: "sc-display", children: "Load calculation" }),
    l ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("p", { className: ops_default.muted, children: [
        "Does it draw power from this panel? ",
        i + 1,
        " of ",
        list.length
      ] }),
      /* @__PURE__ */ u("div", { className: ops_default.loadcard, children: [
        /* @__PURE__ */ u("b", { children: l.name }),
        /* @__PURE__ */ u("span", { children: l.note }),
        l.va > 0 && /* @__PURE__ */ u("em", { children: [
          l.va.toLocaleString(),
          " VA"
        ] })
      ] }, i),
      /* @__PURE__ */ u("div", { className: ops_default.two, children: [
        /* @__PURE__ */ u("button", { onClick: () => answer(false), children: [
          /* @__PURE__ */ u(X, { size: 18 }),
          "Skip it"
        ] }),
        /* @__PURE__ */ u("button", { className: ops_default.primary, onClick: () => answer(true), children: [
          /* @__PURE__ */ u(Check, { size: 18 }),
          "Count it"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: ops_default.status, role: "status", children: say })
    ] }) : /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("table", { className: ops_default.sum, children: /* @__PURE__ */ u("tbody", { children: [
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("td", { children: "First 10,000 VA, counted in full" }),
          /* @__PURE__ */ u("td", { children: r.first.toLocaleString() })
        ] }),
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("td", { children: "The rest, at 40 percent" }),
          /* @__PURE__ */ u("td", { children: Math.round(r.rest).toLocaleString() })
        ] }),
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("td", { children: "Heating, cooling and charging, in full" }),
          /* @__PURE__ */ u("td", { children: r.full.toLocaleString() })
        ] }),
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("th", { children: "Total \xF7 240 volts" }),
          /* @__PURE__ */ u("th", { children: [
            r.amps,
            " amps"
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ u("p", { className: ops_default.muted, children: "Nobody runs everything at once. That\u2019s why the rest counts at 40 percent." }),
      home.panel > 0 && /* @__PURE__ */ u("div", { className: ops_default.meterbar, "aria-label": r.amps + " of " + home.panel + " amps", children: [
        /* @__PURE__ */ u("i", { style: { width: Math.min(100, 100 * r.amps / home.panel) + "%" } }),
        /* @__PURE__ */ u("span", { children: [
          r.amps,
          " of ",
          home.panel,
          " A"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { children: /* @__PURE__ */ u("b", { children: home.choose ? "What size service does this house need?" : "So, does it fit?" }) }),
      /* @__PURE__ */ u("div", { className: ops_default.two, children: options.map((o) => /* @__PURE__ */ u("button", { disabled: pick !== null, "data-pick": pick === o.label ? o.ok ? "yes" : "no" : void 0, onClick: () => {
        sfx(o.ok);
        setPick(o.label);
        setTimeout(() => {
          if (o.ok) done({ score: Math.max(0.4, 1 - miss * 0.12), faults: [] });
          else {
            setMiss(miss + 1);
            setPick(null);
          }
        }, 1100);
      }, children: o.label }, o.label)) }),
      /* @__PURE__ */ u("p", { className: ops_default.status, role: "status", children: pick ? options.find((o) => o.label === pick).ok ? "The math agrees with you." : "Look at the total again." : "" })
    ] })
  ] });
}
function Demand({ done, sfx }) {
  const days = T(() => {
    const top = 6 + Math.floor(Math.random() * 20), peak2 = 164 + Math.floor(Math.random() * 9) * 4;
    return Array.from({ length: 30 }, (_2, i) => i === top ? peak2 : Math.round((i % 7 > 4 ? 70 : 112) + Math.random() * 34));
  }, []);
  const peak = Math.max(...days), scaled = Math.round(peak * 1.25), add = 92;
  const [stage, setStage] = d(0), [miss, setMiss] = d(0), [say, setSay] = d("Tap the highest 15-minute reading of the month.");
  const go = (ok, yes, no) => {
    sfx(ok);
    setSay(ok ? yes : no);
    if (ok) setStage(stage + 1);
    else setMiss(miss + 1);
    if (ok && stage === 2) setTimeout(() => done({ score: Math.max(0.4, 1 - miss * 0.12), faults: [] }), 1500);
  };
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "Thirty day load study", children: [
    /* @__PURE__ */ u("h2", { className: "sc-display", children: "30 days later" }),
    /* @__PURE__ */ u("p", { className: ops_default.muted, children: "Highest 15-minute demand, each day, in amps" }),
    /* @__PURE__ */ u("div", { className: ops_default.chart, role: "group", "aria-label": "Daily peaks", children: days.map((d2, i) => /* @__PURE__ */ u("button", { "aria-label": "Day " + (i + 1) + ", " + d2 + " amps", disabled: stage > 0, "data-top": stage > 0 && d2 === peak, onClick: () => go(d2 === peak, "Day " + (i + 1) + ": " + peak + " amps. That\u2019s your peak.", d2 + " amps. There\u2019s a taller one."), children: /* @__PURE__ */ u("i", { style: { height: 100 * d2 / 210 + "%" } }) }, i)) }),
    stage >= 1 && /* @__PURE__ */ u("p", { children: /* @__PURE__ */ u("b", { children: [
      peak,
      " amps, times\u2026"
    ] }) }),
    stage === 1 && /* @__PURE__ */ u("div", { className: ops_default.two, children: [["50%", false], ["125%", true], ["200%", false]].map(([l, ok]) => /* @__PURE__ */ u("button", { onClick: () => go(ok, peak + " \xD7 1.25 = " + scaled + " amps.", "That\u2019s not the rule. The code leaves a cushion of a quarter."), children: l }, l)) }),
    stage >= 2 && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("table", { className: ops_default.sum, children: /* @__PURE__ */ u("tbody", { children: [
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("td", { children: "Peak \xD7 125 percent" }),
          /* @__PURE__ */ u("td", { children: [
            scaled,
            " A"
          ] })
        ] }),
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("td", { children: "Four car chargers, with their own 125 percent" }),
          /* @__PURE__ */ u("td", { children: [
            add,
            " A"
          ] })
        ] }),
        /* @__PURE__ */ u("tr", { children: [
          /* @__PURE__ */ u("th", { children: "Together, on a 400 amp board" }),
          /* @__PURE__ */ u("th", { children: [
            scaled + add,
            " A"
          ] })
        ] })
      ] }) }),
      stage === 2 && /* @__PURE__ */ u("div", { className: ops_default.two, children: [
        /* @__PURE__ */ u("button", { onClick: () => go(true, "Plenty of room. No $180,000 upgrade.", ""), children: "There\u2019s room" }),
        /* @__PURE__ */ u("button", { onClick: () => go(false, "", "Compare it with 400 again."), children: "It needs a new service" })
      ] })
    ] }),
    /* @__PURE__ */ u("p", { className: ops_default.status, role: "status", children: say })
  ] });
}

// app/games/day-shift/company/OpsView.tsx
var icons = { lend: /* @__PURE__ */ u(Users, {}), talk: /* @__PURE__ */ u(MessageCircle, {}), look: /* @__PURE__ */ u(Eye, {}), work: /* @__PURE__ */ u(Hammer, {}), leave: /* @__PURE__ */ u(DoorOpen, {}), carry: /* @__PURE__ */ u(Package, {}), phone: /* @__PURE__ */ u(Phone, {}), bed: /* @__PURE__ */ u(BedDouble, {}), locker: /* @__PURE__ */ u(Shirt, {}), shop: /* @__PURE__ */ u(Store, {}), skate: /* @__PURE__ */ u(Zap, {}), enter: /* @__PURE__ */ u(DoorOpen, {}) };
var css = (n) => "#" + n.toString(16).padStart(6, "0");
var money = (n) => (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString();
var Stars = ({ n, size = 16 }) => /* @__PURE__ */ u("span", { className: ops_default.stars, "aria-label": n + " stars", children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ u(Star, { size, "data-on": n >= i - 0.25, fill: n >= i - 0.25 ? "currentColor" : "none" }, i)) });
function OpsView({ ops, progress, pause }) {
  const c = ops.c, p = ops.panel, way = ops.mode === "site" ? ops.stage?.way : null;
  const aim = /* @__PURE__ */ u("span", { children: [
    /* @__PURE__ */ u("small", { children: ops.where === "hq" ? "Day " + c.day + " \xB7 " + ranks[c.rank].name : c.active ? titleFor(c.active.call) : "" }),
    /* @__PURE__ */ u("b", { children: ops.objective || "Shaffer garage" })
  ] });
  return /* @__PURE__ */ u("div", { className: ops_default.ops, "data-mode": ops.mode, children: [
    ops.mode === "site" && !ops.talk && !ops.card && !p && /* @__PURE__ */ u("header", { className: ops_default.top, children: [
      way ? /* @__PURE__ */ u("button", { className: ops_default.goal, onClick: () => ops.follow(), children: [
        /* @__PURE__ */ u(Navigation2, { fill: "currentColor", style: { transform: "rotate(" + way.turn + "rad)" } }),
        aim,
        /* @__PURE__ */ u("em", { children: ops.stage.going ? "Stop" : "Go" })
      ] }) : /* @__PURE__ */ u("div", { className: ops_default.goal, children: aim }),
      /* @__PURE__ */ u(Clock, { ops }),
      /* @__PURE__ */ u("button", { "aria-label": "Pause", className: ops_default.round, onClick: pause, children: /* @__PURE__ */ u(Pause, { size: 19, fill: "currentColor" }) })
    ] }),
    ops.mode === "site" && !p && !ops.talk && !ops.card && !c.seen.includes("walked") && /* @__PURE__ */ u("div", { className: ops_default.walk, "aria-hidden": "true", children: [
      /* @__PURE__ */ u(Hand, { size: 30, fill: "currentColor" }),
      "Drag to walk, or tap a spot"
    ] }),
    ops.mode === "site" && !p && ops.actions.length > 0 && /* @__PURE__ */ u("div", { className: ops_default.actions, children: ops.actions.map((a, i) => /* @__PURE__ */ u("button", { "data-main": i === 0, onClick: a.run, children: [
      icons[a.icon],
      /* @__PURE__ */ u("span", { children: a.label })
    ] }, a.label)) }),
    ops.mode === "bench" && /* @__PURE__ */ u(BenchHud, { ops, pause }),
    ops.pops.map((q) => /* @__PURE__ */ u("div", { className: ops_default.pop, "data-good": q.good, role: "status", style: { left: q.x * 100 + "%", top: q.y * 100 + "%" }, children: q.text }, q.id)),
    ops.toast && !p && /* @__PURE__ */ u("div", { className: ops_default.toast, role: "status", children: ops.toast }),
    ops.stamp && !p && !ops.talk && !ops.card && /* @__PURE__ */ u("div", { className: ops_default.stamp, "data-good": ops.stamp.good, role: "status", children: [
      /* @__PURE__ */ u("b", { className: "sc-display", children: ops.stamp.text }),
      ops.stamp.sub && /* @__PURE__ */ u("span", { children: ops.stamp.sub })
    ] }, ops.stamp.id),
    ops.talk && /* @__PURE__ */ u(Speech, { ops }),
    ops.card && /* @__PURE__ */ u("button", { ref: (e) => {
      const box = e?.offsetParent;
      if (ops.stage) ops.stage.low = e && box && box.clientHeight > 540 ? 1 - e.offsetTop / box.clientHeight : 0;
    }, className: ops_default.speech + " " + ops_default.card, autoFocus: true, onClick: () => ops.next(), children: [
      /* @__PURE__ */ u("span", { className: ops_default.who, "data-bad": ops.card.bad, children: ops.card.bad ? "Problem" : "Not a problem" }),
      /* @__PURE__ */ u("b", { children: ops.card.title }),
      /* @__PURE__ */ u("p", { children: ops.card.text }),
      ops.card.page && /* @__PURE__ */ u("span", { className: ops_default.learn, children: [
        /* @__PURE__ */ u(BookOpen, { size: 17 }),
        /* @__PURE__ */ u("span", { children: [
          /* @__PURE__ */ u("b", { children: [
            page(ops.card.page).title,
            "."
          ] }),
          " ",
          page(ops.card.page).text
        ] })
      ] }),
      /* @__PURE__ */ u(ChevronRight, { className: ops_default.more })
    ] }, ops.card.title),
    p && /* @__PURE__ */ u("div", { className: ops_default.shade, "data-panel": p, children: p === "newme" ? /* @__PURE__ */ u(Locker, { ops, first: true }) : p === "locker" ? /* @__PURE__ */ u(Locker, { ops }) : p === "phone" ? /* @__PURE__ */ u(PhonePanel, { ops, progress }) : p === "quote" ? /* @__PURE__ */ u(Quote, { ops }) : p === "permit" ? /* @__PURE__ */ u(Permit, { ops }) : p === "inspect" ? /* @__PURE__ */ u(Inspect, { ops }) : p === "report" ? /* @__PURE__ */ u(Report, { ops }) : p === "exam" ? /* @__PURE__ */ u(Exam, { ops }) : p === "shop" ? /* @__PURE__ */ u(Shop, { ops }) : p === "night" ? /* @__PURE__ */ u(Night, { ops }) : p === "loadcalc" && ops.step ? /* @__PURE__ */ u(LoadCalc, { step: ops.step, done: (r) => ops.result(r), sfx: (ok) => ops.sfx(ok ? "good" : "bad") }) : p === "demand" ? /* @__PURE__ */ u(Demand, { done: (r) => ops.result(r), sfx: (ok) => ops.sfx(ok ? "good" : "bad") }) : null }),
    ops.wipe > 0 && /* @__PURE__ */ u("div", { className: ops_default.wipe, style: { opacity: Math.min(1, ops.wipe * 1.6) } })
  ] });
}
function Clock({ ops }) {
  const a = ops.c.active;
  if (!a || a.beat !== "work") return null;
  const t = twistOf(a.call.twist);
  if (!t.rush) return null;
  const left = Math.max(0, Math.ceil(t.rush - a.clock));
  return /* @__PURE__ */ u("div", { className: ops_default.clock, "data-low": left < 40, children: [
    Math.floor(left / 60),
    ":",
    String(left % 60).padStart(2, "0")
  ] });
}
function Speech({ ops }) {
  const t = ops.talk, text = t.line[1], shown = text.slice(0, Math.floor(t.shown));
  return /* @__PURE__ */ u("button", { className: ops_default.speech, autoFocus: true, onClick: () => ops.next(), "aria-label": nameOf(t.line[0]) + ": " + text, children: [
    /* @__PURE__ */ u("span", { className: ops_default.who, children: [
      nameOf(t.line[0]),
      ops.wire && t.line[0] === "jo" && /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ u(Phone, { size: 14, fill: "currentColor" }),
        /* @__PURE__ */ u("span", { className: ops_default.sr, children: "on the phone" })
      ] })
    ] }),
    /* @__PURE__ */ u("p", { children: [
      shown,
      /* @__PURE__ */ u("span", { className: ops_default.ghost, children: text.slice(shown.length) })
    ] }),
    t.shown >= text.length && /* @__PURE__ */ u(ChevronRight, { className: ops_default.more })
  ] });
}
function BenchHud({ ops, pause }) {
  const run = ops.bench?.run, dot = A(null), bar = A(null), foot = A(null), idle = A(0), kind = ops.step?.kind ?? "", teach = !ops.c.seen.includes("did:" + kind);
  y(() => {
    let id = 0, t0 = 0, alive = true;
    idle.current = performance.now() - (teach ? 1900 : 0);
    const loop = (now) => {
      if (!alive) return;
      id = requestAnimationFrame(loop);
      const b = ops.bench, d2 = dot.current;
      if (!b || !d2) return;
      if (b.pointer.down) idle.current = now;
      const cue = now - idle.current > (teach ? 2600 : 6500) && b.run && !b.run.over ? b.run.cue() : null;
      if (!cue || b.pointer.down) {
        d2.style.opacity = "0";
        t0 = now;
        return;
      }
      const path = [cue.from, ...cue.via ?? [], ...cue.to ? [cue.to] : []], k2 = (now - t0) / (cue.via ? 3600 : 1500) % 1, q = Math.max(0, Math.min(path.length - 1.001, k2 * (path.length - 1) * 1.15)), i = Math.floor(Math.min(q, path.length - 1)), f = Math.min(1, q - i), a2 = path[i], z = path[Math.min(path.length - 1, i + 1)], p = b.screen({ x: a2.x + (z.x - a2.x) * f, y: a2.y + (z.y - a2.y) * f });
      d2.style.opacity = path.length > 1 ? String(Math.min(1, k2 * 8, (1 - k2) * 5)) : "1";
      d2.style.left = p.x * 100 + "%";
      d2.style.top = p.y * 100 + "%";
      d2.dataset.hold = String(!!cue.hold);
      d2.dataset.tap = String(path.length === 1);
    };
    id = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(id);
      if (!ops.c.seen.includes("did:" + kind) && kind) ops.set(saw(ops.c, "did:" + kind), true);
    };
  }, [ops, kind]);
  _(() => {
    const b = ops.bench, top = bar.current, low = foot.current, box = top?.offsetParent;
    if (!b || !top || !low || !box) return;
    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight, side = h <= 540 && w > h;
      b.inset = side ? { top: 10, bottom: 10, left: Math.max(top.offsetLeft + top.offsetWidth, low.offsetLeft + low.offsetWidth) + 10, right: 10 } : { top: top.offsetTop + top.offsetHeight + 8, bottom: Math.max(h - low.offsetTop, h - (low.offsetTop + low.offsetHeight) + 70) + 8, left: 0, right: 0 };
    };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(box);
    seen.observe(top);
    return () => seen.disconnect();
  }, [ops, kind]);
  if (!run) return null;
  const [a, n] = run.parts;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u("header", { ref: bar, className: ops_default.benchtop, children: [
      /* @__PURE__ */ u("div", { children: [
        /* @__PURE__ */ u("b", { children: ops.step?.say }),
        /* @__PURE__ */ u("div", { className: ops_default.pips, children: Array.from({ length: Math.min(12, n) }, (_2, i) => /* @__PURE__ */ u("i", { "data-on": i < a * Math.min(12, n) / n }, i)) })
      ] }),
      /* @__PURE__ */ u(Clock, { ops }),
      /* @__PURE__ */ u("button", { "aria-label": "Pause", className: ops_default.round, onClick: pause, children: /* @__PURE__ */ u(Pause, { size: 19, fill: "currentColor" }) })
    ] }),
    /* @__PURE__ */ u("div", { ref: dot, className: ops_default.finger, "aria-hidden": "true", children: /* @__PURE__ */ u(Hand, { size: 34, fill: "currentColor" }) }),
    /* @__PURE__ */ u("footer", { ref: foot, className: ops_default.hint, children: [
      /* @__PURE__ */ u("p", { role: "status", children: run.hint }),
      run.button && /* @__PURE__ */ u("button", { className: ops_default.primary, onClick: () => run.button?.press(), children: run.button.label })
    ] })
  ] });
}
var Head = ({ title, sub, close }) => /* @__PURE__ */ u("div", { className: ops_default.head, children: [
  /* @__PURE__ */ u("div", { children: [
    /* @__PURE__ */ u("h2", { className: "sc-display", children: title }),
    sub && /* @__PURE__ */ u("p", { className: ops_default.muted, children: sub })
  ] }),
  close && /* @__PURE__ */ u("button", { className: ops_default.round, "aria-label": "Close", onClick: close, children: /* @__PURE__ */ u(X, { size: 20 }) })
] });
function Locker({ ops, first = false }) {
  const m = ops.c.me, [tab, setTab] = d(first ? "skin" : "outfit");
  return /* @__PURE__ */ u("div", { className: ops_default.sheet + " " + ops_default.low, role: "dialog", "aria-modal": "true", "aria-label": first ? "Create your electrician" : "Locker", children: [
    /* @__PURE__ */ u(Head, { title: first ? "Who\u2019s showing up?" : "Locker", close: first ? void 0 : () => ops.shut() }),
    /* @__PURE__ */ u("div", { className: ops_default.tabs, children: [...first ? [] : [["outfit", "Outfits"]], ["skin", "Skin"], ["hair", "Hair"], ["color", "Color"], ["face", "Face"]].map(([k2, t]) => /* @__PURE__ */ u("button", { "aria-pressed": tab === k2, onClick: () => setTab(k2), children: t }, k2)) }),
    tab === "outfit" && !first ? /* @__PURE__ */ u("div", { className: ops_default.list, children: outfits.map((o) => {
      const got = ops.c.outfits.includes(o.id);
      return /* @__PURE__ */ u("button", { disabled: !got, "data-on": m.outfit === o.id, onClick: () => ops.style({ outfit: o.id }), children: [
        /* @__PURE__ */ u("span", { children: [
          /* @__PURE__ */ u("b", { children: o.name }),
          /* @__PURE__ */ u("small", { children: got ? m.outfit === o.id ? "Wearing it" : "Tap to wear" : o.how })
        ] }),
        got ? m.outfit === o.id && /* @__PURE__ */ u(Check, {}) : /* @__PURE__ */ u(Lock, { size: 18 })
      ] }, o.id);
    }) }) : /* @__PURE__ */ u("div", { className: ops_default.looks, children: [
      tab === "skin" && /* @__PURE__ */ u(Row, { label: "Skin", children: skins.map((k2, i) => /* @__PURE__ */ u("button", { "aria-label": "Skin tone " + (i + 1), "aria-pressed": m.skin === i, className: ops_default.swatch, style: { background: css(k2) }, onClick: () => ops.style({ skin: i }) }, i)) }),
      tab === "hair" && /* @__PURE__ */ u(Row, { label: "Hairstyle", children: styles.map((k2) => /* @__PURE__ */ u("button", { "aria-pressed": m.style === k2, className: ops_default.chip, onClick: () => ops.style({ style: k2 }), children: { crop: "Short", quiff: "Quiff", curls: "Curls", bun: "Bun", long: "Long", none: "None" }[k2] }, k2)) }),
      tab === "color" && /* @__PURE__ */ u(Row, { label: "Hair color", children: hairs.map((k2, i) => /* @__PURE__ */ u("button", { "aria-label": "Hair color " + (i + 1), "aria-pressed": m.hair === i, className: ops_default.swatch, style: { background: css(k2) }, onClick: () => ops.style({ hair: i }) }, i)) }),
      tab === "face" && /* @__PURE__ */ u(Row, { label: "Face", children: ["none", "beard", "tash", "specs", "shades"].map((k2) => /* @__PURE__ */ u("button", { "aria-pressed": m.face === k2, className: ops_default.chip, onClick: () => ops.style({ face: k2 }), children: { none: "Clean", beard: "Beard", tash: "Mustache", specs: "Glasses", shades: "Shades" }[k2] }, k2)) })
    ] }),
    first && /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.made(), children: [
      "Clock in ",
      /* @__PURE__ */ u(ArrowRight, { size: 20 })
    ] })
  ] });
}
var Row = ({ label, children }) => /* @__PURE__ */ u("div", { className: ops_default.row, role: "group", "aria-label": label, children: [
  /* @__PURE__ */ u("small", { children: label }),
  /* @__PURE__ */ u("div", { children })
] });
function PhonePanel({ ops, progress }) {
  const c = ops.c, [tab, setTab] = d("calls"), next = ranks[Math.min(4, c.rank + 1)], from = ranks[c.rank].hours, pct = c.rank >= 4 ? 100 : Math.min(100, 100 * (c.hours - from) / (next.hours - from));
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "Phone", children: [
    /* @__PURE__ */ u(Head, { title: "Day " + c.day, sub: /* @__PURE__ */ u(k, { children: [
      ranks[c.rank].name,
      " \xB7 ",
      money(c.cash),
      " \xB7 ",
      c.stars.toFixed(1),
      " stars"
    ] }), close: () => ops.shut() }),
    /* @__PURE__ */ u("div", { className: ops_default.hours, children: /* @__PURE__ */ u("i", { style: { width: pct + "%" } }) }),
    /* @__PURE__ */ u("p", { className: ops_default.muted, children: [
      c.hours.toLocaleString(),
      " hours on the job. ",
      examReady(c) ? "You\u2019re ready for the exam. Talk to Jo at the shop." : "Next: " + ranks[c.rank].next
    ] }),
    /* @__PURE__ */ u("div", { className: ops_default.tabs, children: [["calls", "Calls"], ["crew", "Crew"], ["book", "Book"], ["fans", "You"]].map(([k2, t]) => /* @__PURE__ */ u("button", { "aria-pressed": tab === k2, onClick: () => setTab(k2), children: t }, k2)) }),
    tab === "calls" && /* @__PURE__ */ u("div", { className: ops_default.list, children: [
      examReady(c) && !c.active && /* @__PURE__ */ u("button", { className: ops_default.exam, onClick: () => ops.toExam(), children: [
        /* @__PURE__ */ u("span", { children: [
          /* @__PURE__ */ u("b", { children: c.rank ? "C-10 exam day" : "State exam day" }),
          /* @__PURE__ */ u("small", { children: "Jo has your papers at the shop. Go see her before you take a call." })
        ] }),
        /* @__PURE__ */ u(ArrowRight, {})
      ] }),
      c.active ? /* @__PURE__ */ u("div", { className: ops_default.now, children: [
        /* @__PURE__ */ u("b", { children: titleFor(c.active.call) }),
        /* @__PURE__ */ u("small", { children: [
          areaOf(c.active.call),
          " \xB7 in progress"
        ] }),
        !c.active.call.story && /* @__PURE__ */ u("button", { onClick: () => {
          ops.set(drop(c));
          ops.shut();
        }, children: "Pass on this one" })
      ] }) : c.worked ? /* @__PURE__ */ u("p", { children: "You\u2019re done for today. End the day on the shop couch, or from the button below." }) : c.calls.map((x, i) => {
        const j = jobOf(x.job), t = twistOf(x.twist);
        return /* @__PURE__ */ u("button", { onClick: () => ops.take(i), children: [
          /* @__PURE__ */ u("span", { children: [
            /* @__PURE__ */ u("b", { children: titleFor(x) }),
            /* @__PURE__ */ u("small", { children: [
              nameOf(x.client),
              " \xB7 ",
              areaOf(x),
              boss(c) ? " \xB7 " + money(j.wage * (x.story ? 1 : 0.8) * t.pay) : ""
            ] }),
            /* @__PURE__ */ u("em", { children: x.story ? j.teaser : t.name + ". " + t.text })
          ] }),
          x.story ? /* @__PURE__ */ u("span", { className: ops_default.tag, children: "Story" }) : /* @__PURE__ */ u(ChevronRight, {})
        ] }, i);
      }),
      c.worked && !c.active && /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.sleep(), children: [
        /* @__PURE__ */ u(BedDouble, { size: 19 }),
        "End the day"
      ] }),
      c.rank >= 3 && c.crew.length > 0 && !c.sent && /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ u("h3", { children: "Send a helper on a second call" }),
        Object.keys(c.best).filter((id) => id !== "larrys").slice(0, 4).map((id) => /* @__PURE__ */ u("button", { onClick: () => ops.set(send(c, id)), children: [
          /* @__PURE__ */ u("span", { children: [
            /* @__PURE__ */ u("b", { children: jobOf(id).again }),
            /* @__PURE__ */ u("small", { children: "Results at the end of the day" })
          ] }),
          /* @__PURE__ */ u(ChevronRight, {})
        ] }, id))
      ] }),
      c.sent && /* @__PURE__ */ u("p", { className: ops_default.muted, children: [
        "A helper is out on \u201C",
        jobOf(c.sent).again,
        ".\u201D"
      ] })
    ] }),
    tab === "crew" && /* @__PURE__ */ u("div", { className: ops_default.list, children: [
      c.rank < 1 && /* @__PURE__ */ u("p", { children: "You can bring a helper once you\u2019re a journey electrician." }),
      Object.keys(helpers).filter((h) => h !== "larry" || c.crew.includes("larry")).map((h) => {
        const x = helpers[h], on = c.crew.includes(h);
        return /* @__PURE__ */ u("div", { className: ops_default.now, children: [
          /* @__PURE__ */ u("b", { children: x.name }),
          /* @__PURE__ */ u("small", { children: x.line }),
          /* @__PURE__ */ u("em", { children: x.perk }),
          on ? h !== "larry" && /* @__PURE__ */ u("button", { onClick: () => ops.set(letGo(c, h)), children: [
            "Let ",
            x.name,
            " go"
          ] }) : /* @__PURE__ */ u("button", { className: ops_default.primary, disabled: !canHire(c, h), onClick: () => ops.set(hire(c, h)), children: canHire(c, h) ? "Hire " + x.name : c.rank < 1 ? "Locked" : "No free desk" })
        ] }, h);
      }),
      c.rank >= 3 && /* @__PURE__ */ u("p", { className: ops_default.muted, children: "Payroll goes out every fifth day." })
    ] }),
    tab === "book" && /* @__PURE__ */ u("div", { className: ops_default.pages, children: [
      /* @__PURE__ */ u("p", { className: ops_default.muted, children: [
        c.known.length,
        " of ",
        pages.length,
        " pages. They come back on the exams."
      ] }),
      pages.map((q) => c.known.includes(q.id) ? /* @__PURE__ */ u("details", { children: [
        /* @__PURE__ */ u("summary", { children: q.title }),
        /* @__PURE__ */ u("p", { children: q.text })
      ] }, q.id) : /* @__PURE__ */ u("div", { className: ops_default.locked, children: [
        /* @__PURE__ */ u(Lock, { size: 14 }),
        "Learn this on a job"
      ] }, q.id)),
      /* @__PURE__ */ u("p", { className: ops_default.fine, children: "A game, simplified. Real electrical work takes a license, a permit and local code." })
    ] }),
    tab === "fans" && /* @__PURE__ */ u("div", { className: ops_default.pages, children: [
      /* @__PURE__ */ u("p", { className: ops_default.big, children: [
        Math.round(100 * progress.reduce((n, [, a, b]) => n + a / b, 0) / progress.length),
        " percent legend"
      ] }),
      progress.map(([name, a, b]) => /* @__PURE__ */ u("div", { className: ops_default.bar, children: [
        /* @__PURE__ */ u("span", { children: name }),
        /* @__PURE__ */ u("b", { children: [
          a,
          " of ",
          b
        ] }),
        /* @__PURE__ */ u("i", { children: /* @__PURE__ */ u("em", { style: { width: 100 * a / b + "%" } }) })
      ] }, name)),
      c.rank >= 4 && /* @__PURE__ */ u("button", { className: ops_default.again, onClick: () => ops.replay(), children: [
        /* @__PURE__ */ u(Star, { size: 18 }),
        "Watch the ending again"
      ] }),
      /* @__PURE__ */ u("h3", { children: "Found in walls and attics" }),
      c.loot.length ? /* @__PURE__ */ u("ul", { className: ops_default.finds, children: c.loot.map((id) => lootOf(id)).map((x) => x && /* @__PURE__ */ u("li", { children: [
        /* @__PURE__ */ u("b", { children: x.name }),
        /* @__PURE__ */ u("span", { children: x.text })
      ] }, x.id)) }) : /* @__PURE__ */ u("p", { children: "Nothing yet. Fish a wall or cross an attic and keep your eyes open." }),
      /* @__PURE__ */ u("h3", { children: "Reviews" }),
      c.reviews.length ? c.reviews.map((r, i) => /* @__PURE__ */ u("blockquote", { children: [
        /* @__PURE__ */ u(Stars, { n: r.stars }),
        /* @__PURE__ */ u("p", { children: r.text }),
        /* @__PURE__ */ u("small", { children: [
          nameOf(r.who),
          ", day ",
          r.day
        ] })
      ] }, i)) : /* @__PURE__ */ u("p", { children: "No reviews yet. Go earn one." })
    ] })
  ] });
}
function Quote({ ops }) {
  const c = ops.c, a = c.active, j = jobOf(a.call.job), k2 = costs(c, j), [price, setPrice] = d(() => Math.round(k2.total * 1.35 / 10) * 10);
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "Estimate", children: [
    /* @__PURE__ */ u(Head, { title: "Estimate", sub: titleFor(a.call) + " \xB7 " + nameOf(a.call.client) }),
    /* @__PURE__ */ u("table", { className: ops_default.sum, children: /* @__PURE__ */ u("tbody", { children: [
      /* @__PURE__ */ u("tr", { children: [
        /* @__PURE__ */ u("td", { children: "Materials" }),
        /* @__PURE__ */ u("td", { children: money(k2.parts) })
      ] }),
      k2.permit > 0 && /* @__PURE__ */ u("tr", { children: [
        /* @__PURE__ */ u("td", { children: "Permit" }),
        /* @__PURE__ */ u("td", { children: money(k2.permit) })
      ] }),
      /* @__PURE__ */ u("tr", { children: [
        /* @__PURE__ */ u("td", { children: [
          "Labor, ",
          j.labor,
          " hours"
        ] }),
        /* @__PURE__ */ u("td", { children: money(k2.labor) })
      ] }),
      /* @__PURE__ */ u("tr", { children: [
        /* @__PURE__ */ u("th", { children: "What it costs you" }),
        /* @__PURE__ */ u("th", { children: money(k2.total) })
      ] })
    ] }) }),
    /* @__PURE__ */ u("label", { className: ops_default.price, children: [
      "Your price",
      /* @__PURE__ */ u("b", { children: money(price) }),
      /* @__PURE__ */ u("input", { type: "range", min: Math.round(k2.total * 0.9 / 10) * 10, max: Math.round(j.budget * 1.5 / 10) * 10, step: 10, value: price, onChange: (e) => {
        setPrice(+e.target.value);
        ops.verdict = "";
      } })
    ] }),
    /* @__PURE__ */ u("p", { className: ops_default.muted, children: [
      price > k2.total ? "You keep " + money(price - k2.total) + ", about " + Math.round(100 * (price - k2.total) / price) + " percent." : "You\u2019d lose " + money(k2.total - price) + ".",
      " Down payment: ",
      money(cap(price)),
      ". In California that\u2019s 10 percent or $1,000, whichever is less."
    ] }),
    /* @__PURE__ */ u("p", { className: ops_default.status, role: "status", children: ops.verdict }),
    /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.price(price), children: "Send it" })
  ] });
}
function Permit({ ops }) {
  const j = ops.job;
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "Permit", children: [
    /* @__PURE__ */ u(Head, { title: "Pull the permit", sub: money(j.permit) + " to the city" }),
    /* @__PURE__ */ u("p", { children: page("permit").text }),
    /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.permit(), children: "Pull the permit" }),
    /* @__PURE__ */ u("button", { className: ops_default.wide, onClick: () => ops.pop("\u201CLarry never pulls permits.\u201D Exactly.", false, 0.5, 0.3), children: "What if we skipped it?" })
  ] });
}
function Inspect({ ops }) {
  const [list] = d(() => inspection(ops.c)), [n, setN] = d(0);
  y(() => {
    if (n >= list.length) return;
    const t = setTimeout(() => {
      ops.sfx(list[n].ok ? "tick" : "bad");
      setN(n + 1);
    }, 620);
    return () => clearTimeout(t);
  }, [n, list, ops]);
  return /* @__PURE__ */ u("div", { className: ops_default.sheet + " " + ops_default.low, role: "dialog", "aria-modal": "true", "aria-label": "Inspection", children: [
    /* @__PURE__ */ u(Head, { title: "Inspection", sub: "Inspector Pell is looking. Loudly." }),
    /* @__PURE__ */ u("ul", { className: ops_default.checks, children: list.slice(0, n).map((x, i) => /* @__PURE__ */ u("li", { "data-ok": x.ok, children: [
      x.ok ? /* @__PURE__ */ u(Check, { size: 18 }) : /* @__PURE__ */ u(X, { size: 18 }),
      x.text
    ] }, i)) }),
    n >= list.length && /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.passed(), children: list.every((x) => x.ok) ? "Get the signature" : "Fix it and sign off" })
  ] });
}
function Report({ ops }) {
  const b = ops.bill, fresh = [...new Set(ops.learned)];
  return /* @__PURE__ */ u("div", { className: ops_default.sheet + " " + ops_default.low, role: "dialog", "aria-modal": "true", "aria-label": "Job complete", children: [
    /* @__PURE__ */ u("div", { className: ops_default.grade, children: /* @__PURE__ */ u(Stars, { n: b.stars, size: 34 }) }),
    /* @__PURE__ */ u("blockquote", { children: [
      /* @__PURE__ */ u("p", { children: [
        "\u201C",
        b.review,
        "\u201D"
      ] }),
      /* @__PURE__ */ u("small", { children: nameOf(b.who) })
    ] }),
    /* @__PURE__ */ u("table", { className: ops_default.sum, children: /* @__PURE__ */ u("tbody", { children: [
      b.lines.map(([k2, v], i) => /* @__PURE__ */ u("tr", { children: [
        /* @__PURE__ */ u("td", { children: k2 }),
        /* @__PURE__ */ u("td", { children: money(v) })
      ] }, i)),
      /* @__PURE__ */ u("tr", { children: [
        /* @__PURE__ */ u("th", { children: "You take home" }),
        /* @__PURE__ */ u("th", { children: money(b.total) })
      ] })
    ] }) }),
    /* @__PURE__ */ u("p", { className: ops_default.muted, children: [
      "+",
      b.hours.toLocaleString(),
      " hours toward your license",
      b.unlocked.length ? ". New outfit in your locker." : "."
    ] }),
    fresh.length > 0 && /* @__PURE__ */ u("details", { className: ops_default.fresh, children: [
      /* @__PURE__ */ u("summary", { children: [
        /* @__PURE__ */ u(BookOpen, { size: 18 }),
        fresh.length === 1 ? "1 new code book page" : fresh.length + " new code book pages",
        /* @__PURE__ */ u(ChevronRight, { size: 18 })
      ] }),
      /* @__PURE__ */ u("p", { children: [
        fresh.map((id) => page(id).title).join(". "),
        ". Read them in your phone."
      ] })
    ] }),
    /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.collected(), children: [
      b.promoted ? "Jo wants a word" : "Nice work",
      " ",
      /* @__PURE__ */ u(ArrowRight, { size: 19 })
    ] })
  ] });
}
function Exam({ ops }) {
  const q = ops.c.quiz, [pick, setPick] = d(null), id = q?.ids[q.at];
  if (!q || !id) return null;
  const p = page(id), list = answers(id);
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": q.title, children: [
    /* @__PURE__ */ u(Head, { title: q.title, sub: q.pop ? "Get it right for $25 and 150 hours." : "Question " + (q.at + 1) + " of " + q.ids.length + ". " + q.need + " right to pass." }),
    /* @__PURE__ */ u("p", { className: ops_default.ask, children: p.ask }),
    /* @__PURE__ */ u("div", { className: ops_default.list, children: list.map((a, i) => /* @__PURE__ */ u("button", { disabled: pick !== null, "data-pick": pick === null ? void 0 : a.right ? "yes" : pick === i ? "no" : void 0, onClick: () => {
      setPick(i);
      ops.sfx(a.right ? "good" : "bad");
    }, children: [
      /* @__PURE__ */ u("span", { children: a.text }),
      pick !== null && a.right && /* @__PURE__ */ u(Check, {})
    ] }, a.text)) }),
    pick !== null && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("p", { className: ops_default.learn, children: [
        /* @__PURE__ */ u(BookOpen, { size: 17 }),
        /* @__PURE__ */ u("span", { children: p.text })
      ] }),
      /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => {
        const ok = list[pick].right;
        setPick(null);
        ops.answer(ok);
      }, children: "Next" })
    ] })
  ] }, id);
}
function Shop({ ops }) {
  const c = ops.c;
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "Upgrades", children: [
    /* @__PURE__ */ u(Head, { title: "Upgrades", sub: "You have " + money(c.cash) + ". They show up in the shop.", close: () => ops.shut() }),
    /* @__PURE__ */ u("div", { className: ops_default.list, children: upgrades.map((u2) => {
      const got = has(c, u2.id), locked = c.rank < u2.rank;
      return /* @__PURE__ */ u("button", { disabled: got || locked || c.cash < u2.cost, onClick: () => {
        ops.set(buy(c, u2.id));
        ops.sfx("coin");
        ops.hq();
        ops.panel = "shop";
        ops.change();
      }, children: [
        /* @__PURE__ */ u("span", { children: [
          /* @__PURE__ */ u("b", { children: u2.name }),
          /* @__PURE__ */ u("small", { children: u2.text })
        ] }),
        /* @__PURE__ */ u("strong", { children: got ? /* @__PURE__ */ u(Check, {}) : locked ? ranks[u2.rank].name.split(" ")[0] : money(u2.cost) })
      ] }, u2.id);
    }) })
  ] });
}
function Night({ ops }) {
  const n = ops.night, c = ops.c;
  return /* @__PURE__ */ u("div", { className: ops_default.sheet, role: "dialog", "aria-modal": "true", "aria-label": "End of the day", children: [
    /* @__PURE__ */ u(Head, { title: "Good night, day " + (n.day - 1), sub: ranks[c.rank].name + " \xB7 " + c.hours.toLocaleString() + " hours \xB7 " + money(c.cash) }),
    n.notes.length > 0 && /* @__PURE__ */ u("ul", { className: ops_default.checks, children: n.notes.map((x, i) => /* @__PURE__ */ u("li", { "data-ok": "true", children: [
      /* @__PURE__ */ u(Check, { size: 18 }),
      x
    ] }, i)) }),
    /* @__PURE__ */ u("p", { children: [
      c.calls.length === 1 ? "One call" : c.calls.length + " calls",
      " on the board for tomorrow.",
      examReady(c) ? " And Jo has exam papers with your name on them." : ""
    ] }),
    /* @__PURE__ */ u("button", { className: ops_default.primary + " " + ops_default.wide, onClick: () => ops.wake(), children: [
      "Start day ",
      c.day,
      " ",
      /* @__PURE__ */ u(ArrowRight, { size: 19 })
    ] })
  ] });
}
export {
  OpsView,
  Stars
};
