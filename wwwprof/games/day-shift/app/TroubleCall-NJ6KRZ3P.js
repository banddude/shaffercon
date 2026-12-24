"use client";
import {
  A,
  ArrowRight,
  Check,
  CircleQuestionMark,
  Wrench,
  X,
  d,
  g,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/troubleLogic.ts
var systems = ["Door chime", "Twin beacons", "Roller drive"];
var letters = "ABCDEF";
var channels = [[0, 1, 2, 5, 4, 3]];
var split = [[0, 1, 2], [3, 4, 5]];
var buses = (stage) => stage === 1 ? split : channels;
var contactPattern = (code) => Array.from({ length: 6 }, (_, i) => !!(code & 1 << i));
var sockets = [7, 11, 13, 14, 21, 22, 25, 26, 28, 35, 37, 38, 41, 42, 44, 49, 50, 52, 56];
var has = (mask, i) => (mask & 1 << i) !== 0;
var fresh = (seed) => ({ seed, stage: 0, fixed: 0, seen: 0, selected: -1, probes: 0, misses: 0, hints: 0, hint: false, wrong: -1 });
function configuration(seed, stage) {
  let n = (seed ^ Math.imul(stage + 73, 2654435761)) >>> 0;
  function pick(limit) {
    n = Math.imul(n, 1664525) + 1013904223 >>> 0;
    return Math.floor(n / 4294967296 * limit);
  }
  const faulty = stage === 2 ? [channels[0][pick(3)], channels[0][3 + pick(3)]] : [pick(6)];
  const available = sockets.slice();
  const parts = Array.from({ length: 6 }, () => available.splice(pick(available.length), 1)[0]);
  const spares = parts.map((code) => {
    const choices = available.slice();
    const tray = [choices.splice(pick(choices.length), 1)[0], choices.splice(pick(choices.length), 1)[0]];
    tray.splice(pick(3), 0, code);
    return tray;
  });
  return { faulty, parts, spares };
}
function inspect(state) {
  const { stage, seed, fixed, selected, seen } = state;
  const { parts, faulty, spares } = configuration(seed, stage);
  const readings = Array.from({ length: 6 }, (_, i) => ({ input: 3, output: 3, known: has(seen, i), repaired: has(fixed, i) }));
  let target = -1;
  const outputs = buses(stage).map((bus) => {
    let pulses = 3;
    for (const i of bus) {
      readings[i].input = pulses;
      if (faulty.includes(i) && !has(fixed, i)) {
        if (target === -1) target = i;
        pulses = stage === 2 && i === faulty[0] ? 1 : 0;
      }
      readings[i].output = pulses;
    }
    return pulses;
  });
  const done = target === -1;
  const chosen = readings[selected];
  const replace = !!chosen && chosen.input === 3 && chosen.output !== 3;
  const choices = replace ? spares[selected] : [];
  const answer = choices.indexOf(parts[selected]);
  return { readings, outputs, done, target, replace, choices, answer, parts, solved: done && stage === 2 };
}
function readTrouble(seed, initial) {
  const empty = fresh(seed);
  if (!initial || initial.length > 1024) return empty;
  try {
    const saved = JSON.parse(initial);
    if (!saved || saved.seed !== seed || typeof saved.hint !== "boolean") return empty;
    const { stage, fixed, seen, selected, probes, misses, hints, hint, wrong } = saved;
    const valid = (n, min = 0, max = 999999) => Number.isSafeInteger(n) && n >= min && n <= max;
    if (!valid(stage, 0, 2) || !valid(fixed, 0, 63) || !valid(seen, 0, 63) || !valid(selected, -1, 5) || !valid(probes) || !valid(misses) || !valid(hints) || !valid(wrong, -1, 2)) return empty;
    const { faulty } = configuration(seed, stage);
    if (fixed !== 0 && fixed !== 1 << faulty[0] && fixed !== faulty.reduce((n, i) => n | 1 << i, 0)) return empty;
    if (selected >= 0 && !has(seen, selected)) return empty;
    const state = { seed, stage, fixed, seen, selected, probes, misses, hints, hint, wrong };
    const view = inspect(state);
    if (wrong !== -1 && (!view.replace || wrong === view.answer)) return empty;
    if (view.done && (hint || selected !== -1)) return empty;
    return state;
  } catch {
    return empty;
  }
}
function move(state, action) {
  const view = inspect(state);
  const add = (n) => Math.min(999999, n + 1);
  if (view.done) {
    if (view.solved || action.kind !== "next") return state;
    return { ...state, stage: state.stage + 1, fixed: 0, seen: 0, selected: -1, wrong: -1, hint: false };
  }
  if (action.kind === "hint") {
    return state.hint ? state : { ...state, hint: true, hints: add(state.hints) };
  }
  if (action.kind === "next" || !Number.isInteger(action.index) || action.index < 0) return state;
  const { index } = action;
  if (action.kind === "test") {
    if (index > 5) return state;
    return { ...state, selected: index, seen: state.seen | 1 << index, probes: add(state.probes), wrong: -1, hint: false };
  }
  if (!view.replace || index > 2) return state;
  if (index !== view.answer) return { ...state, wrong: index, misses: add(state.misses), hint: false };
  return { ...state, fixed: state.fixed | 1 << state.selected, selected: -1, wrong: -1, hint: false, seen: 0 };
}

// app/games/day-shift/trouble.module.css
var trouble_default = { "room": "trouble-room", "panel": "trouble-panel", "close": "trouble-close", "bar": "trouble-bar", "footer": "trouble-footer", "advice": "trouble-advice", "tray": "trouble-tray", "instrument": "trouble-instrument", "meter": "trouble-meter", "name": "trouble-name", "count": "trouble-count", "pip": "trouble-pip", "head": "trouble-head", "lamp": "trouble-lamp", "eyes": "trouble-eyes", "display": "trouble-display", "board": "trouble-board", "paths": "trouble-paths", "rail": "trouble-rail", "flow": "trouble-flow", "socket": "trouble-socket", "direction": "trouble-direction", "down": "trouble-down", "contacts": "trouble-contacts", "reading": "trouble-reading" };

// app/games/day-shift/TroubleCall.tsx
var colors = ["ink", "white", "edge", "blue", "mint", "gold", "hot"].map((v) => "var(--arc-" + v + ")");
var [ink, paper, edge, blue, mint, gold, hot] = colors;
var status = (n) => n === 3 ? "full" : n === 1 ? "weak" : "silent";
function Pip({ stage, happy }) {
  const body = g(), glass = g();
  return /* @__PURE__ */ u("svg", { className: trouble_default.pip, "data-happy": happy, viewBox: "0 0 142 128", "aria-hidden": "true", children: [
    /* @__PURE__ */ u("defs", { children: [
      /* @__PURE__ */ u("linearGradient", { id: body, x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ u("stop", { stopColor: paper }),
        /* @__PURE__ */ u("stop", { offset: ".08", stopColor: gold }),
        /* @__PURE__ */ u("stop", { offset: ".9", stopColor: gold }),
        /* @__PURE__ */ u("stop", { offset: "1", stopColor: hot })
      ] }),
      /* @__PURE__ */ u("linearGradient", { id: glass, x2: ".7", y2: "1", children: [
        /* @__PURE__ */ u("stop", { stopColor: edge }),
        /* @__PURE__ */ u("stop", { offset: "1", stopColor: ink })
      ] })
    ] }),
    /* @__PURE__ */ u("ellipse", { cx: "72", cy: "119", rx: "55", ry: "7", fill: ink, opacity: ".64" }),
    /* @__PURE__ */ u("g", { stroke: ink, strokeWidth: "3.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
      [0, 1].map((j) => /* @__PURE__ */ u("g", { transform: j ? "translate(142) scale(-1 1)" : void 0, children: [
        /* @__PURE__ */ u("rect", { x: "32", y: "91", width: "22", height: "28", rx: "8", fill: edge }),
        /* @__PURE__ */ u("path", { d: "M36 100h12m-12 6h12m-12 6h12", stroke: ink }),
        /* @__PURE__ */ u("path", { d: "M48 81 29 89 19 78", fill: "none", stroke: ink, strokeWidth: "13" }),
        /* @__PURE__ */ u("path", { d: "M48 81 29 89 19 78", fill: "none", stroke: blue, strokeWidth: "6" }),
        /* @__PURE__ */ u("path", { d: "M9 65q-8 13 8 17 17-2 8-19l-6 9h-5Z", fill: paper })
      ] }, j)),
      /* @__PURE__ */ u("rect", { x: "41", y: "68", width: "60", height: "40", rx: "12", fill: blue }),
      /* @__PURE__ */ u("rect", { x: "48", y: "79", width: "46", height: "22", rx: "6", fill: edge }),
      [0, 1, 2].map((i) => /* @__PURE__ */ u("rect", { x: 54 + 12 * i, y: "84", width: "9", height: "11", rx: "2", strokeWidth: "1.4", fill: stage > i || happy && stage === i ? mint : stage === i ? gold : ink }, i)),
      /* @__PURE__ */ u("g", { className: trouble_default.head, children: [
        /* @__PURE__ */ u("path", { d: "M77 27 88 10", stroke: ink, strokeWidth: "6" }),
        /* @__PURE__ */ u("path", { d: "M77 27 88 10", stroke: paper, strokeWidth: "2" }),
        /* @__PURE__ */ u("circle", { cx: "89", cy: "10", r: "7", fill: happy ? mint : hot, className: trouble_default.lamp }),
        /* @__PURE__ */ u("rect", { x: "17", y: "37", width: "108", height: "27", rx: "9", fill: blue }),
        /* @__PURE__ */ u("rect", { x: "25", y: "19", width: "92", height: "58", rx: "17", fill: "url(#" + body + ")" }),
        /* @__PURE__ */ u("path", { d: "M35 28q5-4 10-4h45", stroke: paper, strokeWidth: "2.8" }),
        /* @__PURE__ */ u("rect", { x: "34", y: "30", width: "74", height: "39", rx: "12", fill: "url(#" + glass + ")" }),
        /* @__PURE__ */ u("path", { d: "M41 42q0-6 8-6h12", stroke: paper, strokeWidth: "2", opacity: ".35" }),
        /* @__PURE__ */ u("g", { className: trouble_default.eyes, stroke: happy ? mint : blue, strokeWidth: "5", fill: "none", children: /* @__PURE__ */ u("path", { d: happy ? "M48 49q5-11 10 0M84 49q5-11 10 0" : "M52 45v6M90 45v6" }) }),
        /* @__PURE__ */ u("path", { d: happy ? "M63 55q8 10 16 0" : "M65 59q6-6 12 0", stroke: happy ? mint : blue, strokeWidth: "3", fill: "none" })
      ] })
    ] }),
    happy && /* @__PURE__ */ u("path", { d: "m14 9 3 8 8 3-8 3-3 8-3-8-8-3 8-3zm112-5 3 7 7 3-7 3-3 7-3-7-7-3 7-3z", fill: mint })
  ] });
}
function Contacts({ code }) {
  return /* @__PURE__ */ u("span", { className: trouble_default.contacts, "aria-hidden": "true", children: contactPattern(code).map((filled, i) => /* @__PURE__ */ u("i", { "data-pin": filled }, i)) });
}
var contactText = (code) => contactPattern(code).flatMap((filled, i) => filled ? [i + 1] : []).join(", ");
function Meter({ label, n }) {
  const line = n === null ? "M1 10H60" : "M1 16" + [0, 1, 2].map((i) => i < n ? "h4V4h9v12h6" : "h19").join("");
  return /* @__PURE__ */ u("div", { className: trouble_default.meter, "data-power": n === null ? "unread" : status(n), children: [
    /* @__PURE__ */ u("span", { children: label }),
    /* @__PURE__ */ u("svg", { viewBox: "0 0 60 20", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: line, fill: "none", stroke: "currentColor", strokeWidth: "2.7", strokeLinejoin: "round" }) }),
    /* @__PURE__ */ u("b", { children: n ?? "?" })
  ] });
}
function TroubleCall(props) {
  return /* @__PURE__ */ u(Bench, { ...props }, props.seed);
}
function Bench({ seed, initial, onChange, onExit, onWin, onFeedback }) {
  const [game, set] = d(() => readTrouble(seed, initial));
  const [warning, setWarning] = d(false);
  const current = A(game), host = A(null), next = A(null);
  const sent = A(false), id = g();
  const { stage, selected, wrong, fixed, hint } = game;
  const { done, solved, replace, readings, target, outputs, parts, choices, answer } = inspect(game);
  const picked = readings[selected], split2 = stage === 1;
  const from = done ? 3 : picked?.input ?? null, to = done ? 3 : picked?.output ?? null;
  const beacon = split2 ? outputs[0] === 3 ? "bottom" : "top" : "";
  y(() => {
    host.current?.focus({ preventScroll: true });
  }, []);
  y(() => {
    if (done) next.current?.focus();
    else if (replace) host.current?.querySelector("[data-spare]")?.focus({ preventScroll: true });
    else if (selected === -1) host.current?.focus({ preventScroll: true });
  }, [done, replace, stage, selected]);
  function edit(action) {
    const previous = current.current, state = move(previous, action);
    if (previous === state) return;
    current.current = state;
    set(state);
    const result = inspect(state);
    try {
      onChange(JSON.stringify(state), result.solved);
      setWarning(false);
    } catch {
      setWarning(true);
    }
    if (action.kind !== "hint") onFeedback?.(result.done ? "perfect" : state.wrong !== -1 ? "miss" : action.kind === "fit" ? "chip" : result.replace ? "light" : "fuse");
  }
  function proceed() {
    if (solved) {
      if (!sent.current) {
        sent.current = true;
        onWin();
      }
    } else edit({ kind: "next" });
  }
  function key(e) {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      onExit();
      return;
    }
    if (!done && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const letter = letters.indexOf(e.key.toUpperCase());
      if (letter >= 0 && e.key.length === 1) {
        e.preventDefault();
        edit({ kind: "test", index: letter });
      } else if (replace && /^[123]$/.test(e.key)) {
        e.preventDefault();
        edit({ kind: "fit", index: Number(e.key) - 1 });
      } else if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        edit({ kind: "hint" });
      }
    }
    if (e.key !== "Tab") return;
    const buttons = e.currentTarget.querySelectorAll("button:not(:disabled)");
    const a = buttons[0], b = buttons[buttons.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === host.current)) {
      e.preventDefault();
      b?.focus();
    }
    if (!e.shiftKey && document.activeElement === b) {
      e.preventDefault();
      a?.focus();
    }
  }
  const prompt = done ? [
    "Ding! Pip can ring the bell. A good signal goes all the way through.",
    "Both lights work! Each branch can fail on its own.",
    "Pip is rolling! A second fault was hiding behind the first."
  ][stage] : hint ? replace ? "Fit spare " + (answer + 1) + ". Its three contacts match." : "Try " + letters[target] + ". Check whether all three pulses make it through." : replace ? wrong === -1 ? "Fault found! Match the three gold pins." : "The pins don\u2019t line up. Try a different spare." : picked ? picked.input !== 3 ? "The signal was already bad going in. Follow the arrows backward." : "All three pulses made it through. Follow the arrows forward." : split2 ? "The " + beacon + " beacon is dark. Test chips on its branch." : stage === 2 ? fixed ? "One fixed, one left. Test again to find the second fault." : "Two faults! Find where the pulse count first drops." : "Tap any chip to test it. Find where three pulses go in and none come out.";
  return /* @__PURE__ */ u("div", { className: trouble_default.room, tabIndex: -1, ref: host, role: "dialog", "aria-modal": "true", "aria-labelledby": id, onKeyDown: key, children: /* @__PURE__ */ u("section", { className: trouble_default.panel, children: [
    /* @__PURE__ */ u("div", { className: trouble_default.bar, children: [
      /* @__PURE__ */ u("span", { children: [
        /* @__PURE__ */ u(Wrench, { size: 16 }),
        "Trouble Call"
      ] }),
      /* @__PURE__ */ u("span", { className: trouble_default.count, children: [
        stage + 1,
        " / 3"
      ] }),
      /* @__PURE__ */ u("button", { type: "button", className: trouble_default.close, "aria-label": "Exit Trouble Call", onClick: onExit, children: /* @__PURE__ */ u(X, { size: 20 }) })
    ] }),
    /* @__PURE__ */ u("h2", { className: "sc-display", id, children: solved ? "Pip is back!" : systems[stage] }),
    /* @__PURE__ */ u("div", { className: trouble_default.instrument, children: [
      /* @__PURE__ */ u(Pip, { stage, happy: done }),
      /* @__PURE__ */ u("div", { className: trouble_default.display, children: [
        /* @__PURE__ */ u("span", { children: done ? "System OK" : picked ? "Chip " + letters[selected] + " \xB7 pulse test" : "Pulse test \xB7 target 3" }),
        /* @__PURE__ */ u(Meter, { label: "IN", n: from }),
        /* @__PURE__ */ u(Meter, { label: "OUT", n: to })
      ] })
    ] }),
    /* @__PURE__ */ u("div", { className: trouble_default.board, "data-split": split2, children: [
      /* @__PURE__ */ u("svg", { viewBox: "0 0 300 160", preserveAspectRatio: "none", "aria-hidden": "true", className: trouble_default.paths, children: [
        /* @__PURE__ */ u("path", { d: split2 ? "M0 40H300M0 120H300" : "M0 40H250V120H0", className: trouble_default.rail }),
        /* @__PURE__ */ u("path", { d: "M0 40H300", className: trouble_default.flow }),
        /* @__PURE__ */ u("path", { d: split2 ? "M0 120H300" : "M250 40V120H0", className: trouble_default.flow })
      ] }),
      readings.map(({ known, repaired, input, output }, i) => {
        const reverse = i >= 3 && !split2;
        const mode = done || repaired ? "ok" : !known ? "off" : input !== 3 ? "wait" : output !== 3 ? "fault" : "ok";
        return /* @__PURE__ */ u("div", { className: trouble_default.socket, children: [
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              disabled: done,
              "data-mode": mode,
              "data-hint": hint && target === i && !replace,
              "aria-label": "Test chip " + letters[i] + (done || repaired ? ", restored" : known ? ", input " + input + ", output " + output : ""),
              "aria-pressed": selected === i,
              onClick: () => edit({ kind: "test", index: i }),
              children: [
                /* @__PURE__ */ u("span", { className: trouble_default.name, children: [
                  letters[i],
                  /* @__PURE__ */ u("i", {})
                ] }),
                /* @__PURE__ */ u(Contacts, { code: parts[i] }),
                /* @__PURE__ */ u("span", { className: trouble_default.reading, children: done || repaired ? "3 \u2192 3" : known ? input + " \u2192 " + output : "TEST" })
              ]
            }
          ),
          (i % 3 !== 2 || i === 2 && !split2) && /* @__PURE__ */ u("span", { "aria-hidden": "true", className: i === 2 ? trouble_default.down : trouble_default.direction, children: i === 2 ? "\u25BC" : reverse ? "\u25C0" : "\u25B6" })
        ] }, i);
      })
    ] }),
    /* @__PURE__ */ u("div", { className: trouble_default.advice, "data-good": done, role: "status", children: [
      done && /* @__PURE__ */ u(Check, { size: 20 }),
      /* @__PURE__ */ u("span", { children: warning ? "Unable to save this turn. Keep playing here." : prompt })
    ] }),
    replace && /* @__PURE__ */ u("div", { className: trouble_default.tray, role: "group", "aria-label": "Match pins " + contactText(parts[selected]) + " on chip " + letters[selected], children: choices.map((code, i) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "data-spare": i + 1,
        "data-hint": hint && i === answer,
        "aria-label": "Fit spare " + (i + 1) + ", pins " + contactText(code),
        "data-wrong": wrong === i,
        onClick: () => edit({ kind: "fit", index: i }),
        children: [
          /* @__PURE__ */ u("b", { children: i + 1 }),
          /* @__PURE__ */ u(Contacts, { code })
        ]
      },
      i
    )) }),
    /* @__PURE__ */ u("div", { className: trouble_default.footer, children: [
      /* @__PURE__ */ u("span", { children: [
        game.probes,
        " tests \xB7 ",
        game.misses,
        " misses",
        solved ? " \xB7 " + game.hints + " hints" : ""
      ] }),
      done ? /* @__PURE__ */ u("button", { type: "button", ref: next, onClick: proceed, children: [
        solved ? "Continue" : "Next system",
        /* @__PURE__ */ u(ArrowRight, { size: 18 })
      ] }) : /* @__PURE__ */ u("button", { type: "button", onClick: () => edit({ kind: "hint" }), "aria-pressed": hint, children: [
        /* @__PURE__ */ u(CircleQuestionMark, { size: 18 }),
        "Hint"
      ] })
    ] })
  ] }) });
}
export {
  TroubleCall as default
};
