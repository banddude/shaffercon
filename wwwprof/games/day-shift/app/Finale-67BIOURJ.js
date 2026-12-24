"use client";
import {
  Link,
  city_default
} from "./chunk-UVILN4VM.js";
import {
  credits
} from "./chunk-AXF74LCT.js";
import {
  ArrowRight,
  Zap,
  d,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/Finale.tsx
function Finale({ game, c, done }) {
  const cards = [
    ["Los Angeles, tonight", "Look down there. That\u2019s your work."],
    ...credits.map(([, who, text]) => [who, text]),
    ["You", `${c.count} jobs. ${c.day} days. ${c.helped.length ? c.helped.length + " neighbors helped. " : ""}${c.perfect ? c.perfect + " perfect scores. " : ""}One very proud boss.`]
  ];
  const [n, setN] = d(0), over = n >= cards.length;
  y(() => {
    if (game.flight) {
      const lit = credits.slice(0, n).filter((q) => q[0]).length;
      Object.assign(game.flight, { lit, at: n === 0 ? 0 : credits[n - 1]?.[0] ? lit - 1 : -1 });
    }
    if (n >= cards.length) return;
    const id = setTimeout(() => setN(n + 1), n ? 4400 : 4800);
    return () => clearTimeout(id);
  }, [n, game, cards.length]);
  return /* @__PURE__ */ u("section", { className: city_default.finale, role: "dialog", "aria-modal": "true", "aria-label": "The end", onClick: () => !over && setN(n + 1), children: over ? /* @__PURE__ */ u("div", { children: [
    /* @__PURE__ */ u("div", { className: city_default.tag, children: [
      /* @__PURE__ */ u(Zap, { fill: "currentColor", size: 17 }),
      " Shaffer Construction"
    ] }),
    /* @__PURE__ */ u("h2", { className: "sc-display", children: [
      "Day Shift ",
      /* @__PURE__ */ u("em", { children: "LA" })
    ] }),
    /* @__PURE__ */ u("p", { children: "Made by real electricians in Los Angeles. Thanks for keeping the lights on." }),
    /* @__PURE__ */ u("div", { className: city_default.row, children: [
      /* @__PURE__ */ u("button", { autoFocus: true, className: city_default.primary, onClick: done, children: [
        "Keep playing ",
        /* @__PURE__ */ u(ArrowRight, { size: 18 })
      ] }),
      /* @__PURE__ */ u(Link, { href: "/", prefetch: false, children: "Meet the real crew" })
    ] })
  ] }, "end") : /* @__PURE__ */ u("div", { "aria-live": "polite", children: [
    /* @__PURE__ */ u("h2", { className: "sc-display", children: cards[n][0] }),
    /* @__PURE__ */ u("p", { children: cards[n][1] })
  ] }, n) });
}
export {
  Finale as default
};
