"use client";
import {
  A,
  ArrowRight,
  Check,
  CircleQuestionMark,
  ExternalLink,
  Gauge,
  X,
  d,
  g,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/fieldLogic.ts
var resistances = [12, 15, 20, 30];
var hours = [0.5, 1, 1.5, 2];
var times = ["4:00", "4:15", "4:30", "4:45", "5:00"];
var current = (volts, ohms) => volts / ohms;
var energy = (kw, duration) => Math.round(kw * 10 * duration) / 10;
function fieldLayout(seed) {
  let value = Math.imul(seed ^ 38835, 2654435761) >>> 0;
  function pick(n) {
    value = Math.imul(value, 1664525) + 1013904223 >>> 0;
    return Math.floor(n * value / 4294967296);
  }
  const volts = [3, 6, 9, 12][pick(4)];
  const amps = current(volts, resistances[pick(4)]);
  const kw = [3.6, 6, 7.2, 8][pick(4)];
  const kwh = energy(kw, hours[pick(4)]);
  const charge = [6, 8, 10][pick(3)];
  const peak = 24 + pick(15);
  const start = pick(4);
  const base = times.map((_, i) => peak - (i === start || i === start + 1 ? charge + pick(5) : 1 + pick(charge - 1)));
  const high = pick(3);
  base[high < start ? high : high + 2] = peak;
  return { volts, amps, kw, kwh, base, peak, charge };
}
function schedule({ base, charge }, start) {
  return base.map((load, i) => load + (start >= 0 && (i === start || i === start + 1) ? charge : 0));
}
function matches(layout, stage, choice) {
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) return false;
  if (stage === 0) return current(layout.volts, resistances[choice]) === layout.amps;
  if (stage === 1) return energy(layout.kw, hours[choice]) === layout.kwh;
  return stage === 2 && Math.max(...schedule(layout, choice)) <= layout.peak;
}
var fresh = (seed) => ({ seed, answers: [], selected: -1, checked: false, hint: false });
var passed = (state) => state.checked && matches(fieldLayout(state.seed), state.answers.length, state.selected);
var fieldSolved = (state) => state.answers.length === 2 && passed(state);
function moveField(state, action) {
  if (passed(state)) {
    if (action.kind !== "next" || fieldSolved(state)) return state;
    return { ...fresh(state.seed), answers: [...state.answers, state.selected] };
  }
  if (action.kind === "hint") return { ...state, hint: !state.hint };
  if (action.kind === "choose" && Number.isInteger(action.index) && action.index >= 0 && action.index < 4) {
    return { ...state, selected: action.index, checked: false };
  }
  if (action.kind === "check" && state.selected !== -1) return { ...state, checked: true, hint: false };
  return state;
}
function restoreField(seed, initial) {
  const empty = fresh(seed);
  if (!initial || initial.length > 512) return empty;
  try {
    const { seed: key, answers, selected, checked, hint } = JSON.parse(initial);
    if (key !== seed || !Array.isArray(answers) || answers.length > 2 || !Number.isInteger(selected) || selected < -1 || selected > 3 || typeof checked !== "boolean" || typeof hint !== "boolean" || checked && selected === -1) return empty;
    const layout = fieldLayout(seed);
    if (!answers.every((choice, stage) => matches(layout, stage, choice))) return empty;
    const state = { seed, answers, selected, checked, hint };
    return passed(state) && hint ? empty : state;
  } catch {
    return empty;
  }
}

// app/games/day-shift/fieldLab.module.css
var fieldLab_default = { "lab": "fieldLab-lab", "panel": "fieldLab-panel", "tag": "fieldLab-tag", "row": "fieldLab-row", "footer": "fieldLab-footer", "explain": "fieldLab-explain", "primary": "fieldLab-primary", "progress": "fieldLab-progress", "instrument": "fieldLab-instrument", "formula": "fieldLab-formula", "options": "fieldLab-options", "flow": "fieldLab-flow", "shortcuts": "fieldLab-shortcuts" };

