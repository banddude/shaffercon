"use client";
import {
  award,
  jobLayout,
  landingZone,
  names,
  neighbors,
  nextStar,
  points,
  restore,
  scoreCap,
  totals
} from "./chunk-UC6JDVA2.js";
import {
  A,
  ArrowRight,
  Check,
  ChevronRight,
  CircleQuestionMark,
  Clapperboard,
  Flag,
  Footprints,
  Moon,
  Play,
  Star,
  Sun,
  T,
  Telescope,
  Undo2,
  Utensils,
  X,
  Zap,
  d,
  g,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/jobs.module.css
var jobs_default = { "jobs": "jobs-jobs", "panel": "jobs-panel", "header": "jobs-header", "result": "jobs-result", "board": "jobs-board", "score": "jobs-score", "tag": "jobs-tag", "win": "jobs-win", "action": "jobs-action", "row": "jobs-row", "tools": "jobs-tools", "trick": "jobs-trick", "sequence": "jobs-sequence", "ticket": "jobs-ticket", "close": "jobs-close", "track": "jobs-track", "intro": "jobs-intro", "note": "jobs-note", "spectrum": "jobs-spectrum", "sign": "jobs-sign", "pads": "jobs-pads", "ingredients": "jobs-ingredients", "pad": "jobs-pad", "truck": "jobs-truck", "prep": "jobs-prep", "taco": "jobs-taco", "target": "jobs-target", "carry": "jobs-carry", "drop": "jobs-drop", "glow": "jobs-glow", "sky": "jobs-sky", "star": "jobs-star", "beach": "jobs-beach", "coast": "jobs-coast", "rail": "jobs-rail" };

// app/games/day-shift/SideJobs.tsx
var artwork = { marquee: Clapperboard, tacos: Utensils, skate: Footprints, stars: Telescope };
var victories = {
  marquee: "Showtime! Both light sequences are back in sync.",
  tacos: "Order up! Two fresh tacos, exactly as requested.",
  skate: "Clean line! Three tricks by the river.",
  stars: "All nine stars connected. The sky map is complete."
};
var neon = [Moon, Star, Zap, Sun];
var symbols = ["Moon", "Star", "Bolt", "Sun"];
var toppings = ["Beans", "Greens", "Salsa", "Cheese", "Onion", "Lime"];
var tricks = ["Ollie", "Kickflip", "Shove-it"];
var tint = ["blue", "mint", "gold", "hot"];
var css = (props) => props;
function SideJobs(props) {
  return /* @__PURE__ */ u(Round, { ...props }, props.kind + ":" + props.seed);
}
function Round({ kind, seed, initial, onExit, onWin, onChange, onFeedback, onPad }) {
  const layout = T(() => jobLayout(seed), [seed]);
  const [game, setGame] = d(() => restore(kind, seed, initial));
  const latest = A(game);
  const { step, help, trail, misses, tick, score } = game;
  const [message, say] = d("");
  const [warning, setWarning] = d(false);
  const [replay, setReplay] = d(0);
  const [flash, setFlash] = d(0);
  const timer = A(0);
  const playPad = A(onPad);
  const dialog = A(null);
  const accept = A(null);
  const sent = A(false);
  const heading = g();
  const Icon = artwork[kind];
  const total = totals[kind], done = step === total;
  const round = step < 3 ? 1 : 2, index = round === 1 ? step : step - 3;
  const pattern = kind === "tacos" ? layout.tacos : layout.marquee;
  const order = T(() => round === 1 ? pattern.slice(0, 3) : pattern.slice(3), [round, pattern]);
  y(() => {
    playPad.current = onPad;
  }, [onPad]);
  y(() => {
    dialog.current?.focus({ preventScroll: true });
  }, []);
  y(() => {
    if (done) accept.current?.focus();
  }, [done]);
  y(() => {
    if (kind !== "marquee" || help || done) {
      setFlash(-1);
      return;
    }
    let i = -1;
    function next() {
      i++;
      if (i >= order.length) {
        setFlash(-1);
        say("");
        return;
      }
      setFlash(i);
      playPad.current?.(order[i]);
      timer.current = window.setTimeout(next, round === 1 ? 720 : 595);
    }
    next();
    return () => window.clearTimeout(timer.current);
  }, [kind, help, done, order, round, replay]);
  function edit(patch, feedback = "") {
    if (latest.current.step === total) return;
    const next = { ...latest.current, ...patch };
    latest.current = next;
    setGame(next);
    say(feedback);
    try {
      onChange(JSON.stringify(next));
      setWarning(false);
    } catch {
      setWarning(true);
    }
  }
  function advance(perfect, patch, feedback = "") {
    const current = latest.current;
    if (current.step >= total) return;
    const earned = award(current, perfect);
    if (kind !== "marquee") onFeedback?.(perfect && !current.misses ? "perfect" : "chip");
    edit({ ...patch, step: current.step + 1, score: earned, misses: 0 }, feedback);
  }
  function choose(item, centered = true) {
    const current = latest.current;
    if (current.step >= total) return;
    window.clearTimeout(timer.current);
    setFlash(-1);
    const taco = kind === "tacos";
    if (!taco) onPad?.(item);
    if (item !== pattern[current.step]) {
      onFeedback?.("miss");
      const prompt = taco ? "Check your ticket. Add " + toppings[pattern[current.step]] + " next." : "Try " + symbols[pattern[current.step]] + " next.";
      edit({ misses: current.misses + 1 }, prompt);
      return;
    }
    if (taco) {
      advance(centered, {}, current.step === 2 ? "Served! Your second ticket is in." : centered ? "Bullseye! Perfect garnish." : "Nice toss. Aim for the ring for a bonus.");
    } else {
      advance(!current.help, {}, current.step === 2 ? "In sync! Watch the finale." : "");
    }
  }
  function undo() {
    const current = latest.current;
    if (!current.step || current.step === total) return;
    const cost = scoreCap(kind, current.step) - scoreCap(kind, current.step - 1);
    edit({ step: current.step - 1, score: Math.max(0, current.score - cost), trail: current.trail.slice(0, -1), help: false });
  }
  function trace(i, drag = false) {
    const current = latest.current;
    if (current.step === total) return;
    const route = current.trail;
    if (i === route[route.length - 1]) return;
    if (drag && route.length > 1 && i === route[route.length - 2]) {
      undo();
      return;
    }
    if (!neighbors(layout, route).includes(i)) {
      if (!drag) {
        say(i === layout.finish ? "Finish at the flag after every other star." : "Follow a line to a new star.");
        onFeedback?.("miss");
      }
      return;
    }
    advance(!current.help, { trail: [...route, i], help: false });
  }
  function keys(e) {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      onExit();
      return;
    }
    if (!done && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (kind === "stars") trace(i);
      if (kind === "tacos" && i < 6 || kind === "marquee" && i < 4) choose(i);
    }
    if (!done && kind === "skate" && e.code === "Space" && (e.target === dialog.current || e.target.hasAttribute("data-trick"))) {
      e.preventDefault();
      if (!e.repeat) dialog.current?.querySelector("[data-trick]")?.click();
    }
    if (e.key !== "Tab") return;
    const available = e.currentTarget.querySelectorAll("button:not(:disabled)");
    const a = available[0], b = available[available.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === dialog.current)) {
      e.preventDefault();
      b.focus();
    } else if (!e.shiftKey && document.activeElement === b) {
      e.preventDefault();
      a.focus();
    }
  }
  let intro = "", signal = "", board, tools;
  if (kind === "marquee") {
    intro = "Watch the lights. Play the tune back in order.";
    signal = flash >= 0 && !help ? "Light " + (flash + 1) + " \xB7 " + symbols[order[flash]] : "Your turn. Tap light " + (index + 1) + " of " + order.length + ".";
    board = /* @__PURE__ */ u("div", { className: jobs_default.theater, children: [
      /* @__PURE__ */ u("div", { className: jobs_default.sign, children: [
        /* @__PURE__ */ u("b", { children: "\u2605 SUNSET CINEMA \u2605" }),
        /* @__PURE__ */ u("div", { className: jobs_default.sequence, "aria-label": "Act " + round, children: order.map((n, i) => {
          const Shape = neon[n], reveal = help || i <= flash || i < index || done;
          return /* @__PURE__ */ u(
            "span",
            {
              "data-tone": reveal ? tint[n] : void 0,
              "data-on": i === flash && !help,
              "data-ok": i < index,
              role: "img",
              "aria-label": reveal ? symbols[n] : "Hidden light " + (i + 1),
              children: reveal ? /* @__PURE__ */ u(Shape, { "aria-hidden": true }) : i + 1
            },
            round + "-" + i
          );
        }) })
      ] }),
      /* @__PURE__ */ u("div", { className: jobs_default.spectrum, "aria-hidden": "true", children: Array.from({ length: 32 }, (_, i) => {
        const hit = flash >= 0 && !help ? order[flash] : step > 0 ? pattern[step - 1] : 0;
        return /* @__PURE__ */ u(
          "i",
          {
            "data-tone": tint[Math.floor(i / 8)],
            style: { height: (Math.floor(i / 8) === hit ? 99 : 50) * (0.32 + 0.68 * (0.5 + 0.5 * Math.sin(i * 7 + hit))) + "%" }
          },
          i
        );
      }) }),
      /* @__PURE__ */ u("div", { className: jobs_default.pads, children: neon.map((Shape, i) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: done,
          "data-tone": tint[i],
          className: jobs_default.pad,
          onClick: () => choose(i),
          "data-on": !help && flash >= 0 && order[flash] === i,
          "aria-label": i + 1 + " " + symbols[i],
          children: [
            /* @__PURE__ */ u(Shape, {}),
            /* @__PURE__ */ u("span", { children: [
              i + 1,
              " ",
              symbols[i]
            ] })
          ]
        },
        i
      )) })
    ] });
    tools = /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("button", { type: "button", onClick: () => {
        if (help) edit({ help: false });
        say("");
        setReplay((n) => n + 1);
      }, children: [
        /* @__PURE__ */ u(Play, {}),
        " Replay"
      ] }),
      /* @__PURE__ */ u("button", { type: "button", "aria-pressed": help, onClick: () => edit({ help: !help }), children: [
        /* @__PURE__ */ u(CircleQuestionMark, {}),
        " ",
        help ? "Hide" : "Show"
      ] })
    ] });
  }
  if (kind === "tacos") {
    intro = "Follow the ticket. Tap to toss or drag into the ring for extra points.";
    signal = done ? "" : "Next up, " + toppings[pattern[step]] + ".";
    board = /* @__PURE__ */ u(Kitchen, { order, round, index, done, choose });
  }
  if (kind === "stars") {
    const available = neighbors(layout, trail);
    const hint = help ? nextStar(layout, trail) : void 0;
    const last = trail[trail.length - 1];
    intro = "Tap or drag from the glowing star. Visit every star once, then reach the flag.";
    signal = hint !== void 0 ? "Go to star " + (hint + 1) + "." : help || !available.length ? "Dead end. Undo the last line." : "From star " + (last + 1) + " try " + available.map((i) => i + 1).join(", ") + ".";
    board = /* @__PURE__ */ u(Sky, { layout, trail, hint, done, trace });
    tools = /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("button", { type: "button", disabled: !step, onClick: undo, children: [
        /* @__PURE__ */ u(Undo2, {}),
        " Undo"
      ] }),
      /* @__PURE__ */ u("button", { type: "button", "aria-pressed": help, onClick: () => edit({ help: !help }), children: [
        /* @__PURE__ */ u(CircleQuestionMark, {}),
        " ",
        help ? "Hide" : "Hint"
      ] })
    ] });
  }
  if (kind === "skate") {
    intro = help ? "Move the board into the striped zone. Then land your trick." : "Tap Land or press Space in the striped zone. Hit the gold stripe for a perfect landing.";
    const target = layout.skate[Math.min(step, 2)];
    const zone = landingZone(target, step, misses);
    signal = help ? "Marker " + tick + " \xB7 Target " + zone.low + "\u2013" + zone.high : step ? tricks[step - 1] + " landed!" : "Three tricks. Unlimited tries.";
    board = /* @__PURE__ */ u(Skate, { step, target, zone, tick, help, onHit: (value) => {
      if (value >= zone.low && value <= zone.high) {
        const perfect = Math.abs(value - target) <= zone.perfect;
        advance(perfect, { tick: 0 }, help ? "" : perfect ? "Perfect " + tricks[step] + "!" : tricks[step] + " landed!");
      } else {
        onFeedback?.("miss");
        edit({ misses: misses + 1 }, value < zone.low ? "Left of the zone. Try again." : "Right of the zone. Try again.");
      }
    }, onStep: () => edit({ tick: (tick + 10) % 110 }) });
    tools = /* @__PURE__ */ u("button", { type: "button", "aria-pressed": help, onClick: () => edit({ help: !help, tick: 0 }), children: help ? "Timed mode" : "Step mode" });
  }
  return /* @__PURE__ */ u(
    "div",
    {
      className: jobs_default.jobs,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": heading,
      ref: dialog,
      tabIndex: -1,
      onKeyDown: keys,
      onKeyUp: (e) => e.stopPropagation(),
      onPointerDown: (e) => e.stopPropagation(),
      children: /* @__PURE__ */ u("div", { className: jobs_default.panel, "data-kind": kind, children: [
        /* @__PURE__ */ u("div", { className: jobs_default.header, children: [
          /* @__PURE__ */ u("div", { className: jobs_default.row, children: [
            /* @__PURE__ */ u("div", { className: jobs_default.tag, children: [
              /* @__PURE__ */ u(Icon, {}),
              " ",
              kind === "marquee" ? "Act " + round + " / 2" : kind === "tacos" ? "Order " + round + " / 2" : kind === "skate" ? step + " / 3 tricks" : trail.length + " / 9 stars"
            ] }),
            /* @__PURE__ */ u("span", { className: jobs_default.score, "aria-label": score + " points out of 100", children: [
              score,
              " ",
              /* @__PURE__ */ u("small", { children: "/ 100" })
            ] }, score),
            /* @__PURE__ */ u("button", { type: "button", className: jobs_default.close, "aria-label": "Exit job", onClick: onExit, children: /* @__PURE__ */ u(X, {}) })
          ] }),
          /* @__PURE__ */ u("h2", { className: "sc-display", id: heading, children: names[kind] }),
          /* @__PURE__ */ u("div", { className: jobs_default.track, "aria-hidden": true, children: Array.from({ length: total }, (_, i) => /* @__PURE__ */ u("i", { "data-lit": i < step }, i)) }),
          !done && /* @__PURE__ */ u("p", { className: jobs_default.intro, children: intro })
        ] }),
        /* @__PURE__ */ u("div", { className: jobs_default.board, children: board }),
        /* @__PURE__ */ u("div", { className: jobs_default.result, children: [
          /* @__PURE__ */ u("div", { "aria-live": "polite", "aria-atomic": "true", children: done ? /* @__PURE__ */ u("p", { className: jobs_default.win, children: [
            /* @__PURE__ */ u(Check, {}),
            " ",
            victories[kind]
          ] }) : /* @__PURE__ */ u("p", { className: jobs_default.note, "data-msg": !!message, children: message || signal }) }),
          warning && /* @__PURE__ */ u("p", { role: "alert", className: jobs_default.note, children: "Progress couldn\u2019t be saved. Keep this tab open." }),
          done ? /* @__PURE__ */ u("button", { type: "button", className: jobs_default.action, ref: accept, onClick: () => {
            if (!sent.current) {
              sent.current = true;
              onWin();
            }
          }, children: [
            "Continue ",
            /* @__PURE__ */ u(ArrowRight, {})
          ] }) : tools && /* @__PURE__ */ u("div", { className: jobs_default.tools, children: tools })
        ] })
      ] })
    }
  );
}
function Ingredient({ item }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 40 36", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ u(Food, { item }) });
}
function Food({ item }) {
  const a = hot, b = gold, c = mint, d2 = paper, e = ink;
  switch (item) {
    case 0:
      return /* @__PURE__ */ u("g", { stroke: a, fill: e, children: [
        /* @__PURE__ */ u("path", { d: "M9 8C-2 19 10 30 15 20Q13 16 19 14C25 5 15 3 9 8Z" }),
        /* @__PURE__ */ u("path", { d: "M23 20C11 20 17 35 29 30C40 26 36 10 28 14Q27 20 23 20Z" })
      ] });
    case 1:
      return /* @__PURE__ */ u("g", { stroke: c, children: [
        /* @__PURE__ */ u("path", { d: "M8 23Q-2 15 9 12Q12 1 23 10Q34 6 33 18Q42 24 30 27L22 32L10 29Z", fill: c }),
        /* @__PURE__ */ u("path", { d: "M18 31L21 15M19 24L12 19M21 21L27 17", stroke: e })
      ] });
    case 2:
      return /* @__PURE__ */ u("g", { stroke: a, children: [
        /* @__PURE__ */ u("path", { d: "M4 18Q19 8 36 18L34 24Q28 34 10 29Z", fill: a }),
        /* @__PURE__ */ u("path", { d: "M6 20Q21 25 34 20", stroke: e }),
        /* @__PURE__ */ u("path", { d: "M9 13L7 10M16 10V6M27 12L30 7", stroke: b })
      ] });
    case 3:
      return /* @__PURE__ */ u("g", { stroke: b, children: [
        /* @__PURE__ */ u("path", { d: "M5 16L26 6L35 15V29H5Z", fill: b }),
        /* @__PURE__ */ u("path", { d: "M6 16H33M12 24H13M26 21H27M23 11H24", stroke: e })
      ] });
    case 4:
      return /* @__PURE__ */ u("g", { stroke: d2, children: [
        /* @__PURE__ */ u("ellipse", { cx: "18", cy: "20", rx: "13", ry: "10", transform: "rotate(-22 18 20)" }),
        /* @__PURE__ */ u("ellipse", { cx: "22", cy: "17", rx: "13", ry: "10", transform: "rotate(29 22 17)" })
      ] });
    default:
      return /* @__PURE__ */ u("g", { stroke: c, children: [
        /* @__PURE__ */ u("path", { d: "M3 12A17 17 0 0 0 37 12Z", fill: c }),
        /* @__PURE__ */ u("path", { d: "M19 14V26M19 14L11 21M19 14L28 21", stroke: e })
      ] });
  }
}
function Kitchen({ order, round, index, done, choose }) {
  const surface = A(null);
  const ring = A(null);
  const floating = A(null);
  const hold = A(null);
  const moved = A(false);
  const [drag, setDrag] = d(-1);
  function toss(item, x, y2) {
    const target = ring.current?.getBoundingClientRect(), box = surface.current?.getBoundingClientRect();
    if (!target || !box || done) return;
    if (x === void 0 || y2 === void 0) {
      choose(item, false);
      return;
    }
    if (x < box.left || x > box.right || y2 < box.top || y2 > box.bottom) return;
    const d2 = Math.hypot(x - target.left - target.width / 2, y2 - target.top - target.height / 2);
    choose(item, d2 <= target.width * 0.64);
  }
  function start(e, item) {
    if (hold.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    moved.current = false;
    hold.current = { id: e.pointerId, x: e.clientX, y: e.clientY, item, moving: false };
  }
  function move(e) {
    const d2 = hold.current;
    if (!d2 || d2.id !== e.pointerId) return;
    if (!d2.moving && Math.hypot(d2.x - e.clientX, d2.y - e.clientY) < 7) return;
    if (!d2.moving) {
      setDrag(d2.item);
      moved.current = d2.moving = true;
    }
    if (floating.current) floating.current.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
  }
  function release(e) {
    const d2 = hold.current;
    if (!d2 || d2.id !== e.pointerId) return;
    hold.current = null;
    setDrag(-1);
    if (e.type === "pointerup" && d2.moving) toss(d2.item, e.clientX, e.clientY);
  }
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u("div", { className: jobs_default.truck, children: [
      /* @__PURE__ */ u("div", { className: jobs_default.prep, ref: surface, children: [
        /* @__PURE__ */ u(Taco, { added: order.slice(0, index) }, round),
        !done && /* @__PURE__ */ u("div", { className: jobs_default.target, style: { left: [36, 61, 48, 66][index] + "%", top: [49, 38, 61, 54][index] + "%" }, ref: ring, "aria-hidden": "true", children: /* @__PURE__ */ u(Star, {}) })
      ] }),
      /* @__PURE__ */ u("div", { className: jobs_default.ticket, children: order.map((item, i) => /* @__PURE__ */ u("span", { "data-ok": i < index, "data-next": i === index, children: [
        i < index ? /* @__PURE__ */ u(Check, {}) : /* @__PURE__ */ u(Ingredient, { item }),
        toppings[item]
      ] }, item)) })
    ] }),
    /* @__PURE__ */ u("div", { className: jobs_default.ingredients, children: toppings.map((label, i) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        disabled: done,
        "data-drag": i === drag,
        onPointerDown: (e) => start(e, i),
        onPointerMove: move,
        onPointerUp: release,
        onPointerCancel: release,
        onLostPointerCapture: release,
        onClick: (e) => {
          if (e.detail === 0 || !moved.current) toss(i);
          moved.current = false;
        },
        "aria-label": i + 1 + " " + label,
        children: [
          /* @__PURE__ */ u(Ingredient, { item: i }),
          /* @__PURE__ */ u("span", { children: [
            i + 1,
            " ",
            label
          ] })
        ]
      },
      i
    )) }),
    /* @__PURE__ */ u("div", { className: jobs_default.carry, ref: floating, "aria-hidden": "true", children: drag >= 0 && /* @__PURE__ */ u(Ingredient, { item: drag }) })
  ] });
}
var paper = "var(--arc-white)";
var gold = "var(--arc-gold)";
var mint = "var(--arc-mint)";
var hot = "var(--arc-hot)";
var blue = "var(--arc-blue)";
var edge = "var(--arc-edge)";
var ink = "var(--arc-ink)";
function Taco({ added }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 320 132", className: jobs_default.taco, "aria-label": "Taco in progress", role: "img", children: [
    /* @__PURE__ */ u("g", { stroke: ink, strokeWidth: "2", opacity: ".25", children: [16, 38, 60, 82, 104, 126].map((y2, i) => /* @__PURE__ */ u("path", { d: "M0 " + y2 + "H320M" + (30 + i * 41 % 260) + " " + (y2 - 22) + "v22" }, y2)) }),
    /* @__PURE__ */ u("g", { transform: "translate(29 91) rotate(-18)", children: [
      /* @__PURE__ */ u("rect", { x: "-25", y: "-39", width: "58", height: "84", rx: "6", fill: hot }),
      [0, 1, 2, 3, 4].map((n) => /* @__PURE__ */ u("path", { stroke: paper, opacity: ".45", strokeWidth: "6", d: "M-25 " + (n * 15 - 31) + "h58 M" + (n * 12 - 20) + " -39v84" }, n))
    ] }),
    /* @__PURE__ */ u("ellipse", { cx: "160", cy: "74", rx: "121", ry: "58", fill: ink, opacity: ".57" }),
    /* @__PURE__ */ u("ellipse", { cx: "160", cy: "67", rx: "121", ry: "58", fill: paper, stroke: ink, strokeWidth: "3" }),
    /* @__PURE__ */ u("ellipse", { cx: "160", cy: "67", rx: "112", ry: "52", stroke: blue, strokeWidth: "4", fill: "none", strokeDasharray: "7 5" }),
    /* @__PURE__ */ u("ellipse", { cx: "160", cy: "69", rx: "104", ry: "48", fill: ink, opacity: ".32" }),
    /* @__PURE__ */ u("path", { d: "M58 66Q59 45 88 36Q101 26 123 27Q148 15 184 24Q216 21 228 34Q264 42 262 68Q268 85 234 98Q213 110 193 108Q168 120 143 110Q109 116 92 99Q54 94 58 66", fill: gold, stroke: "var(--shell)", strokeWidth: "2" }),
    /* @__PURE__ */ u("ellipse", { cx: "160", cy: "66", rx: "95", ry: "39", fill: paper, opacity: ".3" }),
    Array.from({ length: 40 }, (_, i) => {
      const t = i * 2.4, r = Math.sqrt((i + 1) / 40);
      return /* @__PURE__ */ u("ellipse", { cx: 160 + 94 * r * Math.cos(t), cy: 66 + 39 * r * Math.sin(t), rx: 2 + i % 5, ry: 1 + i % 3, opacity: ".44", fill: "var(--shell)" }, i);
    }),
    added.map((item, i) => /* @__PURE__ */ u("g", { className: jobs_default.drop, children: Array.from({ length: item === 5 ? 3 : item === 4 ? 6 : 13 }, (_, n) => {
      const r = Math.sqrt((n + 1) / (item === 5 ? 3 : item === 4 ? 6 : 13));
      const angle = n * 2.4 + item * 1.3 + i * 0.7;
      return /* @__PURE__ */ u("g", { transform: "translate(" + (160 + r * 80 * Math.cos(angle)) + " " + (66 + r * 30 * Math.sin(angle)) + ") rotate(" + (n * 83 + i * 71) % 360 + ")", children: item === 0 ? /* @__PURE__ */ u("path", { d: "M-10 -1Q-9 -9 -1 -7Q2 -3 5 -5Q14 -3 8 4Q-1 12 -10 -1", fill: "var(--beans)", stroke: ink, strokeWidth: "1.4" }) : item === 1 ? /* @__PURE__ */ u("path", { d: "M-14 -1Q-9 -15 -4 -7Q3 -12 7 -6Q16 -8 14 4Q0 14 -14 -1Z", fill: "var(--leaves)", stroke: mint, strokeWidth: "2" }) : item === 2 ? /* @__PURE__ */ u("rect", { x: "-7", y: "-6", width: "15", height: "12", rx: "3", fill: hot, stroke: "var(--beans)", strokeWidth: "1.25" }) : item === 3 ? /* @__PURE__ */ u("path", { d: "M-12 -6L11 6M-6 5L8 -8", stroke: "var(--cheese)", strokeWidth: "4", strokeLinecap: "round" }) : item === 4 ? /* @__PURE__ */ u("ellipse", { rx: "13", ry: "9", fill: "none", stroke: "var(--onion)", strokeWidth: "4" }) : /* @__PURE__ */ u("path", { d: "M-16 -4Q-11 21 12 9L16 -4ZM0 -3V11M0 -3L-10 7M0 -3L10 7", stroke: "var(--leaves)", strokeWidth: "2.5", fill: mint }) }, n);
    }) }, item)),
    /* @__PURE__ */ u("g", { transform: "translate(289 31)", children: [
      /* @__PURE__ */ u("circle", { r: "25", fill: ink, opacity: ".36", cy: "3" }),
      /* @__PURE__ */ u("circle", { r: "23", fill: paper }),
      /* @__PURE__ */ u("circle", { r: "19", fill: hot, stroke: "var(--beans)", strokeWidth: "2" }),
      [0, 1, 2].map((i) => /* @__PURE__ */ u("path", { transform: "rotate(" + i * 120 + ")", stroke: mint, strokeWidth: "3", d: "M-5 -5l7 -5M10 0l2 -3" }, i))
    ] }),
    /* @__PURE__ */ u("g", { transform: "translate(265 93) rotate(-16)", strokeWidth: "2", strokeLinecap: "round", children: /* @__PURE__ */ u(Food, { item: 5 }) })
  ] });
}
function Sky({ layout, trail, hint, done, trace }) {
  const stroke = A(null);
  const moving = A(null), suppress = A(false);
  const last = trail[trail.length - 1];
  function hit(e) {
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) * 250 / b.width, y2 = (e.clientY - b.top) * 212 / b.height;
    const near = points.findIndex(([a, b2]) => Math.hypot(a - x, b2 - y2) <= 19);
    return { near, x, y: y2 };
  }
  function start(e) {
    if (done || stroke.current || e.button !== 0) return;
    const { near, x, y: y2 } = hit(e);
    suppress.current = false;
    if (near !== last) return;
    e.target.setPointerCapture(e.pointerId);
    stroke.current = { id: e.pointerId, over: last, dragged: false, x, y: y2 };
  }
  function aim(e) {
    const d2 = stroke.current;
    if (done || !d2 || d2.id !== e.pointerId) return;
    const { near, x, y: y2 } = hit(e);
    if (!d2.dragged && Math.hypot(d2.x - x, d2.y - y2) < 3) return;
    d2.dragged = suppress.current = true;
    if (moving.current) {
      moving.current.setAttribute("x2", String(x));
      moving.current.setAttribute("y2", String(y2));
      moving.current.style.opacity = near < 0 ? ".8" : "0";
    }
    if (near !== d2.over && near >= 0) trace(near, true);
    d2.over = near;
  }
  function release(e) {
    if (stroke.current?.id !== e.pointerId) return;
    stroke.current = null;
    if (moving.current) moving.current.style.opacity = "0";
  }
  return /* @__PURE__ */ u(
    "div",
    {
      className: jobs_default.sky,
      onPointerDown: start,
      onPointerMove: aim,
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      children: [
        /* @__PURE__ */ u("svg", { viewBox: "0 0 250 212", "aria-hidden": "true", children: [
          Array.from({ length: 84 }, (_, i) => /* @__PURE__ */ u("circle", { cx: i * 71 % 249, cy: i * i * 13 % 211, r: i % 3 === 0 ? 1 : 0.45, fill: paper, opacity: ".53" }, i)),
          /* @__PURE__ */ u("g", { fill: "none", stroke: blue, opacity: ".19", strokeWidth: ".7", children: [
            /* @__PURE__ */ u("ellipse", { cx: "124", cy: "101", rx: "146", ry: "51", transform: "rotate(-36 124 101)" }),
            /* @__PURE__ */ u("circle", { cx: "125", cy: "106", r: "101", strokeDasharray: "1 4", strokeWidth: "5" }),
            /* @__PURE__ */ u("circle", { cx: "125", cy: "106", r: "121" })
          ] }),
          /* @__PURE__ */ u("path", { d: "M0 193L38 186L80 199L110 194L133 202L171 191L201 195L250 182V212H0Z", fill: ink }),
          /* @__PURE__ */ u("g", { fill: edge, stroke: blue, strokeWidth: ".6", children: [
            /* @__PURE__ */ u("path", { d: "M84 212V204H102V198H115V190H135V198H148V204H166V212M115 190a10 10 0 0 1 20 0M102 198a6 6 0 0 1 12 0M136 198a6 6 0 0 1 12 0" }),
            [96, 101, 106, 112, 119, 125, 131, 138, 144, 149, 154].map((x) => /* @__PURE__ */ u("path", { d: "M" + x + " 209v-3", stroke: gold, strokeWidth: "2.2" }, x))
          ] }),
          layout.edges.map(([a, b]) => /* @__PURE__ */ u(
            "line",
            {
              x1: points[a][0],
              y1: points[a][1],
              x2: points[b][0],
              y2: points[b][1],
              stroke: blue,
              strokeDasharray: "3 3",
              opacity: ".72"
            },
            a + "-" + b
          )),
          /* @__PURE__ */ u("polyline", { points: trail.map((i) => points[i].join(",")).join(" "), fill: "none", stroke: mint, strokeWidth: "2.5", className: jobs_default.glow }),
          !done && /* @__PURE__ */ u("line", { ref: moving, x1: points[last][0], y1: points[last][1], stroke: gold, strokeWidth: "2.2", opacity: 0 })
        ] }),
        points.map(([x, y2], i) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            className: jobs_default.star,
            style: { left: x / 250 * 100 + "%", top: y2 / 212 * 100 + "%" },
            onClick: (e) => {
              if (e.detail === 0 || !suppress.current) trace(i);
              suppress.current = false;
            },
            "aria-label": "Star " + (i + 1) + (last === i ? ", current" : trail.includes(i) ? ", visited" : i === layout.finish ? ", finish" : ""),
            "data-lit": trail.includes(i),
            "data-active": last === i,
            "data-hint": hint === i,
            "data-end": i === layout.finish,
            disabled: done,
            children: [
              i === layout.finish ? /* @__PURE__ */ u(Flag, {}) : /* @__PURE__ */ u(Star, {}),
              /* @__PURE__ */ u("span", { children: i + 1 })
            ]
          },
          i
        ))
      ]
    }
  );
}
function Skate({ step, target, zone, help, tick, onHit, onStep }) {
  const stage = A(null), rider = A(null), deck = A(null);
  const legs = A(null), torso = A(null), shade = A(null);
  const left = A(null), right = A(null), air = A(null);
  const cursor = A(0);
  const pressed = A(null);
  const done = step === 3;
  const trick = Math.min(step, 2);
  y(() => {
    const surface = stage.current;
    if (!surface) return;
    let time = 0, previous = 0, id = 0;
    function paint(value, dir = 1) {
      cursor.current = value;
      surface?.style.setProperty("--pos", value + "%");
      const x = 30 + 2.8 * value;
      const range = Math.min(30, target, 100 - target);
      const progress = done ? 1 : Math.min(1, Math.max(0, 0.5 + dir * (value - target) / (2 * range)));
      const height = 4 * progress * (1 - progress);
      const lift = (31 + trick * 3) * height;
      const crouch = done ? 0 : Math.exp(-Math.pow((Math.abs(value - target) - range) / 6, 2)) * 6;
      const bob = done ? 0 : Math.cos(value * 0.31) * 0.85;
      const y2 = 143 - lift;
      const knee = -16 - height * 2 + crouch * 0.48;
      const waist = -30 + crouch + height * 2 + bob;
      const spin = Math.min(1, Math.max(0, (progress - 0.16) / 0.68));
      const roll = trick === 1 ? Math.cos(2 * Math.PI * spin) : 1;
      const turn = trick === 2 ? Math.cos(Math.PI * spin) : 1;
      const tilt = -13 * Math.sin(2 * Math.PI * progress);
      const foot = -4 - height * (trick === 0 ? 2 : 6);
      rider.current?.setAttribute("transform", "translate(" + x + " " + y2 + ") scale(" + dir + " 1)");
      deck.current?.setAttribute("transform", "translate(0 " + height * 2 + ") rotate(" + tilt + ") scale(" + turn + " " + roll + ")");
      legs.current?.setAttribute("d", "M-5 " + waist + " L-13 " + knee + " L-14 " + foot + " h5 M3 " + waist + " L15 " + (knee - 3) + " L11 " + foot + " h5");
      torso.current?.setAttribute("transform", "translate(0 " + waist + ") rotate(" + (6 + 9 * crouch / 6 - 8 * height) + ")");
      left.current?.setAttribute("transform", "rotate(" + (height * 28 - 7) + ")");
      right.current?.setAttribute("transform", "rotate(" + (4 - 24 * height) + ")");
      shade.current?.setAttribute("cx", String(x));
      shade.current?.setAttribute("rx", String(27 - height * 11));
      shade.current?.setAttribute("opacity", String(0.54 - height * 0.28));
      air.current?.setAttribute("opacity", String(height));
    }
    paint(done ? 93 : help ? tick : 0);
    if (help || done) return;
    function frame(now) {
      if (previous) time += Math.min(now - previous, 60);
      previous = now;
      const phase = time / (1750 - step * 165) % 2;
      paint((1 - Math.abs(phase - 1)) * 100, phase < 1 ? 1 : -1);
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [target, trick, done, help, step, tick]);
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u("div", { ref: stage, className: jobs_default.beach, style: css({ "--target": target + "%", "--low": zone.low + "%", "--high": zone.high + "%", "--perfect": zone.perfect + "%" }), children: [
      /* @__PURE__ */ u("svg", { viewBox: "0 0 340 170", className: jobs_default.coast, "aria-hidden": "true", strokeLinejoin: "round", strokeLinecap: "round", children: [
        /* @__PURE__ */ u("circle", { cx: "243", cy: "64", r: "40", fill: paper }),
        /* @__PURE__ */ u("g", { stroke: gold, strokeWidth: "2", children: /* @__PURE__ */ u("path", { d: "M198 69h96M198 76h96M198 83h96M198 90h96" }) }),
        /* @__PURE__ */ u("g", { stroke: paper, opacity: ".63", strokeWidth: "3", children: /* @__PURE__ */ u("path", { d: "M21 45h46M34 39h48M160 54h37M289 28h17" }) }),
        /* @__PURE__ */ u("path", { fill: hot, d: "M0 70L28 48L63 59L101 43L142 73L197 61L245 82L291 53L340 67V114H0Z" }),
        /* @__PURE__ */ u("g", { fill: edge, opacity: ".88", children: [34, 18, 26, 46, 54, 61, 42, 30, 51, 33, 26, 45, 15, 23].map((v, i) => /* @__PURE__ */ u("g", { children: [
          /* @__PURE__ */ u("rect", { x: 74 + i * 10, y: 97 - v, width: "10", height: v }),
          i % 2 === 0 && /* @__PURE__ */ u("path", { stroke: gold, strokeWidth: "3", strokeDasharray: "2 3", d: "M" + (79 + i * 10) + " 90v-" + (v - 11) })
        ] }, i)) }),
        /* @__PURE__ */ u("path", { d: "M0 94H340V122H0Z", fill: blue }),
        /* @__PURE__ */ u("path", { d: "M7 101H68M212 98H270M225 108H279M258 115H305M130 109H156M104 102H178", stroke: paper, strokeWidth: "2", opacity: ".78" }),
        /* @__PURE__ */ u("g", { fill: "none", stroke: ink, children: [
          /* @__PURE__ */ u("path", { d: "M0 91H340M0 86H340", strokeWidth: "2" }),
          [0, 68, 136, 204, 272].map((x) => /* @__PURE__ */ u("path", { d: "M" + x + " 116v-3a34 20 0 0 1 68 0v3", strokeWidth: "5" }, x)),
          /* @__PURE__ */ u("path", { d: "M0 88H340", strokeDasharray: "2 5", strokeWidth: "5" })
        ] }),
        [0, 1].map((i) => /* @__PURE__ */ u("g", { transform: i ? "translate(340,27) scale(-.78,.78)" : "", fill: ink, children: /* @__PURE__ */ u("path", { d: "M21 122Q21 72 50 34Q31 69 30 122ZM50 33Q26 6 13 32Q31 22 50 33Q26 27 19 56Q33 39 50 33Q39 47 49 61Q53 43 50 33Q74 35 80 52Q82 29 50 33Q76 24 85 31Q70 10 50 33Q61 4 40 7Z" }) }, i)),
        /* @__PURE__ */ u("path", { d: "M0 113H340V170H0Z", fill: edge }),
        /* @__PURE__ */ u("path", { d: "M0 119H340M0 155H340M0 163H340", stroke: paper, strokeWidth: "1", opacity: ".3" }),
        /* @__PURE__ */ u("path", { d: "M0 123H340", stroke: mint, strokeWidth: "3", strokeDasharray: "8 3" }),
        /* @__PURE__ */ u("g", { transform: "translate(" + (30 + 2.8 * target) + " 150)", stroke: ink, strokeWidth: "2", children: trick === 0 ? /* @__PURE__ */ u("path", { d: "M-25 0L-9 -14H10L25 0Z", fill: hot }) : trick === 1 ? /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("rect", { x: "-26", y: "-17", width: "52", height: "17", fill: gold }),
          /* @__PURE__ */ u("path", { d: "M-26 -12H26M-17 -12l-5 11M-7 -12l-5 11M3 -12l-5 11M13 -12l-5 11M23 -12l-5 11" })
        ] }) : /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("path", { d: "M-21 0v-17H21V0", fill: "none", strokeWidth: "5" }),
          /* @__PURE__ */ u("rect", { x: "-30", y: "-22", width: "60", height: "7", fill: mint, rx: "3" })
        ] }) }),
        /* @__PURE__ */ u("ellipse", { ref: shade, cy: "151", rx: "26", ry: "4", fill: ink }),
        /* @__PURE__ */ u("g", { ref: rider, children: [
          /* @__PURE__ */ u("g", { ref: air, stroke: paper, strokeWidth: "2", children: /* @__PURE__ */ u("path", { d: "M-16 -26H-43M-23 -20H-55M-22 -14H-37" }) }),
          /* @__PURE__ */ u("path", { ref: legs, fill: "none", stroke: ink, strokeWidth: "8" }),
          /* @__PURE__ */ u("g", { ref: torso, children: [
            /* @__PURE__ */ u("g", { ref: left, children: [
              /* @__PURE__ */ u("path", { d: "M-4 -17L-15 -10L-27 -18", stroke: ink, strokeWidth: "6", fill: "none" }),
              /* @__PURE__ */ u("circle", { cx: "-27", cy: "-18", r: "4", fill: gold })
            ] }),
            /* @__PURE__ */ u("path", { d: "M-9 0L-7 -21H7L9 0Z", fill: hot, stroke: ink, strokeWidth: "2.5" }),
            /* @__PURE__ */ u("path", { d: "M-5 -6H6", stroke: paper, strokeWidth: "4" }),
            /* @__PURE__ */ u("circle", { cy: "-29", r: "10", fill: gold, stroke: ink, strokeWidth: "2" }),
            /* @__PURE__ */ u("path", { d: "M-11 -29Q-10 -44 2 -42Q11 -40 11 -33L17 -32L16 -29Z", stroke: ink, strokeWidth: "2", fill: gold }),
            /* @__PURE__ */ u("path", { d: "M-4 -41V-33", stroke: paper, strokeWidth: "2" }),
            /* @__PURE__ */ u("path", { d: "M-6 -26h4M4 -26h2", stroke: ink, strokeWidth: "3" }),
            /* @__PURE__ */ u("g", { ref: right, children: [
              /* @__PURE__ */ u("path", { d: "M5 -17L15 -11L26 -16", stroke: ink, strokeWidth: "6", fill: "none" }),
              /* @__PURE__ */ u("circle", { cx: "26", cy: "-16", r: "4", fill: gold })
            ] })
          ] }),
          /* @__PURE__ */ u("g", { ref: deck, stroke: ink, strokeWidth: "2", children: [
            /* @__PURE__ */ u("path", { d: "M-27 -6L-20 -2H20L27 -6L23 3H-23Z", fill: mint }),
            /* @__PURE__ */ u("circle", { cx: "-16", cy: "5", r: "3.5", fill: paper }),
            /* @__PURE__ */ u("circle", { cx: "16", cy: "5", r: "3.5", fill: paper })
          ] })
        ] })
      ] }),
      !done && /* @__PURE__ */ u("div", { className: jobs_default.rail, "aria-hidden": true, children: [
        /* @__PURE__ */ u("i", {}),
        /* @__PURE__ */ u("em", {}),
        /* @__PURE__ */ u("b", {})
      ] })
    ] }),
    !done && /* @__PURE__ */ u("div", { className: jobs_default.trick, children: [
      help && /* @__PURE__ */ u("button", { type: "button", onClick: onStep, children: [
        "Step ",
        /* @__PURE__ */ u(ChevronRight, {})
      ] }),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          className: jobs_default.action,
          "data-trick": true,
          onPointerDown: () => {
            pressed.current = cursor.current;
          },
          onPointerCancel: () => {
            pressed.current = null;
          },
          onClick: (e) => {
            onHit(help ? tick : e.detail && pressed.current !== null ? pressed.current : cursor.current);
            pressed.current = null;
          },
          children: [
            "Land ",
            tricks[step]
          ]
        }
      )
    ] })
  ] });
}
export {
  SideJobs as default
};
