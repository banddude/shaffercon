"use client";
import {
  TrickBook,
  courses,
  medal,
  raceTime
} from "./chunk-6ZN5SSRF.js";
import {
  moveCount,
  tricks
} from "./chunk-NEUVLKBS.js";
import {
  activities,
  gigs,
  lunchPerk,
  rails
} from "./chunk-UHFZT7LL.js";
import "./chunk-ZSNRDUFJ.js";
import "./chunk-P75GN5BC.js";
import "./chunk-MIWX3GSK.js";
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  ChevronRight,
  Flag,
  Footprints,
  GraduationCap,
  Lightbulb,
  Pause,
  Play,
  Radio,
  Ruler,
  Truck,
  Utensils,
  Wrench,
  X,
  Zap,
  d,
  k,
  u
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/bonus.module.css
var bonus_default = { "backdrop": "bonus-backdrop", "race": "bonus-race", "sheet": "bonus-sheet", "steer": "bonus-steer", "strip": "bonus-strip", "stat": "bonus-stat", "lanes": "bonus-lanes", "primary": "bonus-primary", "boost": "bonus-boost", "payout": "bonus-payout", "picks": "bonus-picks", "select": "bonus-select", "track": "bonus-track", "combo": "bonus-combo", "count": "bonus-count", "flash": "bonus-flash", "tip": "bonus-tip", "moves": "bonus-moves" };