// app/games/day-shift/FieldLab.tsx
var stations = [
  {
    name: "Ohm\u2019s law",
    source: "Oregon State",
    url: "https://lipa.physics.oregonstate.edu/sec_ohm.html",
    options: resistances.map((n) => n + " \u03A9")
  },
  {
    name: "EV energy",
    source: "U.S. EIA",
    url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
    options: hours.map((n) => n + " h")
  },
  {
    name: "Peak demand",
    source: "U.S. DOE \xB7 PDF",
    url: "https://www.energy.gov/sites/prod/files/2020/11/f80/federal-workplace-charging-program-guide.pdf#page=14",
    options: times.slice(0, 4)
  }
];
var ink = "var(--arc-ink)";
var edge = "var(--arc-edge)";
var paper = "var(--arc-white)";
var mint = "var(--arc-mint)";
var blue = "var(--arc-blue)";
var gold = "var(--arc-gold)";
var hot = "var(--arc-hot)";
function Circuit({ layout: { volts, amps }, selected }) {
  const ohms = resistances[selected], reading = ohms ? current(volts, ohms) : 0;
  const loop = "M39 64V39Q39 30 48 30H95l5 -9 9 18 9 -18 9 18 9 -18 5 9H173Q182 30 182 39V111Q182 120 173 120H48Q39 120 39 111V77";
  const angle = (amps2) => "rotate(" + (amps2 * 140 - 70) + " 270 90)";
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 360 150", "aria-hidden": "true", children: [
    /* @__PURE__ */ u("g", { strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [
      /* @__PURE__ */ u("path", { d: loop, stroke: blue, strokeWidth: "3" }),
      ohms && /* @__PURE__ */ u(
        "path",
        {
          d: loop,
          stroke: paper,
          strokeWidth: "4",
          strokeDasharray: "1 19",
          className: fieldLab_default.flow,
          style: { animationDuration: 0.15 / reading + "s" }
        }
      ),
      /* @__PURE__ */ u("path", { d: "M20 64h38M29 77h20", stroke: paper, strokeWidth: "5" }),
      /* @__PURE__ */ u("path", { d: "M19 46v10m-5-5h10M14 89h10", stroke: gold, strokeWidth: "2.5" })
    ] }),
    /* @__PURE__ */ u("text", { x: "108", y: "78", fontSize: "22", fill: gold, children: [
      volts,
      " V DC"
    ] }),
    /* @__PURE__ */ u("text", { x: "108", y: "101", fontSize: "18", children: [
      ohms ?? "?",
      " \u03A9"
    ] }),
    /* @__PURE__ */ u("circle", { cx: "182", cy: "73", r: "16", fill: ink, stroke: blue, strokeWidth: "3" }),
    /* @__PURE__ */ u("text", { x: "182", y: "80", fontSize: "20", children: "A" }),
    /* @__PURE__ */ u("path", { d: "M210 68A64 64 0 0 1 330 68", stroke: blue, strokeWidth: "4", fill: "none" }),
    Array.from({ length: 21 }, (_, i) => /* @__PURE__ */ u("path", { transform: angle(i / 20), d: i % 5 ? "M270 31v5" : "M270 31v10", stroke: paper, strokeWidth: "2" }, i)),
    /* @__PURE__ */ u("path", { transform: angle(amps), d: "M264 12h12l-6 11z", fill: gold }),
    /* @__PURE__ */ u("text", { x: "213", y: "87", children: "0" }),
    /* @__PURE__ */ u("text", { x: "327", y: "87", children: "1" }),
    ohms && /* @__PURE__ */ u("path", { transform: angle(reading), d: "M265 92 270 37 275 92Z", fill: mint }),
    /* @__PURE__ */ u("circle", { cx: "270", cy: "90", r: "6", fill: paper }),
    /* @__PURE__ */ u("text", { x: "270", y: "126", fill: mint, fontSize: "26", children: [
      ohms ? reading : "\u2014",
      " A"
    ] })
  ] });
}
function Charging({ layout: { kw, kwh }, selected }) {
  const duration = hours[selected] || 0;
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 360 150", "aria-hidden": "true", children: [
    /* @__PURE__ */ u("path", { d: "M11 116H201", stroke: edge, strokeWidth: "4" }),
    /* @__PURE__ */ u("rect", { x: "16", y: "22", width: "41", height: "91", rx: "7", fill: paper }),
    /* @__PURE__ */ u("rect", { x: "21", y: "28", width: "31", height: "41", rx: "3", fill: ink }),
    /* @__PURE__ */ u("path", { d: "M40 33 26 51H36L32 64 47 45H37Z", fill: gold }),
    /* @__PURE__ */ u("path", { d: "M51 77V92Q51 108 70 97", fill: "none", stroke: blue, strokeWidth: "5" }),
    /* @__PURE__ */ u("g", { stroke: ink, strokeWidth: "2.5", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("path", { d: "M65 97V80L85 73 104 48Q109 43 119 43H145Q153 43 161 53L177 73 194 79Q201 83 201 99L191 104H76Z", fill: mint }),
      /* @__PURE__ */ u("path", { d: "M96 72 111 52H129V72ZM136 72V52H150L168 72Z", fill: edge }),
      /* @__PURE__ */ u("path", { d: "M65 82h12v8H65Z", fill: hot }),
      /* @__PURE__ */ u("path", { d: "M185 81h13l3 9H185Z", fill: gold }),
      [94, 171].map((x) => /* @__PURE__ */ u("g", { children: [
        /* @__PURE__ */ u("circle", { cx: x, cy: "102", r: "14", fill: edge }),
        /* @__PURE__ */ u("circle", { cx: x, cy: "102", r: "7", fill: paper })
      ] }, x))
    ] }),
    /* @__PURE__ */ u("text", { x: "109", y: "137", fill: gold, fontSize: "17", children: [
      kw,
      " kW \xB7 constant"
    ] }),
    /* @__PURE__ */ u("text", { x: "278", y: "33", fontSize: "16", children: "Grid energy" }),
    /* @__PURE__ */ u("text", { x: "278", y: "64", fontSize: "24", fill: mint, children: [
      duration ? energy(kw, duration) : "\u2014",
      " kWh"
    ] }),
    hours.map((h, i) => /* @__PURE__ */ u("rect", { x: 221 + i * 29, y: "79", width: "26", height: "27", rx: "4", fill: duration >= h ? mint : edge }, h)),
    /* @__PURE__ */ u("path", { d: `M${219 + 58 * kwh / kw} 74v37`, stroke: gold, strokeWidth: "3" }),
    /* @__PURE__ */ u("text", { x: "278", y: "133", children: "\xBD h per block" })
  ] });
}
function Demand({ layout, selected }) {
  const { base, peak, charge } = layout, totals = schedule(layout, selected);
  const y2 = (value) => 124 - 118 * value / (peak + charge);
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 360 150", role: "img", "aria-label": "Average kW per 15 minutes, PM. " + base.map((n, i) => times[i] + " base " + n + (totals[i] > n ? " plus " + charge + " gives " + totals[i] : "")).join(". "), children: [
    /* @__PURE__ */ u("path", { d: `M6 ${y2(peak)}h310`, stroke: gold, strokeWidth: "2.5", strokeDasharray: "6 4" }),
    base.map((load, i) => {
      const x = 38 + i * 62, top = totals[i];
      return /* @__PURE__ */ u("g", { children: [
        /* @__PURE__ */ u("rect", { x: x - 23, y: y2(load), width: "46", height: 124 - y2(load), rx: "3", fill: blue }),
        /* @__PURE__ */ u("text", { x, y: "118", fill: ink, fontSize: "16", children: load }),
        top > load && /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("rect", { x: x - 23, y: y2(top), width: "46", height: y2(load) - y2(top), rx: "2", fill: top > peak ? hot : mint }),
          /* @__PURE__ */ u("text", { x, y: (y2(load) + y2(top)) / 2 + 5, fill: ink, fontSize: "14", children: top })
        ] }),
        /* @__PURE__ */ u("text", { x, y: "143", fill: top > load ? mint : paper, children: times[i] })
      ] }, i);
    }),
    /* @__PURE__ */ u("text", { x: "335", y: y2(peak) + 5, fill: gold, children: peak })
  ] });
}
function lesson(layout, stage, selected) {
  const { volts, amps, kw, kwh, charge, peak } = layout;
  const ready = selected !== -1;
  if (stage === 0) {
    const ohms = resistances[selected], reading = current(volts, ohms);
    return {
      ask: `At ${volts} V DC, which resistance gives ${amps} A?`,
      math: ready ? `${volts} V \xF7 ${ohms} \u03A9 = ${reading} A` : "Volts \xF7 ohms = amps",
      tip: "Ohms (\u03A9) measure resistance. Try a value and watch the current in amps (A).",
      hint: `Divide ${volts} volts by the target current of ${amps} amps to find the resistance in ohms.`,
      miss: reading > amps ? "Current is too high. Try more resistance." : "Current is too low. Try less resistance.",
      why: "At the same voltage, doubling the resistance cuts the current in half."
    };
  }
  if (stage === 1) {
    const duration = hours[selected], reading = energy(kw, duration);
    return {
      ask: `How long must an EV draw ${kw} kW to use ${kwh} kWh from the grid?`,
      math: ready ? `${kw} kW \xD7 ${duration} h = ${reading} kWh` : "Power \xD7 time = energy",
      tip: "Kilowatts (kW) measure power. Kilowatt-hours (kWh) measure energy used over time.",
      hint: `One half hour uses ${energy(kw, 0.5)} kWh. Count how many half hours make ${kwh} kWh.`,
      miss: reading > kwh ? "Too much energy. Shorten the session." : "Too little energy. Try a longer session.",
      why: `Twice the time at the same power would use twice the energy, ${2 * kwh} kWh.`
    };
  }
  const totals = schedule(layout, selected), high = Math.max(...totals);
  return {
    ask: `When can an EV draw ${charge} kW for 30 minutes without raising the ${peak} kW peak?`,
    math: ready ? `Peak ${high} kW \xB7 ${high > peak ? "+" + (high - peak) + " kW" : "unchanged"}` : "15-minute averages \xB7 kW \xB7 PM",
    tip: "Pick a start time. The EV adds power to two bars. Keep both at or below the dashed line.",
    hint: `Each bar must start at ${peak} \u2212 ${charge} = ${peak - charge} kW or less. Find two in a row.`,
    miss: `At ${times[totals.indexOf(high)]} PM the total hits ${high} kW. Try two quieter intervals.`,
    why: `The EV still uses ${charge} kW \xD7 0.5 h = ${charge / 2} kWh. Shifting the time avoids a new peak.`
  };
}
function FieldLab(props) {
  return /* @__PURE__ */ u(Lab, { ...props }, props.seed);
}
function Lab({ seed, initial, onChange, onWin, onExit, onFeedback }) {
  const [state, setState] = d(() => restoreField(seed, initial));
  const [warning, setWarning] = d(false);
  const latest = A(state), sent = A(false), host = A(null);
  const action = A(null), heading = g(), prompt = g();
  const stage = state.answers.length, { selected, checked, hint } = state;
  const station = stations[stage], Graphic = [Circuit, Charging, Demand][stage];
  const layout = fieldLayout(seed), content = lesson(layout, stage, selected);
  const correct = passed(state), solved = fieldSolved(state);
  y(() => {
    if (correct) action.current?.focus();
    else {
      host.current?.focus({ preventScroll: true });
      if (host.current) host.current.scrollTop = 0;
    }
  }, [stage, correct]);
  function edit(move) {
    const next = moveField(latest.current, move);
    if (next === latest.current) return;
    latest.current = next;
    setState(next);
    try {
      onChange(JSON.stringify(next), fieldSolved(next));
      setWarning(false);
    } catch {
      setWarning(true);
    }
    onFeedback?.(passed(next) ? "perfect" : move.kind === "check" ? "miss" : move.kind === "choose" ? "chip" : "light");
  }
  function proceed() {
    if (solved) {
      if (!sent.current) {
        sent.current = true;
        onWin();
      }
    } else edit({ kind: correct ? "next" : "check" });
  }
  function keys(e) {
    e.stopPropagation();
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      onExit();
      return;
    }
    if (e.key === "Tab") {
      const items = e.currentTarget.querySelectorAll("button:not(:disabled),a[href]");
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
    if (/^[1-4]$/.test(e.key) || e.key.toLowerCase() === "h") {
      e.preventDefault();
      if (e.repeat || correct) return;
      host.current?.focus({ preventScroll: true });
      if (e.key.toLowerCase() === "h") edit({ kind: "hint" });
      else edit({ kind: "choose", index: Number(e.key) - 1 });
    } else if (e.key === "Enter" && (e.target === host.current || e.target === action.current || e.target.dataset.fieldChoice === String(selected))) {
      e.preventDefault();
      if (!e.repeat) proceed();
    }
  }
  return /* @__PURE__ */ u(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": heading,
      "aria-describedby": prompt,
      className: fieldLab_default.lab,
      "data-field-stage": stage,
      tabIndex: -1,
      ref: host,
      onKeyDown: keys,
      onKeyUp: (e) => e.stopPropagation(),
      onPointerDown: (e) => e.stopPropagation(),
      children: /* @__PURE__ */ u("div", { className: fieldLab_default.panel, children: [
        /* @__PURE__ */ u("div", { className: fieldLab_default.row, children: [
          /* @__PURE__ */ u("span", { className: fieldLab_default.tag, children: [
            /* @__PURE__ */ u(Gauge, { size: 19 }),
            " Field Lab \xB7 ",
            stage + 1,
            " / 3"
          ] }),
          /* @__PURE__ */ u("button", { type: "button", onClick: onExit, "aria-label": "Exit field lab", children: /* @__PURE__ */ u(X, { size: 20 }) })
        ] }),
        /* @__PURE__ */ u("div", { className: fieldLab_default.progress, "aria-hidden": "true", children: stations.map((v, i) => /* @__PURE__ */ u("span", { "data-status": i < stage || i === stage && correct ? "pass" : i === stage ? "here" : "later" }, v.name)) }),
        /* @__PURE__ */ u("h2", { id: heading, className: "sc-display", children: station.name }),
        /* @__PURE__ */ u("p", { id: prompt, children: content.ask }),
        /* @__PURE__ */ u("div", { className: fieldLab_default.instrument, children: [
          /* @__PURE__ */ u(Graphic, { layout, selected }),
          /* @__PURE__ */ u("div", { className: fieldLab_default.formula, "aria-live": "polite", children: content.math })
        ] }),
        /* @__PURE__ */ u("div", { className: fieldLab_default.options, role: "group", "aria-labelledby": prompt, children: station.options.map((option, i) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            "data-field-choice": i,
            disabled: correct,
            "aria-pressed": selected === i,
            "aria-keyshortcuts": String(i + 1),
            onClick: () => edit({ kind: "choose", index: i }),
            children: option
          },
          option
        )) }),
        /* @__PURE__ */ u("div", { role: "status", className: fieldLab_default.explain, "data-result": correct ? "pass" : hint ? "hint" : checked ? "miss" : "idle", children: correct ? /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u(Check, { size: 20 }),
          " ",
          content.why
        ] }) : hint ? content.hint : checked ? content.miss : content.tip }),
        /* @__PURE__ */ u("div", { className: fieldLab_default.row, children: [
          !correct && /* @__PURE__ */ u("button", { type: "button", "aria-keyshortcuts": "H", "aria-pressed": hint, onClick: () => edit({ kind: "hint" }), children: [
            /* @__PURE__ */ u(CircleQuestionMark, { size: 17 }),
            " ",
            hint ? "Hide hint" : "Hint"
          ] }),
          /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              ref: action,
              className: fieldLab_default.primary,
              "data-field-action": "",
              disabled: selected === -1,
              onClick: proceed,
              children: [
                solved ? "Finish lab" : correct ? "Next" : "Check",
                " ",
                /* @__PURE__ */ u(ArrowRight, { size: 18 })
              ]
            }
          )
        ] }),
        warning && /* @__PURE__ */ u("p", { role: "alert", children: "Couldn\u2019t save. You can still play this session." }),
        /* @__PURE__ */ u("div", { className: fieldLab_default.footer, children: [
          /* @__PURE__ */ u("span", { children: [
            "Simulation",
            /* @__PURE__ */ u("span", { className: fieldLab_default.shortcuts, children: " \xB7 1\u20134 to try \xB7 Enter to check" })
          ] }),
          /* @__PURE__ */ u("a", { href: station.url, target: "_blank", rel: "noopener noreferrer", children: [
            station.source,
            " ",
            /* @__PURE__ */ u(ExternalLink, { size: 13 })
          ] })
        ] })
      ] })
    }
  );
}
export {
  FieldLab as default
};
