"use client";
import {
  gridTitles,
  inspectGrid,
  makeGrid,
  playTile,
  ports,
  readBoard
} from "./chunk-ZSNRDUFJ.js";
import {
  A,
  ArrowRight,
  BatteryCharging,
  Building2,
  Check,
  CircleQuestionMark,
  Fan,
  Flashlight,
  Lightbulb,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Snowflake,
  Sun,
  T,
  TramFront,
  Undo2,
  Waves,
  X,
  Zap,
  d,
  g,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/night-shift/gridLab.module.css
var gridLab_default = { "lab": "n-gridLab-lab", "card": "n-gridLab-card", "top": "n-gridLab-top", "signal": "n-gridLab-signal", "actions": "n-gridLab-actions", "win": "n-gridLab-win", "read": "n-gridLab-read", "solar": "n-gridLab-solar", "close": "n-gridLab-close", "heading": "n-gridLab-heading", "skyline": "n-gridLab-skyline", "spark": "n-gridLab-spark", "intro": "n-gridLab-intro", "work": "n-gridLab-work", "route": "n-gridLab-route", "tile": "n-gridLab-tile", "trace": "n-gridLab-trace", "star": "n-gridLab-star", "halo": "n-gridLab-halo", "from": "n-gridLab-from", "to": "n-gridLab-to", "battery": "n-gridLab-battery", "gauges": "n-gridLab-gauges", "loads": "n-gridLab-loads", "bar": "n-gridLab-bar", "continue": "n-gridLab-continue", "foot": "n-gridLab-foot" };

// app/games/night-shift/GridLab.tsx
var appliances = [["Fans", Fan], ["Beacon", Flashlight], ["Radio", Radio], ["Cooler", Snowflake], ["Tram", TramFront], ["Pump", Waves]];
var names = ["up", "right", "down", "left"];
var vector = [[0, -1], [1, 0], [0, 1], [-1, 0]];
var directions = (tile) => ports.flatMap((p, i) => tile & p ? [i] : []);
var number = (n) => String(n).padStart(2, "0");
function point(dir, x, y2, r = 25) {
  const [dx, dy] = vector[dir];
  return x + r * dx + " " + (y2 + r * dy);
}
function wire(a, b, x = 25, y2 = 25) {
  return "M" + point(a, x, y2) + "L" + point(a, x, y2, 13) + "Q" + x + " " + y2 + " " + point(b, x, y2, 13) + "L" + point(b, x, y2);
}
var towers = [
  [0, 22, 21],
  [23, 14, 16],
  [41, 27, 24],
  [68, 5, 19],
  [90, 18, 26],
  [118, 25, 17],
  [137, 11, 17],
  [156, 20, 15],
  [173, 25, 22],
  [197, 9, 20],
  [219, 23, 17],
  [239, 27, 35],
  [276, 2, 18],
  [297, 16, 24],
  [324, 23, 17],
  [344, 12, 17]
];
function Skyline({ power, solar, solved }) {
  const id = g();
  return /* @__PURE__ */ u("svg", { className: gridLab_default.skyline, viewBox: "0 0 360 49", "aria-hidden": "true", preserveAspectRatio: "none", children: [
    /* @__PURE__ */ u("defs", { children: /* @__PURE__ */ u("linearGradient", { id, x2: "0", y2: "1", children: [
      /* @__PURE__ */ u("stop", { stopColor: "var(--arc-blue)", stopOpacity: ".12" }),
      /* @__PURE__ */ u("stop", { offset: "1", stopColor: solar ? "var(--arc-gold)" : "var(--arc-blue)", stopOpacity: ".76" })
    ] }) }),
    /* @__PURE__ */ u("rect", { width: "360", height: "49", fill: "url(#" + id + ")" }),
    /* @__PURE__ */ u("circle", { cx: "251", cy: "20", r: solar ? 16 : 10, fill: solar ? "var(--arc-gold)" : "var(--arc-white)" }),
    /* @__PURE__ */ u("path", { d: "M0 22 38 5 51 11 63 9 128 34 210 24 236 20 258 10 268 16 302 7 330 20 360 14V49H0Z", fill: "var(--arc-edge)", opacity: ".76" }),
    /* @__PURE__ */ u("g", { fill: "var(--arc-ink)", children: [
      /* @__PURE__ */ u("path", { d: "M73 6V3H81V6M203 10V5H211V10M279 4V1H291V4M138 14L146 4L154 14" }),
      towers.map(([x, y2, w], i) => /* @__PURE__ */ u("g", { children: [
        /* @__PURE__ */ u("rect", { x, y: y2, width: w, height: 49 - y2 }),
        /* @__PURE__ */ u("rect", { x, y: y2, width: w, height: "1", fill: "var(--arc-blue)", opacity: ".38" }),
        Array.from({ length: Math.floor(w / 6) * Math.floor((43 - y2) / 6) }, (_, j) => {
          const on = (i * 73 + j * 41) % 101 < power * 101;
          return /* @__PURE__ */ u(
            "rect",
            {
              x: x + 3 + j % Math.floor(w / 6) * 6,
              y: y2 + 4 + Math.floor(j / Math.floor(w / 6)) * 6,
              width: "3.3",
              height: "3.2",
              rx: ".35",
              fill: on ? j % 4 ? "var(--arc-gold)" : "var(--arc-mint)" : "var(--arc-edge)",
              opacity: on ? 1 : 0.37
            },
            j
          );
        })
      ] }, x)),
      [17, 111, 227, 315].map((x, i) => /* @__PURE__ */ u("g", { transform: "translate(" + x + " " + (i % 2 ? 17 : 13) + ")", children: /* @__PURE__ */ u("path", { d: "M-1 0Q3 16 -3 36H2Q5 12 0 0M0 0Q-4 -12 -14 -4Q-8 -4 -3 0Q-15 -2 -12 8Q-5 1 -2 2Q-8 5 -6 12Q-2 5 1 3Q8 6 9 13Q10 4 4 1Q9 0 14 4Q14 -4 4 -2Q8 -9 12 -9Q2 -10 0 0" }) }, x))
    ] }),
    solved && [31, 92, 153, 186, 253, 304, 340].map((x, i) => /* @__PURE__ */ u(
      "path",
      {
        className: gridLab_default.spark,
        style: { animationDelay: i % 3 * 0.14 + "s" },
        fill: i % 2 ? "var(--arc-gold)" : "var(--arc-mint)",
        transform: "translate(" + x + " " + (12 + i % 3 * 8) + ")",
        d: "M0 -7 1.6 -1.6 7 0 1.6 1.6 0 7 -1.6 1.6 -7 0 -1.6 -1.6Z"
      },
      x
    ))
  ] });
}
function GridLab(props) {
  return /* @__PURE__ */ u(Puzzle, { ...props }, [props.level, props.seed, !!props.daily, props.practice].join("-"));
}
function Puzzle({ location, level, seed, practice, daily, initial, onBoard, onSolve, onExit, onFeedback }) {
  const board = T(() => makeGrid(level, seed), [level, seed]);
  const [progress, setProgress] = d(() => readBoard(board, initial) ?? {
    values: board.initial,
    moves: 0,
    hints: 0,
    assist: false
  });
  const [saveFailed, setSaveFailed] = d(false);
  const current = A(progress);
  const history = A([]);
  const changedTile = A(-1);
  const { values, moves, assist, hints: mistakes } = progress;
  const state = inspectGrid(board, values);
  const { solved, hintIndex, hintStep } = state;
  const title = g(), instructions = g();
  const frame = A(null), next = A(null);
  const sent = A(false);
  y(() => {
    frame.current?.focus({ preventScroll: true });
  }, []);
  y(() => {
    if (solved) next.current?.focus();
  }, [solved]);
  function keys(e) {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      onExit();
      return;
    }
    if (!solved && e.key.toLowerCase() === "z" && (e.metaKey || e.ctrlKey) && !e.shiftKey) {
      e.preventDefault();
      undo();
      return;
    }
    if (!solved && e.key.startsWith("Arrow")) {
      const grid = Array.from(e.currentTarget.querySelectorAll("button[data-control]"));
      const at = grid.indexOf(document.activeElement);
      if (at === -1 && document.activeElement !== frame.current) return;
      e.preventDefault();
      const columns = board.kind === "route" ? board.n : 2;
      const horizontal = e.key === "ArrowLeft" || e.key === "ArrowRight";
      const delta = (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) * (horizontal ? 1 : columns);
      let i = at < 0 ? 0 : at + delta;
      while (i >= 0 && i < grid.length) {
        if (at >= 0 && horizontal && Math.floor(at / columns) !== Math.floor(i / columns)) break;
        if (!grid[i].disabled) {
          grid[i].focus();
          break;
        }
        if (board.kind === "solar" && !horizontal) {
          grid[i ^ 1].focus();
          break;
        }
        i += at < 0 ? 1 : delta;
      }
      return;
    }
    if (e.key !== "Tab") return;
    const buttons = e.currentTarget.querySelectorAll("button:not(:disabled)");
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === frame.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  function update(save, feedback) {
    current.current = save;
    setProgress(save);
    const solvedNow = inspectGrid(board, save.values).solved;
    if (onBoard) {
      try {
        onBoard({ ...save, values: save.values.slice() }, solvedNow);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    }
    if (!solvedNow) onFeedback?.(feedback);
  }
  function remember(last) {
    if (history.current.length >= 64) history.current.shift();
    history.current.push(last);
  }
  function move(i, step = 1) {
    const last = current.current;
    const before = inspectGrid(board, last.values);
    if (before.solved) return;
    const changed = playTile(board, last.values, i, step);
    if (changed[i] === last.values[i]) return;
    const after = inspectGrid(board, changed);
    let sound = "chip";
    if (before.kind === "route" && after.kind === "route" && before.live.length < after.live.length) sound = "light";
    if (board.kind === "solar" && after.kind === "solar") {
      if (after.stored > board.target) sound = "miss";
      else if (step > 0) sound = "light";
      if ((changed[i] === 3 || changed[i] === 0) && frame.current) {
        const buttons = frame.current.querySelectorAll("button[data-control]");
        const btn = 2 * i + (step === 1 ? 1 : 0);
        if (buttons[btn] === document.activeElement) buttons[btn ^ 1]?.focus({ preventScroll: true });
      }
    }
    if (board.kind === "balance" && before.kind === "balance" && after.kind === "balance") {
      if (Math.abs(after.loads[0] - board.capacity[0]) < Math.abs(before.loads[0] - board.capacity[0])) sound = "light";
    }
    remember(last);
    changedTile.current = i;
    update({ values: changed, moves: last.moves + 1, hints: last.hints, assist: false }, sound);
  }
  function hint() {
    const last = current.current;
    const view = inspectGrid(board, last.values);
    if (view.solved) return;
    if (last.assist) {
      move(view.hintIndex, view.hintStep);
      return;
    }
    changedTile.current = -1;
    update({ ...last, assist: true, hints: last.hints + 1 }, "chip");
  }
  function reset() {
    const last = current.current;
    if (inspectGrid(board, last.values).solved) return;
    if (last.moves) remember(last);
    changedTile.current = -1;
    update({ values: board.initial, moves: 0, hints: last.hints, assist: false }, "dash");
  }
  function undo() {
    if (inspectGrid(board, current.current.values).solved) return;
    const previous = history.current.pop();
    if (!previous) return;
    changedTile.current = -1;
    update({ ...previous, hints: current.current.hints, assist: false }, "dash");
  }
  let instruction = "", summary = "", tip = "", lesson = "", power = 0;
  let visual;
  if (board.kind === "route" && state.kind === "route") {
    const { n, path, checkpoints } = board;
    instruction = checkpoints.length ? "Rotate tiles to light both stars and the city." : "Tap tiles to turn them. Link the bolt to the city.";
    const first = path[0], last = path[path.length - 1];
    const end = state.flow[state.flow.length - 1];
    summary = state.arrived && !solved ? "The city is lit. Connect both stars." : !end ? "Start at the bolt. Turn its tile to face left." : state.live.length + (state.live.length === 1 ? " tile powered" : " tiles powered") + (checkpoints.length ? "  \xB7  " + state.lit + "/2 stars" : " \xB7 Follow the spark");
    tip = "Rotate row " + (Math.floor(hintIndex / n) + 1) + ", column " + (hintIndex % n + 1) + " clockwise.";
    power = solved ? 1 : state.live.length / (n * n);
    lesson = checkpoints.length ? "Both stars share a route. A break before the first cuts power to both." : "One continuous path powered " + state.live.length + " tiles. Any gap would cut power to the tiles beyond it.";
    const currentPath = state.flow.map(({ cell, entry, out }, index) => {
      const segment = wire(ports.indexOf(entry), ports.indexOf(out), cell % n * 50 + 25, Math.floor(cell / n) * 50 + 25);
      return index ? "L" + segment.slice(1) : segment;
    }).join(" ");
    const pulse = end ? point(ports.indexOf(end.out), end.cell % n * 50 + 25, Math.floor(end.cell / n) * 50 + 25, 23) : "2 " + (Math.floor(first / n) * 50 + 25);
    const [cx, cy] = pulse.split(" ");
    visual = /* @__PURE__ */ u("div", { className: gridLab_default.route, style: { gridTemplateColumns: "repeat(" + n + ",1fr)" }, children: [
      /* @__PURE__ */ u("span", { className: gridLab_default.from, style: { top: (Math.floor(first / n) + 0.5) / n * 100 + "%" }, children: /* @__PURE__ */ u(Zap, { fill: "currentColor" }) }),
      /* @__PURE__ */ u("span", { className: gridLab_default.to, "data-live": state.arrived, style: { top: (Math.floor(last / n) + 0.5) / n * 100 + "%" }, children: /* @__PURE__ */ u(Building2, {}) }),
      values.map((value, i) => {
        const live = state.live.includes(i), star = checkpoints.includes(i);
        const dirs = directions(value);
        const route = wire(dirs[0], dirs[1]);
        const label = "Row " + (1 + Math.floor(i / n)) + ", column " + (i % n + 1) + ". " + dirs.map((d2) => names[d2]).join(" to ") + (star ? ", star" : "") + (i === first ? ", station" : "") + (i === last ? ", city" : "") + (live ? ", powered" : "") + ". Turn clockwise";
        return /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            "data-control": "",
            disabled: solved,
            onClick: () => move(i),
            "aria-label": label,
            className: gridLab_default.tile,
            "data-live": live,
            "data-hint": assist && i === hintIndex,
            children: [
              /* @__PURE__ */ u("svg", { "data-turn": changedTile.current === i, viewBox: "0 0 50 50", "aria-hidden": "true", children: [
                /* @__PURE__ */ u("path", { d: route, stroke: "var(--arc-ink)", strokeWidth: "13", fill: "none" }),
                /* @__PURE__ */ u("path", { d: route, stroke: "currentColor", strokeWidth: "8", fill: "none", opacity: ".52" }),
                /* @__PURE__ */ u("path", { d: route, stroke: "currentColor", strokeWidth: "3", fill: "none" }),
                dirs.map((d2) => /* @__PURE__ */ u("rect", { x: "18", y: "1.5", width: "14", height: "3.3", rx: "1.2", transform: "rotate(" + d2 * 90 + " 25 25)", fill: "currentColor" }, d2))
              ] }, changedTile.current === i ? moves : -1),
              star && /* @__PURE__ */ u("svg", { className: gridLab_default.star, viewBox: "0 0 50 50", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: "M25 10 29.5 19 40 21 32.5 28.5 34 39 25 34 16 39 17.5 28.5 10 21 20.5 19Z", fill: "currentColor", stroke: "var(--arc-ink)", strokeWidth: "2" }) })
            ]
          },
          i
        );
      }),
      /* @__PURE__ */ u("svg", { className: gridLab_default.trace, "aria-hidden": "true", viewBox: "0 0 " + n * 50 + " " + n * 50, children: [
        currentPath && /* @__PURE__ */ u("path", { d: currentPath, stroke: "var(--arc-white)", strokeWidth: "2.8", strokeLinecap: "round", fill: "none" }),
        !state.arrived && /* @__PURE__ */ u("g", { children: [
          /* @__PURE__ */ u("circle", { className: gridLab_default.halo, cx, cy, r: "8", fill: "var(--arc-gold)" }),
          /* @__PURE__ */ u("circle", { cx, cy, r: "4.4", fill: "var(--arc-white)", stroke: "var(--arc-gold)", strokeWidth: "2" })
        ] })
      ] })
    ] });
  }
  if (board.kind === "balance" && state.kind === "balance") {
    instruction = level === 4 ? "Swap loads between grids. The base stays put." : "Tap a load to swap grids. Keep both within capacity.";
    const over = state.loads.findIndex((v, i) => v > board.capacity[i]);
    summary = over < 0 ? "Both grids stable" : "Grid " + (over ? "B" : "A") + " is " + (state.loads[over] - board.capacity[over]) + " kW over capacity.";
    if (!solved) tip = "Move " + appliances[board.items[hintIndex]][0] + " to grid " + (values[hintIndex] ? "A." : "B.");
    const total = state.loads[0] + state.loads[1];
    power = solved ? 1 : 1 - Math.abs(state.loads[0] - board.capacity[0]) * 2 / total;
    lesson = level === 4 ? "Grid A had " + (board.capacity[0] - board.fixed[0]) + " kW free for new loads. The other " + board.fixed[0] + " kW went to its base." : "The same " + total + " kW fits when split across the grids. Each load still draws its original power.";
    visual = /* @__PURE__ */ u("div", { children: [
      /* @__PURE__ */ u("div", { className: gridLab_default.gauges, children: state.loads.map((amount, i) => /* @__PURE__ */ u("div", { "data-over": amount > board.capacity[i], "data-b": !!i, children: [
        /* @__PURE__ */ u("span", { children: [
          "Grid ",
          i ? "B" : "A",
          board.fixed[i] > 0 ? " \xB7 " + board.fixed[i] + " kW base" : ""
        ] }),
        /* @__PURE__ */ u("strong", { children: [
          amount,
          " / ",
          board.capacity[i],
          " kW"
        ] }),
        /* @__PURE__ */ u("div", { className: gridLab_default.bar, children: [
          /* @__PURE__ */ u("i", { style: { width: Math.min(100, amount / board.capacity[i] * 100) + "%" } }),
          !!board.fixed[i] && /* @__PURE__ */ u("b", { style: { width: board.fixed[i] / board.capacity[i] * 100 + "%" } })
        ] })
      ] }, i)) }),
      /* @__PURE__ */ u("div", { className: gridLab_default.loads, children: board.items.map((id, i) => {
        const [name, Icon] = appliances[id];
        return /* @__PURE__ */ u(
          "button",
          {
            "data-control": "",
            type: "button",
            disabled: solved,
            onClick: () => move(i),
            "data-b": !!values[i],
            "data-hint": assist && i === hintIndex,
            "aria-label": name + ", " + board.watts[i] + " kW on grid " + (values[i] ? "B. Move to A" : "A. Move to B"),
            children: [
              /* @__PURE__ */ u(Icon, {}),
              /* @__PURE__ */ u("span", { children: [
                name,
                /* @__PURE__ */ u("b", { children: [
                  board.watts[i],
                  " kW"
                ] })
              ] }),
              /* @__PURE__ */ u("em", { children: values[i] ? "B" : "A" }, values[i])
            ]
          },
          i
        );
      }) })
    ] });
  }
  if (board.kind === "solar" && state.kind === "solar") {
    instruction = "Set sun hours to hit the target. Power \xD7 hours = energy.";
    const diff = board.target - state.stored;
    summary = diff > 0 ? diff + " kWh to go" : diff < 0 ? -diff + " kWh too much" : "Full charge";
    power = solved ? 1 : Math.max(0, 1 - Math.abs(diff) / board.target);
    if (!solved) tip = (hintStep > 0 ? "Add" : "Remove") + " one hour " + (hintStep > 0 ? "on" : "from") + " the " + board.power[hintIndex] + " kW roof.";
    const used = values.findIndex((v) => v > 0);
    lesson = "The " + board.power[used] + " kW roof produced " + board.power[used] * values[used] + " kWh over " + values[used] + " " + (values[used] === 1 ? "hour" : "hours") + ". Your roofs supplied " + board.target + " kWh together.";
    visual = /* @__PURE__ */ u("div", { children: [
      /* @__PURE__ */ u("div", { className: gridLab_default.battery, "data-over": diff < 0, children: [
        /* @__PURE__ */ u("div", { className: gridLab_default.read, children: [
          /* @__PURE__ */ u(BatteryCharging, {}),
          " ",
          state.stored,
          " / ",
          board.target,
          " kWh"
        ] }),
        /* @__PURE__ */ u("div", { className: gridLab_default.bar, children: /* @__PURE__ */ u("i", { style: { width: Math.min(100, state.stored / board.target * 100) + "%" } }) })
      ] }),
      board.power.map((power2, i) => /* @__PURE__ */ u("div", { className: gridLab_default.solar, "data-lit": values[i] > 0, children: [
        /* @__PURE__ */ u("span", { children: [
          /* @__PURE__ */ u(Sun, {}),
          power2,
          " kW"
        ] }),
        /* @__PURE__ */ u("button", { "data-control": "", type: "button", disabled: solved || !values[i], onClick: () => move(i, -1), "data-hint": assist && hintIndex === i && hintStep < 0, "aria-label": "Remove hour from " + power2 + " kW roof", children: /* @__PURE__ */ u(Minus, {}) }),
        /* @__PURE__ */ u("b", { children: [
          values[i],
          " h"
        ] }),
        /* @__PURE__ */ u("button", { "data-control": "", type: "button", disabled: solved || values[i] === 3, onClick: () => move(i, 1), "data-hint": assist && hintIndex === i && hintStep > 0, "aria-label": "Add hour to " + power2 + " kW roof", children: /* @__PURE__ */ u(Plus, {}) }),
        /* @__PURE__ */ u("strong", { children: [
          power2 * values[i],
          " kWh"
        ] }, values[i])
      ] }, i))
    ] });
  }
  return /* @__PURE__ */ u(
    "div",
    {
      ref: frame,
      className: gridLab_default.lab,
      tabIndex: -1,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": title,
      "aria-describedby": instructions,
      onKeyDown: keys,
      onKeyUp: (e) => e.stopPropagation(),
      onPointerDown: (e) => e.stopPropagation(),
      children: /* @__PURE__ */ u("div", { className: gridLab_default.card, "data-solved": solved, children: [
        /* @__PURE__ */ u("div", { className: gridLab_default.heading, children: [
          /* @__PURE__ */ u("div", { className: gridLab_default.top, children: [
            /* @__PURE__ */ u("span", { children: [
              /* @__PURE__ */ u(Zap, { size: 16, fill: "currentColor" }),
              " Grid lab \xB7 ",
              location || (daily ? "Daily" : practice ? "Practice" : "Roof") + " " + number(level + 1)
            ] }),
            /* @__PURE__ */ u("button", { type: "button", className: gridLab_default.close, onClick: onExit, "aria-label": "Exit puzzle", children: /* @__PURE__ */ u(X, {}) })
          ] }),
          /* @__PURE__ */ u("h2", { id: title, className: "sc-display", children: gridTitles[level] }),
          /* @__PURE__ */ u(Skyline, { power, solar: board.kind === "solar", solved }),
          /* @__PURE__ */ u("p", { id: instructions, className: gridLab_default.intro, children: instruction }),
          saveFailed && /* @__PURE__ */ u("p", { role: "alert", className: gridLab_default.intro, children: "Progress couldn\u2019t be saved. Keep this tab open to finish." })
        ] }),
        /* @__PURE__ */ u("div", { className: gridLab_default.work, children: visual }),
        /* @__PURE__ */ u("div", { className: gridLab_default.foot, children: [
          /* @__PURE__ */ u("div", { "aria-live": "polite", "aria-atomic": "true", children: solved ? /* @__PURE__ */ u("div", { className: gridLab_default.win, children: [
            /* @__PURE__ */ u("b", { children: [
              /* @__PURE__ */ u(Check, {}),
              " ",
              level === 4 ? "Transformer stabilized" : "Power restored",
              " \xB7 ",
              moves,
              " ",
              moves === 1 ? "move" : "moves"
            ] }),
            /* @__PURE__ */ u("p", { children: lesson })
          ] }) : /* @__PURE__ */ u("p", { className: gridLab_default.signal, "data-assist": assist, children: [
            assist ? /* @__PURE__ */ u(Lightbulb, {}) : /* @__PURE__ */ u(Zap, {}),
            assist ? tip : summary
          ] }) }),
          solved ? /* @__PURE__ */ u("button", { type: "button", ref: next, className: gridLab_default.continue, onClick: () => {
            if (!sent.current) {
              sent.current = true;
              onSolve(mistakes, moves);
            }
          }, children: [
            "Continue ",
            /* @__PURE__ */ u(ArrowRight, {})
          ] }) : /* @__PURE__ */ u("div", { className: gridLab_default.actions, children: [
            /* @__PURE__ */ u("button", { type: "button", onClick: reset, children: [
              /* @__PURE__ */ u(RotateCcw, {}),
              " Reset"
            ] }),
            /* @__PURE__ */ u("button", { type: "button", onClick: undo, "aria-label": "Undo move", title: "Undo move", disabled: !history.current.length, children: /* @__PURE__ */ u(Undo2, {}) }),
            /* @__PURE__ */ u("button", { type: "button", onClick: hint, "data-on": assist, children: [
              /* @__PURE__ */ u(CircleQuestionMark, {}),
              " ",
              assist ? "Do it" : "Hint"
            ] }),
            /* @__PURE__ */ u("span", { children: [
              number(moves),
              " ",
              moves === 1 ? "move" : "moves"
            ] })
          ] })
        ] })
      ] })
    }
  );
}
export {
  GridLab as default
};