// app/games/day-shift/Bonus.tsx
var symbols = { shop: Ruler, lake: BatteryCharging, downtown: Lightbulb, tacos: Utensils };
function Bonus({ game, openDesk, screen, act, startGig }) {
  const { race, jam, log } = game;
  const [course, setCourse] = d(0);
  const lab = !!log.lab, call = !!log.call;
  const running = screen === "rush" && race;
  const move = (d2) => race?.steer(d2);
  const boost = () => {
    if (race?.boost()) game.feedback("boost");
  };
  if (running) {
    const { data: d2, course: c, countdown, flash, flashFor } = running;
    const next = c.marks[d2.next];
    return /* @__PURE__ */ u("div", { className: bonus_default.race, children: [
      /* @__PURE__ */ u("div", { className: bonus_default.strip, children: [
        /* @__PURE__ */ u("div", { className: bonus_default.stat, children: [
          /* @__PURE__ */ u("span", { children: [
            /* @__PURE__ */ u(Flag, { size: 14 }),
            c.name
          ] }),
          /* @__PURE__ */ u("strong", { children: [
            raceTime(d2.clock),
            " ",
            /* @__PURE__ */ u("em", { children: [
              "\xB7 ",
              d2.pickups,
              "/",
              c.marks.length,
              " bolts"
            ] })
          ] }),
          /* @__PURE__ */ u("div", { className: bonus_default.track, children: /* @__PURE__ */ u("i", { style: { width: d2.at / c.length * 100 + "%" } }) })
        ] }),
        /* @__PURE__ */ u("button", { "aria-label": "Pause", onClick: () => act("break"), children: /* @__PURE__ */ u(Pause, { fill: "currentColor", size: 21 }) })
      ] }),
      /* @__PURE__ */ u("div", { className: bonus_default.lanes, "aria-label": "Next gate", children: [-1, 0, 1].map((l) => /* @__PURE__ */ u("span", { "data-lane": l === d2.lane, children: next?.lane === l ? /* @__PURE__ */ u(Zap, { fill: "currentColor", size: 22 }) : next?.block === l ? /* @__PURE__ */ u("i", {}) : null }, l)) }),
      countdown > 0 ? /* @__PURE__ */ u("div", { className: bonus_default.count, children: [
        /* @__PURE__ */ u("strong", { children: Math.ceil(countdown) }),
        "Switch lanes to grab bolts.",
        /* @__PURE__ */ u("br", {}),
        "Avoid the cones."
      ] }) : flashFor > 0 ? /* @__PURE__ */ u("div", { className: bonus_default.flash, children: flash }) : null,
      /* @__PURE__ */ u("div", { className: bonus_default.steer, children: [
        /* @__PURE__ */ u("button", { "aria-label": "Left lane", onClick: () => move(-1), children: /* @__PURE__ */ u(ArrowLeft, {}) }),
        /* @__PURE__ */ u("button", { className: bonus_default.boost, "aria-label": "Boost", disabled: d2.charge < 3 || d2.burst > 0 || !!countdown, onClick: boost, children: [
          /* @__PURE__ */ u("span", { children: [0, 1, 2].map((i) => /* @__PURE__ */ u(Zap, { size: 18, fill: d2.charge > i ? "currentColor" : "none" }, i)) }),
          "Boost"
        ] }),
        /* @__PURE__ */ u("button", { "aria-label": "Right lane", onClick: () => move(1), children: /* @__PURE__ */ u(ArrowRight, {}) })
      ] })
    ] });
  }
  if (screen === "jam" && jam) return /* @__PURE__ */ u(k, { children: /* @__PURE__ */ u("div", { className: bonus_default.strip, children: [
    /* @__PURE__ */ u("div", { className: bonus_default.stat, children: [
      /* @__PURE__ */ u("span", { children: jam.practice ? rails[jam.mark].name : "Street skate" }),
      /* @__PURE__ */ u("strong", { children: [
        jam.points.toLocaleString(),
        " ",
        /* @__PURE__ */ u("em", { children: [
          "pts \xB7 ",
          jam.practice ? game.skate.stance : Math.ceil(jam.left) + "s"
        ] })
      ] }),
      !jam.practice && /* @__PURE__ */ u("div", { className: bonus_default.track, children: /* @__PURE__ */ u("i", { style: { width: jam.left / 60 * 100 + "%" } }) })
    ] }),
    /* @__PURE__ */ u("button", { "aria-label": "Pause", onClick: () => act("break"), children: /* @__PURE__ */ u(Pause, { fill: "currentColor", size: 20 }) })
  ] }) });
  const paused = screen === "break", showMoves = screen === "moves", finished = screen === "finish";
  const record = log.records[course], chosen = courses[course], completed = !!jam || !!race;
  const gig = completed ? null : game.lastGig;
  return /* @__PURE__ */ u("div", { className: bonus_default.backdrop, children: /* @__PURE__ */ u("section", { role: "dialog", "aria-modal": "true", "aria-labelledby": "bonusHeading", className: bonus_default.sheet, "data-menu": screen === "dispatch", children: [
    /* @__PURE__ */ u("header", { children: [
      /* @__PURE__ */ u("span", { children: [
        /* @__PURE__ */ u(Radio, { size: 17 }),
        " Shaffer \xB7 LA dispatch"
      ] }),
      /* @__PURE__ */ u("button", { "aria-label": "Close", autoFocus: showMoves, onClick: () => act(paused || showMoves ? "resume" : "leave"), children: /* @__PURE__ */ u(X, { size: 19 }) })
    ] }),
    showMoves ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("h2", { id: "bonusHeading", className: "sc-display", children: "Milo\u2019s list" }),
      /* @__PURE__ */ u(TrickBook, { game }),
      /* @__PURE__ */ u("button", { className: bonus_default.primary, onClick: () => act("resume"), children: "Back to skating" })
    ] }) : paused ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("h2", { id: "bonusHeading", className: "sc-display", children: "Time out" }),
      /* @__PURE__ */ u("p", { children: race ? "Use the arrows or A and D to switch lanes. Gold bolts fill the battery. Hit Boost or Space when all three light up. Orange cones slow the van." : "Tap the board to ollie. Swipe it to flip. Jump at anything with an edge." }),
      /* @__PURE__ */ u("button", { className: bonus_default.primary, autoFocus: true, onClick: () => act("resume"), children: [
        /* @__PURE__ */ u(Play, { size: 17 }),
        "Resume"
      ] }),
      jam && /* @__PURE__ */ u("button", { onClick: () => act("moves"), children: "Trick book" }),
      /* @__PURE__ */ u("button", { onClick: openDesk, children: "Game saves" }),
      /* @__PURE__ */ u("button", { onClick: () => act("quit"), children: "Save & exit" }),
      /* @__PURE__ */ u("button", { onClick: () => act("leave"), children: "End run and return to LA" })
    ] }) : finished ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("h2", { id: "bonusHeading", className: "sc-display", children: race ? medal(race.data) + " finish" : jam ? "Time\u2019s up!" : gig ? gigs[gig].title : "Job complete" }),
      /* @__PURE__ */ u("div", { className: bonus_default.payout, children: [
        "+$",
        game.prizeCash,
        completed && game.newBest ? " \xB7 New personal best" : ""
      ] }),
      race && /* @__PURE__ */ u("p", { children: [
        race.course.name,
        " \xB7 ",
        raceTime(race.data.clock),
        " \xB7 ",
        race.data.pickups,
        "/",
        race.course.marks.length,
        " bolts \xB7 ",
        race.data.hits,
        " cones hit. Get every bolt and avoid all cones for gold."
      ] }),
      jam && /* @__PURE__ */ u("p", { children: [
        jam.points.toLocaleString(),
        " points \xB7 ",
        jam.landed.length,
        "/",
        tricks.length,
        " pops \xB7 ",
        jam.moves.length,
        "/",
        moveCount,
        " rail and balance moves \xB7 Best line ",
        jam.best.toLocaleString(),
        " \xB7 Best run ",
        log.high.toLocaleString()
      ] }),
      gig && /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ u("p", { children: [
          log.gigWins[gig],
          " completed \xB7 Next round +$",
          game.gigPay(gig),
          gig === "tacos" ? " \xB7 " + lunchPerk : ""
        ] }),
        /* @__PURE__ */ u("button", { className: bonus_default.primary, autoFocus: true, onClick: () => startGig(gig), children: [
          "Play again ",
          /* @__PURE__ */ u(ChevronRight, { size: 17 })
        ] })
      ] }),
      completed && /* @__PURE__ */ u("button", { className: bonus_default.primary, autoFocus: true, onClick: () => act(race ? "rush" : "jam", race?.data.id), children: [
        "Run again ",
        /* @__PURE__ */ u(ChevronRight, { size: 17 })
      ] }),
      /* @__PURE__ */ u("button", { className: !completed && !gig ? bonus_default.primary : void 0, onClick: () => act("leave"), children: "Back to LA" }),
      /* @__PURE__ */ u("button", { onClick: () => act("dispatch"), children: "More games" })
    ] }) : /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("h2", { id: "bonusHeading", className: "sc-display", children: "Side gigs" }),
      /* @__PURE__ */ u("p", { children: "Earn cash between calls. Your spot in the city is saved." }),
      /* @__PURE__ */ u("div", { className: bonus_default.picks, children: [
        activities.map((id) => {
          const Icon = symbols[id];
          return /* @__PURE__ */ u("button", { "data-gig": id, onClick: () => startGig(id), children: [
            /* @__PURE__ */ u(Icon, {}),
            /* @__PURE__ */ u("span", { children: [
              log.activities[id] ? "Resume " : "",
              gigs[id].title,
              /* @__PURE__ */ u("small", { children: [
                gigs[id].detail,
                " \xB7 +$",
                game.gigPay(id)
              ] })
            ] }),
            /* @__PURE__ */ u(ChevronRight, {})
          ] }, id);
        }),
        /* @__PURE__ */ u("button", { onClick: () => act("practice"), children: [
          /* @__PURE__ */ u(Footprints, {}),
          /* @__PURE__ */ u("span", { children: [
            "Free skate",
            /* @__PURE__ */ u("small", { children: [
              "Six starting spots \xB7 ",
              log.spots.length,
              " edges ridden"
            ] })
          ] }),
          /* @__PURE__ */ u(ChevronRight, {})
        ] }),
        /* @__PURE__ */ u("button", { onClick: () => act("jam"), children: [
          /* @__PURE__ */ u(Footprints, {}),
          /* @__PURE__ */ u("span", { children: [
            "Street skate",
            /* @__PURE__ */ u("small", { children: [
              "Loaner board \xB7 60 seconds",
              log.high ? " \xB7 Best " + log.high : ""
            ] })
          ] }),
          /* @__PURE__ */ u(ChevronRight, {})
        ] }),
        /* @__PURE__ */ u("button", { onClick: () => act("lab"), children: [
          /* @__PURE__ */ u(GraduationCap, {}),
          /* @__PURE__ */ u("span", { children: [
            lab ? "Resume Field Lab" : "Field Lab",
            /* @__PURE__ */ u("small", { children: [
              "Ohm\u2019s law, EV energy & peak load \xB7 +$",
              log.lessons ? 45 : 120
            ] })
          ] }),
          /* @__PURE__ */ u(ChevronRight, {})
        ] }),
        /* @__PURE__ */ u("button", { onClick: () => act("call"), children: [
          /* @__PURE__ */ u(Wrench, {}),
          /* @__PURE__ */ u("span", { children: [
            call ? "Resume Trouble Call" : "Trouble Call",
            /* @__PURE__ */ u("small", { children: [
              "Trace faults and fix Pip the robot \xB7 +$",
              log.fixes ? 35 : 95
            ] })
          ] }),
          /* @__PURE__ */ u(ChevronRight, {})
        ] })
      ] }),
      /* @__PURE__ */ u("h3", { children: [
        /* @__PURE__ */ u(Truck, { size: 20 }),
        " Van rally"
      ] }),
      /* @__PURE__ */ u("div", { className: bonus_default.select, children: courses.map((item, i) => /* @__PURE__ */ u("button", { "aria-pressed": i === course, onClick: () => setCourse(i), children: [
        i + 1,
        " \xB7 ",
        item.district
      ] }, item.id)) }),
      /* @__PURE__ */ u("p", { children: record.best ? raceTime(record.best) + " \xB7 " + ["", "Bronze", "Silver", "Gold"][record.stars] + " \xB7 " + record.bolts + " bolts" : "Closed course \xB7 Grab bolts, dodge cones, boost." }),
      /* @__PURE__ */ u("button", { className: bonus_default.primary, onClick: () => act("rush", course), children: [
        /* @__PURE__ */ u(Flag, { size: 18 }),
        "Race ",
        chosen.name
      ] })
    ] })
  ] }) });
}
export {
  Bonus as default
};
