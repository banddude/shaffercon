"use client";
import {
  A,
  ArrowRight,
  Check,
  Clock3,
  FastForward,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
  Zap,
  d,
  g,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/chargeLogic.ts
var districts = ["Echo Park", "Venice", "Downtown"];
var load = (s) => s.fleet.reduce((n, b) => n + b.kw, 0);
var capacity = (s) => s.wave === 2 && s.minute >= 8 && s.minute < 14 ? 60 : 90;
var missed = (s) => s.fleet.find((b) => b.leftAt === null && s.minute >= b.due);
var cleared = (s) => s.fleet.every((b) => b.leftAt !== null);
var chargeSolved = (s) => s.wave === 2 && cleared(s);
var headroom = (s, b) => b.due - s.minute - (b.target - b.kwh) * 60 / b.limit;
var bonus = (b) => b.leftAt === null ? 0 : 100 + 10 * (b.due - b.leftAt);
function lineup(seed, wave) {
  let x = Math.imul(seed ^ 109682, 2654435761) + wave * 18771;
  function pick(n) {
    x = Math.imul(x, 1664525) + 1013904223 >>> 0;
    return Math.floor(x * n / 4294967296);
  }
  const first = 10 + (wave ? 2 : 0) + pick(3), second = 10 + wave * 2 + pick(3), third = 10 + wave * 2 + pick(2);
  const targets = [first, second, third];
  const deadlines = [
    [first + 6, second + 15, third + 22],
    [first + 4, first + second + 3, 2 * third + 8],
    [first + 2, 14 + second - 4 + 2, Math.ceil(14 + (second - 4) / 2 + third) + 2]
  ][wave];
  const names = ["Cab", "Van", "Sport"];
  return targets.map((target, i) => ({
    name: names.splice(pick(names.length), 1)[0],
    target,
    due: deadlines[i],
    limit: wave === 1 && i === 2 ? 30 : 60,
    kw: 30,
    kwh: 0,
    leftAt: null
  })).sort((a, b) => ["Cab", "Van", "Sport"].indexOf(a.name) - ["Cab", "Van", "Sport"].indexOf(b.name));
}
function start(seed, wave = 0, points = 0, history = [""], fast = false) {
  return { seed, wave, points, history, fast, fleet: lineup(seed, wave), minute: 0 };
}
function donor(s, except = -1) {
  const others = s.fleet.filter((b, i) => b.kw > 0 && i !== except);
  return others.sort((a, b) => headroom(s, b) - headroom(s, a) || b.due - a.due)[0];
}
function assign(s, kw) {
  return { ...s, fleet: s.fleet.map((b, i) => ({ ...b, kw: kw[i] })) };
}
var encode = (s) => s.fleet.reduce((v, b) => v * 3 + b.kw / 30, 0).toString(27);
function tick(s) {
  if (cleared(s) || missed(s)) return s;
  const minute = s.minute + 1;
  let points = s.points;
  const fleet = s.fleet.map((b) => {
    if (!b.kw) return { ...b };
    const kwh = Math.min(b.target, b.kwh + b.kw / 60);
    if (kwh < b.target) return { ...b, kwh };
    const done = { ...b, kwh, kw: 0, leftAt: minute };
    points += bonus(done);
    return done;
  });
  const history = s.history.slice();
  history[s.wave] += encode(s);
  const next = { ...s, fleet, minute, history, points };
  if (load(next) > capacity(next)) donor(next).kw -= 30;
  return next;
}
function dispatch(s, action) {
  if (action.kind === "next" && cleared(s) && !chargeSolved(s))
    return start(s.seed, s.wave + 1, s.points, [...s.history, ""], s.fast);
  if (action.kind === "retry" && !cleared(s))
    return start(s.seed, s.wave, s.points - s.fleet.reduce((v, b2) => v + bonus(b2), 0), [...s.history.slice(0, s.wave), ""], s.fast);
  if (cleared(s) || missed(s)) return s;
  if (action.kind === "speed") return { ...s, fast: !s.fast };
  if (action.kind === "tick") return tick(s);
  if (action.kind === "step") return tick(tick(s));
  if (action.kind !== "raise" && action.kind !== "lower") return s;
  const i = action.index, b = s.fleet[i];
  if (!Number.isInteger(i) || !b || b.leftAt !== null) return s;
  const kw = s.fleet.map((b2) => b2.kw);
  kw[i] += action.kind === "raise" ? 30 : -30;
  if (kw[i] < 0 || kw[i] > b.limit) return s;
  if (action.kind === "raise" && load(s) === capacity(s)) kw[s.fleet.indexOf(donor(s, i))] -= 30;
  return assign(s, kw);
}
var saveCharge = (s) => JSON.stringify({ seed: s.seed, history: s.history, kw: encode(s), fast: s.fast });
function restoreCharge(seed, text) {
  const fresh = start(seed);
  if (!text || text.length > 512) return fresh;
  try {
    let apply2 = function(code) {
      if (!/^[0-9a-q]$/.test(code)) return false;
      const v = parseInt(code, 27);
      const next = assign(s, [Math.floor(v / 9) * 30, Math.floor(v / 3) % 3 * 30, v % 3 * 30]);
      if (load(next) > capacity(s) || next.fleet.some((b) => b.kw > b.limit || b.leftAt !== null && b.kw)) return false;
      s = next;
      return true;
    };
    var apply = apply2;
    const { seed: id, history, kw, fast } = JSON.parse(text);
    if (seed !== id || !Array.isArray(history) || history.length < 1 || history.length > 3 || typeof fast !== "boolean" || typeof kw !== "string" || kw.length !== 1) return fresh;
    let s = fresh;
    for (const [i, row] of history.entries()) {
      if (typeof row !== "string" || row.length > 40) return fresh;
      if (i > 0) {
        if (!cleared(s)) return fresh;
        s = dispatch(s, { kind: "next" });
      }
      for (const char of row) {
        if (cleared(s) || missed(s) || !apply2(char)) return fresh;
        s = tick(s);
      }
    }
    if (!apply2(kw)) return fresh;
    return { ...s, fast };
  } catch {
    return fresh;
  }
}

// app/games/day-shift/chargeOps.module.css
var chargeOps_default = { "game": "chargeOps-game", "panel": "chargeOps-panel", "power": "chargeOps-power", "banner": "chargeOps-banner", "sky": "chargeOps-sky", "meters": "chargeOps-meters", "controls": "chargeOps-controls", "award": "chargeOps-award", "goal": "chargeOps-goal", "lanes": "chargeOps-lanes", "lane": "chargeOps-lane", "vehicle": "chargeOps-vehicle", "car": "chargeOps-car", "flow": "chargeOps-flow", "arrive": "chargeOps-arrive", "leave": "chargeOps-leave", "detail": "chargeOps-detail", "track": "chargeOps-track", "guide": "chargeOps-guide", "primary": "chargeOps-primary", "keys": "chargeOps-keys" };

// app/games/day-shift/ChargeOps.tsx
function Sunset() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 240 80", "aria-hidden": "true", className: chargeOps_default.sky, children: [
    /* @__PURE__ */ u("circle", { cx: "146", cy: "43", r: "38", fill: "#ffb454" }),
    /* @__PURE__ */ u("path", { d: "M102 34H189M104 42H188M104 51H188M104 61H188", stroke: "#fa735e", strokeWidth: "3" }),
    /* @__PURE__ */ u("path", { d: "M0 80L58 47 65 48 93 31 111 40 116 39 148 54 186 37 192 39 225 24 240 35V80Z", fill: "#854970" }),
    /* @__PURE__ */ u("path", { d: "M0 80L42 63H58V51H77V68H85V36H88V31H92V21H94V31H99V36H102V70H111V52H123V63H141V48H156V64H171V57H181V66H207V51H230V66H240V80Z", fill: "#353962" }),
    /* @__PURE__ */ u("path", { d: "M90 42h7m-7 7h7m-7 7h7m-7 7h7m50-8h6m-6 6h6M64 58h7m44 0h5", stroke: "#ffd471", strokeWidth: "2" }),
    [["translate(194 20)"], ["translate(51 36) scale(-.75 .75)"]].map(([t]) => /* @__PURE__ */ u("path", { transform: t, fill: "#101c34", d: "M-13 62Q-12 29 0 0Q-15 4-16 17Q-22 9-12 1L-30 6Q-19-10-3-2Q-12-12-18-13Q-8-17 2-5Q8-17 26-12Q15-11 8-3Q29-8 31 11Q25 4 10 2Q18 9 17 19Q7 4 3 2Q-6 26-6 62Z" }, t)),
    /* @__PURE__ */ u("path", { d: "M0 80Q88 69 240 75V80Z", fill: "#101c34" })
  ] });
}
function Vehicle({ bay: b }) {
  const van = b.name === "Van", cab = b.name === "Cab", done = b.leftAt !== null;
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 148 64", "aria-hidden": "true", className: chargeOps_default.car, children: [
    /* @__PURE__ */ u("path", { d: "M1 56H147", stroke: "#5e7192", strokeWidth: "2" }),
    /* @__PURE__ */ u("rect", { x: "4", y: "6", width: "20", height: "48", rx: "4", fill: "#c1d9e9" }),
    /* @__PURE__ */ u("rect", { x: "7", y: "9", width: "14", height: "22", rx: "2", fill: "#111c34" }),
    /* @__PURE__ */ u("path", { d: "M15 10 9 21h5l-2 8 7-11h-5Z", fill: b.kw ? "#54ffe1" : "#ffbb35" }),
    /* @__PURE__ */ u("path", { d: "M8 45h12m-12 4h12", stroke: "#475b7a", strokeWidth: "2" }),
    !done && /* @__PURE__ */ u(
      "path",
      {
        d: "M15 36Q26 36 27 42T43 40",
        stroke: b.kw ? "#54ffe1" : "#7888a7",
        fill: "none",
        strokeWidth: "4",
        className: b.kw ? chargeOps_default.flow : void 0,
        style: { animationDuration: b.kw === 60 ? ".4s" : ".8s" }
      }
    ),
    /* @__PURE__ */ u("g", { className: done ? chargeOps_default.leave : chargeOps_default.arrive, children: [
      /* @__PURE__ */ u("ellipse", { cx: "90", cy: "56", rx: "55", ry: "4", fill: "#080d22", opacity: ".65" }),
      /* @__PURE__ */ u("g", { stroke: "#101c34", strokeWidth: "2", strokeLinejoin: "round", fill: van ? "#6cd5ff" : cab ? "#ffbc39" : "#ff7684", children: [
        /* @__PURE__ */ u("path", { d: van ? "M37 48V11Q37 6 42 6H99Q106 6 110 14L119 27 133 31Q138 32 138 46L133 50H42Z" : cab ? "M36 48V32L50 27 64 14H99L115 28 135 32 140 45 133 50H41Z" : "M35 47V30L49 32Q74 13 92 19L115 30Q136 32 142 45L136 50H40Z" }),
        /* @__PURE__ */ u("path", { fill: "#30476b", d: van ? "M91 12H102L113 28H91Z" : cab ? "M58 28 68 18H81V28ZM86 18H97L108 28H86Z" : "M62 30Q80 16 103 30Z" }),
        cab && /* @__PURE__ */ u("path", { d: "M75 14V8H90V14Z", fill: "#ffeea4" }),
        /* @__PURE__ */ u("path", { d: "M38 44H137", opacity: ".45", strokeWidth: "4" }),
        /* @__PURE__ */ u("path", { d: "M37 33H46V39H37Z", fill: "#ff4960" }),
        /* @__PURE__ */ u("path", { d: "M128 34H136L139 40H131Z", fill: "#fff5ce" }),
        van && /* @__PURE__ */ u("path", { d: "M68 11 53 27H64L60 39 77 21H66Z", fill: "#fff5ce", stroke: "none" }),
        cab && /* @__PURE__ */ u("path", { d: "M68 35H103", strokeDasharray: "5 4", strokeWidth: "5" }),
        [57, 117].map((x) => /* @__PURE__ */ u("g", { children: [
          /* @__PURE__ */ u("circle", { cx: x, cy: "47", r: "10", fill: "#0a1327" }),
          /* @__PURE__ */ u("circle", { cx: x, cy: "47", r: "5", fill: "#d2ebf6" })
        ] }, x))
      ] })
    ] })
  ] });
}
function guidance(state) {
  const pending = state.fleet.filter((b) => b.leftAt === null).sort((a, b) => a.due - b.due);
  const late = missed(state);
  if (late) return late.name + " left " + (late.target - late.kwh) + " kWh short. Boost it sooner on the retry.";
  if (!pending.length) return chargeSolved(state) ? "All 9 ready! 100 per EV + 10 per minute early." : "All three ready! Each minute early earns 10 extra points.";
  const stuck = pending.find((b) => headroom(state, b) < 0);
  if (stuck) return stuck.name + " can\u2019t make it at max power. Retry this wave with \u21BB.";
  const first = pending[0], spare = capacity(state) - load(state);
  const help = pending.find((b) => b.kw < b.limit && (b.target - b.kwh) * 60 > b.kw * (b.due - state.minute));
  if (state.minute === 0 && first.kw < first.limit && !spare) {
    if (state.wave === 1) return "Boost " + first.name + " first. Keep the 30 kW vehicle charging while you switch.";
    if (state.wave === 2) return "Boost " + first.name + " first. The depot takes 30 kW from minute 8 to 14.";
    return "Tap + on " + first.name + " to move 30 kW from " + donor(state, state.fleet.indexOf(first)).name + ". Then start or step.";
  }
  const next = pending.find((b) => b.kw < b.limit);
  if (spare && next) return spare + " kW free! Tap + on " + next.name + " to use it.";
  if (help === first) return "Boost " + first.name + " to meet its departure time. Tap + to move power.";
  if (state.wave === 2 && state.minute < 14) return state.minute < 8 ? "Depot takes 30 kW in " + (8 - state.minute) + " min. Watch for the handoff." : "Depot using 30 kW. Power returns in " + (14 - state.minute) + " min.";
  if (state.wave === 1 && pending.some((b) => b.limit === 30)) return "One port tops out at 30 kW. Keep it busy and move power as EVs leave.";
  return "60 kW for 10 min gives 10 kWh. Move freed power as EVs leave.";
}
function ChargeOps(props) {
  return /* @__PURE__ */ u(Depot, { ...props }, props.seed);
}
function Depot({ seed, initial, onChange, onExit, onWin, onFeedback }) {
  const [state, setState] = d(() => restoreCharge(seed, initial));
  const [running, setRunning] = d(false), [warning, setWarning] = d(false);
  const latest = A(state), saved = A(initial), stamp = A(-Infinity), sent = A(false);
  const host = A(null), action = A(null);
  const heading = g(), goal = g();
  const lost = !!missed(state), success = cleared(state), solved = chargeSolved(state), over = lost || success;
  const feedback = guidance(state);
  function save(next, auto = false) {
    if (auto && performance.now() - stamp.current < 1e3) return;
    const raw = saveCharge(next);
    if (raw === saved.current) return;
    try {
      onChange(raw, chargeSolved(next));
      saved.current = raw;
      stamp.current = performance.now();
      setWarning(false);
    } catch {
      setWarning(true);
    }
  }
  function move(kind) {
    const old = latest.current, next = dispatch(old, kind);
    if (next === old) return;
    const end = cleared(next) || !!missed(next);
    latest.current = next;
    setState(next);
    if (end || ["step", "next", "retry"].includes(kind.kind)) setRunning(false);
    save(next, kind.kind === "tick" && !end);
    if (end) onFeedback?.(cleared(next) ? "perfect" : "miss");
    else if (next.points > old.points) onFeedback?.("boost");
    else if (capacity(old) > capacity(next)) onFeedback?.("warning");
    else if (kind.kind !== "tick") onFeedback?.("chip");
  }
  function pause() {
    setRunning(false);
    save(latest.current);
  }
  function exit() {
    pause();
    onExit();
  }
  function main() {
    if (solved) {
      if (!sent.current) {
        sent.current = true;
        onWin();
      }
    } else if (over) move({ kind: success ? "next" : "retry" });
    else if (running) pause();
    else {
      setRunning(true);
      onFeedback?.("start");
    }
  }
  const tick2 = A(() => {
  }), stop = A(() => {
  });
  y(() => {
    tick2.current = () => move({ kind: "tick" });
    stop.current = pause;
  });
  y(() => {
    if (!running) return;
    const timer = window.setInterval(() => tick2.current(), state.fast ? 500 : 1e3);
    function halt() {
      window.clearInterval(timer);
      stop.current();
    }
    window.addEventListener("blur", halt);
    document.addEventListener("visibilitychange", halt);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("blur", halt);
      document.removeEventListener("visibilitychange", halt);
    };
  }, [running, state.fast]);
  y(() => {
    if (over) action.current?.focus();
    else host.current?.focus({ preventScroll: true });
  }, [state.wave, over]);
  y(() => {
    if (document.activeElement === document.body) host.current?.focus({ preventScroll: true });
  }, [state.points]);
  function keys(e) {
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === "Tab") {
      const items = e.currentTarget.querySelectorAll("button:not(:disabled)");
      const last = items[items.length - 1];
      if (e.shiftKey && (e.target === items[0] || e.target === host.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && e.target === last) {
        e.preventDefault();
        items[0].focus();
      }
      return;
    }
    const key = e.key.toLowerCase();
    if (key === "escape") {
      e.preventDefault();
      if (!e.repeat) exit();
      return;
    }
    if (key === "p" || (key === "enter" || key === " ") && e.target === host.current) {
      e.preventDefault();
      if (!e.repeat) main();
      return;
    }
    if (over || e.repeat) return;
    if (/^Digit[1-3]$/.test(e.code)) {
      e.preventDefault();
      move({ kind: e.shiftKey ? "lower" : "raise", index: Number(e.code.slice(5)) - 1 });
    } else if (key === "s") {
      e.preventDefault();
      move({ kind: "step" });
    }
  }
  return /* @__PURE__ */ u(
    "div",
    {
      className: chargeOps_default.game,
      ref: host,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": heading,
      "aria-describedby": goal,
      "data-charge-wave": state.wave + 1,
      "data-running": running,
      tabIndex: -1,
      onKeyDown: keys,
      onKeyUp: (e) => e.stopPropagation(),
      onPointerDown: (e) => e.stopPropagation(),
      children: /* @__PURE__ */ u("div", { className: chargeOps_default.panel, children: [
        /* @__PURE__ */ u("header", { className: chargeOps_default.banner, children: [
          /* @__PURE__ */ u(Sunset, {}),
          /* @__PURE__ */ u("div", { children: [
            /* @__PURE__ */ u("span", { children: [
              "LA \xB7 ",
              districts[state.wave],
              " \xB7 ",
              state.wave + 1,
              "/3"
            ] }),
            /* @__PURE__ */ u("h2", { id: heading, className: "sc-display", children: "Charge Rush" })
          ] }),
          /* @__PURE__ */ u("button", { type: "button", onClick: exit, "aria-label": "Exit Charge Rush", children: /* @__PURE__ */ u(X, { size: 20 }) })
        ] }),
        /* @__PURE__ */ u("div", { className: chargeOps_default.meters, children: [
          /* @__PURE__ */ u("strong", { children: [
            /* @__PURE__ */ u(Zap, { size: 17, fill: "currentColor" }),
            load(state),
            " / ",
            capacity(state),
            " kW"
          ] }),
          /* @__PURE__ */ u("span", { children: [
            /* @__PURE__ */ u(Clock3, { size: 16 }),
            " ",
            state.minute,
            " min"
          ] }),
          /* @__PURE__ */ u("b", { children: [
            state.points,
            " pts"
          ] })
        ] }),
        /* @__PURE__ */ u("p", { id: goal, className: chargeOps_default.goal, children: "Fill all 3 before they leave. Share power with \u2212 and +." }),
        /* @__PURE__ */ u("div", { className: chargeOps_default.lanes, children: state.fleet.map((b, i) => {
          const done = b.leftAt !== null, remaining = b.due - state.minute;
          const risk = !done && b.due - state.minute <= Math.ceil((b.target - b.kwh) * 60 / b.limit) + 2;
          return /* @__PURE__ */ u(
            "div",
            {
              role: "group",
              "aria-label": "Bay " + (i + 1) + " " + b.name,
              className: chargeOps_default.lane,
              "data-done": done,
              "data-risk": risk,
              "data-on": !!b.kw,
              children: [
                /* @__PURE__ */ u("div", { className: chargeOps_default.vehicle, children: [
                  /* @__PURE__ */ u(Vehicle, { bay: b }),
                  /* @__PURE__ */ u("b", { children: [
                    i + 1,
                    " \xB7 ",
                    b.name
                  ] })
                ] }),
                /* @__PURE__ */ u("div", { className: chargeOps_default.detail, children: [
                  /* @__PURE__ */ u("strong", { children: done ? "Ready!" : remaining ? "Leaves in " + remaining + "m" : "Departed" }),
                  /* @__PURE__ */ u(
                    "div",
                    {
                      className: chargeOps_default.track,
                      role: "progressbar",
                      "aria-label": b.name + " energy delivered",
                      "aria-valuenow": b.kwh,
                      "aria-valuemax": b.target,
                      "aria-valuetext": b.kwh + " of " + b.target + " kWh",
                      children: /* @__PURE__ */ u("div", { style: { width: b.kwh / b.target * 100 + "%" } })
                    }
                  ),
                  /* @__PURE__ */ u("span", { children: [
                    b.kwh,
                    " / ",
                    b.target,
                    " kWh"
                  ] })
                ] }),
                done ? /* @__PURE__ */ u("div", { className: chargeOps_default.award, children: [
                  /* @__PURE__ */ u(Check, { size: 20 }),
                  " +",
                  bonus(b)
                ] }) : /* @__PURE__ */ u("div", { className: chargeOps_default.power, children: [
                  /* @__PURE__ */ u("strong", { children: b.limit === 30 ? b.kw + "/30 kW" : b.kw + " kW" }),
                  /* @__PURE__ */ u("div", { children: ["lower", "raise"].map((mode) => {
                    const add = mode === "raise", Icon = add ? Plus : Minus;
                    return /* @__PURE__ */ u(
                      "button",
                      {
                        type: "button",
                        "aria-label": (add ? "Increase " : "Decrease ") + b.name + " power by 30 kW",
                        "aria-keyshortcuts": (add ? "" : "Shift+") + (i + 1),
                        "aria-disabled": over || (add ? b.kw === b.limit : !b.kw),
                        onClick: () => move({ kind: mode, index: i }),
                        children: /* @__PURE__ */ u(Icon, { size: 20, strokeWidth: 3 })
                      },
                      mode
                    );
                  }) })
                ] })
              ]
            },
            b.name
          );
        }) }, state.wave),
        /* @__PURE__ */ u("div", { className: chargeOps_default.guide, role: "status", "data-success": success, children: [
          /* @__PURE__ */ u("b", { children: solved ? "Shift clear!" : success ? "All clear!" : lost ? "Missed it!" : running ? "Live" : "Paused" }),
          " ",
          feedback
        ] }),
        /* @__PURE__ */ u("div", { className: chargeOps_default.controls, children: [
          /* @__PURE__ */ u("button", { type: "button", ref: action, className: chargeOps_default.primary, onClick: main, "aria-keyshortcuts": "P", children: over ? /* @__PURE__ */ u(k, { children: [
            solved ? "Continue" : success ? "Next wave" : "Retry wave",
            " ",
            /* @__PURE__ */ u(ArrowRight, { size: 18 })
          ] }) : running ? /* @__PURE__ */ u(k, { children: [
            /* @__PURE__ */ u(Pause, { size: 16 }),
            "Pause"
          ] }) : /* @__PURE__ */ u(k, { children: [
            /* @__PURE__ */ u(Play, { size: 16 }),
            state.minute ? "Resume" : "Start"
          ] }) }),
          !over && /* @__PURE__ */ u(k, { children: [
            /* @__PURE__ */ u("button", { type: "button", "aria-keyshortcuts": "S", onClick: () => move({ kind: "step" }), children: "Step +2m" }),
            /* @__PURE__ */ u("button", { type: "button", "aria-pressed": state.fast, "aria-label": "Double speed", onClick: () => move({ kind: "speed" }), children: [
              /* @__PURE__ */ u(FastForward, { size: 15 }),
              "2\xD7"
            ] }),
            /* @__PURE__ */ u("button", { type: "button", "aria-label": "Restart wave", onClick: () => move({ kind: "retry" }), children: /* @__PURE__ */ u(RotateCcw, { size: 17 }) })
          ] })
        ] }),
        /* @__PURE__ */ u("div", { className: chargeOps_default.keys, children: "1\u20133 boost \xB7 Shift + 1\u20133 lower \xB7 P play / pause \xB7 S step" }),
        warning && /* @__PURE__ */ u("div", { role: "alert", children: "Couldn\u2019t save. You can keep playing here." })
      ] })
    }
  );
}
export {
  ChargeOps as default
};
