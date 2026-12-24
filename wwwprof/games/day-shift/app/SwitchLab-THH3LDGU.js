"use client";
import {
  A,
  ArrowRight,
  CircleQuestionMark,
  Star,
  X,
  d,
  g,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/switchLogic.ts
var lamps = "ABCDEFGH";
function layoutSwitch(seed, stage) {
  let n = (Math.imul(seed, 2654435761) ^ Math.imul(stage + 1, 2654435769)) >>> 0;
  function pick(count) {
    n = Math.imul(1664525, n) + 1013904223 >>> 0;
    return Math.floor(n * count / 4294967296);
  }
  const gap = { fault: "gap", index: pick(4), extra: 0 };
  const drag = { fault: "drag", index: pick(4), extra: stage === 1 ? 2 : 8 };
  const clear = { fault: "clear", index: -1, extra: 0 };
  if (stage === 0) return [gap];
  const rows = stage === 1 ? [drag, clear] : [drag, gap];
  return pick(2) ? rows : rows.reverse();
}
var empty = (seed) => ({ seed, stage: 0, seen: 0, fixed: 0, ruledOut: 0, hint: false, stars: 0, log: "" });
var has = (mask, index) => !!(mask & 1 << index);
function inspectSwitch(state) {
  const { stage, seen, fixed, ruledOut, hint } = state;
  const rows = layoutSwitch(state.seed, stage).map((branch, row) => {
    const repaired = has(fixed, row);
    const fault = repaired ? "clear" : branch.fault;
    const extra = fault === "drag" ? branch.extra : 0;
    const lampVolts = fault === "gap" ? 0 : 12 / (4 + extra);
    const volts = [0];
    for (let i = 0; i < 4; i++) {
      const extraDrop = i !== branch.index ? 0 : fault === "gap" ? 12 : lampVolts * extra;
      volts.push(volts[i] + lampVolts + extraDrop);
    }
    const posts = volts.map((v, i) => i === 0 || i === 4 || repaired || has(seen, row * 3 + i - 1) ? v : null);
    const drops = volts.slice(1).map((v, i) => posts[i] === null || posts[i + 1] === null ? null : v - volts[i]);
    return { fault, repaired, posts, drops, lampVolts, index: branch.index };
  });
  const probes = Array.from({ length: 6 }, (_, i) => has(seen, i)).filter(Boolean).length;
  const par = stage === 2 ? 4 : 2;
  const done = rows.every((row) => row.fault === "clear");
  const perfect = probes <= par && !hint && !ruledOut;
  return { rows, probes, par, done, perfect, stars: state.stars + Number(done && perfect) };
}
var switchSolved = (state) => state.stage === 2 && inspectSwitch(state).done;
function moveSwitch(state, action) {
  const { rows, done, stars } = inspectSwitch(state);
  if (done) {
    if (action.kind !== "next" || state.stage === 2) return state;
    return { ...empty(state.seed), stage: state.stage + 1, stars, log: state.log + ">" };
  }
  if (action.kind === "hint") return state.hint ? state : { ...state, hint: true, log: state.log + "?" };
  if (!("index" in action) || !Number.isInteger(action.index) || action.index < 0) return state;
  const { index } = action;
  if (action.kind === "probe") {
    const row2 = rows[Math.floor(index / 3)];
    if (!row2 || row2.posts[index % 3 + 1] !== null) return state;
    return { ...state, seen: state.seen | 1 << index, log: state.log + (index + 1) };
  }
  const r = Math.floor(index / 4), row = rows[r];
  if (!row || row.repaired || row.drops[index % 4] === null || has(state.ruledOut, index)) return state;
  const log = state.log + lamps[index];
  return row.index === index % 4 ? { ...state, fixed: state.fixed | 1 << r, log } : { ...state, ruledOut: state.ruledOut | 1 << index, log };
}
function restoreSwitch(seed, initial) {
  const fresh = empty(seed);
  if (!initial || initial.length > 512) return fresh;
  try {
    const saved = JSON.parse(initial);
    if (saved.seed !== seed || typeof saved.log !== "string" || saved.log.length > 47) return fresh;
    let state = fresh;
    for (const token of saved.log) {
      const next = moveSwitch(state, token === ">" ? { kind: "next" } : token === "?" ? { kind: "hint" } : /^[1-6]$/.test(token) ? { kind: "probe", index: Number(token) - 1 } : { kind: "lamp", index: lamps.indexOf(token) });
      if (next === state) return fresh;
      state = next;
    }
    return state;
  } catch {
    return fresh;
  }
}

// app/games/day-shift/switchLab.module.css
var switchLab_default = { "lab": "switchLab-lab", "panel": "switchLab-panel", "top": "switchLab-top", "actions": "switchLab-actions", "strip": "switchLab-strip", "board": "switchLab-board", "sky": "switchLab-sky", "beam": "switchLab-beam", "pop": "switchLab-pop", "strings": "switchLab-strings", "row": "switchLab-row", "bulbs": "switchLab-bulbs", "posts": "switchLab-posts", "info": "switchLab-info", "clue": "switchLab-clue", "keys": "switchLab-keys" };

// app/games/day-shift/SwitchLab.tsx
var [ink, paper, edge, blue, mint, gold, hot] = ["ink", "white", "edge", "blue", "mint", "gold", "hot"].map((c) => "var(--arc-" + c + ")");
var describe = (v) => v === 3 ? "bright" : v ? "dim" : "dark";
function CityHall({ rows, done }) {
  const sky = g(), glow = g();
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 420 104", className: switchLab_default.sky, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("defs", { children: [
      /* @__PURE__ */ u("linearGradient", { id: sky, x2: "0", y2: "1", children: [
        /* @__PURE__ */ u("stop", { stopColor: ink }),
        /* @__PURE__ */ u("stop", { offset: ".76", stopColor: blue, stopOpacity: ".46" }),
        /* @__PURE__ */ u("stop", { offset: "1", stopColor: hot, stopOpacity: ".7" })
      ] }),
      /* @__PURE__ */ u("radialGradient", { id: glow, children: [
        /* @__PURE__ */ u("stop", { stopColor: gold }),
        /* @__PURE__ */ u("stop", { offset: "1", stopColor: gold, stopOpacity: "0" })
      ] })
    ] }),
    /* @__PURE__ */ u("path", { fill: "url(#" + sky + ")", d: "M0 0H420V104H0z" }),
    Array.from({ length: 37 }, (_, i) => /* @__PURE__ */ u("circle", { cx: i * 97 % 420, cy: i * 13 % 58, r: i % 4 ? 0.8 : 1.4, fill: paper }, i)),
    /* @__PURE__ */ u("path", { fill: paper, d: "M316 12a16 16 0 1 0 18 21 15 15 0 0 1-18-21" }),
    /* @__PURE__ */ u("path", { fill: edge, d: "M0 54 47 72 96 49 118 56 151 43 225 69 307 59 360 44 420 62V104H0" }),
    Array.from({ length: 21 }, (_, i) => /* @__PURE__ */ u("g", { transform: "translate(" + i * 20 + " " + (49 + i * 17 % 38) + ")", children: [
      /* @__PURE__ */ u("path", { d: "M0 60V6h4V0h11v6h6v54", fill: ink }),
      /* @__PURE__ */ u("path", { d: "M4 12h4m3 0h4M4 19h4m3 0h4M4 26h4m3 0h4", stroke: i % 3 ? blue : gold, opacity: ".5", strokeWidth: "3" })
    ] }, i)),
    [0, 1].map((i) => {
      const v = rows[i % rows.length].lampVolts;
      return /* @__PURE__ */ u("g", { transform: i ? "translate(420) scale(-1 1)" : void 0, children: [
        /* @__PURE__ */ u("path", { d: "M30 104Q47 65 42 35Q50 72 39 104M43 39Q21 37 18 52Q19 35 38 33Q22 22 12 32Q19 17 40 28Q33 13 21 13Q41 7 45 28Q55 8 69 17Q53 20 50 30Q70 23 76 40Q62 30 49 36Q60 44 59 56Q54 43 43 39", fill: ink }),
        v > 0 && /* @__PURE__ */ u("g", { opacity: (v / 3) ** 2, children: [
          /* @__PURE__ */ u("path", { d: "M148 98 63 0H122L153 98Z", fill: mint, opacity: ".34", className: switchLab_default.beam }),
          /* @__PURE__ */ u("circle", { cx: "172", cy: "88", r: "74", fill: "url(#" + glow + ")", opacity: ".7" })
        ] }),
        /* @__PURE__ */ u("path", { d: "M123 103V87H138V76H166V66H184V45H189V30H186V25H192L210 9 211 104Z", fill: v === 3 ? paper : edge, stroke: ink, strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M173 78h33m-76 11h75m-18-42h20m-16-18h19", stroke: ink, strokeWidth: "3" }),
        /* @__PURE__ */ u("path", { d: "M197 33v9m6-9v9m-11 10v21m6-21v21m6-21v21", stroke: v === 3 ? ink : blue, strokeWidth: "3", opacity: ".68" }),
        [0, 1, 2, 3, 4, 5, 6].map((j) => /* @__PURE__ */ u("rect", { x: 140 + 10 * j, y: "93", width: "6", height: "10", rx: "2", fill: v === 3 ? gold : ink }, j)),
        done && /* @__PURE__ */ u("g", { transform: "translate(103 32)", stroke: i ? mint : gold, strokeWidth: "2.6", strokeLinecap: "round", children: /* @__PURE__ */ u("g", { className: switchLab_default.pop, children: Array.from({ length: 12 }, (_, j) => /* @__PURE__ */ u("path", { transform: "rotate(" + 30 * j + ")", d: "M0-9v-9m0-5v-1" }, j)) }) })
      ] }, i);
    }),
    /* @__PURE__ */ u("path", { d: "M210 4V9M199 101V83H221V101", stroke: gold, strokeWidth: "3", fill: ink })
  ] });
}
var titles = ["One dark string", "A dim branch", "Double trouble"];
function goal(stage, done) {
  if (done) return [
    "One gap stopped current through all four series lamps. Now each shares 3 V.",
    "Parallel rows get 12 V each. Extra resistance cut current in just the dim row.",
    "Showtime! Both rows shine. Each splits its own 12 V four ways."
  ][stage];
  return [
    "Tap ? to reveal volts. Tap the letter between 0 V and 12 V to close the gap.",
    "Extra resistance dims one row. Tap ? and find the letter with a 6 V jump.",
    "Fix both rows. Find a 12 V jump in the dark row and a 9 V jump in the dim one."
  ][stage];
}
function clue(state, { rows, done, stars, perfect }) {
  if (done) return (perfect ? "\u2605 On par! " : "Case closed! ") + stars + " / 3 stars earned.";
  const last = state.log.slice(-1);
  const index = lamps.indexOf(last);
  if (last && index >= 0) {
    const row2 = rows[Math.floor(index / 4)];
    if (row2.repaired) return last + " is back on! The other row has its own path.";
    return last + " spans " + row2.drops[index % 4] + " V. " + (row2.fault === "clear" ? "This row is bright. Try the dim row." : "Look for a bigger jump.");
  }
  const which = /^[1-6]$/.test(last) ? Number(last) - 1 : -1;
  const r = which >= 0 ? Math.floor(which / 3) : rows.findIndex((row2) => row2.fault !== "clear");
  const row = rows[r], prefix = which >= 0 ? "Probe " + last + " reads " + row.posts[which % 3 + 1] + " V. " : "";
  if (row.fault === "clear") return prefix + "Each bright section takes 3 V. Try the dim row.";
  const jump = row.fault === "gap" ? 12 : state.stage === 1 ? 6 : 9;
  if (!state.hint && which < 0) return [
    "Start in the middle. Earn a star in two probes with no hints or misses.",
    "The bright row shares 12 V equally. Look for the bigger step on the dim row.",
    "Tap ? to measure from the left rail. Fix either row first."
  ][state.stage];
  const match = row.drops.indexOf(jump);
  if (match >= 0) return prefix + (state.hint || state.stage === 0 ? row.posts[match + 1] + " \u2212 " + row.posts[match] + " = " + jump + " V. Tap " + lamps[r * 4 + match] + "." : "Which letter spans " + jump + " V? Tap it to fix the row.");
  let low = 0;
  row.posts.forEach((v, i) => {
    if (v !== null && v < jump) low = i;
  });
  const high = row.posts.findIndex((v) => v !== null && v >= jump);
  return prefix + (state.hint ? "Try probe " + (r * 3 + Math.floor((low + high) / 2)) + " next." : "Search " + lamps[r * 4 + low] + "\u2013" + lamps[r * 4 + high - 1] + " for the " + jump + " V jump.");
}
function SwitchLab(props) {
  return /* @__PURE__ */ u(Show, { ...props }, props.seed);
}
function Show({ seed, initial, onChange, onWin, onExit, onFeedback }) {
  const [state, set] = d(() => restoreSwitch(seed, initial));
  const [notice, say] = d(""), [warning, warn] = d(false);
  const ref = A(state), host = A(null), advance = A(null);
  const sent = A(false), title = g(), instructions = g();
  const view = inspectSwitch(state), { rows, probes, par, done, perfect } = view;
  const { stage } = state, solved = switchSolved(state);
  y(() => {
    if (done) advance.current?.focus();
    else host.current?.focus({ preventScroll: true });
  }, [stage, done]);
  function edit(move) {
    const previous = ref.current, next = moveSwitch(previous, move);
    if (previous === next) {
      if (move.kind === "lamp" && !done) {
        const i = move.index, row = rows[Math.floor(i / 4)];
        if (row && !row.repaired && row.drops[i % 4] === null) {
          say("Check both posts under " + lamps[i] + " first. Tap the ? marks.");
          onFeedback?.("chip");
        }
      }
      return;
    }
    if (move.kind === "lamp") host.current?.focus({ preventScroll: true });
    ref.current = next;
    set(next);
    say("");
    try {
      onChange(JSON.stringify(next), switchSolved(next));
      warn(false);
    } catch {
      warn(true);
    }
    onFeedback?.(inspectSwitch(next).done ? "perfect" : move.kind === "lamp" ? next.fixed !== previous.fixed ? "light" : "miss" : "chip");
  }
  function proceed() {
    if (!solved) edit({ kind: "next" });
    else if (!sent.current) {
      sent.current = true;
      onWin();
    }
  }
  function keys(e) {
    e.stopPropagation();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      onExit();
      return;
    }
    if (e.key === "Tab") {
      const items = e.currentTarget.querySelectorAll("button:not(:disabled)");
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (e.target === first || e.target === host.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && e.target === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (done || e.repeat) return;
    if (/^[1-6]$/.test(e.key)) edit({ kind: "probe", index: Number(e.key) - 1 });
    else if (/^[A-H]$/i.test(e.key)) edit({ kind: "lamp", index: lamps.indexOf(e.key.toUpperCase()) });
    else if (e.key === "?") edit({ kind: "hint" });
    else return;
    e.preventDefault();
  }
  return /* @__PURE__ */ u(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": title,
      "aria-describedby": instructions,
      ref: host,
      tabIndex: -1,
      className: switchLab_default.lab,
      "data-switch-stage": stage,
      onKeyDown: keys,
      onKeyUp: (e) => e.stopPropagation(),
      onPointerDown: (e) => e.stopPropagation(),
      children: /* @__PURE__ */ u("div", { className: switchLab_default.panel, children: [
        /* @__PURE__ */ u("div", { className: switchLab_default.top, children: [
          /* @__PURE__ */ u("div", { children: [
            /* @__PURE__ */ u("span", { children: [
              "City Hall \xB7 ",
              stage + 1,
              " / 3"
            ] }),
            /* @__PURE__ */ u("h2", { id: title, className: "sc-display", children: "Blackout Detective" })
          ] }),
          /* @__PURE__ */ u("button", { type: "button", "aria-label": "Exit Blackout Detective", onClick: onExit, children: /* @__PURE__ */ u(X, { size: 20 }) })
        ] }),
        /* @__PURE__ */ u("div", { className: switchLab_default.board, children: [
          /* @__PURE__ */ u(CityHall, { ...view }),
          /* @__PURE__ */ u("div", { className: switchLab_default.strip, children: [
            /* @__PURE__ */ u("b", { children: "12 V DC \xB7 model" }),
            /* @__PURE__ */ u("span", { children: rows.length === 1 ? "Series" : "Parallel rows" })
          ] }),
          /* @__PURE__ */ u("div", { className: switchLab_default.strings, children: rows.map(({ posts, drops, lampVolts, repaired }, r) => /* @__PURE__ */ u(
            "div",
            {
              className: switchLab_default.row,
              "data-level": describe(lampVolts),
              role: "group",
              "aria-label": (r ? "Bottom" : "Top") + " row, " + describe(lampVolts),
              children: [
                /* @__PURE__ */ u("div", { className: switchLab_default.bulbs, children: drops.map((drop, i) => {
                  const index = r * 4 + i, letter = lamps[index], wrong = !!(state.ruledOut & 1 << index);
                  return /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      "data-switch-lamp": letter,
                      "data-known": drop !== null,
                      "aria-label": "Section " + letter + ", " + describe(lampVolts) + (drop !== null ? ", " + drop + " volt drop" : "") + (wrong ? ", ruled out" : ""),
                      "aria-keyshortcuts": letter,
                      disabled: done || repaired || wrong,
                      onClick: () => edit({ kind: "lamp", index }),
                      children: /* @__PURE__ */ u("span", { children: wrong ? "\xD7" : letter })
                    },
                    i
                  );
                }) }),
                /* @__PURE__ */ u("div", { className: switchLab_default.posts, children: posts.map((v, i) => {
                  const n = r * 3 + i;
                  return i === 0 || i === 4 ? /* @__PURE__ */ u("span", { children: [
                    v,
                    " V"
                  ] }, i) : /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      "data-switch-probe": n,
                      "aria-keyshortcuts": String(n),
                      "aria-label": "Probe " + n + " between " + lamps[r * 4 + i - 1] + " and " + lamps[r * 4 + i] + (v === null ? "" : ", " + v + " volts"),
                      disabled: done || repaired,
                      "aria-disabled": v !== null,
                      "data-active": state.log.endsWith(String(n)),
                      onClick: () => v === null && edit({ kind: "probe", index: n - 1 }),
                      children: v === null ? /* @__PURE__ */ u(k, { children: [
                        /* @__PURE__ */ u("small", { children: n }),
                        "?"
                      ] }) : v + " V"
                    },
                    i
                  );
                }) })
              ]
            },
            r
          )) })
        ] }),
        /* @__PURE__ */ u("div", { className: switchLab_default.info, children: [
          /* @__PURE__ */ u("strong", { children: done ? "Lights on!" : titles[stage] }),
          /* @__PURE__ */ u("p", { id: instructions, children: goal(stage, done) }),
          /* @__PURE__ */ u("div", { role: "status", className: switchLab_default.clue, children: notice || clue(state, view) }),
          /* @__PURE__ */ u("div", { className: switchLab_default.actions, children: [
            /* @__PURE__ */ u("span", { title: "Earn a star at par without a hint or wrong fix", children: [
              /* @__PURE__ */ u(Star, { size: 17, fill: perfect ? "currentColor" : "none" }),
              " ",
              probes,
              " ",
              probes === 1 ? "probe" : "probes",
              " \xB7 par ",
              par
            ] }),
            done ? /* @__PURE__ */ u("button", { type: "button", ref: advance, onClick: proceed, "data-switch-next": "", children: [
              solved ? "Continue" : "Next case",
              /* @__PURE__ */ u(ArrowRight, { size: 16 })
            ] }) : /* @__PURE__ */ u("button", { type: "button", "aria-disabled": state.hint, onClick: () => edit({ kind: "hint" }), children: [
              /* @__PURE__ */ u(CircleQuestionMark, { size: 16 }),
              state.hint ? "Hint on" : "Hint"
            ] })
          ] }),
          warning && /* @__PURE__ */ u("p", { role: "alert", children: "Couldn\u2019t save. You can keep playing." }),
          /* @__PURE__ */ u("small", { className: switchLab_default.keys, children: "Number keys to probe \xB7 Letter keys to fix" })
        ] })
      ] })
    }
  );
}
export {
  SwitchLab as default
};
