"use client";
import {
  A,
  ArrowRight,
  Check,
  CircleQuestionMark,
  Minus,
  Plus,
  Ruler,
  X,
  d,
  g,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/bendLogic.ts
var maxMark = 14;
var maxAngle = 105;
function bendOrders(seed) {
  const roll = Math.imul(seed ^ 46050, 2654435761) >>> 0;
  return [
    { target: 12, takeUp: 5 },
    { target: 13.5 + roll % 4, takeUp: 6 },
    { target: 10.25 + (roll >>> 10) % 15 / 2, takeUp: (roll >>> 5) % 2 ? 4 : 5 }
  ];
}
function inspectBend(state) {
  const { target, takeUp } = bendOrders(state.seed)[state.done.length];
  const length = state.mark + takeUp;
  const delta = length - target;
  const square = state.angle === 90;
  return { target, takeUp, length, delta, square, fit: state.phase === "fit" && square && delta === 0 };
}
var bendSolved = (state) => state.done.length === 2 && inspectBend(state).fit;
var empty = (seed) => ({ seed, done: [], mark: 0, angle: 0, phase: "mark", hint: false });
var validMark = (n) => Number.isFinite(n) && n >= 0 && n <= maxMark && Number.isInteger(n * 4);
var validAngle = (n) => Number.isInteger(n) && n >= 0 && n <= maxAngle;
function moveBend(state, move) {
  const { phase, mark, angle, done, seed } = state;
  const { square, fit } = inspectBend(state);
  if (fit) {
    if (move.kind !== "next" || bendSolved(state)) return state;
    return { ...empty(seed), done: [...done, mark] };
  }
  if (move.kind === "remark" && phase !== "mark") return { ...state, phase: "mark", angle: 0, hint: false };
  if (phase === "mark") {
    if (move.kind === "hint") return { ...state, hint: !state.hint };
    if (move.kind === "set" && validMark(move.value) && move.value !== mark) return { ...state, mark: move.value };
    if (move.kind === "lock") return { ...state, phase: "bend", hint: false };
  } else if (phase === "bend" || !square) {
    if (move.kind === "set" && validAngle(move.value) && move.value !== angle)
      return { ...state, phase: "bend", angle: move.value };
    if (move.kind === "check" && phase === "bend") return { ...state, phase: "fit" };
  }
  return state;
}
function restoreBend(seed, initial) {
  const fresh = empty(seed);
  if (!initial || initial.length > 512) return fresh;
  try {
    const { seed: key, done, mark, angle, phase, hint } = JSON.parse(initial);
    if (key !== seed || !Array.isArray(done) || done.length > 2 || !validMark(mark) || !validAngle(angle) || typeof hint !== "boolean" || !["mark", "bend", "fit"].includes(phase) || (phase === "mark" ? angle !== 0 : hint)) return fresh;
    const orders = bendOrders(seed);
    if (!done.every((m, i) => validMark(m) && m + orders[i].takeUp === orders[i].target)) return fresh;
    return { seed, done, mark, angle, phase, hint };
  } catch {
    return fresh;
  }
}
var radius = 3;
function bendShape(length, angle) {
  const a = angle * Math.PI / 180;
  const stock = length + radius * (Math.PI / 2 - 1);
  const tail = stock - radius * a;
  const arcX = radius * Math.sin(a), arcY = radius * (1 - Math.cos(a));
  return { arcX, arcY, endX: arcX + tail * Math.cos(a), endY: arcY + tail * Math.sin(a), stock };
}

// app/games/day-shift/bender.module.css
var bender_default = { "lab": "bender-lab", "panel": "bender-panel", "row": "bender-row", "tag": "bender-tag", "result": "bender-result", "reading": "bender-reading", "primary": "bender-primary", "board": "bender-board", "tip": "bender-tip", "note": "bender-note", "stamp": "bender-stamp" };

// app/games/day-shift/Bender.tsx
var ink = "var(--arc-ink)";
var edge = "var(--arc-edge)";
var paper = "var(--arc-white)";
var mint = "var(--arc-mint)";
var blue = "var(--arc-blue)";
var gold = "var(--arc-gold)";
var hot = "var(--arc-hot)";
var inches = (n) => (Math.floor(n) || (n === 0 ? "0" : "")) + ["", "\xBC", "\xBD", "\xBE"][n * 4 % 4] + "\u2033";
var x = 155;
var y2 = 141;
var scale = 6.5;
var hub = y2 - radius * scale;
function Tube({ d: d2 }) {
  return /* @__PURE__ */ u("g", { fill: "none", children: [
    /* @__PURE__ */ u("path", { d: d2, stroke: ink, strokeWidth: "19", transform: "translate(0 3)" }),
    /* @__PURE__ */ u("path", { d: d2, stroke: "#62849c", strokeWidth: "15" }),
    /* @__PURE__ */ u("path", { d: d2, stroke: "#b8d6df", strokeWidth: "10", transform: "translate(-1 -1)" }),
    /* @__PURE__ */ u("path", { d: d2, stroke: "#f2fcfa", strokeWidth: "3", transform: "translate(-3 -3)" })
  ] });
}
function Tape({ mark }) {
  const tip = 26 + 22 * mark;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u("rect", { x: "16", y: "101", width: "328", height: "48", rx: "4", fill: ink, stroke: gold, strokeWidth: "2" }),
    /* @__PURE__ */ u("rect", { x: "17", y: "102", width: "326", height: "45", rx: "3", fill: gold }),
    Array.from({ length: 57 }, (_, i) => /* @__PURE__ */ u("path", { d: `M${26 + i * 5.5} 103v${i % 4 === 0 ? 20 : i % 2 ? 7 : 12}`, stroke: ink, strokeWidth: i % 4 ? 1 : 2 }, i)),
    Array.from({ length: 8 }, (_, i) => /* @__PURE__ */ u("text", { x: 26 + i * 44, y: "141", fill: ink, children: 2 * i }, i)),
    /* @__PURE__ */ u(Tube, { d: "M26 87H344" }),
    /* @__PURE__ */ u("path", { d: "M14 72H26V118H15", stroke: paper, strokeWidth: "4", fill: edge }),
    /* @__PURE__ */ u("path", { d: `M26 61H${tip}M26 55v12`, stroke: blue, strokeWidth: "2" }),
    /* @__PURE__ */ u("path", { d: `M${tip} 79v17`, stroke: ink, strokeWidth: "6" }),
    /* @__PURE__ */ u("path", { d: `M${tip} 79v17`, stroke: hot, strokeWidth: "3" }),
    /* @__PURE__ */ u("g", { transform: `translate(${tip} 78) rotate(10)`, stroke: ink, strokeWidth: "2", children: [
      /* @__PURE__ */ u("path", { d: "M-8 -58H8V-17L0 0 -8 -17Z", fill: gold }),
      /* @__PURE__ */ u("path", { d: "M-8 -58V-66H8V-58Z", fill: hot }),
      /* @__PURE__ */ u("path", { d: "M-9 -58H9V-50H-9Z", fill: paper }),
      /* @__PURE__ */ u("path", { d: "M-8 -17H8L0 0Z", fill: "#ffe0af" }),
      /* @__PURE__ */ u("path", { d: "M-3 -6H3L0 0Z", fill: ink }),
      /* @__PURE__ */ u("path", { d: "M-3 -48V-20", stroke: paper })
    ] })
  ] });
}
function Jig({ state }) {
  const { length, target, takeUp, fit, square, delta } = inspectBend(state);
  const { angle } = state, checked = state.phase === "fit", review = checked && square;
  const { arcX, arcY, endX, endY, stock } = bendShape(length, angle);
  const r = radius * scale, ex = x - endX * scale, ey = y2 - endY * scale, top = y2 - target * scale;
  const arc = angle ? `A${r} ${r} 0 0 1 ${x - arcX * scale} ${y2 - arcY * scale}` : "";
  const tube = `M${x + (36 - stock) * scale} ${y2}H${x}${arc}L${ex} ${ey}`;
  const color = fit ? mint : checked ? gold : blue;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u(
      "path",
      {
        d: `M346 ${y2}H${x}a${r} ${r} 0 0 1 -${r} -${r}V${top}`,
        stroke: blue,
        strokeWidth: "3",
        strokeDasharray: "6 4",
        fill: "none"
      }
    ),
    /* @__PURE__ */ u("path", { d: `M89 ${top}H151`, stroke: mint, strokeWidth: "3" }),
    square && /* @__PURE__ */ u("g", { children: [
      /* @__PURE__ */ u("path", { d: `M93 ${top}V${y2}m-6 0h37`, stroke: blue, strokeWidth: "2", fill: "none" }),
      /* @__PURE__ */ u("text", { x: "48", y: (top + y2) / 2 + 6, fill: mint, fontSize: "20", children: inches(target) })
    ] }),
    /* @__PURE__ */ u(Tube, { d: tube }),
    square && /* @__PURE__ */ u("path", { d: `M110 ${ey}H148`, stroke: checked ? color : paper, strokeWidth: "3" }),
    review ? /* @__PURE__ */ u("g", { className: bender_default.stamp, children: [
      /* @__PURE__ */ u("rect", { x: "189", y: "25", width: "151", height: "85", rx: "9", fill: ink, stroke: color, strokeWidth: "2" }),
      /* @__PURE__ */ u("text", { x: "265", y: "50", fill: color, children: fit ? "FITS" : "TOO " + (delta > 0 ? "LONG" : "SHORT") }),
      /* @__PURE__ */ u("text", { x: "265", y: "80", fontSize: "25", fill: paper, children: inches(length) }),
      /* @__PURE__ */ u("path", { d: "M155 99h15v15", stroke: color, strokeWidth: "3", fill: "none" }),
      /* @__PURE__ */ u("path", { d: "M200 96H329", stroke: color, strokeWidth: "5", strokeDasharray: "4 3" })
    ] }) : /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("g", { transform: `translate(${x} ${hub})`, children: [
        /* @__PURE__ */ u("path", { d: "M0 -95A95 95 0 0 1 95 0", fill: "none", stroke: blue, strokeWidth: "2" }),
        Array.from({ length: 22 }, (_, i) => /* @__PURE__ */ u(
          "path",
          {
            transform: `rotate(${i * 5})`,
            d: i % 3 ? "M0 -95v6" : "M0 -98v15",
            stroke: i === 18 ? mint : blue,
            strokeWidth: i === 18 ? 5 : 2
          },
          i
        )),
        /* @__PURE__ */ u("path", { d: "M-21 3Q-17 -22 4 -22L27 3 17 17H-14Z", fill: edge, stroke: blue, strokeWidth: "2" }),
        /* @__PURE__ */ u("g", { transform: `rotate(${angle})`, children: [
          /* @__PURE__ */ u("path", { d: "M0 0V-85", stroke: ink, strokeWidth: "14" }),
          /* @__PURE__ */ u("path", { d: "M0 0V-85", stroke: paper, strokeWidth: "9" }),
          /* @__PURE__ */ u("path", { d: "M-2 0V-85", stroke: blue, strokeWidth: "3" }),
          /* @__PURE__ */ u("rect", { x: "-10", y: "-102", width: "20", height: "43", rx: "6", fill: square ? mint : gold, stroke: ink, strokeWidth: "2" }),
          /* @__PURE__ */ u("path", { d: "M-6 -93H6m-12 8H6m-12 8H6m-12 8H6", stroke: ink, strokeWidth: "3", opacity: ".55" })
        ] }),
        /* @__PURE__ */ u("circle", { r: "10", fill: blue, stroke: ink, strokeWidth: "3" }),
        /* @__PURE__ */ u("path", { d: "M-4 0h8", stroke: ink, strokeWidth: "3" })
      ] }),
      !angle && /* @__PURE__ */ u("g", { transform: `translate(${x - bendShape(takeUp, 0).stock * scale} ${y2})`, children: [
        /* @__PURE__ */ u("path", { d: "M0 -8V8", stroke: hot, strokeWidth: "4" }),
        /* @__PURE__ */ u("path", { d: "M0 9l-8 11h16Z", fill: gold })
      ] }),
      /* @__PURE__ */ u("text", { x: "304", y: "115", fill: mint, fontSize: "22", children: "90\xB0" }),
      /* @__PURE__ */ u("path", { d: "M269 120H340", stroke: mint, strokeWidth: "2", strokeDasharray: "4 4" })
    ] })
  ] });
}
function Bender(props) {
  return /* @__PURE__ */ u(Bench, { ...props }, props.seed);
}
function Bench({ seed, initial, onChange, onWin, onExit, onFeedback }) {
  const [state, setState] = d(() => restoreBend(seed, initial));
  const [warning, setWarning] = d(false);
  const latest = A(state), sent = A(false), host = A(null);
  const action = A(null), heading = g(), prompt = g();
  const { mark, angle, phase, hint } = state, stage = state.done.length;
  const { target, takeUp, fit, delta, length, square } = inspectBend(state);
  const measuring = phase === "mark", checked = phase === "fit", review = checked && square;
  const solved = bendSolved(state), step = measuring ? 0.25 : 1, value = measuring ? mark : angle, max = measuring ? maxMark : maxAngle;
  const reading = measuring ? inches(mark) : angle + "\xB0";
  const tip = fit ? `Square! ${inches(mark)} mark + ${inches(takeUp)} take-up = ${inches(length)}.` : review ? `${inches(Math.abs(delta))} too ${delta > 0 ? "long" : "short"}. Move the mark ${delta > 0 ? "left" : "right"} by ${inches(Math.abs(delta))} on a fresh piece.` : checked ? `${Math.abs(90 - angle)}\xB0 ${angle < 90 ? "short of" : "past"} square. Adjust the handle and try again.` : !measuring ? square ? "Square at 90\xB0. Check your stub against the jig." : "Swing the gold handle to 90\xB0. Use \u2212 or + for single degrees." : hint || stage === 0 ? `Drag the pencil to ${inches(target)} \u2212 ${inches(takeUp)} = ${inches(target - takeUp)}. This shoe adds ${inches(takeUp)} to your mark.` : "Drag the pencil to mark the conduit. Subtract this shoe\u2019s take-up from the target height.";
  y(() => {
    if (review) action.current?.focus();
    else host.current?.focus({ preventScroll: true });
  }, [stage, measuring, review]);
  function edit(move) {
    const prev = latest.current, next = moveBend(prev, move);
    if (next === prev) return;
    latest.current = next;
    setState(next);
    try {
      onChange(JSON.stringify(next), bendSolved(next));
      setWarning(false);
    } catch {
      setWarning(true);
    }
    if (move.kind === "check") onFeedback?.(inspectBend(next).fit ? "perfect" : "miss");
    else if (move.kind !== "set" || next.angle === 90) onFeedback?.("chip");
    else if (measuring ? Number.isInteger(next.mark) : next.angle % 15 === 0) onFeedback?.("light");
  }
  function proceed() {
    if (solved) {
      if (!sent.current) {
        sent.current = true;
        onWin();
      }
    } else edit({ kind: fit ? "next" : review ? "remark" : measuring ? "lock" : "check" });
  }
  function drag(e) {
    if (review || !e.isPrimary) return;
    const svg = e.currentTarget;
    if (e.type === "pointerdown" && e.button === 0) svg.setPointerCapture(e.pointerId);
    const matrix = svg.getScreenCTM();
    if (!svg.hasPointerCapture(e.pointerId) || !matrix) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    if (!measuring && (pt.x < x - 22 || Math.hypot(pt.x - x, hub - pt.y) < 18)) return;
    let n = measuring ? Math.round((pt.x - 26) / 5.5) / 4 : Math.round(Math.atan2(pt.x - x, hub - pt.y) * 180 / Math.PI);
    if (!measuring && Math.abs(90 - n) <= 3) n = 90;
    edit({ kind: "set", value: Math.max(0, Math.min(max, n)) });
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
      const items = e.currentTarget.querySelectorAll("button:not(:disabled),input:not(:disabled)");
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (e.target === first || e.target === host.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && e.target === last) {
        e.preventDefault();
        first.focus();
      }
    } else if (e.key === "Enter" && (e.target === host.current || e.target instanceof HTMLInputElement)) {
      e.preventDefault();
      if (!e.repeat) proceed();
    } else if (!review && e.target === host.current && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      edit({ kind: "set", value: value + (["ArrowRight", "ArrowUp"].includes(e.key) ? step : -step) });
    }
  }
  return /* @__PURE__ */ u(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": heading,
      "aria-describedby": prompt,
      className: bender_default.lab,
      "data-bend-stage": stage,
      "data-bend-phase": phase,
      tabIndex: -1,
      ref: host,
      onKeyDown: keys,
      onKeyUp: (e) => e.stopPropagation(),
      onPointerDown: (e) => e.stopPropagation(),
      children: /* @__PURE__ */ u("div", { className: bender_default.panel, children: [
        /* @__PURE__ */ u("div", { className: bender_default.head, children: [
          /* @__PURE__ */ u("div", { className: bender_default.row, children: [
            /* @__PURE__ */ u("span", { className: bender_default.tag, children: [
              /* @__PURE__ */ u(Ruler, { size: 19 }),
              " Bend Bench \xB7 ",
              stage + 1,
              " / 3"
            ] }),
            /* @__PURE__ */ u("button", { type: "button", onClick: onExit, "aria-label": "Exit bend bench", children: /* @__PURE__ */ u(X, { size: 20 }) })
          ] }),
          /* @__PURE__ */ u("h2", { id: heading, className: "sc-display", children: stage === 0 ? "Practice" : stage === 1 ? "Half-inch test" : "Final order" }),
          /* @__PURE__ */ u("p", { id: prompt, children: [
            "Make a ",
            /* @__PURE__ */ u("b", { children: inches(target) }),
            " conduit stub at ",
            /* @__PURE__ */ u("b", { children: "90\xB0" }),
            "."
          ] }),
          /* @__PURE__ */ u(
            "svg",
            {
              className: bender_default.board,
              viewBox: "0 0 360 168",
              "aria-hidden": "true",
              "data-review": review,
              onPointerDown: drag,
              onPointerMove: drag,
              children: measuring ? /* @__PURE__ */ u(Tape, { mark }) : /* @__PURE__ */ u(Jig, { state })
            }
          )
        ] }),
        /* @__PURE__ */ u("div", { className: bender_default.controls, children: [
          /* @__PURE__ */ u("div", { className: bender_default.reading, children: [
            /* @__PURE__ */ u("span", { children: [
              "Shoe take-up",
              /* @__PURE__ */ u("b", { children: inches(takeUp) })
            ] }),
            /* @__PURE__ */ u("span", { children: [
              "Mark",
              /* @__PURE__ */ u("b", { children: inches(mark) })
            ] }),
            /* @__PURE__ */ u("span", { children: [
              "Angle",
              /* @__PURE__ */ u("b", { children: measuring ? "\u2014" : angle + "\xB0" })
            ] })
          ] }),
          review ? /* @__PURE__ */ u("div", { className: bender_default.result, "data-fit": fit, children: fit ? /* @__PURE__ */ u(k, { children: [
            /* @__PURE__ */ u(Check, {}),
            " Fit verified"
          ] }) : `Jig reads ${inches(length)}` }) : /* @__PURE__ */ u("div", { className: bender_default.row, children: [
            /* @__PURE__ */ u("button", { type: "button", "aria-label": "Decrease", disabled: !value, onClick: () => edit({ kind: "set", value: value - step }), children: /* @__PURE__ */ u(Minus, {}) }),
            /* @__PURE__ */ u(
              "input",
              {
                type: "range",
                "aria-label": measuring ? "Mark in inches" : "Bend angle",
                min: 0,
                max,
                value,
                step,
                "aria-valuetext": reading,
                onChange: (e) => edit({ kind: "set", value: e.target.valueAsNumber })
              }
            ),
            /* @__PURE__ */ u("button", { type: "button", "aria-label": "Increase", disabled: value === max, onClick: () => edit({ kind: "set", value: value + step }), children: /* @__PURE__ */ u(Plus, {}) })
          ] }),
          /* @__PURE__ */ u("div", { className: bender_default.tip, role: "status", "data-miss": checked && !fit, children: tip }),
          /* @__PURE__ */ u("div", { className: bender_default.row, children: [
            measuring && stage > 0 && /* @__PURE__ */ u("button", { type: "button", "aria-pressed": hint, onClick: () => edit({ kind: "hint" }), children: [
              /* @__PURE__ */ u(CircleQuestionMark, { size: 17 }),
              " Hint"
            ] }),
            !measuring && !review && /* @__PURE__ */ u("button", { type: "button", onClick: () => edit({ kind: "remark" }), children: "Re-mark" }),
            /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                ref: action,
                className: bender_default.primary,
                disabled: checked && !square,
                onClick: proceed,
                children: [
                  solved ? "Continue" : fit ? "Next order" : review ? "Fresh piece" : measuring ? "Lock mark" : "Check fit",
                  " ",
                  /* @__PURE__ */ u(ArrowRight, { size: 18 })
                ]
              }
            )
          ] }),
          warning && /* @__PURE__ */ u("p", { role: "alert", children: "Couldn\u2019t save. You can still play." }),
          /* @__PURE__ */ u("div", { className: bender_default.note, children: "Simulated tools \xB7 Unpowered practice" })
        ] })
      ] })
    }
  );
}
export {
  Bender as default
};
