import {
  restore,
  totals
} from "./chunk-UC6JDVA2.js";
import {
  peel,
  tape,
  tapePay,
  tapePrize,
  texts
} from "./chunk-QXQ2ARJT.js";
import {
  frame,
  loadKit,
  outline,
  wholeKit
} from "./chunk-QFLLRY5O.js";
import {
  ink,
  paint
} from "./chunk-GC3ATRJO.js";
import {
  Rally,
  SkateControls,
  SkateMeter,
  coach,
  courses,
  medal,
  skating_default
} from "./chunk-KILGHTBU.js";
import {
  StreetSkate,
  approach,
  bookSize,
  decks,
  flick,
  grinds,
  moveCount,
  reached,
  skateList,
  trickIndex,
  tricks
} from "./chunk-W3TECXAZ.js";
import {
  City,
  activities,
  decode,
  door,
  dropIn,
  gear,
  gigs,
  isActivity,
  key,
  order,
  rails,
  skateLines,
  tasks,
  town
} from "./chunk-Y2ZFL3LI.js";
import "./chunk-ZSNRDUFJ.js";
import "./chunk-P75GN5BC.js";
import {
  Link,
  city_default
} from "./chunk-UVILN4VM.js";
import {
  Ops
} from "./chunk-U4WKAH3M.js";
import {
  outfits
} from "./chunk-VGMV726U.js";
import {
  earn,
  favors,
  jobs,
  pages,
  ranks,
  upgrades
} from "./chunk-OIKHIKJ5.js";
import {
  loot
} from "./chunk-FXOGKCAM.js";
import {
  HALF_H,
  HALF_W,
  byId,
  clamp,
  clear,
  distance,
  fromLatLng,
  lakes,
  nearby,
  parks,
  path,
  places,
  rampAt,
  ramps,
  river,
  roads,
  streetAt
} from "./chunk-P4CBWHVE.js";
import "./chunk-AXF74LCT.js";
import {
  A,
  Anchor,
  ArrowRight,
  ArrowUp,
  Backpack,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  Crosshair,
  DoorOpen,
  G,
  ListChecks,
  LogOut,
  M,
  MapPinned,
  Megaphone,
  MessageCircle,
  Moon,
  MoveUp,
  Navigation2,
  Pause,
  PawPrint,
  Phone,
  Play,
  Radio,
  Sun,
  Tornado,
  Truck,
  Volume2,
  VolumeX,
  X,
  Zap,
  _,
  d,
  g,
  h,
  k,
  q,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/cityAudio.ts
var ratio = (semitones) => 2 ** (semitones / 12);
var tau = 2 * Math.PI;
var clamp2 = (n) => Math.max(0, Math.min(n, 1));
function instruments(ctx) {
  const rate = 24e3;
  let seed = 24191, low = 0, body = 0, high = 0;
  function render(seconds, sample) {
    const b = ctx.createBuffer(1, Math.ceil(rate * seconds), rate), wave = b.getChannelData(0);
    low = body = high = 0;
    for (let i = 0; i < wave.length; i++) {
      const t = i / rate;
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      const noise = seed / 2147483648 - 1;
      low += (noise - low) * 0.042;
      body += (noise - body) * 0.24;
      high += (noise - high) * 0.77;
      wave[i] = sample(t, noise) * Math.min(1, t * 1500, (seconds - t) * 120);
    }
    return b;
  }
  const { sin, exp } = Math;
  const make = {
    // Pick transient and release of a clean electric guitar. Upper partials
    // damp first and a slight pitch scoop flattens as the string settles.
    strings: () => render(1.65, (t) => {
      const p = tau * 329.628 * t - 0.44 * exp(-49 * t);
      return 0.46 * sin(p) * exp(-2.8 * t) + 0.22 * sin(2.002 * p) * exp(-5 * t) + (0.23 * sin(3.002 * p) + 0.095 * sin(5.01 * p) + 0.12 * body) * exp(-11 * t) + (0.11 * sin(7 * p) + 0.24 * (body - low)) * exp(-60 * t);
    }),
    keys: () => render(2.2, (t) => {
      const p = tau * 293.665 * t;
      return (0.46 * sin(p + 0.71 * exp(-13 * t) * sin(2 * p)) + 0.27 * sin(p * 1.0027)) * exp(-1.9 * t) + 0.165 * sin(4.016 * p) * exp(-9 * t);
    }),
    bass: () => render(1, (t) => {
      const p = tau * 73.416 * t - 0.4 * exp(-57 * t);
      return 0.58 * sin(p) * exp(-2.3 * t) + 0.31 * sin(2 * p) * exp(-5 * t) + (0.14 * sin(3 * p) + 0.09 * sin(5 * p)) * exp(-14 * t) + 0.24 * low * exp(-42 * t);
    }),
    kick: () => render(0.39, (t) => 0.92 * sin(tau * 53 * t - 9 * exp(-34 * t)) * exp(-12 * t) + 0.32 * body * exp(-175 * t)),
    rim: () => render(0.22, (t) => 0.55 * sin(tau * 196 * t - 2 * exp(-50 * t)) * exp(-29 * t) + (0.23 * sin(tau * 441 * t) + 0.7 * (high - low)) * exp(-22 * t)),
    hat: () => render(0.19, (t, n) => (n - body) * (0.48 * exp(-34 * t) + 0.22 * exp(-125 * t))),
    step: () => render(0.14, (t) => 0.61 * sin(tau * 113 * t - 3 * exp(-40 * t)) * exp(-35 * t) + 1.2 * (body - high) * exp(-32 * t)),
    // The same boot on a hollow floor, on something glazed and on a lawn.
    plank: () => render(0.19, (t) => 0.74 * sin(tau * 88 * t - 2.6 * exp(-46 * t)) * exp(-27 * t) + 0.34 * sin(tau * 203 * t) * exp(-38 * t) + 0.13 * sin(tau * 467 * t) * exp(-60 * t) + 0.85 * (body - high) * exp(-62 * t)),
    glaze: () => render(0.12, (t) => 0.46 * sin(tau * 141 * t - 2.4 * exp(-60 * t)) * exp(-48 * t) + 0.95 * (high - low) * exp(-96 * t) + 0.17 * sin(tau * 1730 * t) * exp(-74 * t)),
    lawn: () => render(0.2, (t, n) => (1 * body + 0.42 * (n - high) + 0.8 * low) * exp(-23 * t) * Math.min(1, t * 70)),
    roll: () => render(1.37, (t) => (0.55 * body + low * 1.45 + 0.09 * (high - body)) * (0.88 + 0.08 * sin(tau * 19 * t) + 0.06 * sin(tau * 32 * t) + 0.12 * sin(tau * 3 * t))),
    splash: () => render(0.51, (t) => (body + 2.5 * low) * exp(-8 * t) * Math.min(1, t * 22) + 0.11 * sin(tau * (270 * t + 220 * t * t)) * exp(-13 * t)),
    motor: () => render(1, (t) => (0.44 * sin(tau * 48 * t) + 0.2 * sin(tau * 96 * t) + 0.15 * sin(tau * 144 * t) + 0.075 * sin(tau * 288 * t)) * (0.9 + 0.1 * sin(tau * 8 * t)) + 0.36 * low),
    // A V8 with opinions, tires that disagree, and the horn off a work van.
    skid: () => render(1, (t) => (0.24 * sin(tau * 883 * t + 7 * sin(tau * 11 * t)) + 0.17 * sin(tau * 1327 * t + 9 * sin(tau * 13 * t)) + 0.3 * (high - body) + 0.25 * body) * (0.78 + 0.22 * sin(tau * 23 * t))),
    // Los Angeles with the sound turned down: a freeway somewhere, always.
    air: () => render(2.6, (t) => (low * 1.5 + 0.1 * body) * (0.86 + 0.14 * sin(tau * t / 1.3))),
    horn: () => render(0.62, (t) => {
      const q2 = (f) => Math.tanh(3.2 * sin(tau * f * t) + 0.7 * sin(tau * 2 * f * t));
      return 0.3 * (q2(349.2) + q2(440)) * Math.min(1, t * 60);
    }),
    bell: () => render(0.85, (t) => {
      const p = tau * 587.33 * t;
      return 0.58 * sin(p) * exp(-5 * t) + 0.26 * sin(2.015 * p) * exp(-10 * t) + 0.11 * sin(3.5 * p) * exp(-17 * t);
    }),
    chirp: () => render(0.23, (t) => sin(tau * (1150 * t + 1700 * t * t)) * 0.48 * sin(t * pi / 0.23) ** 2),
    // A maple deck rings briefly after the initial tail strike. The softer
    // wheel impacts have a lower resonance and a short loose bearing rattle.
    deck: () => render(0.17, (t) => 0.72 * (high - low) * exp(-123 * t) + 0.39 * sin(tau * 267 * t) * exp(-33 * t) + 0.24 * sin(tau * 637 * t) * exp(-52 * t) + 0.18 * sin(tau * 1411 * t) * exp(-88 * t)),
    wheel: () => render(0.13, (t) => 0.52 * sin(tau * 138 * t - 2.2 * exp(-85 * t)) * exp(-46 * t) + (0.72 * body + 0.25 * high) * exp(-73 * t) + 0.23 * (high - body) * exp(-41 * Math.abs(t - 0.024))),
    rail: () => render(0.32, (t) => 0.63 * (high - low) * exp(-96 * t) + 0.34 * sin(tau * 493 * t) * exp(-15 * t) + 0.24 * sin(tau * 1253 * t) * exp(-21 * t) + 0.16 * sin(tau * 2131 * t) * exp(-34 * t)),
    // Truck chatter over steel has a much sharper edge than wood sliding.
    grind: () => render(1.23, (t) => (0.54 * (high - body) + 0.45 * body + 0.36 * low) * (0.67 + 0.22 * sin(tau * 51 * t + sin(tau * 7 * t)) + 0.12 * sin(tau * 87 * t))),
    slide: () => render(1.41, (t) => (1.25 * low + 0.5 * body + 0.17 * (high - body)) * (0.86 + 0.13 * sin(tau * 16 * t) + 0.11 * sin(tau * 5 * t))),
    // Tools, voices and a drum kit for the workbench and the skate sessions.
    snare: () => render(0.24, (t, n) => 0.5 * sin(tau * 186 * t - 1.6 * exp(-40 * t)) * exp(-26 * t) + 0.62 * (n - low) * exp(-19 * t)),
    crash: () => render(1.5, (t, n) => (n - body) * (0.34 * exp(-3.1 * t) + 0.3 * exp(-20 * t)) + 0.05 * sin(tau * 5211 * t) * exp(-4 * t)),
    drill: () => render(0.55, (t) => (0.3 * sin(tau * (118 * t + 70 * t * t)) + 0.22 * sin(tau * (354 * t + 210 * t * t)) + 0.34 * (body - low) * (0.6 + 0.4 * sin(tau * 41 * t))) * Math.min(1, t * 14) * Math.min(1, (0.55 - t) * 9)),
    saw: () => render(0.2, (t, n) => (0.7 * (n - high) + 0.5 * (high - body)) * Math.sin(Math.PI * t / 0.2) ** 1.4),
    buzz: () => render(0.42, (t) => {
      const x = sin(tau * 60 * t);
      return 0.5 * Math.sign(x) * Math.abs(x) ** 0.3 * (0.75 + 0.25 * sin(tau * 120 * t)) * exp(-2.6 * t) + 0.2 * (high - body) * exp(-6 * t);
    }),
    boom: () => render(1.1, (t) => 0.95 * sin(tau * 46 * t - 14 * exp(-13 * t)) * exp(-4.2 * t) + (1.5 * low + 0.7 * body) * exp(-6.5 * t) + 0.5 * (high - body) * exp(-26 * t)),
    whoosh: () => render(0.42, (t) => (body - low) * 1.5 * Math.sin(Math.PI * Math.min(1, t / 0.42)) ** 2),
    squeak: () => render(0.19, (t) => 0.4 * sin(tau * (820 * t + 1500 * t * t)) * Math.sin(Math.PI * t / 0.19)),
    clank: () => render(0.6, (t) => 0.34 * sin(tau * 1187 * t) * exp(-9 * t) + 0.27 * sin(tau * 2741 * t) * exp(-13 * t) + 0.2 * sin(tau * 4313 * t) * exp(-21 * t) + 0.7 * (high - low) * exp(-120 * t)),
    crowd: () => render(1.7, (t) => (0.9 * (body - low) + 0.35 * low) * (0.6 + 0.4 * sin(tau * (5 * t + sin(tau * 2.3 * t)))) * Math.min(1, t * 7) * exp(-1.6 * t) + 0.06 * sin(tau * (610 * t + 90 * sin(tau * 1.9 * t))) * exp(-2 * t)),
    marimba: () => render(0.7, (t) => 0.62 * sin(tau * 293.665 * t) * exp(-7 * t) + 0.2 * sin(tau * 1174.7 * t) * exp(-22 * t) + 0.1 * sin(tau * 2937 * t) * exp(-46 * t)),
    voice: () => render(0.105, (t) => {
      const p = tau * 196 * t, e = Math.sin(Math.PI * t / 0.105) ** 0.7;
      return e * (0.42 * sin(p) + 0.34 * sin(2 * p) + 0.3 * sin(3 * p) * (0.6 + 0.4 * sin(tau * 9 * t)) + 0.15 * sin(5 * p) + 0.1 * sin(7 * p));
    })
  };
  const bank = {}, names = Object.keys(make);
  for (const k2 of names) Object.defineProperty(bank, k2, { configurable: true, get() {
    const value = make[k2]();
    Object.defineProperty(bank, k2, { value });
    return value;
  } });
  const next = () => {
    const k2 = names.shift();
    if (!k2 || ctx.state === "closed") return;
    void bank[k2];
    setTimeout(next, 90);
  };
  setTimeout(next, 3200);
  return bank;
}
var pi = Math.PI;
var Mixer = class {
  constructor(a, kit) {
    this.a = a;
    this.kit = kit;
    this.beds = [];
    this.duckUntil = 0;
    this.volume = -1;
    const gain = (out, volume = 1, pan = 0) => {
      const node = a.createGain();
      node.gain.value = volume;
      if (pan && a.createStereoPanner) {
        const p = a.createStereoPanner();
        p.pan.value = pan;
        node.connect(p).connect(out);
      } else node.connect(out);
      return node;
    };
    const limiter = a.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.ratio.value = 5;
    limiter.attack.value = 4e-3;
    limiter.release.value = 0.17;
    limiter.knee.value = 10;
    limiter.connect(a.destination);
    this.master = gain(limiter, 0.86);
    this.track = gain(this.master);
    this.channels = {
      center: gain(this.track),
      left: gain(this.track, 1, -0.32),
      right: gain(this.track, 1, 0.33),
      lead: gain(this.track, 1, -0.1),
      fx: gain(this.master)
    };
    const tap = (time, amount2, pan) => {
      const delay = a.createDelay(1);
      delay.delayTime.value = time;
      this.channels.lead.connect(delay).connect(gain(this.track, amount2, pan));
    };
    tap(0.086, 0.145, 0.48);
    tap(0.418, 0.16, 0.32);
    tap(0.836, 0.065, -0.6);
  }
  hit(t, key2, rate, volume, length, channel2 = "fx", bend = 0) {
    const a = this.a, v = a.createBufferSource(), env = a.createGain();
    v.buffer = this.kit[key2];
    v.playbackRate.setValueAtTime(rate, t);
    if (bend) v.playbackRate.exponentialRampToValueAtTime(rate * ratio(bend), t + length * 0.78);
    env.gain.setValueAtTime(volume, t);
    env.gain.setValueAtTime(volume, t + length * 0.7);
    env.gain.linearRampToValueAtTime(0, t + length);
    v.connect(env).connect(this.channels[channel2]);
    v.start(t);
    v.stop(t + length + 6e-3);
  }
  duck(t, seconds) {
    this.duckUntil = t + seconds;
    this.mix(t, 1);
  }
  mix(t, level) {
    const next = level * (t < this.duckUntil ? 0.42 : 1);
    if (next === this.volume) return;
    this.track.gain.setTargetAtTime(next, t, next < this.volume ? 0.022 : 0.22);
    this.volume = next;
  }
  drive(t, kind, rate = 1, volume = 0, slot = 0) {
    let bed = this.beds[slot];
    if (bed && bed.kind !== kind) {
      bed.gain.gain.setTargetAtTime(0, t, 0.024);
      bed.voice.stop(t + 0.12);
      this.beds[slot] = bed = void 0;
    }
    if (!kind) return;
    if (!bed) {
      const voice = this.a.createBufferSource(), gain = this.a.createGain();
      voice.buffer = this.kit[kind];
      voice.loop = true;
      voice.playbackRate.value = rate;
      gain.gain.value = 0;
      voice.connect(gain).connect(this.master);
      voice.start(t);
      this.beds[slot] = bed = { kind, voice, gain };
    }
    bed.voice.playbackRate.setTargetAtTime(rate, t, 0.085);
    bed.gain.gain.setTargetAtTime(volume, t, 0.054);
  }
  retire() {
    const t = this.a.currentTime;
    for (let i = 0; i < 4; i++) this.drive(t, null, 1, 0, i);
    this.master.gain.setTargetAtTime(0, t, 4e-3);
  }
};
var BoardAudio = class {
  constructor() {
    this.air = false;
    this.caught = false;
    this.landing = 0;
    this.rail = -1;
    this.manual = 0;
    this.nextContact = 0;
    this.nextMix = 0;
  }
  update(m, t, game) {
    const state = game.skate;
    const rail = state?.lock?.kind ?? -1, slide = rail === 3;
    const air = game.jump > 0 && rail < 0, manual = state?.manual ?? 0;
    const caught = !!state?.perfect, landing = state?.landing ?? 0;
    const speed = game.speed, v = clamp2(speed / 11);
    const changed = air !== this.air || rail !== this.rail || manual !== this.manual;
    const pitch2 = 0.96 + 0.08 * Math.random();
    if (air && !this.air && game.jump > 0.6) {
      m.hit(t, "deck", pitch2, 0.26, 0.16);
      m.hit(t + 0.014, "wheel", 1.23 * pitch2, 0.13, 0.095);
      m.hit(t + 0.043, "slide", 1.4, 0.046, 0.077, "fx", 4);
    }
    if (air && this.air && caught && !this.caught) {
      m.hit(t, "deck", 1.18 * pitch2, 0.135, 0.067);
      m.hit(t + 9e-3, "wheel", 0.92, 0.114, 0.082);
    }
    if (rail >= 0 && rail !== this.rail) {
      m.hit(t, "rail", pitch2, slide ? 0.084 : 0.17, 0.28);
      m.hit(t + 6e-3, "deck", slide ? 0.82 : 1, slide ? 0.19 : 0.1, 0.11);
      this.nextContact = t + 0.089;
    } else if (!air && rail < 0) {
      if (this.air || this.rail >= 0 || landing > this.landing) {
        m.hit(t, "wheel", 0.84 * pitch2, 0.24, 0.14);
        m.hit(t + 6e-3, "deck", 0.77 * pitch2, 0.13, 0.12);
        if (!manual) m.hit(t + (caught ? 0.014 : 0.032), "wheel", pitch2, 0.18, 0.12);
        this.nextContact = t + 0.19;
      } else if (!manual && this.manual) m.hit(t, "wheel", pitch2, 0.112, 0.1);
    }
    if (changed || t >= this.nextMix) {
      this.nextMix = t + 0.05;
      if (air || speed < 0.5) m.drive(t, null);
      else if (rail >= 0) m.drive(t, slide ? "slide" : "grind", 0.65 + 0.58 * v, (slide ? 0.091 : 0.102) * Math.sqrt(v));
      else m.drive(t, "roll", 0.52 + 0.68 * v, (manual ? 0.05 : 0.069) * Math.sqrt(v));
    }
    if (!air && speed > 1.25 && t >= this.nextContact) {
      if (rail >= 0) {
        m.hit(t, "rail", pitch2 * (rail === 2 ? 1.1 : 0.97), (0.024 + 0.037 * v) * (slide ? 0.45 : 1), 0.095);
        if (rail === 0) m.hit(t + 0.029, "rail", pitch2, 0.026 * v, 0.073);
        this.nextContact = t + 1.26 / Math.min(speed, 13);
      } else {
        const level = (0.021 + 0.046 * v) * (0.62 + 0.38 * Math.random());
        m.hit(t, "wheel", pitch2 * 1.25, level, 0.084);
        if (!manual) m.hit(t + Math.min(0.1, 0.39 / speed), "wheel", pitch2 * 1.1, level * 0.85, 0.091);
        this.nextContact = t + (3.6 + Math.random() * 2.3) / speed;
      }
    }
    this.air = air;
    this.caught = caught;
    this.landing = landing;
    this.rail = rail;
    this.manual = manual;
  }
};
var day = [
  [38, 57, 61, 66, 76, 42],
  [43, 59, 62, 66, 69, 45],
  [47, 57, 62, 66, 73, 42],
  [45, 55, 61, 64, 71, 39],
  [40, 55, 59, 62, 66, 42],
  [47, 57, 62, 66, 73, 45],
  [43, 57, 59, 64, 71, 44],
  [45, 55, 61, 66, 71, 37]
];
var night = [
  [47, 57, 62, 66, 73, 45],
  [43, 59, 62, 66, 69, 45],
  [38, 57, 61, 66, 76, 42],
  [45, 55, 61, 64, 71, 46],
  [47, 57, 62, 66, 73, 45],
  [40, 55, 59, 62, 66, 42],
  [43, 57, 59, 64, 71, 44],
  [42, 58, 61, 64, 73, 46]
];
var tune = [
  [[2, 69, 2], [5, 73, 1], [6, 74, 4], [11, 76, 1], [12, 78, 3, -0.45]],
  [[1, 76, 2], [4, 74, 4], [10, 71, 2], [13, 69, 2]],
  [[0, 66, 4], [6, 69, 2], [9, 71, 4], [14, 74, 1]],
  [[0, 73, 5], [7, 71, 1], [9, 69, 5, -1]],
  [[3, 67, 2], [6, 71, 2], [9, 74, 3], [13, 76, 2]],
  [[1, 73, 2], [4, 71, 4], [10, 69, 2], [13, 66, 2]],
  [[2, 67, 3], [6, 69, 1], [7, 71, 3], [12, 74, 3]],
  [[0, 76, 5], [7, 73, 1], [10, 69, 4]]
];
var pickups = [0, 3, 7, 11, 14];
var pads = [62, 66, 69, 74];
var pitch = { jo: 1.02, larry: 1.24, pell: 0.7, nana: 1.42, gigi: 1.32, nico: 0.84, dev: 0.92, marisol: 1.26, priya: 1.18, walt: 0.66, tala: 1.12, bix: 0.88, celeste: 1.2, ray: 0.86, iris: 1.24, june: 1.08, milo: 1.04, lou: 0.72, rosa: 1.3, kai: 1, sam: 0.78 };
var shopTune = [[0, 69], [3, 74], [6, 73], [10, 66], [16, 71], [19, 69], [22, 66], [28, 64]];
var benchTune = [0, 7, 12, 7, 14, 12, 7, 4, 0, 7, 12, 16, 14, 12, 7, 9];
var riff = [[0, 74], [3, 74], [6, 78], [8, 76], [11, 74], [14, 71], [16, 69], [19, 71], [22, 74], [24, 76], [27, 78], [30, 81]];
var CityAudio = class {
  constructor() {
    this.enabled = false;
    this.away = false;
    this.mode = "title";
    this.step = 0;
    this.next = 0;
    this.rollAt = 0;
    this.footAt = 0;
    this.foot = false;
    this.jumped = false;
    this.gear = 0;
    this.shiftAt = 0;
    this.birdAt = 0;
    this.bpm = 104;
    this.retrigger = /* @__PURE__ */ new Map();
    this.blur = () => {
      this.away = true;
      this.silence();
    };
    this.focus = () => {
      this.away = document.hidden;
      const a = this.ctx;
      if (!this.away && this.enabled && a && a.state !== "running") void a.resume().catch(() => {
      });
    };
    this.visibility = () => {
      if (document.hidden) this.blur();
      else this.focus();
    };
    this.spoke = 0;
  }
  // Disable the full graph on pause and blur, including already scheduled
  // hits, room tails and the looping engine. Restore only after focus.
  silence() {
    this.mixer?.retire();
    this.mixer = void 0;
    this.jumped = false;
    this.board = void 0;
    this.next = this.rollAt = this.footAt = 0;
    this.retrigger.clear();
  }
  enable() {
    if (typeof window === "undefined") return false;
    try {
      if (!this.ctx || this.ctx.state === "closed") {
        const Constructor = window.AudioContext || window.webkitAudioContext;
        if (!Constructor) return false;
        const early = window.__dayShiftAudio;
        this.ctx = early && early.state !== "closed" ? early : new Constructor({ latencyHint: "interactive" });
        this.kit = instruments(this.ctx);
        window.addEventListener("blur", this.blur);
        window.addEventListener("focus", this.focus);
        document.addEventListener("visibilitychange", this.visibility);
      }
      this.enabled = true;
      this.focus();
      return true;
    } catch {
      this.dispose();
      return false;
    }
  }
  mute() {
    this.enabled = false;
    this.silence();
    if (this.ctx?.state === "running") void this.ctx.suspend().catch(() => {
    });
  }
  dispose() {
    this.mute();
    if (typeof window !== "undefined") {
      window.removeEventListener("blur", this.blur);
      window.removeEventListener("focus", this.focus);
      document.removeEventListener("visibilitychange", this.visibility);
    }
    if (this.ctx && this.ctx.state !== "closed") void this.ctx.close().catch(() => {
    });
    this.ctx = void 0;
    this.kit = void 0;
  }
  bus() {
    if (!this.enabled || !this.ctx || this.away || this.mode === "title" || this.mode === "pause") return;
    return this.mixer ?? (this.mixer = new Mixer(this.ctx, this.kit));
  }
  /** Two notes and a point of view. */
  horn(pitch2 = 1, wait = 0, loud = 0.2) {
    const m = this.bus();
    if (m) m.hit(this.ctx.currentTime + 4e-3 + wait, "horn", pitch2, loud, 0.42);
  }
  /** The van met something, or came back down. */
  crash(k2, down = false) {
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 3e-3, p = 0.92 + 0.16 * Math.random();
    m.hit(t, "boom", (down ? 1.5 : 1.15) * p, 0.1 + 0.34 * k2, 0.34);
    m.hit(t + 4e-3, "clank", (down ? 0.52 : 0.68) * p, 0.05 + 0.17 * k2, 0.42);
    if (!down && k2 > 0.3) m.hit(t + 0.02, "crash", 0.7 * p, 0.1 * k2, 0.5);
    if (down) m.hit(t + 0.05, "clank", 0.86 * p, 0.05 * k2, 0.3);
  }
  update(game, mode) {
    this.mode = mode;
    if (!this.enabled || this.away || !this.ctx) return;
    if (mode === "pause" || mode === "title") {
      if (this.mixer) this.silence();
      return;
    }
    const m = this.bus(), now = this.ctx.currentTime;
    const roam = mode === "play" || mode === "rush";
    const boat = game.boating, van = game.driving, skate = game.data.ride === "skate";
    const dark = game.data.night || game.evening;
    const active = roam && game.speed > 1.25;
    const work = mode === "call" || mode === "job";
    m.mix(now, roam ? 0.88 : work ? 0.34 : 0.48);
    if (skate && roam) {
      m.drive(now, null, 1, 0, 1);
      (this.board ?? (this.board = new BoardAudio())).update(m, now, game);
      this.jumped = false;
    } else if (this.board || now >= this.rollAt) {
      this.board = void 0;
      this.rollAt = now + 0.05;
      const speed = active ? game.speed : 0;
      if (van && roam) {
        const w = game.wheel, v = Math.abs(game.route.length ? game.speed : w.pace), tops = [5.4, 10.2, 24];
        let g2 = this.gear;
        if (v > tops[g2] * 0.97 && g2 < 2) g2++;
        else if (g2 > 0 && v < tops[g2 - 1] * 0.72) g2--;
        if (g2 !== this.gear) {
          this.gear = g2;
          this.shiftAt = now + 0.16;
        }
        const low = g2 ? tops[g2 - 1] * 0.55 : 0, rev = Math.max(0, Math.min(1.1, (v - low) / (tops[g2] - low))), push = now < this.shiftAt ? 0.55 : 1;
        m.drive(now, "motor", 0.8 + (w.flying ? 1.25 : 0.92 * rev) * (0.85 + 0.15 * push), (0.044 + 0.04 * rev) * push + (w.flying ? 0.02 : 0));
        const squeal = !w.flying && !game.route.length ? Math.max(0, w.slip - 0.22) * Math.min(1, v / 5) : 0;
        m.drive(now, squeal > 0.02 ? "skid" : null, 0.82 + 0.22 * squeal + 0.012 * v, Math.min(0.13, 0.21 * squeal), 1);
      } else {
        m.drive(now, null);
        m.drive(now, null, 1, 0, 1);
      }
      if (roam && this.jumped && !game.jump) {
        m.hit(now, "step", 0.79, 0.16, 0.14);
      }
      this.jumped = roam && game.jump > 0;
      if (active && boat && now >= this.footAt) {
        this.foot = !this.foot;
        this.footAt = now + 0.42 * Math.min(1.8, 6.5 / speed);
        m.hit(now, "splash", this.foot ? 1.07 : 0.94, 0.15, 0.43);
      }
    }
    if (roam) {
      const near = game.passing, late = dark || game.hour > 19 || game.hour < 5.6;
      m.drive(now, "air", 0.9, late ? 0.03 : 0.04, 2);
      m.drive(now, near.far < 26 && !van ? "motor" : null, 0.62 + 0.055 * near.v, 0.052 / (1 + near.far * near.far / 26) * Math.min(1, 0.35 + near.v * 0.12), 3);
      if (now >= this.birdAt) {
        const side = Math.random() < 0.5 ? "left" : "right", high = 0.8 + Math.random() * 0.7;
        if (late) {
          for (let i = 0; i < 3; i++) m.hit(now + 0.01 + i * 0.062, "chirp", 3.1, 0.011, 0.045, side);
          this.birdAt = now + 0.75 + Math.random() * 0.7;
        } else {
          const n = 1 + Math.floor(Math.random() * 4);
          for (let i = 0; i < n; i++) m.hit(now + 0.01 + i * (0.13 + Math.random() * 0.09), "chirp", high * (1 + 0.18 * Math.random()), 0.018 + 0.016 * Math.random(), 0.13, side, Math.random() < 0.5 ? 5 : -4);
          this.birdAt = now + 1.4 + Math.random() * 5.5;
        }
      }
    } else {
      m.drive(now, null, 1, 0, 2);
      m.drive(now, null, 1, 0, 3);
    }
    if (!this.next) this.next = now + 0.018;
    const target = mode === "rush" ? 122 : work ? 94 : boat ? 98 : skate && game.jam ? 152 : skate ? 113 : van ? 110 : dark ? 97 : 104;
    if (this.next < now - 0.055) {
      const ticks = Math.ceil((now - this.next) * this.bpm / 15);
      this.step += ticks;
      this.next += ticks * 15 / this.bpm;
    }
    while (this.next < now + 0.145) {
      this.bpm += (target - this.bpm) * 0.08;
      const q2 = 60 / this.bpm;
      const t = Math.max(now + 3e-3, this.next + (this.step % 2 ? q2 * 0.039 : 0));
      if (skate && roam && game.jam) this.punk(m, t, this.step++, q2);
      else this.groove(m, t, this.step++, q2, dark, active, work, game);
      this.next += q2 * 0.25;
    }
  }
  groove(m, t, n, q2, dark, moving, work, game) {
    const beat = n % 16, bar = Math.floor(n / 16) % 32, turn = bar % 8;
    const chord = (dark ? night : day)[turn];
    const bass = chord[0], fill2 = bar % 4 === 3;
    if (beat === 0 || beat === 10 || !work && (beat === 7 || moving && beat === 14)) m.hit(t, "kick", 1, 0.25, 0.34, "center");
    if (beat === 4 || beat === 12) {
      m.hit(t + 0.011, "rim", dark ? 0.86 : 1, 0.145, 0.2, "center");
      if (moving && !work) m.hit(t + 0.036, "rim", 1.31, 0.054, 0.112, "left");
    } else if (fill2 && !work && beat === 15) m.hit(t, "rim", 1.19, 0.064, 0.11, "right");
    if (beat % 2 === 0 || moving && beat % 4 === 3) {
      const open = beat === 14 && fill2;
      m.hit(t, "hat", open ? 0.8 : 1.07, beat % 4 === 2 ? 0.069 : 0.039, open ? 0.17 : 0.059, "right");
    }
    if (pickups.includes(beat)) {
      const k2 = beat === 3 ? 12 : beat === 7 ? 7 : beat === 14 ? chord[5] - bass : 0;
      const rate = ratio(bass + k2 - 38);
      m.hit(t, "bass", rate, 0.22, beat === 0 || beat === 11 ? q2 * 0.66 : q2 * 0.35, "center");
    }
    if (beat === 0 || beat === 9 && !work) {
      for (let i = 1; i < 4; i++) m.hit(t + 0.012 * i, "keys", ratio(chord[i] - 62), 0.107, beat ? q2 * 1.23 : q2 * 1.88, "left");
    }
    if (!work && (beat === 2 || beat === 10 || moving && (beat === 5 || beat === 13))) {
      const up = beat % 2 === 1;
      for (let i = 0; i < 3; i++) m.hit(t + i * 6e-3, "strings", ratio(chord[up ? 4 - i : 2 + i] - 64), 0.092, up ? 0.068 : 0.133, "right");
    }
    if (work) return;
    const phrase = Math.floor(bar / 8);
    if (phrase === 0 || phrase === 3 || phrase === 1 && turn % 2 === 0) {
      const voice = dark || game.boating ? "keys" : "strings";
      const line = dark && turn === 7 ? [[2, 70, 2], [6, 73, 3], [10, 76, 3], [13, 73, 2]] : tune[turn];
      for (const [at, note, length, bend] of line) if (beat === at) {
        const pitch2 = note - (voice === "strings" ? 64 : 62);
        m.hit(t, voice, ratio(pitch2), 0.184, length * q2 / 4, "lead", bend);
      }
    } else if ((beat === 3 || beat === 13) && bar % 2 === 0) {
      m.hit(t, "bell", ratio(chord[beat === 3 ? 3 : 4] + 12 - 74), 0.068, 0.36, "lead");
    }
    if (!dark && turn === 5 && beat === 1 && !moving) {
      m.hit(t, "chirp", 1, 0.046, 0.22, "left");
      m.hit(t + 0.21, "chirp", 1.24, 0.028, 0.2, "left");
    }
  }
  /** Rooms and the workbench have their own, calmer band. */
  scene(kind) {
    this.mode = kind;
    if (!this.enabled || this.away || !this.ctx) return;
    const m = this.bus(), now = this.ctx.currentTime;
    this.board = void 0;
    m.drive(now, null);
    m.mix(now, kind === "work" ? 0.8 : 1);
    if (!this.next) this.next = now + 0.02;
    const target = kind === "work" ? 96 : kind === "shop" ? 88 : 92;
    if (this.next < now - 0.06) {
      const n = Math.ceil((now - this.next) * this.bpm / 15);
      this.step += n;
      this.next += n * 15 / this.bpm;
    }
    while (this.next < now + 0.15) {
      this.bpm += (target - this.bpm) * 0.1;
      const q2 = 60 / this.bpm, n = this.step++, t = Math.max(now + 3e-3, this.next + (n % 2 ? q2 * 0.055 : 0)), beat = n % 16, bar = Math.floor(n / 16), chord = day[(bar >> 1) % 8];
      if (kind === "work") {
        if (beat === 0 || beat === 10) m.hit(t, "kick", 1, 0.17, 0.3, "center");
        if (beat === 4 || beat === 12) m.hit(t, "rim", 1.1, 0.07, 0.16, "center");
        if (beat % 4 === 2) m.hit(t, "hat", 1.1, 0.034, 0.05, "right");
        if (beat % 2 === 0 && (bar % 4 !== 3 || beat < 8)) {
          const k2 = benchTune[(beat / 2 + bar % 2 * 8) % 16];
          m.hit(t, "marimba", ratio(chord[0] + 12 + k2 - 62), 0.088, 0.5, beat % 4 ? "right" : "left");
        }
        if (beat === 0) m.hit(t, "bass", ratio(chord[0] - 38), 0.17, q2 * 1.4, "center");
      } else {
        if (beat === 0 || beat === 7 || beat === 10) m.hit(t, "kick", 1, beat ? 0.15 : 0.2, 0.34, "center");
        if (beat === 4 || beat === 12) m.hit(t + 0.012, "rim", 0.9, 0.11, 0.2, "center");
        if (beat % 2 === 0) m.hit(t, "hat", beat % 4 ? 1 : 1.1, beat % 4 ? 0.045 : 0.026, 0.06, "right");
        if (beat === 0 || beat === 6 || beat === 11) m.hit(t, "bass", ratio(chord[0] + (beat === 6 ? 7 : beat === 11 ? 12 : 0) - 38), 0.19, q2 * (beat ? 0.4 : 0.9), "center");
        if (beat === 0 || beat === 10) for (let i = 1; i < 4; i++) m.hit(t + 0.013 * i, "keys", ratio(chord[i] - 62), beat ? 0.06 : 0.092, beat ? q2 * 1.1 : q2 * 2.1, "left");
        if (bar % 8 < 4) {
          for (const [at, note] of shopTune) if (at === beat + bar % 2 * 16) m.hit(t, kind === "shop" ? "bell" : "keys", ratio(note - (kind === "shop" ? 74 : 62)), 0.095, 0.6, "lead");
        }
      }
      this.next += q2 * 0.25;
    }
  }
  /** Loud, fast and a little dumb. Skating only. */
  punk(m, t, n, q2) {
    const beat = n % 16, bar = Math.floor(n / 16), root = [38, 45, 47, 43][Math.floor(bar / 2) % 4], half = bar % 16 >= 12;
    if (half ? beat === 0 || beat === 6 : beat % 8 === 0 || beat === 6 || beat === 11) m.hit(t, "kick", 1.05, 0.26, 0.28, "center");
    if (half ? beat === 8 : beat % 8 === 4) m.hit(t, "snare", 1, 0.19, 0.22, "center");
    if (beat % 2 === 0) m.hit(t, "hat", beat % 4 ? 0.95 : 1.15, beat % 4 ? 0.05 : 0.075, 0.06, "right");
    if (beat === 0 && bar % 8 === 0) m.hit(t, "crash", 1, 0.11, 1.3, "left");
    if (beat % 2 === 0) m.hit(t, "bass", ratio(root + (beat === 14 ? 7 : 0) - 38), 0.2, q2 * 0.42, "center");
    if (half ? beat % 8 === 0 : [0, 3, 6, 8, 11, 14].includes(beat)) {
      const len = half ? q2 * 1.8 : q2 * 0.5;
      for (const k2 of [12, 19, 24]) m.hit(t + k2 * 3e-4, "strings", ratio(root + k2 - 64), 0.1, len, k2 === 19 ? "right" : "left");
    }
    if (bar % 8 >= 4 && !half) {
      for (const [at, note] of riff) if (at === beat + bar % 2 * 16) m.hit(t, "strings", ratio(note - 64), 0.17, q2 * 0.7, "lead", at === 30 ? -0.4 : 0);
    }
  }
  /** A boot met the ground. Heavier steps are louder and lower, and the floor has a voice. */
  boot(on, force, skid = false) {
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 2e-3, on2 = { stone: "step", wood: "plank", tile: "glaze", grass: "lawn" }[on];
    this.foot = !this.foot;
    m.hit(t, on2, (this.foot ? 1.07 : 0.94) * (0.97 + 0.06 * Math.random()) * (1.1 - 0.2 * force), 0.05 + 0.105 * force, 0.16);
    if (force > 0.55) m.hit(t, "kick", 1.6, 0.075 * force, 0.09);
    if (skid) {
      m.hit(t, "slide", on === "grass" ? 0.9 : 1.5, 0.11, 0.28);
      if (on === "tile" || on === "wood") m.hit(t + 0.01, "squeak", 0.86, 0.075, 0.17);
    }
  }
  /** Something loose got knocked over. */
  knock(kind, force) {
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 2e-3, r = 0.92 + 0.16 * Math.random(), v = 0.35 + 0.65 * force;
    if (kind === "can") {
      m.hit(t, "clank", 0.62 * r, 0.26 * v, 0.5);
      m.hit(t + 0.04, "clank", 0.9 * r, 0.14 * v, 0.35);
      m.hit(t, "kick", 1.2, 0.22 * v, 0.12);
    } else if (kind === "ball") {
      m.hit(t, "kick", 2 * r, 0.26 * v, 0.12);
      m.hit(t, "step", 1.6 * r, 0.12 * v, 0.08);
    } else if (kind === "box") {
      m.hit(t, "step", 0.62 * r, 0.3 * v, 0.14);
      m.hit(t, "kick", 1.1, 0.16 * v, 0.1);
    } else if (kind === "gnome") {
      m.hit(t, "deck", 0.9 * r, 0.26 * v, 0.12);
      m.hit(t + 0.03, "glaze", 1.2 * r, 0.14 * v, 0.2);
    } else {
      m.hit(t, "deck", 1.35 * r, 0.24 * v, 0.09);
      m.hit(t + 0.05, "step", 1.5 * r, 0.12 * v, 0.1);
    }
  }
  babble(who) {
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 3e-3;
    if (t - this.spoke < 0.055) return;
    this.spoke = t;
    m.hit(t, "voice", (pitch[who] ?? 0.78 + (who.charCodeAt(0) * 7 + who.length * 13 + who.charCodeAt(who.length - 1) * 3) % 10 * 0.055) * (0.9 + 0.22 * Math.random()), 0.13, 0.1, "fx", Math.random() > 0.5 ? 2 : -2);
  }
  /** Hand tools, switches and rewards. */
  tool(name, rate = 1) {
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 3e-3, r = rate * (0.97 + 0.06 * Math.random());
    const bells = (notes, gap, vol = 0.2) => notes.forEach((n, i) => m.hit(t + i * gap, "bell", ratio(n - 74), vol, 0.5));
    switch (name) {
      case "click":
        m.hit(t, "deck", 1.7 * r, 0.13, 0.06);
        break;
      case "tick":
        m.hit(t, "marimba", 2.2 * r, 0.1, 0.12);
        break;
      case "clunk":
        m.hit(t, "deck", 0.72 * r, 0.34, 0.17);
        m.hit(t + 0.012, "kick", 1.5 * r, 0.28, 0.18);
        m.hit(t + 0.03, "clank", 0.8, 0.04, 0.2);
        break;
      case "snap":
        m.hit(t, "deck", 2.1 * r, 0.22, 0.06);
        m.hit(t + 8e-3, "rail", 1.5 * r, 0.09, 0.12);
        break;
      case "zip":
        m.hit(t, "whoosh", 2.1 * r, 0.3, 0.17, "fx", 7);
        m.hit(t + 0.12, "deck", 1.9, 0.14, 0.06);
        break;
      case "pop":
        m.hit(t, "step", 1.9 * r, 0.26, 0.1, "fx", 9);
        break;
      case "ratchet":
        m.hit(t, "rim", 2.3 * r, 0.085, 0.035);
        break;
      case "drill":
        m.hit(t, "drill", r, 0.26, 0.5);
        break;
      case "saw":
        m.hit(t, "saw", r, 0.11, 0.17);
        break;
      case "hammer":
        m.hit(t, "clank", 0.9 * r, 0.27, 0.55);
        m.hit(t, "kick", 1.6, 0.24, 0.14);
        break;
      case "buzz":
        m.hit(t, "buzz", r, 0.23, 0.3);
        break;
      case "boom":
        m.duck(t, 1.4);
        m.hit(t, "boom", 1, 0.62, 1.05);
        m.hit(t, "buzz", 1.6, 0.32, 0.35);
        m.hit(t + 0.05, "crash", 0.8, 0.16, 1.2);
        break;
      case "hum":
        m.hit(t, "motor", 1.9 * r, 0.09, 0.8, "fx", 4);
        break;
      case "slide":
        m.hit(t, "slide", 1.25 * r, 0.055, 0.12);
        break;
      case "spark":
        m.hit(t, "hat", 0.6, 0.16, 0.14);
        m.hit(t + 0.05, "hat", 0.8, 0.12, 0.1);
        break;
      case "coin":
        bells([83, 88], 0.075, 0.17);
        m.hit(t, "clank", 2.1, 0.045, 0.2);
        break;
      case "whoosh":
        m.hit(t, "whoosh", r, 0.22, 0.4);
        break;
      case "thud":
        m.hit(t, "kick", 0.9 * r, 0.3, 0.2);
        m.hit(t, "step", 0.7, 0.16, 0.13);
        break;
      case "beep":
        m.hit(t, "bell", 1.7 * r, 0.1, 0.1);
        break;
      case "squeak":
        m.hit(t, "squeak", r, 0.2, 0.18);
        break;
      case "good":
        bells([74, 81], 0.06, 0.15);
        break;
      case "great":
        m.duck(t, 0.5);
        bells([74, 78, 81, 86], 0.062, 0.19);
        break;
      case "bad":
        m.hit(t, "marimba", 0.62, 0.2, 0.3, "fx", -2);
        m.hit(t + 0.13, "marimba", 0.5, 0.22, 0.4, "fx", -3);
        break;
      case "cheer":
        m.duck(t, 1.3);
        m.hit(t, "crowd", 1, 0.34, 1.6);
        m.hit(t + 0.1, "crowd", 1.33, 0.2, 1.2);
        bells([74, 78, 81, 86, 90], 0.08, 0.2);
        break;
    }
  }
  playPad(note) {
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 4e-3;
    m.duck(t, 0.22);
    m.hit(t, "bell", ratio(pads[note] - 74), 0.31, 0.47);
  }
  play(event) {
    if (this.board && (event === "dash" || event === "light" || event === "perfect" || event === "chip")) return;
    const m = this.bus();
    if (!m) return;
    const t = this.ctx.currentTime + 4e-3;
    if (t < (this.retrigger.get(event) ?? -1) + 0.055) return;
    this.retrigger.set(event, t);
    const bells = (notes, gap = 0.072, volume = 0.23) => {
      notes.forEach((n, i) => m.hit(t + i * gap, "bell", ratio(n - 74), volume, 0.48));
    };
    switch (event) {
      case "miss":
      case "lost":
      case "hit":
        m.hit(t, "rim", 0.74, 0.19, 0.15);
        m.hit(t + 0.034, "bass", 1.84, 0.29, 0.24, "fx", -6);
        break;
      case "warning":
      case "stun":
      case "blast":
        m.hit(t, "strings", 1.22, 0.22, 0.13, "fx", -2);
        m.hit(t + 0.15, "strings", 1.22, 0.22, 0.13, "fx", -2);
        break;
      case "dash":
        m.hit(t, "step", 1.34, 0.18, 0.11);
        m.hit(t, "splash", 1.46, 0.072, 0.16, "fx", 7);
        break;
      case "fuse":
        m.hit(t, "step", 1.33, 0.17, 0.09);
        bells([71], 0.05, 0.168);
        break;
      case "light":
        bells([69, 76], 0.062, 0.198);
        break;
      case "chip":
        bells([74, 81], 0.046, 0.16);
        break;
      case "perfect":
      case "boost":
      case "surge":
        bells([74, 78, 81], 0.048);
        break;
      case "start":
        bells([62, 69, 74], 0.068, 0.176);
        break;
      case "clear":
      case "won":
        m.duck(t, 0.95);
        bells(event === "won" ? [62, 66, 69, 74, 78, 81, 86] : [69, 74, 78, 81, 78], 0.09, 0.24);
        m.hit(t + 0.31, "bass", 1, 0.29, 0.46);
        m.hit(t + 0.35, "keys", ratio(7), 0.2, 0.86);
        break;
    }
  }
};

// app/games/day-shift/deeds.ts
var deeds = [
  { id: "ramp", title: "Take the van off a ramp", how: "Follow the blue arrows. Give it some gas.", line: "Shocks are tax deductible.", pay: 40, need: 1 },
  { id: "slide", title: "Drift the van", how: "Hold Slide in a fast turn for two seconds", line: "Parallel parking, sort of.", pay: 25, need: 2 },
  { id: "mess", title: "Knock over 15 things", how: "Cones, cans, boxes. You know.", line: "It was like that when you got here.", pay: 30, need: 15 },
  { id: "hop", title: "Jump over a moving car", how: "On the board. Load up a big pop.", line: "It was moving. You were flying.", pay: 75, need: 1 },
  { id: "stops", title: "Visit all 11 landmarks", how: "They\u2019re on the map", line: "You live here now.", pay: 100, need: 11 },
  { id: "scram", title: "Make 3 people jump", how: "Drive near them. Just near.", line: "They\u2019re faster than they look.", pay: 30, need: 3 },
  { id: "kick", title: "Kick a ball really far", how: "Run through it. Don\u2019t stop.", line: "GOOOOAL.", pay: 20, need: 1 },
  { id: "red", title: "Get caught at a red light", how: "Run one in the van. Somebody has to see it.", line: "There\u2019s a camera on that light.", pay: 20, need: 1 },
  { id: "tape", title: "Peel 5 bits of pink tape", how: "Lamp posts. Larry was here.", line: "He\u2019s going to wonder.", pay: 30, need: 5 },
  { id: "jam", title: "Get honked at 5 times", how: "Stand in the street and think about your day", line: "Everybody\u2019s a critic.", pay: 25, need: 5 },
  { id: "rails", title: "Grind 8 different edges", how: "Curbs count", line: "The city is a skatepark with parking.", pay: 40, need: 8 },
  { id: "dent", title: "Trade paint with 3 cars", how: "Traffic is a contact sport", line: "The phone number is right there on the van.", pay: 25, need: 3 },
  { id: "swan", title: "Race a swan", how: "Talk to June at Echo Park Lake", line: "Undefeated. The swan, not you.", pay: 40, need: 1 },
  { id: "midnight", title: "See the city at midnight", how: "A day takes about eighteen minutes", line: "All those lights. Somebody wired every one.", pay: 25, need: 1 },
  { id: "patience", title: "Wait for the walk signal", how: "Stand at a light and hold still", line: "Nobody has ever done this in Los Angeles.", pay: 15, need: 14 },
  { id: "help", title: "Help 3 neighbors", how: "Look for the white bubbles on the sidewalk", line: "They told their cousins. All of them.", pay: 50, need: 3 },
  { id: "flamingo", title: "Tip 3 lawn flamingos", how: "Front yards. They had it coming.", line: "Harold had a family.", pay: 30, need: 3 },
  { id: "dog", title: "Find Pancake", how: "Ask Kai at Union Station", line: "Good dog. Best dog.", pay: 40, need: 1 },
  { id: "ramps", title: "Jump all 6 ramps", how: "In the van. Shop, Frogtown, Echo Park, Elysian, Griffith, Market", line: "The ladder is still up there. Incredible.", pay: 100, need: 6 },
  { id: "clean", title: "Drive half a mile clean", how: "Don\u2019t hit anything. You can do it. Probably.", line: "Somebody tell the insurance company.", pay: 50, need: 800 }
];
var deedOf = (id) => deeds.find((d2) => d2.id === id);
var share = (d2, have) => d2.need === 800 ? Math.floor(Math.min(have, 800) / 1609 * 10) / 10 + " of 0.5 miles" : d2.need > 1 && d2.id !== "slide" && d2.id !== "patience" ? Math.floor(Math.min(have, d2.need)) + " of " + d2.need : "";

// app/games/day-shift/adventure.ts
var knownSpots = new Set(skateLines().map((r) => r.id));
var spots = (v) => Array.isArray(v) ? [...new Set(v.filter((id) => knownSpots.has(id)))] : [];
var jobIds = ["tacos", "hollywood", "griffith", "river"];
var amount = (n, max = 99999) => typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(n, max)) : 0;
function read(raw) {
  let value = null;
  try {
    value = raw ? JSON.parse(raw)?.dispatch : null;
  } catch {
  }
  const call = Number.isSafeInteger(value?.call?.seed) && value?.call ? { seed: value.call.seed, text: typeof value.call.text === "string" && value.call.text.length < 2e4 ? value.call.text : void 0 } : null;
  const lab = Number.isSafeInteger(value?.lab?.seed) && value?.lab ? { seed: value.lab.seed, text: typeof value.lab.text === "string" && value.lab.text.length < 2e4 ? value.lab.text : void 0 } : null;
  const pending = {}, gigWins = {};
  for (const id of activities) {
    const saved = value?.activities?.[id];
    if (saved && Number.isSafeInteger(saved.seed)) {
      pending[id] = { activity: id, seed: saved.seed };
      if (typeof saved.text === "string" && saved.text.length < 2e4) pending[id].text = saved.text;
    }
    gigWins[id] = Math.floor(amount(value?.gigWins?.[id]));
  }
  const activeGig = isActivity(value?.activeGig) && pending[value.activeGig] ? value.activeGig : null;
  const records = courses.map((c, i) => {
    const v = value?.records?.[i];
    return { best: amount(v?.best, 3600), stars: Math.floor(amount(v?.stars, 3)), bolts: Math.floor(amount(v?.bolts, c.marks.length)) };
  });
  const scores = Object.fromEntries(jobIds.map((id) => [id, Math.floor(amount(value?.scores?.[id], 100))]));
  const race = value?.rally;
  const s = value?.jam;
  const jam = s && Number.isFinite(s.x) && Number.isFinite(s.z) && Number.isFinite(s.left) && s.left > 0 ? {
    x: s.x,
    z: s.z,
    left: amount(s.left, 60),
    angle: Number.isFinite(s.angle) ? s.angle : 0,
    points: amount(s.points, 1e7),
    ride: s.ride || null,
    practice: s.practice === true,
    moves: Array.from({ length: moveCount }, (_2, i) => i).filter((i) => Array.isArray(s.moves) && s.moves.includes(i)),
    spots: spots(s.spots),
    mode: Math.floor(amount(s.mode, grinds.length - 1)),
    mark: Math.floor(amount(s.mark, rails.length - 1)),
    switched: s.switched === true,
    cam: s.cam === true,
    best: Math.floor(amount(s.best, 1e7)),
    started: s.started !== false,
    landed: tricks.map((_2, i) => i).filter((i) => Array.isArray(s.landed) && s.landed.includes(i))
  } : null;
  const book = value?.trickBook;
  const trickBook = Array.isArray(book) ? Array.from({ length: bookSize }, (_2, i) => i).filter((i) => book.includes(i)) : [];
  const goals = Array.isArray(value?.goals) ? skateList.map((g2) => g2.id).filter((id) => value.goals.includes(id)) : [];
  const stuck = Array.isArray(value?.tape) ? tape.map((_2, i) => i).filter((i) => value.tape.includes(i)) : [];
  const air = Array.isArray(value?.air) ? ramps.map((r) => r.id).filter((id) => value.air.includes(id)) : [];
  const list = Array.isArray(value?.list) ? deeds.map((d2) => d2.id).filter((id) => value.list.includes(id)) : [], tally = Object.fromEntries(deeds.filter((d2) => amount(value?.tally?.[d2.id]) > 0).map((d2) => [d2.id, amount(value.tally[d2.id])]));
  return {
    tape: stuck,
    air,
    list,
    tally,
    goals,
    coach: Math.floor(amount(value?.coach, 99)),
    trickBook,
    switched: value?.switched === true,
    activities: pending,
    activeGig,
    gigWins,
    spots: spots(value?.spots),
    lab,
    onLab: !!lab && value?.onLab === true,
    lessons: Math.floor(amount(value?.lessons)),
    jam,
    high: amount(value?.high, 1e7),
    fixes: Math.floor(amount(value?.fixes)),
    records,
    scores,
    call,
    onCall: !!call && value?.onCall === true,
    rally: !!race && Number.isInteger(race.id) && courses[race.id] ? new Rally(race.id, race).data : null
  };
}
var Adventure = class extends City {
  constructor() {
    super(...arguments);
    this.feedback = () => {
    };
    this.log = read();
    /** The contracting career rides along in the same save, so files, codes and
     * second tabs carry it too. company/logic.ts owns the shape. */
    this.company = null;
    this.race = null;
    this.skate = new StreetSkate(this.log.trickBook, this.log.switched);
    this.jam = null;
    this.home = null;
    this.last = null;
    this.checkpoint = "";
    this.stored = false;
    this.stale = false;
    this.prizeCash = 0;
    this.newBest = false;
    this.lastGig = null;
    /** How far the ground under the board has been raised by a ramp. */
    this.lift = 0;
    this.slope = 0;
    this.onRamp = null;
    /** People on the sidewalk who need a hand today. */
    this.folk = [];
    /** Traffic close enough to run into, or to jump over. The scene keeps this fresh. */
    this.rigs = [];
    /** Finished since the screen last looked. */
    this.earned = [];
    this.countAt = 0;
    /** Pink tape peeled since the screen last looked. */
    this.peeled = 0;
    this.lastSkate = 0;
    /** Skate list items finished since the screen last looked. */
    this.won = [];
  }
  fetch() {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  load() {
    const local = this.fetch();
    let raw = local;
    try {
      const pending = sessionStorage.getItem(key);
      if (pending && decode(pending)) {
        let stamp = null;
        try {
          stamp = JSON.parse(pending)?.prior ?? null;
        } catch {
        }
        if (!local || stamp === local) raw = pending;
        else sessionStorage.removeItem(key);
      }
    } catch {
    }
    const profile = decode(raw);
    this.last = local;
    this.stale = false;
    this.stored = true;
    this.race = null;
    this.jam = null;
    this.home = null;
    this.log = read(raw);
    this.company = null;
    try {
      this.company = raw ? JSON.parse(raw)?.company ?? null : null;
    } catch {
    }
    this.skate = new StreetSkate(this.log.trickBook, this.log.switched);
    this.lastSkate = 0;
    this.saving = raw === local;
    this.checkpoint = profile && raw === local ? JSON.stringify({ ...profile, elapsed: 0, dispatch: this.log }) : "";
    if (!profile) return false;
    this.data = profile;
    this.stop();
    this.win = "";
    this.hold = 0;
    this.changed = false;
    if (this.data.current || this.boating) {
      this.log.rally = null;
      this.log.jam = null;
      this.log.onCall = false;
      this.log.onLab = false;
    }
    if (this.log.rally) this.log.onCall = false;
    if (this.data.current || this.boating || this.log.rally || this.log.jam || this.log.onCall || this.log.onLab) this.log.activeGig = null;
    return true;
  }
  // A background tab should never replace another tab's newer checkpoint
  // during pagehide. Compare against the last shared snapshot on every write.
  save() {
    const shared = this.fetch();
    if (this.stored && shared !== this.last && shared !== null) {
      this.stale = true;
      return;
    }
    if (this.stale) return;
    if (this.jam) {
      this.jam.ride = this.skate.checkpoint();
      this.jam.mode = this.skate.mode;
      this.jam.switched = this.skate.switched;
      this.jam.points = this.skate.score;
      this.jam.best = this.skate.best;
    } else if (!this.home) this.log.switched = this.skate.switched;
    this.log.jam = this.jam && this.jam.left > 0 ? this.jam : null;
    this.log.rally = this.race && !this.race.finished ? this.race.data : null;
    const payload = { ...this.home || this.data, dispatch: this.log, ...this.company ? { company: this.company } : {} };
    const state = JSON.stringify({ ...payload, elapsed: 0 });
    if (shared && this.saving && state === this.checkpoint) {
      this.changed = false;
      return;
    }
    const snapshot = JSON.stringify(payload);
    try {
      if (shared !== snapshot) localStorage.setItem(key, snapshot);
      this.checkpoint = state;
      this.last = snapshot;
      this.stored = true;
      this.saving = true;
      try {
        sessionStorage.removeItem(key);
      } catch {
      }
    } catch {
      this.saving = false;
      try {
        sessionStorage.setItem(key, JSON.stringify({ ...payload, prior: shared }));
      } catch {
      }
    }
    this.changed = false;
  }
  newer() {
    const shared = this.fetch();
    if (shared && shared !== this.last && decode(shared)) this.stale = true;
    return this.stale;
  }
  gigPay(id) {
    return this.log.gigWins[id] ? gigs[id].repeat : gigs[id].cash;
  }
  beginGig(id) {
    var _a;
    const stash = (_a = this.log.activities)[id] ?? (_a[id] = { activity: id, seed: Math.floor(Math.random() * 1e6) });
    this.lastGig = null;
    this.prizeCash = 0;
    this.log.activeGig = id;
    this.save();
    this.feedback("start");
    return stash;
  }
  updateGig(stash, text, solved) {
    const id = this.log.activeGig;
    if (!id || this.log.activities[id] !== stash) return;
    if (solved) {
      this.prizeCash = this.gigPay(id);
      this.data.money += this.prizeCash;
      if (id === "tacos") this.data.lunchBoost = 90;
      this.log.gigWins[id]++;
      this.lastGig = id;
      delete this.log.activities[id];
      this.log.activeGig = null;
      this.feedback("clear");
    } else stash.text = text;
    this.save();
  }
  beginLab() {
    var _a;
    this.lastGig = null;
    (_a = this.log).lab ?? (_a.lab = { seed: Math.floor(Math.random() * 1e6) });
    this.log.onLab = true;
    this.save();
    this.feedback("start");
    return this.log.lab;
  }
  study(text, solved) {
    if (!this.log.lab || !this.log.onLab) return;
    if (solved) {
      this.log.lessons++;
      this.prizeCash = this.log.lessons === 1 ? 120 : 45;
      this.data.money += this.prizeCash;
      this.log.lab = null;
      this.log.onLab = false;
      this.feedback("clear");
    } else this.log.lab.text = text;
    this.save();
  }
  beginCall() {
    var _a;
    this.lastGig = null;
    (_a = this.log).call ?? (_a.call = { seed: Math.floor(Math.random() * 1e6) });
    this.log.onCall = true;
    this.save();
    this.feedback("start");
    return this.log.call;
  }
  fix(text, solved) {
    if (!this.log.call || !this.log.onCall) return;
    if (solved) {
      this.log.fixes++;
      this.prizeCash = this.log.fixes === 1 ? 95 : 35;
      this.data.money += this.prizeCash;
      this.log.call = null;
      this.log.onCall = false;
      this.feedback("clear");
    } else this.log.call.text = text;
    this.save();
  }
  session(resume, practice = false) {
    this.home ?? (this.home = this.data);
    this.stop();
    this.skate = new StreetSkate(this.log.trickBook, this.log.switched);
    this.jam = resume || { ...dropIn, left: 60, points: 0, landed: [], practice, spots: [], moves: [], mode: 0, mark: 0, ride: null, switched: false, cam: false, best: 0, started: false };
    this.jam.cam = false;
    const j = this.jam, st = this.skate;
    st.score = j.points;
    st.landed = j.landed;
    st.railMoves = j.moves;
    st.mode = j.mode;
    st.spots = j.spots;
    st.switched = j.switched;
    st.best = j.best;
    this.prizeCash = 0;
    const { x, z, angle } = j;
    this.data = { ...this.home, position: nearby({ x, z }), angle, ride: "skate", started: [], track: "", found: false, current: "", owned: ["deck"], visited: [...this.home.visited] };
    st.restoreRide(j.ride, this.player, angle);
    if (st.lock) this.speed = st.lock.pace;
    this.win = "";
    this.hold = 0;
    this.save();
  }
  get viewAngle() {
    if (!this.jam?.cam) return this.look;
    const { a, b } = rails[this.jam.mark];
    return Math.PI - Math.atan2(b.x - a.x, b.z - a.z);
  }
  get runUp() {
    if (!this.jam || this.speed > 0.2 || this.jump) return null;
    const r = approach(this.player, this.data.angle);
    return r && r.rail === rails[this.jam.mark] && r.dir === 1 && Math.abs(r.along + 9) < 0.3 && r.gap < 0.83 ? r : null;
  }
  get atMark() {
    return !!this.runUp;
  }
  get railEntry() {
    const r = this.runUp;
    if (!r || r.gap < 0.04) return "";
    return r.offset * (this.skate.switched ? -1 : 1) > 0 ? "FS" : "BS";
  }
  resetLine(mark = this.jam?.mark ?? 0) {
    const j = this.jam, r = rails[mark];
    if (!j || !r || j.left <= 0) return;
    const { a, b } = r, d2 = distance(a, b);
    const sign = this.skate.armed * (this.skate.switched ? -1 : 1);
    const offset = sign * (r.id === "frogtown" && sign > 0 ? 0.28 : 0.65);
    this.stop();
    j.mark = mark;
    const angle = Math.atan2(b.x - a.x, b.z - a.z);
    const p = nearby({ x: a.x + ((b.z - a.z) * offset - (b.x - a.x) * 9) / d2, z: a.z - ((b.x - a.x) * offset + (b.z - a.z) * 9) / d2 });
    this.data.position = p;
    this.data.angle = angle;
    Object.assign(j, p, { angle });
    this.save();
  }
  pushBoard() {
    if (this.data.ride !== "skate" || !this.skate.grounded || this.skate.balancing || this.skate.bailed) return;
    this.route = [];
    this.coasting = true;
    this.speed = Math.min(12, Math.max(8.4, this.speed + 4.7));
    this.skate.stride();
    this.feedback("light");
  }
  changeStance() {
    if (this.data.ride === "skate" && this.skate.changeStance()) {
      this.feedback("light");
      this.save();
    }
  }
  stop() {
    super.stop();
    this.skate?.clear();
  }
  /** power is 0 for a tap and up to 1 for a loaded pop. */
  jumpNow(trick = 0, power = 0) {
    if (this.data.ride !== "skate") {
      super.jumpNow();
      return;
    }
    const rollIn = this.atMark, wasCaught = this.skate.caught;
    if (this.skate.pick(trick, this.player, this.jump, power + (this.lift > 0.25 ? 0.4 : 0))) {
      if (rollIn) this.speed = 12;
      this.jump = this.skate.span;
      this.lift = this.slope = 0;
      this.feedback("dash");
    } else if (!wasCaught && this.skate.caught) this.feedback("light");
  }
  get about() {
    return [...super.about, ...this.driving || this.boating ? [] : this.folk.flatMap((f) => [{ x: f.x, z: f.z, r: 0.3 }, { x: f.cart.x, z: f.cart.z, r: 0.98 }])];
  }
  /** Nobody walks through a coffee cart. */
  yieldTo() {
    if (this.driving || this.boating || this.race || this.jam || this.camera) return;
    const p = this.data.position;
    for (const f of this.folk) for (const [q2, r] of [[f, 0.6], [f.cart, 1.02]]) {
      const dx = p.x - q2.x, dz = p.z - q2.z, d2 = Math.hypot(dx, dz);
      if (d2 >= r) continue;
      const x = q2.x + (d2 > 0.01 ? dx / d2 : Math.sin(f.yaw)) * r, z = q2.z + (d2 > 0.01 ? dz / d2 : Math.cos(f.yaw)) * r;
      if (clear(x, z, 0.4)) {
        p.x = x;
        p.z = z;
      }
    }
  }
  /** Taking a work van off a skate ramp pays once per ramp. Nobody knows who is paying. */
  leaped(id, seconds) {
    this.deed("ramp");
    const r = ramps.find((q2) => q2.id === id), air = seconds.toFixed(1) + " seconds of air";
    if (this.log.air.includes(id)) {
      this.note(seconds > 0.9 ? air + ". The copper is fine." : air);
      return;
    }
    this.log.air.push(id);
    const n = this.log.air.length, all = n === ramps.length, pay = all ? 250 : 40;
    this.data.money += pay;
    if (this.home) this.home.money = this.data.money;
    this.save();
    this.feedback("perfect");
    this.note(all ? "All " + n + " ramps, in a van. +$" + pay + ". The insurance company is crying." : r.name + ", in a van! " + n + " of " + ramps.length + " \xB7 +$" + pay);
    this.hold = 4.2;
  }
  deed(id, by = 1, most = false) {
    const d2 = deedOf(id), t = this.log.tally;
    if (!d2 || this.race || this.jam || this.log.list.includes(id)) return;
    t[id] = most ? Math.max(t[id] ?? 0, by) : (t[id] ?? 0) + by;
    if (t[id] < d2.need) return;
    this.log.list.push(id);
    this.data.money += d2.pay;
    if (this.home) this.home.money = this.data.money;
    this.earned.push(d2);
    this.save();
  }
  /** The ones that are counted somewhere else already. */
  recount() {
    if (this.time < this.countAt) return;
    this.countAt = this.time + 0.7;
    const a = this.data, l = this.log;
    this.deed("stops", a.visited.length, true);
    this.deed("tape", l.tape.length, true);
    this.deed("rails", l.spots.length, true);
    this.deed("ramps", l.air.length, true);
    if (a.completed.includes("echo")) this.deed("swan");
    if (a.found) this.deed("dog");
  }
  hunt() {
    if (this.driving || this.boating || this.race) return;
    const i = peel(this.log.tape, this.player);
    if (i < 0) return;
    this.log.tape.push(i);
    this.peeled++;
    this.data.money += tapePay + (this.log.tape.length === tape.length ? tapePrize : 0);
    if (this.home) this.home.money = this.data.money;
    this.save();
  }
  tick(dt, x, z) {
    this.hunt();
    this.recount();
    if (this.data.ride !== "skate") {
      super.tick(dt, x, z);
      this.yieldTo();
      return;
    }
    dt = clamp(dt, 0, 0.1);
    const st = this.skate, jam = this.jam, from = { ...this.player }, l = st.lock, h2 = this.data.angle;
    const side = z * Math.sin(h2) - x * Math.cos(h2), fwd = x * Math.sin(h2) + z * Math.cos(h2);
    st.tilt = 0;
    if (l) {
      this.time += dt;
      this.data.elapsed += dt;
      this.hold = Math.max(0, this.hold - dt);
      this.speed = l.pace;
      this.steer = st.balance;
      this.route = [];
      st.grind(dt, this.player, x, z);
    } else {
      const speed = this.speed;
      if (st.bailed && st.slump < 0.7) {
        x = z = 0;
        this.speed *= Math.exp(-dt * 5);
      } else if (this.jump) {
        const prey = st.prey(this.player, h2, this.jump, speed);
        x = z = 0;
        if (prey) {
          const d2 = Math.atan2(prey.ux, prey.uz) - h2;
          this.data.angle += Math.atan2(Math.sin(d2), Math.cos(d2)) * (1 - Math.exp(-dt * 6));
          if (prey.short > 0.35) this.jump = Math.min(st.span, this.jump + dt * 0.46);
        } else st.twist(dt, side, this.jump);
      } else if (st.manual) {
        st.tilt = clamp(side, -1, 1);
        x = Math.sin(h2) * 0.85;
        z = Math.cos(h2) * 0.85;
        this.route = [];
      } else if (!this.route.length && fwd < -0.5 && (speed > 5.2 || st.skid > 0.1 && speed > 2.2)) {
        if (st.skid < 0.05) st.skidSide = side > 0 ? -1 : 1;
        st.skid = Math.min(1, st.skid + dt * 7);
        x = z = 0;
        this.coasting = true;
        this.speed = Math.max(0, speed - dt * 15);
      } else st.skid = Math.max(0, st.skid - dt * 5);
      const before = this.onRamp;
      super.tick(dt, x, z);
      if (this.data.ride === "skate" && !this.jump && !st.bailed) {
        const r = this.onRamp = rampAt(this.player);
        if (r) {
          this.lift = r.height;
          this.slope = r.slope * Math.cos(this.data.angle - r.ramp.angle);
          if (st.manual) st.toggleManual(st.manual);
        } else if (before && before.k > 0.55 && Math.cos(this.data.angle - before.ramp.angle) > 0.5 && this.speed > 4) {
          const power = clamp((this.speed - 4) / 7, 0, 1) * 0.9 + 0.25;
          if (st.ramp(this.player, before.ramp.h, power)) {
            this.jump = st.span;
            this.speed *= 0.82;
            this.route = [];
            this.feedback("dash");
          }
          this.lift = this.slope = 0;
        } else this.lift = this.slope = 0;
      } else {
        this.onRamp = null;
        if (this.jump || this.data.ride !== "skate") this.lift = this.slope = 0;
      }
      if (this.data.ride === "skate") {
        const after = st.move(from, this.player, this.data.angle, this.jump, dt, Math.max(this.speed, speed), this.wallImpact, jam ? void 0 : [this.data.van, ...this.rigs]);
        if (after !== null) {
          this.route = [];
          this.coasting = false;
          this.speed = Math.min(this.speed, after);
          if (st.bailed) {
            this.jump = 0;
            this.feedback("light");
          }
        }
      }
    }
    if (this.data.ride !== "skate") return;
    if (!this.jump && !st.lock) this.yieldTo();
    if (st.step(dt, this.jump, this.player, this.data.angle, this.speed, distance(from, this.player)) && st.lock) {
      this.jump = 0;
      this.route = [];
      this.speed = st.lock.pace;
      this.data.angle = Math.atan2(st.lock.ux, st.lock.uz);
    }
    const earned = st.score > (jam?.points ?? this.lastSkate);
    this.lastSkate = st.score;
    if (earned) {
      this.feedback(st.perfect ? "perfect" : "chip");
      if (st.feat.over.some((o) => o === "car" || o === "taxi" || o === "bus")) this.deed("hop");
      this.data.bestLine = Math.max(this.data.bestLine, st.best);
      if (this.home) this.home.bestLine = this.data.bestLine;
      this.log.spots = spots([...this.log.spots, ...st.spots]);
      for (const g2 of reached(this.log.goals, st, this.log.spots.length)) {
        this.log.goals.push(g2.id);
        this.data.money += g2.pay;
        if (this.home) this.home.money = this.data.money;
        this.won.push(g2);
      }
    }
    if (jam && this.home && jam.left > 0) {
      jam.x = this.player.x;
      jam.z = this.player.z;
      jam.angle = this.data.angle;
      jam.mode = st.mode;
      jam.switched = st.switched;
      jam.best = st.best;
      jam.started = jam.started || this.speed > 0.05 || !!this.jump || !!st.score;
      if (jam.started && !jam.practice) jam.left = Math.max(0, jam.left - dt);
      jam.points = st.score;
      if (!jam.left) {
        this.newBest = jam.points > this.log.high;
        this.log.high = Math.max(this.log.high, jam.points);
        this.prizeCash = jam.landed.length * 5 + jam.moves.length * 8 + Math.min(65, Math.floor(jam.points / 180));
        this.home.money += this.prizeCash;
        this.data.money = this.home.money;
        this.feedback("clear");
        this.save();
      }
    }
    if (earned) this.save();
  }
  launch(id, resume) {
    if (!courses[id] || this.boating || this.data.current) return;
    this.stop();
    this.win = "";
    this.hold = 0;
    this.prizeCash = 0;
    this.home ?? (this.home = this.data);
    this.race = new Rally(id, resume);
    const { x, z, angle } = this.race.pose;
    this.data = { ...this.home, position: { x, z }, angle, ride: "van", van: { x, z, angle }, night: id === 2, started: [], track: "", found: false, current: "" };
    this.save();
  }
  leave() {
    if (this.home) this.data = this.home;
    this.home = null;
    this.race = null;
    this.jam = null;
    this.skate = new StreetSkate(this.log.trickBook, this.log.switched);
    this.lastSkate = 0;
    this.stop();
    this.hold = 0;
    this.save();
  }
  raceTick(dt) {
    const race = this.race;
    if (!race || race.finished || !this.home) return;
    const event = race.tick(dt);
    const { x, z, angle } = race.pose;
    this.speed = race.speed;
    this.steer = race.data.lane - race.data.side;
    this.data.position = { x, z };
    this.data.angle = angle;
    this.data.van = { x, z, angle };
    if (event) this.feedback(event);
    if (race.finished) {
      const s = race.data, best = this.log.records[s.id], stars = medal(s) === "Gold" ? 3 : medal(s) === "Silver" ? 2 : 1;
      this.newBest = !best.best || s.clock < best.best;
      const first = !best.best;
      best.best = this.newBest ? s.clock : best.best;
      best.stars = Math.max(stars, best.stars);
      best.bolts = Math.max(s.pickups, best.bolts);
      this.prizeCash = (first ? 35 : 5) + stars * 10 + s.pickups;
      this.home.money += this.prizeCash;
      this.data.money = this.home.money;
      this.feedback(stars === 3 ? "won" : "clear");
      this.save();
    }
  }
};

// app/games/day-shift/pad.ts
var keys = { 0: "Space", 1: "Escape", 2: "KeyE", 3: "KeyV", 5: "KeyB", 6: "KeyH", 7: "ShiftLeft", 8: "KeyM", 9: "KeyP", 12: "ArrowUp", 13: "ArrowDown", 14: "ArrowLeft", 15: "ArrowRight" };
var soft = (v) => {
  const a = Math.abs(v);
  return a < 0.16 ? 0 : Math.sign(v) * (a - 0.16) / 0.84;
};
var Pad = class {
  constructor() {
    this.x = 0;
    this.z = 0;
    this.rx = 0;
    this.ry = 0;
    this.held = /* @__PURE__ */ new Map();
  }
  /** Call once a frame. `menu` is true while a panel is up, `van` while driving. */
  read(root, menu, van) {
    this.x = this.z = this.rx = this.ry = 0;
    let pad2 = null;
    try {
      for (const p of navigator.getGamepads?.() ?? []) if (p?.connected && p.mapping === "standard") {
        pad2 = p;
        break;
      }
    } catch {
      return;
    }
    if (!pad2) {
      this.drop();
      return;
    }
    const [x = 0, z = 0, rx = 0, ry = 0] = pad2.axes;
    if (!menu) {
      this.x = soft(x);
      this.z = soft(z);
      this.rx = soft(rx);
      this.ry = soft(ry);
    }
    pad2.buttons.forEach((b, i) => {
      const down = b.pressed || b.value > 0.4, was = this.held.has(i);
      if (down === was) return;
      if (!down) {
        const k3 = this.held.get(i);
        this.held.delete(i);
        if (k3) this.send("keyup", k3);
        return;
      }
      if (menu && root) {
        this.held.set(i, "");
        this.press(i, root);
        return;
      }
      const k2 = i === 7 && van ? "Space" : i === 0 && van ? "" : keys[i] ?? "";
      this.held.set(i, k2);
      if (k2) this.send("keydown", k2);
    });
  }
  send(type, code) {
    window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
  }
  drop() {
    for (const k2 of this.held.values()) if (k2) this.send("keyup", k2);
    this.held.clear();
  }
  /** Menus: the pad moves the focus ring and A presses whatever has it. */
  press(i, root) {
    const box = [...root.querySelectorAll("[role=dialog],section")].pop() ?? root, list = [...box.querySelectorAll("button:not(:disabled),a[href],input")].filter((e) => e.offsetParent !== null);
    const at = list.indexOf(document.activeElement);
    if (i === 0) {
      const e = at >= 0 ? list[at] : list.find((b) => /primary/.test(b.className)) ?? list[0];
      e?.click();
    } else if (i === 1 || i === 9) this.send("keydown", "Escape");
    else if (i >= 12 && i <= 15 && list.length) {
      const e = list[(Math.max(at, i === 12 || i === 14 ? 0 : -1) + (i === 12 || i === 14 ? -1 : 1) + list.length) % list.length];
      e.focus({ preventScroll: true });
      e.scrollIntoView({ block: "nearest" });
    }
  }
};

// app/games/day-shift/DeedList.tsx
var nextDeed = (game) => deeds.find((d2) => !game.log.list.includes(d2.id));
function DeedList({ game, done }) {
  const { list, tally } = game.log, open = deeds.filter((d2) => !list.includes(d2.id)), closed = deeds.filter((d2) => list.includes(d2.id));
  const row = (d2, ok) => /* @__PURE__ */ u("li", { "data-done": ok, children: [
    /* @__PURE__ */ u("i", { children: ok && /* @__PURE__ */ u(Check, { size: 15, strokeWidth: 3.4 }) }),
    /* @__PURE__ */ u("span", { children: [
      /* @__PURE__ */ u("b", { children: d2.title }),
      /* @__PURE__ */ u("small", { children: ok ? d2.line : [share(d2, tally[d2.id] ?? 0), d2.how].filter(Boolean).join(" \xB7 ") })
    ] }),
    /* @__PURE__ */ u("em", { children: [
      "$",
      d2.pay
    ] })
  ] }, d2.id);
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u("div", { className: city_default.tag, children: [
      closed.length,
      " of ",
      deeds.length,
      " \xB7 $",
      closed.reduce((n, d2) => n + d2.pay, 0),
      " earned"
    ] }),
    /* @__PURE__ */ u("h2", { id: "conversation", className: "sc-display", children: "The LA list" }),
    /* @__PURE__ */ u("p", { children: open.length ? "None of this is on the clock. All of it pays." : "That\u2019s all of it. Los Angeles has nothing left to teach you." }),
    /* @__PURE__ */ u("ul", { className: city_default.deeds, children: [
      open.map((d2) => row(d2, false)),
      closed.map((d2) => row(d2, true))
    ] }),
    /* @__PURE__ */ u("div", { className: city_default.row, children: /* @__PURE__ */ u("button", { className: city_default.primary, onClick: done, children: [
      "Back to LA ",
      /* @__PURE__ */ u(ArrowRight, { size: 17 })
    ] }) })
  ] });
}
function DeedDone({ deed, left }) {
  return /* @__PURE__ */ u("div", { className: city_default.deed, role: "status", children: [
    /* @__PURE__ */ u("i", { children: /* @__PURE__ */ u(Check, { size: 20, strokeWidth: 3.4 }) }),
    /* @__PURE__ */ u("span", { children: [
      /* @__PURE__ */ u("small", { children: left ? "LA list" : "LA list, all done" }),
      /* @__PURE__ */ u("b", { children: deed.title }),
      /* @__PURE__ */ u("em", { children: deed.line })
    ] }),
    /* @__PURE__ */ u("strong", { children: [
      "+$",
      deed.pay
    ] })
  ] });
}

// app/games/day-shift/part.tsx
var wear = (w) => window.__dayShift?.wear?.(w);
function part(load, wave = "later") {
  let C = null;
  const get = async () => {
    for (let n = 0; !C; n++) try {
      C = (await Promise.all([load(), wear(wave)]))[0].default;
    } catch (e) {
      if (n > 5) throw e;
      await new Promise((d2) => setTimeout(d2, 700 * 1.7 ** n));
    }
    return C;
  };
  return function Part(p) {
    const [, go] = d(0);
    y(() => {
      let on = true;
      if (!C) void get().then(() => {
        if (on) go(1);
      });
      return () => {
        on = false;
      };
    }, []);
    return C ? /* @__PURE__ */ u(C, { ...p }) : null;
  };
}

// app/games/day-shift/Logo.tsx
function Logo({ part: part2 = "full", night: night2 = false, className }) {
  const [x, y2, w, h2] = frame[part2], dark = night2 ? "var(--background)" : "var(--text)";
  return /* @__PURE__ */ u("svg", { className, viewBox: [x, y2, w, h2].join(" "), role: "img", "aria-label": "Shaffer Construction", fillRule: "evenodd", children: [
    part2 !== "word" && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("path", { fill: "var(--primary)", d: outline.mark.blue }),
      /* @__PURE__ */ u("path", { fill: dark, opacity: night2 ? 0.72 : 1, d: outline.mark.dark })
    ] }),
    part2 !== "mark" && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("path", { fill: "var(--primary)", d: outline.word.blue }),
      /* @__PURE__ */ u("path", { fill: dark, d: outline.word.dark })
    ] })
  ] });
}

// app/games/day-shift/play/Loading.tsx
function Loading({ share: share2 }) {
  return /* @__PURE__ */ u("div", { role: "status", className: city_default.loading, children: [
    /* @__PURE__ */ u(Logo, { part: "mark", night: true }),
    /* @__PURE__ */ u("span", { "data-say": "", children: "Opening Los Angeles" }),
    /* @__PURE__ */ u("i", { className: city_default.bar, children: /* @__PURE__ */ u("b", { "data-bar": "", style: { transform: "scaleX(" + (share2 ?? 0.04) + ")" } }) })
  ] });
}

// app/games/day-shift/useStick.ts
function useStick(takeOver, tap) {
  const knob = A(null), ring = A(null), base = A({ x: 0, y: 0, dx: 0, dy: 0 });
  const owner = A(null);
  const poke = A(tap);
  poke.current = tap;
  const joy = A({ x: 0, z: 0 });
  const reset = q(() => {
    const old = owner.current;
    owner.current = null;
    joy.current = { x: 0, z: 0 };
    if (knob.current) knob.current.style.transform = "";
    if (ring.current) ring.current.style.transform = "";
    if (old?.node.hasPointerCapture(old.id)) old.node.releasePointerCapture(old.id);
  }, []);
  y(() => {
    function end(e) {
      const held = owner.current;
      if (!held || held.id !== e.pointerId) return;
      if (e.type === "lostpointercapture" && e.target !== held.node) return;
      const quick = e.type === "pointerup" && !held.moved && performance.now() - held.t < 240;
      reset();
      if (quick) poke.current?.(held.x, held.y);
    }
    function finish(e) {
      if (!e.touches.length) reset();
    }
    function move(e) {
      if (e.pointerId === owner.current?.id && !e.buttons && e.pointerType !== "touch") reset();
    }
    const listeners = {
      pointerup: end,
      pointercancel: end,
      lostpointercapture: end,
      pointermove: move,
      touchend: finish,
      touchcancel: finish,
      blur: reset,
      pagehide: reset,
      resize: reset,
      orientationchange: reset
    };
    for (const [name, handler] of Object.entries(listeners)) window.addEventListener(name, handler, true);
    document.addEventListener("visibilitychange", reset);
    return () => {
      for (const [name, handler] of Object.entries(listeners)) window.removeEventListener(name, handler, true);
      document.removeEventListener("visibilitychange", reset);
      reset();
    };
  }, [reset]);
  function stick(e) {
    const node = e.currentTarget;
    if (e.type === "pointerdown") {
      if (e.button !== 0) return;
      const held = owner.current;
      if (held && held.id !== e.pointerId && held.node.hasPointerCapture(held.id)) return;
      reset();
      takeOver();
      try {
        node.setPointerCapture(e.pointerId);
      } catch {
        return;
      }
      owner.current = { id: e.pointerId, node, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
      const c = ring.current?.getBoundingClientRect(), w = c ? c.width / 2 : 64, cx = c ? c.x + w : e.clientX, cy = c ? c.y + w : e.clientY;
      const x2 = Math.max(w + 6, e.clientX), y2 = Math.min(window.innerHeight - w - 6, e.clientY);
      base.current = { x: x2, y: y2, dx: x2 - cx, dy: y2 - cy };
      if (ring.current) ring.current.style.transform = "translate(" + (x2 - cx) + "px," + (y2 - cy) + "px)";
    }
    if (owner.current?.id !== e.pointerId) return;
    if (!e.buttons && e.pointerType !== "touch") {
      reset();
      return;
    }
    const at = base.current, r = 46, x = e.clientX - at.x, z = e.clientY - at.y;
    const len = Math.hypot(x, z);
    if (Math.hypot(e.clientX - owner.current.x, e.clientY - owner.current.y) > 9) owner.current.moved = true;
    const scale = Math.max(0, Math.min(1, (len / r - 0.16) / 0.84)) / Math.max(1e-3, len);
    joy.current = { x: x * scale, z: z * scale };
    if (knob.current) knob.current.style.transform = "translate(" + (at.dx + x * r * scale) + "px," + (at.dy + z * r * scale) + "px)";
  }
  return { knob, ring, joy, stick, reset };
}

// app/games/day-shift/useLook.ts
function useLook(tap, turn, zoom) {
  const held = A(/* @__PURE__ */ new Map()), gap = A(0);
  const reset = q(() => {
    held.current.clear();
    gap.current = 0;
  }, []);
  function look(e) {
    const m = held.current;
    if (e.type === "pointerdown") {
      if (e.pointerType === "mouse" && e.button > 2) return;
      if (e.isPrimary) m.clear();
      m.set(e.pointerId, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, t: performance.now(), moved: e.button === 2 });
      gap.current = 0;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
      return;
    }
    const h2 = m.get(e.pointerId);
    if (!h2) return;
    if (e.type === "pointermove") {
      if (e.pointerType === "mouse" && !e.buttons) {
        m.delete(e.pointerId);
        return;
      }
      const dx = e.clientX - h2.x, dy = e.clientY - h2.y;
      h2.x = e.clientX;
      h2.y = e.clientY;
      if (!h2.moved && Math.hypot(h2.x - h2.ox, h2.y - h2.oy) < (e.pointerType === "mouse" ? 5 : 11)) return;
      h2.moved = true;
      if (m.size > 1) {
        const [a, b] = [...m.values()], d2 = Math.hypot(a.x - b.x, a.y - b.y);
        a.moved = b.moved = true;
        if (gap.current > 20 && d2 > 20) zoom(gap.current / d2);
        gap.current = d2;
        return;
      }
      turn(dx, dy);
      return;
    }
    m.delete(e.pointerId);
    gap.current = 0;
    if (e.type === "pointerup" && !h2.moved && performance.now() - h2.t < 420) tap(e.clientX, e.clientY);
  }
  const wheel = (e) => zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 16e-4));
  return { look, wheel, reset };
}

// app/games/day-shift/SkateSurface.tsx
function SkateSurface({ game }) {
  const touch2 = A(null), deck = A(null), ink3 = A(null);
  const st = game.skate;
  const show = (x = 0, y2 = 0, on = 0) => {
    const d2 = deck.current;
    if (!d2) return;
    const k2 = Math.min(1, Math.hypot(x, y2) / 60);
    d2.style.transform = on ? `translate(${x * 0.16}px,${y2 * 0.16}px) rotate(${x * 0.28 * k2}deg) scale(1.05)` : "";
    d2.dataset.press = on ? touch2.current?.nose ? "nose" : "tail" : "";
  };
  function cancel() {
    if (!touch2.current) return;
    touch2.current = null;
    show();
    st.charging = false;
    if (st.queued) st.queued = 0;
    st.release();
  }
  y(() => {
    const clear2 = () => cancel();
    let id = 0, alive = true;
    const loop = (now) => {
      if (!alive) return;
      id = requestAnimationFrame(loop);
      const a = touch2.current, l = ink3.current;
      if (l) {
        const p = a && !st.airborne && !a.held ? Math.min(1, Math.max(0, (now - a.t - 90) / 300)) : 0;
        l.style.transform = "scaleY(" + p + ")";
      }
      if (a?.call && performance.now() - a.callAt > 150) {
        const d2 = a.call;
        a.call = 0;
        if (st.airborne) catchAir(d2);
      }
      if (!a || a.held || a.spent) return;
      const held = now - a.t;
      if (st.airborne) {
        if (held > 150 && !a.moved) {
          a.held = true;
          st.queued = a.nose ? -1 : 1;
        }
      } else if (held > 470 && !a.moved && !st.balancing && game.speed > 1.6) {
        a.held = true;
        st.charging = false;
        st.queued = a.nose ? -1 : 1;
      }
    };
    id = requestAnimationFrame(loop);
    window.addEventListener("blur", clear2);
    window.addEventListener("resize", clear2);
    document.addEventListener("visibilitychange", clear2);
    return () => {
      alive = false;
      cancelAnimationFrame(id);
      window.removeEventListener("blur", clear2);
      window.removeEventListener("resize", clear2);
      document.removeEventListener("visibilitychange", clear2);
      clear2();
    };
  }, [st]);
  const power = (a) => a.held ? 0.7 : Math.min(1, Math.max(0, (performance.now() - a.t - 90) / 300));
  function down(e) {
    if (e.button !== 0 || touch2.current) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      return;
    }
    game.route = [];
    const r = deck.current.getBoundingClientRect(), now = performance.now();
    const nose = Math.abs(e.clientX - r.x - r.width / 2) < r.width / 2 + 34 && e.clientY > r.y - 34 && e.clientY < r.y + r.height * 0.46;
    touch2.current = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: now, pt: now, nose, spent: false, rest: true, held: false, moved: false, call: 0, callAt: 0 };
    st.charging = st.grounded && !st.balancing;
    show(0, 0, 1);
  }
  function catchAir(dir) {
    if (!st.call(dir, game.player, game.data.angle, game.jump, game.speed)) st.grab(dir);
    game.feedback("light");
  }
  function fire(a, dir) {
    a.spent = true;
    a.rest = false;
    if (st.airborne) {
      if (st.fresh) {
        a.call = dir;
        a.callAt = performance.now();
      } else catchAir(dir);
      return;
    }
    const load = power(a);
    if (a.held) {
      a.held = false;
      st.queued = 0;
    }
    game.jumpNow(trickIndex(dir === 4 ? 0 : dir, a.nose, st.switched), load);
  }
  function move(e) {
    const a = touch2.current;
    if (!a || a.id !== e.pointerId) return;
    const now = performance.now(), speed = Math.hypot(e.clientX - a.px, e.clientY - a.py) / Math.max(1, now - a.pt);
    a.px = e.clientX;
    a.py = e.clientY;
    a.pt = now;
    show(e.clientX - a.x, e.clientY - a.y, 1);
    if (speed < 0.12 && (a.spent || a.held)) {
      a.x = e.clientX;
      a.y = e.clientY;
      a.rest = true;
    }
    const d2 = Math.hypot(e.clientX - a.x, e.clientY - a.y);
    if (d2 > 12) a.moved = true;
    if (d2 >= 30 && a.rest) fire(a, flick(e.clientX - a.x, e.clientY - a.y));
  }
  function up(e) {
    const a = touch2.current;
    if (!a || a.id !== e.pointerId) return;
    const dir = a.spent || a.held ? 0 : flick(e.clientX - a.x, e.clientY - a.y), load = power(a), manual = a.held && !!st.manual;
    if (dir) fire(a, dir);
    touch2.current = null;
    show();
    st.charging = false;
    st.release();
    if (st.queued) st.queued = 0;
    if (a.call) {
      if (st.airborne) game.jumpNow(trickIndex(a.call === 4 ? 0 : a.call, a.nose, st.switched));
      return;
    }
    if (manual && !a.spent) st.toggleManual(st.manual);
    else if (!a.spent && !a.held) game.jumpNow(a.nose ? trickIndex(0, true, st.switched) : 0, load);
  }
  function lost(e) {
    if (touch2.current?.id === e.pointerId) cancel();
  }
  return /* @__PURE__ */ u(
    "div",
    {
      className: skating_default.surface,
      "aria-label": "Skating gestures",
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: lost,
      onLostPointerCapture: lost,
      onContextMenu: (e) => e.preventDefault(),
      children: /* @__PURE__ */ u("div", { ref: deck, className: skating_default.deck, "aria-hidden": "true", children: [
        /* @__PURE__ */ u("i", {}),
        /* @__PURE__ */ u("i", {}),
        /* @__PURE__ */ u("b", { ref: ink3 })
      ] })
    }
  );
}

// app/games/day-shift/mapBook.module.css
var mapBook_default = { "drawing": "mapBook-drawing", "book": "mapBook-book", "bar": "mapBook-bar", "body": "mapBook-body", "close": "mapBook-close", "city": "mapBook-city", "map": "mapBook-map", "pin": "mapBook-pin", "job": "mapBook-job", "north": "mapBook-north", "key": "mapBook-key", "list": "mapBook-list", "target": "mapBook-target", "extra": "mapBook-extra" };

// app/games/day-shift/MapBook.tsx
var paths = roads.map((r) => ({ ...r, line: r.points.map((p) => p.join(",")).join(" ") }));
var labelRuns = paths.map(({ name, points }) => {
  const line = [];
  for (const p of points) {
    const a = line[line.length - 2], b = line[line.length - 1];
    if (a && Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1) line.pop();
    line.push(p);
  }
  return { name, points: line };
});
var channel = river.map((p) => p.join(",")).join(" ");
var fill = (name) => "var(--arc-" + name + ")";
var [ink2, blue, mint, gold, paper, hot] = ["ink", "blue", "sky", "blue", "white", "white"].map(fill);
var width = HALF_W * 2;
var height = HALF_H * 2;
var km = (fromLatLng(34, -118)[1] - fromLatLng(35, -118)[1]) / 111.195;
var bound = (n, limit) => Math.max(-limit, Math.min(limit, n));
var dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
var district = (name, lat, lng) => {
  const [x, z] = fromLatLng(lat, lng);
  return { name, x, z };
};
var areas = [
  district("HOLLYWOOD", 34.108, -118.319),
  district("GRIFFITH PARK", 34.122, -118.289),
  district("SILVER LAKE", 34.105, -118.271),
  district("ECHO PARK", 34.081, -118.253),
  district("DOWNTOWN", 34.054, -118.26),
  district("LOS FELIZ", 34.108, -118.292),
  district("ELYSIAN PARK", 34.09, -118.241),
  district("KOREATOWN", 34.059, -118.302)
];
var Streets = M(function Streets2({ mini }) {
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ u("rect", { x: -HALF_W, y: -HALF_H, width, height, fill: ink2 }),
    !mini && /* @__PURE__ */ u("g", { fill: paper, opacity: ".11", children: town.map((b, i) => /* @__PURE__ */ u("rect", { x: -b.w / 2, y: -b.d / 2, width: b.w, height: b.d, rx: ".7", transform: "translate(" + b.x.toFixed(1) + " " + b.z.toFixed(1) + ")" + (b.turn ? " rotate(" + (-b.turn * 180 / Math.PI).toFixed(1) + ")" : "") }, i)) }),
    parks.map((p, i) => /* @__PURE__ */ u(
      "ellipse",
      {
        cx: p.x,
        cy: p.z,
        rx: p.rx,
        ry: p.rz,
        fill: paper,
        fillOpacity: ".13",
        stroke: paper,
        strokeOpacity: ".3",
        strokeWidth: ".55"
      },
      i
    )),
    lakes.map((p, i) => /* @__PURE__ */ u(
      "ellipse",
      {
        cx: p.x,
        cy: p.z,
        rx: p.rx,
        ry: p.rz,
        fill: blue,
        fillOpacity: ".7",
        stroke: blue,
        strokeWidth: ".75"
      },
      i
    )),
    /* @__PURE__ */ u("g", { fill: "none", strokeLinejoin: "round", strokeLinecap: "round", children: [
      /* @__PURE__ */ u("polyline", { points: channel, stroke: blue, strokeWidth: "6", opacity: ".65" }),
      /* @__PURE__ */ u("g", { stroke: ink2, children: paths.map((r, i) => /* @__PURE__ */ u("polyline", { points: r.line, strokeWidth: r.width + 1.4 }, i)) }),
      /* @__PURE__ */ u("g", { opacity: ".28", stroke: paper, children: paths.map((r, i) => /* @__PURE__ */ u("polyline", { points: r.line, strokeWidth: r.width }, i)) }),
      !mini && /* @__PURE__ */ u("g", { opacity: ".45", stroke: paper, strokeWidth: ".52", strokeDasharray: "2.2 3", children: paths.map((r, i) => /* @__PURE__ */ u("polyline", { points: r.line }, i)) })
    ] })
  ] });
});
function markers(props, spacing) {
  const { mini, van, active, completed, visited, extras, folk } = props;
  const marks = [];
  function add(point, kind, color, label = "") {
    let { x, z } = point;
    if (!mini && kind === "player") {
      x = bound(x, HALF_W - spacing * 0.45);
      z = bound(z, HALF_H - spacing * 0.45);
    } else if (!mini) {
      const limit = spacing * 0.55;
      search: for (let ring = 0; ring <= 8; ring++) {
        for (let i = 0; i < (ring === 0 ? 1 : 16); i++) {
          const a = i * Math.PI / 8;
          const px = point.x + ring * 0.4 * spacing * Math.cos(a), pz = point.z + ring * 0.4 * spacing * Math.sin(a);
          if (Math.abs(px) + limit > HALF_W || Math.abs(pz) + limit > HALF_H) continue;
          if (marks.some((m) => dist({ x: px, z: pz }, m) < spacing * (m.kind === "stop" && kind === "stop" ? 1 : 0.8))) continue;
          x = px;
          z = pz;
          break search;
        }
      }
    }
    marks.push({ x, z, point, kind, color, label });
  }
  add(props, "player", hot);
  if (dist(props, van) > (mini ? 10 : 2.5)) add(van, "van", blue);
  extras?.forEach((p, i) => add(p, "extra", hot, String.fromCharCode(65 + i)));
  folk?.forEach((p) => add(p, "folk", hot, "!"));
  places.forEach((p, i) => {
    const color = active === p.id ? gold : completed.includes(p.id) ? mint : visited.includes(p.id) ? blue : paper;
    add(p, "stop", color, String(i + 1));
  });
  return marks;
}
function Labels({ marks, px, path: path2 }) {
  const boxes = marks.map((m) => ({ x: m.x, z: m.z, w: Math.max(9, px * 14), h: Math.max(9, px * 14) }));
  boxes.push({ x: HALF_W * 0.94, z: -HALF_H * 0.86, w: px * 14, h: px * 19 });
  boxes.push({ x: -HALF_W + 14 * px + km / 2, z: HALF_H - 18 * px, w: km / 2 + 4 * px, h: px * 12 });
  for (let i = 1; i < path2.length; i++) {
    const a = path2[i - 1], b = path2[i], steps = Math.ceil(dist(a, b) / 5);
    for (let n = 1; n <= steps; n++) boxes.push({
      x: a.x + (b.x - a.x) * n / steps,
      z: a.z + (b.z - a.z) * n / steps,
      w: 3,
      h: 3
    });
  }
  const labels = [];
  function label(name, x, z, angle, size2, area = false) {
    const half = size2 * name.length * (area ? 0.38 : 0.305);
    const w = Math.abs(Math.cos(angle) * half) + size2 * 0.65;
    const h2 = Math.abs(Math.sin(angle) * half) + size2 * 0.79;
    if (Math.abs(x) + w > HALF_W - 2 || Math.abs(z) + h2 > HALF_H - 2) return false;
    if (boxes.some((b) => Math.abs(x - b.x) < b.w + w && Math.abs(z - b.z) < b.h + h2)) return false;
    boxes.push({ x, z, w: w + size2 * 0.4, h: h2 + size2 * 0.25 });
    labels.push(/* @__PURE__ */ u(
      "text",
      {
        transform: `translate(${x} ${z}) rotate(${angle * 180 / Math.PI})`,
        y: size2 * 0.34,
        fill: area ? paper : "#d5dfef",
        fontWeight: area ? 900 : 700,
        fontSize: size2,
        letterSpacing: area ? ".07em" : void 0,
        strokeWidth: size2 * 0.34,
        children: name
      },
      name
    ));
    return true;
  }
  const size = Math.max(7.3, px * 10);
  for (const a of areas) {
    const placeLabel = (name) => [0, -1, 1, -2, 2].some((shift) => label(name, a.x, a.z + shift * size, 0, size, true));
    if (a.name === "DOWNTOWN") {
      if (px > 1 || !placeLabel(a.name)) placeLabel("DTLA");
    } else placeLabel(a.name);
  }
  const small = Math.max(5.4, px * 9.5);
  for (const r of labelRuns) {
    for (let i = 1; i < r.points.length; i++) {
      const [x, z] = r.points[i - 1], [xx, zz] = r.points[i];
      if (Math.hypot(xx - x, zz - z) < r.name.length * small * 0.53) continue;
      const angle = xx === x ? -Math.PI / 2 : Math.atan((zz - z) / (xx - x));
      if ([0.5, 0.28, 0.72].some((t) => label(r.name, x + (xx - x) * t, z + (zz - z) * t, angle, small))) break;
    }
  }
  return /* @__PURE__ */ u("g", { stroke: ink2, textAnchor: "middle", style: { paintOrder: "stroke" }, children: labels });
}
function Atlas({ props, marks, px }) {
  const { x, z, angle, mini, active, extras, route } = props;
  const destination = extras?.length ? extras.reduce((a, b) => dist(props, a) < dist(props, b) ? a : b) : places.find((p) => p.id === active);
  const goal = route?.length ? route[route.length - 1] : destination;
  const path2 = [props, ...route?.length ? route : goal ? [goal] : []];
  const line = path2.map((p) => p.x + "," + p.z).join(" ");
  const w = mini ? 108 : width, h2 = mini ? 90 : height;
  const cx = mini ? bound(x, HALF_W - w / 2 + 12) : 0;
  const cz = mini ? bound(z, HALF_H - h2 / 2 + 12) : 0;
  const dx = goal ? goal.x - x : 0, dz = goal ? goal.z - z : 0;
  const t = Math.min(1, dx ? (cx - x + Math.sign(dx) * (w / 2 - 11)) / dx : 1, dz ? (cz - z + Math.sign(dz) * (h2 / 2 - 11)) / dz : 1);
  const scale = mini ? 1 : Math.min(2.1, Math.max(1, px * 1.5));
  const stroke = mini ? 2.8 : Math.max(1.65, px * 2.2);
  return /* @__PURE__ */ u("svg", { className: mapBook_default.drawing, viewBox: `${cx - w / 2} ${cz - h2 / 2} ${w} ${h2}`, width: "100%", height: "100%", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ u(Streets, { mini }),
    goal && /* @__PURE__ */ u("g", { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polyline", { points: line, stroke: ink2, strokeWidth: stroke * 1.9 }),
      /* @__PURE__ */ u("polyline", { points: line, stroke: gold, strokeWidth: stroke, strokeDasharray: route?.length ? void 0 : `${stroke} ${stroke * 2.6}` })
    ] }),
    !mini && /* @__PURE__ */ u(Labels, { marks, px, path: path2 }),
    !mini && /* @__PURE__ */ u("g", { transform: `translate(${-HALF_W + 14 * px} ${HALF_H - 13 * px})`, fill: paper, children: [
      /* @__PURE__ */ u("path", { d: `M0 ${-4 * px}V0h${km}v${-4 * px}`, fill: "none", stroke: paper, strokeWidth: 1.6 * px }),
      /* @__PURE__ */ u(
        "text",
        {
          x: km / 2,
          y: -7 * px,
          textAnchor: "middle",
          fontSize: Math.max(px * 9.5, 5.4),
          stroke: ink2,
          strokeWidth: px * 3,
          style: { paintOrder: "stroke" },
          children: "1 km"
        }
      )
    ] }),
    !mini && marks.map((m, i) => dist(m, m.point) > 1 && /* @__PURE__ */ u("g", { stroke: m.color, fill: m.color, children: [
      /* @__PURE__ */ u("line", { x1: m.point.x, y1: m.point.z, x2: m.x, y2: m.z, strokeWidth: scale }),
      /* @__PURE__ */ u("circle", { cx: m.point.x, cy: m.point.z, r: scale * 1.3 })
    ] }, i)),
    mini && goal && /* @__PURE__ */ u("circle", { cx: x + dx * t, cy: z + dz * t, r: "6", fill: "none", stroke: gold, strokeWidth: "2" }),
    marks.slice().reverse().map(({ x: x2, z: z2, kind, label, color }, i) => {
      if (mini && kind === "stop" && (color === gold || dist({ x: x2, z: z2 }, props) < 11 || goal && dist({ x: x2, z: z2 }, goal) < 10)) return null;
      return /* @__PURE__ */ u("g", { transform: `translate(${x2} ${z2}) scale(${scale})`, stroke: ink2, strokeWidth: "1.1", fill: color, children: [
        kind === "stop" && /* @__PURE__ */ u(k, { children: [
          color === gold && /* @__PURE__ */ u("circle", { fill: "none", r: "10", stroke: gold, strokeWidth: "1" }),
          /* @__PURE__ */ u("circle", { r: mini ? 3 : 8 }),
          !mini && /* @__PURE__ */ u("text", { fill: ink2, stroke: "none", textAnchor: "middle", y: "2.75", fontSize: "8.2", fontWeight: "900", children: label }),
          !mini && color === mint && /* @__PURE__ */ u("g", { transform: "translate(5.5 -5.5)", children: [
            /* @__PURE__ */ u("circle", { r: "3.4", strokeWidth: ".7" }),
            /* @__PURE__ */ u("path", { d: "M-1.6 0l1.1 1.1L1.7-1.2", strokeWidth: "1", strokeLinecap: "round", fill: "none" })
          ] })
        ] }),
        kind === "extra" && /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("path", { d: "M0-7 7 0 0 7-7 0Z" }),
          !mini && /* @__PURE__ */ u("text", { textAnchor: "middle", y: "2.1", fontSize: "6", fontWeight: "900", fill: ink2, stroke: "none", children: label })
        ] }),
        kind === "folk" && /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("circle", { r: mini ? 5 : 7 }),
          /* @__PURE__ */ u("text", { textAnchor: "middle", y: mini ? 3.1 : 4.2, fontSize: mini ? 8.6 : 12, fontWeight: "900", fill: blue, stroke: "none", children: "!" })
        ] }),
        kind === "van" && /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("rect", { x: "-7", y: "-6", width: "14", height: "12", rx: "3" }),
          /* @__PURE__ */ u("path", { d: "M-5-3h6v5h-6ZM2-2H4L5 0v2H2Z", fill: ink2, stroke: "none" }),
          /* @__PURE__ */ u("g", { fill: ink2, children: [
            /* @__PURE__ */ u("circle", { cx: "-3", cy: "2.7", r: "1" }),
            /* @__PURE__ */ u("circle", { cx: "3", cy: "2.7", r: "1" })
          ] })
        ] }),
        kind === "player" && /* @__PURE__ */ u("g", { transform: `rotate(${180 - angle * 180 / Math.PI})`, strokeLinejoin: "round", children: [
          /* @__PURE__ */ u("path", { d: "M0-8 5.8 5.6 0 3.3-5.8 5.6Z", strokeWidth: "3.1" }),
          /* @__PURE__ */ u("path", { d: "M0-8 5.8 5.6 0 3.3-5.8 5.6Z", stroke: paper })
        ] })
      ] }, i);
    })
  ] });
}
function MapBook(props) {
  const { active, completed, visited, notes, extras, folk, mini, onExit, onSelect } = props;
  const panel = A(null);
  const close = A(null);
  const heading = g();
  y(() => {
    if (mini) return;
    const before = document.activeElement;
    close.current?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, [mini]);
  const board = A(null);
  const [px, setPx] = d(1);
  _(() => {
    const el = board.current;
    if (!el) return;
    const fit = () => setPx(width / Math.max(1, el.clientWidth));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mini]);
  const spacing = Math.max(21, Math.min(45, px * 32));
  const marks = markers(props, spacing);
  const atlas = /* @__PURE__ */ u(Atlas, { props, marks, px });
  if (mini) return atlas;
  const stops = marks.filter((m) => m.kind === "stop");
  const doneCount = places.filter((p) => completed.includes(p.id)).length;
  const target = places.find((p) => p.id === active);
  return /* @__PURE__ */ u(
    "div",
    {
      className: mapBook_default.book,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": heading,
      ref: panel,
      onKeyDown: (event) => {
        if (event.key !== "Tab") return;
        const buttons = panel.current?.querySelectorAll("button");
        if (!buttons?.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      },
      children: [
        /* @__PURE__ */ u("div", { className: mapBook_default.bar, children: [
          /* @__PURE__ */ u("h2", { id: heading, children: [
            /* @__PURE__ */ u(MapPinned, { "aria-hidden": "true" }),
            " LA dispatch"
          ] }),
          /* @__PURE__ */ u("span", { children: [
            doneCount,
            " / ",
            places.length,
            " ",
            /* @__PURE__ */ u("span", { children: "done" })
          ] }),
          /* @__PURE__ */ u("button", { className: mapBook_default.close, ref: close, type: "button", "aria-label": "Close map", onClick: onExit, children: /* @__PURE__ */ u(X, { "aria-hidden": "true" }) })
        ] }),
        /* @__PURE__ */ u("div", { className: mapBook_default.body, children: [
          /* @__PURE__ */ u("div", { className: mapBook_default.city, children: [
            /* @__PURE__ */ u("div", { className: mapBook_default.map, ref: board, children: [
              atlas,
              /* @__PURE__ */ u("div", { className: mapBook_default.north, children: [
                /* @__PURE__ */ u(ArrowUp, { size: 15, "aria-hidden": "true" }),
                "N"
              ] }),
              places.map((p, i) => /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  className: mapBook_default.pin,
                  style: { left: (stops[i].x / width + 0.5) * 100 + "%", top: (stops[i].z / height + 0.5) * 100 + "%", width: spacing / width * 100 + "%" },
                  onClick: () => onSelect(p.id),
                  "aria-label": `Track ${i + 1}. ${p.name}, ${p.district}`,
                  "aria-pressed": active === p.id,
                  "data-name": p.name,
                  "data-edge": stops[i].x < 0 ? "left" : "right",
                  "data-low": stops[i].z > 0
                },
                p.id
              ))
            ] }),
            /* @__PURE__ */ u("div", { className: mapBook_default.key, children: [
              /* @__PURE__ */ u("span", { children: [
                /* @__PURE__ */ u(ArrowUp, { size: 16 }),
                "You"
              ] }),
              /* @__PURE__ */ u("span", { children: [
                /* @__PURE__ */ u(Truck, { size: 16 }),
                "Van"
              ] }),
              /* @__PURE__ */ u("span", { children: [
                /* @__PURE__ */ u(Crosshair, { size: 16 }),
                "Tracked"
              ] }),
              /* @__PURE__ */ u("span", { children: [
                /* @__PURE__ */ u(Check, { size: 16 }),
                "Done"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ u("div", { className: mapBook_default.list, role: "region", "aria-label": "Destinations", children: [
            /* @__PURE__ */ u("p", { className: mapBook_default.target, children: [
              /* @__PURE__ */ u(Crosshair, { size: 18, "aria-hidden": "true" }),
              target ? "Tracking " + target.name : "Pick a stop to track"
            ] }),
            extras?.map((stop, i) => /* @__PURE__ */ u("p", { className: mapBook_default.extra, children: [
              /* @__PURE__ */ u("b", { children: String.fromCharCode(65 + i) }),
              stop.name
            ] }, i)),
            folk?.map((p) => /* @__PURE__ */ u("p", { className: mapBook_default.extra, children: [
              /* @__PURE__ */ u("b", { children: "!" }),
              p.name,
              " needs a hand"
            ] }, p.name)),
            places.map((p, i) => {
              const current = p.id === active, complete = completed.includes(p.id), seen = visited.includes(p.id);
              return /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: () => onSelect(p.id),
                  className: mapBook_default.job,
                  "data-state": complete ? "done" : seen ? "seen" : "new",
                  "aria-pressed": current,
                  children: [
                    /* @__PURE__ */ u("b", { children: i + 1 }),
                    /* @__PURE__ */ u("span", { children: [
                      /* @__PURE__ */ u("small", { children: [
                        p.district,
                        complete ? " \xB7 Done" : seen ? " \xB7 Visited" : ""
                      ] }),
                      /* @__PURE__ */ u("strong", { children: p.name }),
                      notes[p.id] && !complete && /* @__PURE__ */ u("span", { children: notes[p.id] })
                    ] }),
                    current ? /* @__PURE__ */ u(Zap, { fill: "currentColor", "aria-label": "Tracked" }) : complete ? /* @__PURE__ */ u(Check, { "aria-hidden": "true" }) : /* @__PURE__ */ u(ChevronRight, { "aria-hidden": "true" })
                  ]
                },
                p.id
              );
            })
          ] })
        ] })
      ]
    }
  );
}

// app/games/day-shift/feel.ts
var pad = null;
function feel(k2) {
  if (typeof document === "undefined") return;
  try {
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate(k2 === 1 ? 7 : k2 === 2 ? 17 : [24, 34, 32]);
      return;
    }
    if (!pad) {
      pad = document.createElement("label");
      pad.setAttribute("aria-hidden", "true");
      pad.style.cssText = "position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
      const i = document.createElement("input");
      i.type = "checkbox";
      i.setAttribute("switch", "");
      i.tabIndex = -1;
      pad.append(i);
      document.body.append(pad);
    }
    pad.click();
    if (k2 > 1) setTimeout(() => pad?.click(), 60);
  } catch {
  }
}
var touch = { click: 1, tick: 1, ratchet: 1, pop: 1, zip: 1, good: 1, coin: 1, snap: 2, clunk: 2, hammer: 2, thud: 2, great: 2, squeak: 1, bad: 2, buzz: 3, boom: 3 };

// app/games/day-shift/DayShift.tsx
var SaveDesk = part(() => import("./SaveDesk-AJNYYYA6.js"));
var Bonus = part(() => import("./Bonus-63WCPMYT.js"));
var TroubleCall = part(() => import("./TroubleCall-NJ6KRZ3P.js"));
var FieldLab = part(() => import("./FieldLab-KY52QQCL.js"));
var Finale = part(() => import("./Finale-67BIOURJ.js"));
var OpsView = part(() => import("./OpsView-WBLKAZ2T.js").then((m) => ({ default: m.OpsView })), "story");
var Lunch = part(() => import("./Lunch-5YPZ44L2.js"));
var ChargeOps = part(() => import("./ChargeOps-IT56EP5F.js"));
var Bender = part(() => import("./Bender-IZPK3A5V.js"));
var SwitchLab = part(() => import("./SwitchLab-THH3LDGU.js"));
var GridLab = part(() => import("./GridLab-FXNXELX4.js"));
var SideJobs = part(() => import("./SideJobs-L3OBC7P3.js"));
var activities2 = { tacos: Lunch, lake: ChargeOps, shop: Bender, downtown: SwitchLab };
var palette = {
  "--arc-ink": "var(--text)",
  "--arc-edge": "color-mix(in srgb,var(--text) 86%,var(--background))",
  "--arc-white": "var(--background)",
  "--arc-blue": "var(--primary)",
  "--arc-sky": "color-mix(in srgb,var(--primary) 52%,var(--background))",
  "--arc-gold": ink(paint.gold),
  "--arc-mint": ink(paint.mint),
  "--arc-hot": ink(paint.hot)
};
var Board = () => /* @__PURE__ */ u("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", "aria-hidden": "true", children: [
  /* @__PURE__ */ u("path", { d: "M2 7.5c1.6 2.3 2.8 3 5 3h10c2.2 0 3.4-.7 5-3" }),
  /* @__PURE__ */ u("circle", { cx: "7.5", cy: "15", r: "1.9" }),
  /* @__PURE__ */ u("circle", { cx: "16.5", cy: "15", r: "1.9" })
] });
var clock = (h2) => {
  const m = Math.floor(h2 * 12) * 5, q2 = Math.floor(m / 60);
  return (q2 % 12 || 12) + ":" + String(m % 60).padStart(2, "0") + (q2 < 12 ? " AM" : " PM");
};
var help = "Drag to run or tap a street. The blue pin is today\u2019s job.";
var fine = () => typeof window !== "undefined" && !!window.matchMedia?.("(pointer:fine)").matches;
function DayShift({ auto }) {
  const [game] = d(() => new Adventure()), [audio] = d(() => new CityAudio());
  const [screen, setScreen] = d("title"), [saved, setSaved] = d(false);
  const [ready, setReady] = d(false), [sound, setSound] = d(false);
  const [desk, setDesk] = d(false);
  const [flatView, setFlat] = d(false);
  const [ops] = d(() => new Ops(game)), opening = A(false), plain = A(false), roam = A(false);
  const hired = () => ops.c.seen.includes("me"), pinned = () => plain.current || roam.current && !hired() ? null : ops.call;
  const [, update] = h((n) => n + 1, 0);
  const phase = A("title"), world = A(null);
  if (typeof window !== "undefined") window.__ds = { game, audio, world, ops, show: (m) => show(m), startJob: () => startJob(), act: (...a2) => act(...a2) };
  const holder = A(null), frame2 = A(null);
  const pressed = A(/* @__PURE__ */ new Set()), [pad2] = d(() => new Pad());
  const { knob, ring, joy, stick, reset: unstick } = useStick(() => {
    game.route = [];
    game.coasting = false;
  }, (x, y2) => poke(x, y2));
  const { look, wheel, reset: unlook } = useLook((x, y2) => poke(x, y2), (dx, dy) => {
    if (phase.current === "site") {
      if (ops.mode === "site") world.current?.stage?.orbit(dx * 52e-4, dy * 42e-4);
    } else if (["play", "jam"].includes(phase.current) && game.data.ride !== "skate") game.orbit(dx * 58e-4, dy * 44e-4);
  }, (k2) => {
    if (phase.current === "site") world.current?.stage?.dolly(k2);
    else game.dolly(k2);
  });
  const [speaker, setSpeaker] = d("shop");
  const [job, setJob] = d(null);
  const [receipt, setReceipt] = d("");
  const open = screen !== "title";
  const [task, setTask] = d(null);
  const [banner, setBanner] = d(null), bannerId = A(0);
  const flash = (title, sub) => setBanner({ id: ++bannerId.current, title, sub });
  const [won, setWon] = d(null), wonAt = A(0);
  const [preview, setPreview] = d([]);
  const [result, setResult] = d(null);
  const slide = A(false);
  function honk() {
    if (!game.driving || phase.current !== "play") return;
    audio.horn();
    feel(1);
    const cars = Math.min(2, world.current?.honk?.(performance.now() / 1e3) ?? 0);
    for (let i = 0; i < cars; i++) audio.horn(1.16 - i * 0.34, 0.46 + i * 0.31, 0.09);
  }
  function release() {
    pressed.current.clear();
    slide.current = game.hand = false;
    unstick();
    unlook();
    game.skate.charging = false;
    game.skate.lean = 0;
    game.coasting = false;
  }
  function show(mode) {
    if (mode !== "camera" && mode !== "street") game.camera = null;
    if (mode !== "finale") game.flight = null;
    if (mode === "phone") {
      ops.sync();
      ops.panel = "phone";
    }
    if (mode === "map") {
      const g2 = game.goal;
      setPreview(game.route.length ? [...game.route] : g2 && !game.boating ? path(game.player, g2, game.driving) : []);
    }
    release();
    phase.current = mode;
    setScreen(mode);
    if (!["play", "rush", "jam", "old"].includes(mode)) {
      if (!game.race && !game.jam) game.stop();
      game.save();
    }
    if (["play", "jam", "rush"].includes(mode)) frame2.current?.focus({ preventScroll: true });
    audio.update(game, mode === "break" || mode === "old" ? "pause" : mode);
    update();
  }
  function startGig(id) {
    setJob({ id, stash: game.beginGig(id), side: true });
    show("job");
  }
  function startJob() {
    setResult(null);
    const id = game.data.current;
    if (id) {
      setJob({ id, stash: game.data.mini[id] });
      show("job");
    } else show("play");
  }
  function outside() {
    if (ops.favor) {
      ops.thank();
      show("street");
      return;
    }
    const p = ops.from;
    game.stop();
    game.data.position = { x: p.x, z: p.z };
    game.data.ride = "foot";
    game.data.angle = 0;
    game.call = pinned();
    game.tracking = "call";
    world.current?.style?.(ops.c.me, ops.c.rank);
    if (!curtain()) show("play");
  }
  function curtain() {
    if (!ops.finale) return false;
    ops.finale = false;
    game.flight = { t: 0, lit: 0, at: 0 };
    show("finale");
    return true;
  }
  function lend() {
    const f = helpable();
    if (!f || !world.current?.bench) return;
    ops.help(f);
    show("street");
  }
  const helpable = () => game.driving || game.boating || game.jam || plain.current ? void 0 : game.folk.find((f) => !f.done && distance(f, game.player) < 2.7);
  async function furnish() {
    const w = world.current;
    if (!w?.furnish) return false;
    if (w.stage) return true;
    await window.__dayShift?.rooms?.();
    const [m] = await Promise.all([import("./indoors-XREZ6O57.js"), wholeKit()]);
    if (world.current !== w) return false;
    if (!w.stage) {
      w.furnish(m);
      ops.ready(w.stage, w.bench, m.makers);
    }
    return true;
  }
  async function goIn() {
    if (!world.current?.furnish) return;
    if (!world.current.stage) {
      game.note("Finding the keys");
      update();
      try {
        if (!await furnish()) return;
      } catch {
        game.note("No signal. Try the door again.");
        return;
      }
      if (phase.current !== "play" && phase.current !== "pause") return;
    }
    game.stop();
    if (!hired()) ops.start();
    else ops.enter();
    show("site");
  }
  function begin() {
    if (!world.current?.stage) return false;
    world.current.style?.(ops.c.me, ops.c.rank);
    if (ops.start()) {
      show("site");
      return true;
    }
    return false;
  }
  function start(free2 = false) {
    if (game.newer()) {
      window.location.reload();
      return;
    }
    if (audioOn()) soundToggle(true);
    roam.current = free2;
    try {
      const n = Math.min(80, Math.floor(Number(sessionStorage.getItem("day-shift-bolts"))) || 0);
      sessionStorage.removeItem("day-shift-bolts");
      if (n > 0) {
        game.data.money += n;
        ops.sync();
        window.setTimeout(() => {
          game.note("$" + n + " from the ride in");
          game.hold = 4;
        }, 2600);
      }
    } catch {
    }
    if (free2) {
      if (game.boating) game.dock();
      const a2 = game.data;
      if (!a2.owned.includes("deck")) a2.owned.push("deck");
      if (a2.ride === "skate") a2.ride = "foot";
      if (!hired() && !a2.started.length) a2.track = "";
      game.call = pinned();
      game.note(fine() ? "Drag to look. Shift to run. V for the van, B for the board." : "Left thumb walks. Drag the right side to look around.");
      game.hold = 6;
      game.save();
      setSaved(true);
      opening.current = false;
      show("play");
      return;
    }
    if (!saved) {
      game.note(help);
      game.save();
      setSaved(true);
    }
    game.call = pinned();
    if (game.log.rally) {
      game.launch(game.log.rally.id, game.log.rally);
      show("rush");
    } else if (game.log.jam) {
      game.session(game.log.jam);
      show("jam");
    } else if (game.log.activeGig) startGig(game.log.activeGig);
    else if (game.log.onCall) act("call");
    else if (game.log.onLab) act("lab");
    else if (game.data.current) startJob();
    else {
      opening.current = true;
      show("play");
    }
  }
  function act(action, id = 0) {
    if (action === "leave" || action === "dispatch") {
      if (game.race || game.jam) game.leave();
      show(action === "leave" ? "play" : "dispatch");
    } else if (action === "quit") {
      setReady(false);
      show("title");
    } else if (action === "resume") show(game.race ? "rush" : game.jam ? "jam" : "play");
    else if (action === "break" || action === "moves") show(action);
    else if (action === "jam" || action === "practice") {
      game.session(void 0, action === "practice");
      show("jam");
    } else if (action === "rush") {
      game.launch(id);
      show("rush");
    } else {
      setTask(action === "call" ? game.beginCall() : game.beginLab());
      show(action);
    }
  }
  function credit() {
    ops.sync();
    ops.study();
    if (ops.toast) {
      game.note(ops.toast);
      ops.toast = "";
    }
  }
  function endTask(type) {
    const done2 = !game.log[type];
    if (done2) credit();
    game.log.onCall = game.log.onLab = false;
    game.save();
    setTask(null);
    show(done2 ? "finish" : "dispatch");
  }
  function exitJob() {
    if (job?.side) {
      const done2 = game.lastGig === job.id;
      if (done2) credit();
      game.log.activeGig = null;
      setJob(null);
      show(done2 ? "finish" : "dispatch");
      return;
    }
    game.data.current = "";
    game.save();
    setJob(null);
    if (game.win) credit();
    show(game.win ? "win" : "play");
  }
  function reward(id) {
    if (game.data.current === id) game.complete(id);
  }
  function talk(id) {
    if (!id || game.boating) return;
    setSpeaker(id);
    show("talk");
  }
  function track(id) {
    if (game.boating) game.note("Finish the lap or dock first");
    else {
      game.select(id);
      game.note(game.mission(id).title + " \xB7 " + byId[id].district);
    }
    show("play");
  }
  function travel() {
    if (game.route.length) {
      game.stop();
      return;
    }
    if (game.tracking === "place" && game.nearest && game.nearest === game.data.track && !game.objectives.length) talk(game.nearest);
    else if (game.tracking === "call" && game.call && distance(ops.call, game.player) < 3.4 && !game.driving && !flatView) goIn();
    else if (game.goal) game.guide();
    else show("deeds");
    update();
  }
  function after(next) {
    game.win = "";
    game.hold = 0;
    show(next);
  }
  function capture() {
    const canvas = holder.current?.querySelector("canvas");
    if (!canvas || !world.current || !game.camera) return;
    try {
      world.current.draw(performance.now() / 1e3, 0, false);
      const card = document.createElement("canvas");
      card.width = canvas.width;
      card.height = canvas.height;
      const ctx = card.getContext("2d");
      ctx.drawImage(canvas, 0, 0);
      const size = Math.min(card.width / 19, card.height / 13), pad3 = size * 0.62;
      ctx.fillStyle = ink(paint.edge);
      ctx.fillRect(0, card.height - size * 2.48, card.width, size * 2.5);
      ctx.fillStyle = ink(paint.gold);
      ctx.font = "bold " + size * 0.54 + "px sans-serif";
      ctx.fillText("DAY SHIFT LA   /   SHAFFER", pad3, card.height - size * 1.56);
      ctx.fillStyle = ink(paint.white);
      ctx.font = "bold " + size + "px sans-serif";
      ctx.fillText(near ? byId[near].name : district2, pad3, card.height - pad3, card.width - pad3 * 2);
      const link = document.createElement("a");
      link.download = "day-shift-" + (near || "la") + ".png";
      link.href = card.toDataURL("image/png");
      link.click();
      const tip = game.stamp();
      setReceipt(tip ? "New stamp! +$" + tip : "Postcard ready");
      update();
    } catch {
      setReceipt("Can\u2019t export this image. Try a screenshot.");
    }
  }
  const audioOn = () => {
    try {
      return localStorage.getItem("shaffer-day-shift-sound") !== "off";
    } catch {
      return true;
    }
  };
  function soundToggle(force) {
    const on = force === true || !sound;
    try {
      localStorage.setItem("shaffer-day-shift-sound", on ? "on" : "off");
    } catch {
    }
    if (!on) {
      audio.mute();
      setSound(false);
    } else if (audio.enable()) {
      audio.update(game, screen);
      if (!force) audio.play("light");
      setSound(true);
    }
  }
  y(() => {
    const hasSave = game.load();
    ops.load();
    setSaved(hasSave);
    ops.change = () => {
      game.call = pinned();
      update();
    };
    game.call = pinned();
    ops.hooks.skate = () => {
      ops.leave();
      outside();
      act("practice");
    };
    ops.sfx = (n, r) => {
      audio.tool(n, r);
      const k2 = touch[n];
      if (k2 && ops.mode !== "city") feel(k2);
    };
    ops.babble = (who) => audio.babble(who);
    const shortcut = () => {
      if (phase.current !== "title" || frame2.current?.querySelector("dialog[open]")) return;
      const gig = window.location.hash.slice(1);
      if (!["tacos", "lake", "downtown", "shop", "skate"].includes(gig)) return;
      const available = !game.data.current && !game.boating && !game.log.rally && !game.log.onLab && !game.log.onCall && !game.log.activeGig;
      if (available && gig === "skate") {
        setSaved(true);
        game.session(game.log.jam || void 0, true);
        show("jam");
      } else if (available && !game.log.jam) {
        setSaved(true);
        startGig(gig);
      } else frame2.current?.scrollIntoView({ block: "center" });
      history.replaceState(history.state, "", location.pathname + location.search);
    };
    shortcut();
    window.addEventListener("hashchange", shortcut);
    if (auto && phase.current === "title") {
      if (auto === "gigs") {
        setSaved(true);
        show("dispatch");
      } else start(auto === "roam");
    }
    game.feedback = (event) => audio.play(event);
    const notice = () => {
      if (!game.newer()) return;
      if (phase.current === "title") {
        setSaved(game.load());
        ops.load();
      } else show("old");
    };
    window.addEventListener("storage", notice);
    window.addEventListener("pageshow", notice);
    return () => {
      window.removeEventListener("hashchange", shortcut);
      window.removeEventListener("storage", notice);
      window.removeEventListener("pageshow", notice);
      game.feedback = () => {
      };
      audio.dispose();
    };
  }, [game, audio]);
  y(() => {
    if (!open || !holder.current) return;
    const div = holder.current;
    const spill = { n: 0, at: 0 };
    let bumped = 0, disposed = false, id = 0, stamp = 0, refresh = 0, saveAt = 0, old = 0, slow = false;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const others = Array.from(document.querySelectorAll("body > header, body > footer, body > a, [data-shift-guide]"));
    const inert = others.map((el) => el.inert);
    others.forEach((el) => el.inert = true);
    function surface() {
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      div.replaceChildren(canvas);
      return canvas;
    }
    function useFlat() {
      if (disposed || slow) return;
      slow = true;
      plain.current = true;
      game.call = null;
      world.current?.close();
      world.current = null;
      void import("./flat-SDRWVIHB.js").then(({ flat }) => {
        if (disposed) return;
        setFlat(true);
        world.current = flat(surface(), game);
        world.current.draw(0, 0.01, false);
        setReady(true);
        window.dispatchEvent(new Event("day-shift-playing"));
      });
    }
    async function setup() {
      if (typeof WebGL2RenderingContext === "undefined") {
        useFlat();
        return;
      }
      let timer = 0;
      try {
        const canvas = surface();
        if (!canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" })) {
          useFlat();
          return;
        }
        const people = loadKit();
        people.catch(() => {
        });
        const { renderCity } = await import("./scene-PRMHAOJ3.js");
        await new Promise((done2) => requestAnimationFrame(() => window.setTimeout(done2, 40)));
        if (disposed || slow) return;
        const built = await renderCity(canvas, game, people);
        if (disposed || slow) {
          built.close();
          return;
        }
        world.current = built;
        timer = window.setTimeout(useFlat, 3e4);
        const inside = opening.current && (!hired() || !!ops.c.active && ops.c.active.beat !== "meet");
        await Promise.all([inside ? furnish() : null, world.current.warm?.()]);
        if (disposed || slow) return;
        window.clearTimeout(timer);
        const gate = window.__dayShiftGate;
        if (gate) {
          window.dispatchEvent(new Event("day-shift-built"));
          await gate;
          if (disposed || slow) return;
        }
        world.current.draw(0, 0.01, false);
        if (opening.current) begin();
        opening.current = false;
        if (!inside) window.setTimeout(() => void furnish().catch(() => {
        }), 900);
        window.dispatchEvent(new Event("day-shift-playing"));
        world.current.style?.(ops.c.me, ops.c.rank);
        world.current.board?.(game.log.goals.length);
        setReady(true);
        setFlat(false);
        canvas.addEventListener("webglcontextlost", useFlat, { once: true });
      } catch (e) {
        console.error("Day Shift could not start in 3D", e);
        useFlat();
      } finally {
        window.clearTimeout(timer);
      }
    }
    function draw(now) {
      if (disposed) return;
      id = requestAnimationFrame(draw);
      const dt = Math.min(0.1, (now - (stamp || now)) / 1e3);
      stamp = now;
      if (!world.current || document.hidden) return;
      const mode = phase.current;
      pad2.read(frame2.current, !["play", "jam", "rush", "site"].includes(mode) || mode === "site" && !!ops.panel, game.driving && mode === "play");
      if (game.stale && mode !== "old") {
        show("old");
        return;
      }
      if (mode === "site" && world.current.show) {
        const down2 = (a2, b) => Number(pressed.current.has(a2) || pressed.current.has(b));
        ops.stick = { x: joy.current.x + pad2.x + down2("KeyD", "ArrowRight") - down2("KeyA", "ArrowLeft"), z: joy.current.z + pad2.z + down2("KeyS", "ArrowDown") - down2("KeyW", "ArrowUp") };
        if (pad2.rx || pad2.ry) world.current.stage?.orbit(pad2.rx * dt * 1.7, pad2.ry * dt * 1.1);
        ops.run = !!down2("ShiftLeft", "ShiftRight");
        if (ops.tick(dt, now / 1e3) || now - refresh > 140) {
          update();
          refresh = now;
        }
        audio.scene(ops.mode === "bench" ? "work" : ops.where === "hq" ? "shop" : "site");
        if (ops.stage) for (const l of ops.stage.falls.splice(0)) audio.boot(ops.stage.ground, l.force, l.skid);
        if (ops.mode === "city") {
          outside();
          return;
        }
        if (phase.current === "site") {
          try {
            world.current.show(ops.mode === "bench" ? "bench" : "site", dt);
          } catch (e) {
            console.error("Day Shift room", e);
            useFlat();
          }
        }
        return;
      }
      if (mode === "phone" || mode === "street") {
        if (ops.mode !== "city") show("site");
        else if (curtain()) return;
        else if (!ops.panel && !ops.talk) {
          game.call = pinned();
          show("play");
          if (ops.toast) {
            game.note(ops.toast);
            ops.toast = "";
          }
        } else if (ops.tick(dt, now / 1e3) || now - refresh > 240) {
          update();
          refresh = now;
        }
      }
      if (mode === "play" || mode === "jam" || mode === "rush") {
        const down2 = (a2, b) => Number(pressed.current.has(a2) || pressed.current.has(b));
        if (mode === "rush") game.raceTick(dt);
        else {
          if ((pad2.rx || pad2.ry) && game.data.ride !== "skate") game.orbit(pad2.rx * dt * 2.7, pad2.ry * dt * 1.5);
          const x = joy.current.x + pad2.x + down2("KeyD", "ArrowRight") - down2("KeyA", "ArrowLeft");
          const z = joy.current.z + pad2.z + down2("KeyS", "ArrowDown") - down2("KeyW", "ArrowUp");
          const theta = slow || game.skate.lock ? 0 : game.viewAngle;
          game.run = !!down2("ShiftLeft", "ShiftRight");
          game.hand = game.driving && (slide.current || !!down2("Space", "Space"));
          const pace = game.data.ride === "skate" ? game.skate.tempo(dt) : 1;
          game.tick(dt * pace, x * Math.cos(theta) - z * Math.sin(theta), x * Math.sin(theta) + z * Math.cos(theta));
          if (game.data.ride === "skate") reactions(now / 1e3);
          if (game.driving && !game.route.length) {
            const w = game.wheel;
            if (w.landed > 0.12) {
              audio.crash(Math.min(1, w.landed * 0.9), true);
              feel(3);
            }
            if (w.hit > 0.12 && now - bumped > 140) {
              bumped = now;
              audio.crash(w.hit);
              feel(w.hit > 0.4 ? 3 : 2);
            }
          }
          if (game.earned.length && now > wonAt.current) {
            const d2 = game.earned.shift();
            wonAt.current = now + 3600;
            setWon({ id: ++bannerId.current, d: d2 });
            audio.tool("great");
            audio.tool("coin");
            feel(2);
            ops.sync();
          } else if (wonAt.current && now > wonAt.current) {
            wonAt.current = 0;
            setWon(null);
          }
          if (game.peeled) {
            game.peeled = 0;
            const n = game.log.tape.length;
            audio.tool("zip");
            audio.tool("coin");
            ops.sync();
            game.note(texts[n] ?? "Pink tape. That\u2019s " + n + " of " + tape.length + ".");
            if (texts[n]) game.hold = 5;
            if (n === tape.length) {
              ops.set(earn(ops.c, "pink"));
              audio.tool("cheer");
            }
          }
        }
        if (now - saveAt > 850) {
          game.save();
          saveAt = now;
        }
        if (game.win) show("win");
        else if (game.race?.finished || game.jam?.left === 0) show("finish");
        if (now - refresh > (mode === "play" ? 110 : 58)) {
          update();
          refresh = now;
          if (mode === "play") game.deed("help", ops.c.helped.length, true);
        }
      }
      audio.update(game, ["old", "break"].includes(mode) ? "pause" : mode === "jam" || mode === "finale" ? "play" : mode);
      if (["play", "rush", "jam", "win", "finish", "camera", "street", "finale"].includes(mode) && ops.mode === "city" || now - old > 700) {
        try {
          if (ops.mode === "city" || !world.current.show) {
            world.current.draw(now / 1e3, dt, false);
            for (const l of world.current.falls?.splice(0) ?? []) audio.boot(l.on, l.force, l.skid);
            for (const h2 of world.current.honks?.splice(0) ?? []) {
              audio.horn(h2.pitch, 0, 0.13 / (1 + h2.far / 7));
              audio.horn(h2.pitch, 0.26, 0.13 / (1 + h2.far / 7));
            }
            for (const k2 of world.current.knocks?.splice(0) ?? []) {
              audio.knock(k2.kind, k2.force);
              if (k2.far) game.deed("kick");
              if (k2.first) {
                spill.n++;
                spill.at = now;
                game.deed("mess");
                if (k2.kind === "flamingo") game.deed("flamingo");
              }
            }
            if (spill.n && now - spill.at > 1500) {
              if (spill.n >= 4) {
                const tip = spill.n * 2;
                game.data.money += tip;
                ops.sync();
                game.note(spill.n + " things down. A tourist got it on video. +$" + tip);
                ops.sfx("coin");
              }
              spill.n = 0;
            }
          } else world.current.show(ops.mode === "bench" ? "bench" : "site");
        } catch {
          useFlat();
        }
        old = now;
      }
    }
    function reactions(t) {
      for (const f of game.skate.fx.splice(0)) {
        world.current?.react?.(f, t);
        feel(f.kind === "slam" ? 3 : f.kind === "rail" ? 1 : 2);
        if (f.kind === "slam") {
          audio.tool("thud");
          audio.tool("clunk", 0.8);
        } else if (f.kind === "over" && f.power > 2) {
          audio.tool("great");
          if (f.text === "the van") flash("VAN GAP", "You jumped the company van");
          else flash("TRAFFIC HOP", "You jumped over " + f.text + ". It was moving.");
        } else if (f.kind === "bank" && f.power >= 3) {
          const words = ["", "", "", "Nice line", "Solid", "Filthy", "Unreal", "Illegal", "Legendary"];
          flash(words[Math.min(8, f.power)], Number(f.text).toLocaleString() + " points");
          if (f.power >= 5) audio.tool("cheer");
          else audio.tool("great");
        }
      }
      for (const g2 of game.won.splice(0)) {
        flash("$" + g2.pay, g2.text);
        audio.tool("coin");
        const deck = decks.find((d2) => d2.at === game.log.goals.length);
        if (deck) {
          world.current?.board?.(game.log.goals.length);
          game.note("New board: " + deck.name);
        }
      }
      if (coach(game)) {
        audio.tool("good");
        game.save();
      }
    }
    function down(e) {
      if (frame2.current?.querySelector("dialog[open]")) return;
      if (e.metaKey || e.altKey || e.ctrlKey || ["job", "old", "call", "lab"].includes(phase.current) || phase.current === "camera" && e.code !== "Escape") return;
      const k2 = e.code, m = phase.current;
      if (m === "phone") {
        if (k2 === "Escape") {
          e.preventDefault();
          ops.panel = null;
        }
        return;
      }
      if (m === "finale") {
        if (k2 === "Escape") {
          e.preventDefault();
          show("play");
        }
        return;
      }
      if (m === "street") {
        if (k2 === "Space" || k2 === "KeyE" || k2 === "Enter") {
          e.preventDefault();
          if (!e.repeat) ops.next();
        }
        return;
      }
      if (m === "site") {
        if (k2 === "Escape" || k2 === "KeyP") {
          e.preventDefault();
          show("pause");
          return;
        }
        if (ops.panel) return;
        if (k2 === "Space" || k2 === "KeyE" || k2 === "Enter") {
          if (e.target?.closest?.("button")?.matches(":focus-visible")) return;
          e.preventDefault();
          if (e.repeat) return;
          if (ops.talk || ops.card) ops.next();
          else ops.actions[0]?.run();
          return;
        }
        if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "ShiftLeft", "ShiftRight"].includes(k2)) {
          e.preventDefault();
          pressed.current.add(k2);
        }
        return;
      }
      if (k2 === "Space" && !((m === "jam" || m === "play") && game.data.ride === "skate") && e.target?.closest?.("button,a")?.matches(":focus-visible")) return;
      const back2 = k2 === "KeyP" || k2 === "Escape";
      if (m === "rush") {
        if (!["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Space"].includes(k2) && !back2) return;
        e.preventDefault();
        if (e.repeat) return;
        if (back2) act("break");
        else if (k2 === "Space") {
          if (game.race?.boost()) game.feedback("boost");
        } else game.race?.steer(k2 === "ArrowLeft" || k2 === "KeyA" ? -1 : 1);
        return;
      }
      if (["break", "finish", "dispatch", "moves"].includes(m)) {
        if (back2) {
          e.preventDefault();
          act(m === "moves" || m === "break" ? "resume" : "leave");
        }
        return;
      }
      if (m === "jam" && back2) {
        e.preventDefault();
        act("break");
        return;
      }
      if ((m === "play" || m === "jam") && game.data.ride === "skate") {
        if (k2 === "KeyY") {
          e.preventDefault();
          if (!e.repeat) game.pushBoard();
          return;
        }
        if (k2 === "KeyC" || k2 === "KeyQ" || k2 === "Comma" || k2 === "Period" || k2 === "KeyE" && (game.jam || !game.nearest)) {
          e.preventDefault();
          if (e.repeat) return;
          if (k2 === "KeyC") game.changeStance();
          else game.skate.direct(k2 === "KeyQ" || k2 === "Comma" ? 1 : -1, game.jump);
          return;
        }
        if (k2 === "KeyZ" || k2 === "KeyX") {
          game.skate.lean = k2 === "KeyZ" ? -1 : 1;
          return;
        }
        if (["Digit1", "Digit2", "Digit3", "Digit4", "KeyF", "KeyR", "KeyT"].includes(k2)) {
          e.preventDefault();
          if (e.repeat) return;
          if (k2 === "KeyF") game.skate.toggleManual(e.shiftKey ? -1 : 1);
          else if (k2 === "KeyR" && game.jam) game.resetLine();
          else if (k2 === "KeyT" && game.jam?.practice) game.resetLine((game.jam.mark + 1) % rails.length);
          else if (k2.startsWith("Digit")) game.skate.setMode(Number(k2.slice(-1)) - 1);
          return;
        }
        const index = k2 === "Space" ? 0 : tricks.findIndex((t) => "Key" + t.key === k2);
        if (index >= 0) {
          e.preventDefault();
          if (!e.repeat) game.jumpNow(trickIndex(index, e.shiftKey, game.skate.switched));
          return;
        }
      }
      if (m === "play" && k2 === "KeyG" && !game.boating) {
        e.preventDefault();
        if (!e.repeat) show("dispatch");
        return;
      }
      if (!["Escape", "KeyP", "KeyE", "KeyV", "KeyM", "KeyB", "KeyH", "KeyW", "KeyA", "KeyS", "KeyD", "Space", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "ShiftLeft", "ShiftRight"].includes(k2)) return;
      if (m !== "play" && m !== "jam" && k2 !== "Escape" && k2 !== "KeyP" && k2 !== "KeyM") return;
      e.preventDefault();
      if (e.repeat) return;
      if (k2 === "Escape" || k2 === "KeyP") {
        if (m === "win") after("play");
        else show(m === "play" ? "pause" : ops.mode !== "city" ? "site" : "play");
      } else if (k2 === "KeyM" && (m === "play" || m === "map")) show(m === "map" ? "play" : "map");
      else if (m === "play" || m === "jam") {
        if (m === "jam" && ["KeyB", "KeyV", "KeyE", "KeyM"].includes(k2)) return;
        if (k2 === "KeyV") game.toggleRide();
        else if (k2 === "KeyB") game.board();
        else if (k2 === "KeyE") {
          if (helpable()) lend();
          else if (world.current?.furnish && !game.driving && !game.boating && distance(ops.call, game.player) < 3.4) goIn();
          else talk(game.nearest);
        } else if (k2 === "KeyH") honk();
        else if (k2 === "Space" && !game.driving) game.jumpNow();
        else pressed.current.add(k2);
      }
    }
    function up(e) {
      pressed.current.delete(e.code);
      if (e.code === "KeyZ" || e.code === "KeyX") game.skate.lean = 0;
    }
    function persist() {
      release();
      game.save();
    }
    function hide() {
      if (document.hidden) {
        persist();
        if (["play", "site"].includes(phase.current)) show("pause");
        else if (["jam", "rush"].includes(phase.current)) show("break");
      }
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pagehide", persist);
    window.addEventListener("blur", persist);
    document.addEventListener("visibilitychange", hide);
    if (!frame2.current?.contains(document.activeElement)) frame2.current?.focus({ preventScroll: true });
    void setup();
    id = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(id);
      persist();
      world.current?.close();
      world.current = null;
      div.replaceChildren();
      document.body.style.overflow = before;
      others.forEach((el, i) => el.inert = inert[i]);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pagehide", persist);
      window.removeEventListener("blur", persist);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [open, game, audio]);
  function hand(e, kind2) {
    const b = world.current?.bench, run = b?.run, busy = phase.current !== "site" || ops.mode !== "bench" || !!ops.talk, held = grab.current;
    if (kind2 === "press") {
      if (!run || busy || held && !e.isPrimary) return;
      grab.current = { id: e.pointerId, run };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
    } else if (held?.id !== e.pointerId) return;
    if (kind2 === "release") grab.current = null;
    if (!b || !run || grab.current && grab.current.run !== run || kind2 === "release" && held?.run !== run || busy && kind2 === "drag") return;
    const r = e.currentTarget.getBoundingClientRect();
    b[kind2](b.at((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2));
  }
  const grab = A(null);
  const working = () => phase.current === "site" && ops.mode === "bench";
  function touch2(e, kind2) {
    if (working() || grab.current) hand(e, kind2);
    else look(e);
  }
  function poke(x, y2) {
    if (phase.current === "site") {
      const r = holder.current?.getBoundingClientRect();
      if (r) ops.tap((x - r.left) / r.width * 2 - 1, 1 - (y2 - r.top) / r.height * 2);
      return;
    }
    if (game.data.ride === "skate" || !world.current || !["play", "jam"].includes(phase.current)) return;
    const p = world.current.pick(x, y2);
    if (!p) return;
    const close2 = places.find((loc) => distance(door(loc.id), p) < 1.55);
    if (close2 && game.nearest === close2.id) talk(close2.id);
    else if (!game.driving && !game.boating && distance(p, game.data.van) < 2.25 && game.canBoard) game.toggleRide();
    else game.go(close2 && !game.boating ? door(close2.id) : p);
  }
  const a = game.data, near = game.nearest, person = game.mission(speaker), ride = a.ride, goal = game.goal;
  const current = byId[a.track], hasBoard = a.owned.includes("deck");
  const locked = speaker === "downtown" && !game.hallReady;
  const jobs2 = Object.fromEntries(order.map((id) => [id, id === "downtown" && !game.hallReady ? "Finish the other ten stops" : (a.started.includes(id) ? "Resume \xB7 " : "") + game.mission(id).title]));
  const mapProps = { route: screen === "map" ? preview : game.route, ...game.player, angle: a.angle, van: a.van, active: a.track, completed: a.completed, visited: a.visited, notes: jobs2, extras: [...game.objectives, ...ops.call.job ? [ops.call] : []], folk: flatView ? [] : game.folk.filter((f) => !f.done).map((f) => ({ x: f.x, z: f.z, name: f.favor.name })), onSelect: track, onExit: () => show("play") };
  const district2 = near ? byId[near].district : streetAt(game.player.x, game.player.z)?.name || places.reduce((u2, v) => distance(u2, game.player) < distance(v, game.player) ? u2 : v).district;
  const atDoor = distance(ops.call, game.player) < 3.4, friend = helpable();
  const nav = goal && Math.atan2(goal.x - game.player.x, game.player.z - goal.z);
  const done = a.completed.length, playing = screen === "play" && ready;
  const free = screen === "jam" && ready;
  const resumable = a.current ? "Resume " + game.mission(a.current).title : game.log.activeGig ? "Resume " + gigs[game.log.activeGig].title : game.log.onCall ? "Resume Trouble Call" : game.log.onLab ? "Resume Field Lab" : game.log.rally ? "Resume van rally" : game.log.jam ? game.log.jam.practice ? "Resume free skate" : "Resume street skate" : "";
  const feedback = (event) => audio.play(event);
  const meter = /* @__PURE__ */ u("div", { className: city_default.progress, "aria-label": done + " of 11 stops complete", children: order.map((id) => /* @__PURE__ */ u("i", { "data-done": a.completed.includes(id) }, id)) });
  const progress = [["Five star jobs", Object.values(ops.c.best).filter((n) => n === 5).length, jobs.length], ["Code book pages", ops.c.known.length, pages.length], ["Found in walls", ops.c.loot.length, loot.length], ["Milo\u2019s skate list", game.log.goals.length, skateList.length], ["Neighbors helped", ops.c.helped.length, favors.length], ["City stops", done, order.length], ["Pink tape peeled", game.log.tape.length, tape.length], ["Ramps jumped in the van", game.log.air.length, ramps.length], ["The LA list", game.log.list.length, deeds.length], ["Postcard stamps", a.photos.length, places.length], ["Shop upgrades", ops.c.upgrades.length, upgrades.length], ["Outfits", ops.c.outfits.length, outfits.length]];
  const close = /* @__PURE__ */ u("button", { type: "button", className: city_default.close, "aria-label": "Close", onClick: () => show(ops.mode === "city" ? "play" : "site"), children: /* @__PURE__ */ u(X, {}) });
  const kind = job && tasks[job.id].type;
  const ActivityPanel = job?.stash.activity && activities2[job.stash.activity];
  const play = () => show("play"), back = () => show(ops.mode === "city" ? "play" : "site");
  const openDesk = () => {
    release();
    if (phase.current !== "title") game.save();
    setDesk(true);
  };
  return /* @__PURE__ */ u("div", { ref: frame2, className: city_default.frame, tabIndex: -1, style: palette, "data-open": open, role: open ? "dialog" : "region", "aria-modal": open || void 0, "aria-label": "Day Shift LA game", children: [
    desk && /* @__PURE__ */ u(SaveDesk, { game, close: () => setDesk(false) }),
    !open && /* @__PURE__ */ u("div", { className: city_default.cover, children: [
      /* @__PURE__ */ u("button", { className: city_default.back + " " + city_default.saves, onClick: openDesk, children: [
        /* @__PURE__ */ u(Cloud, { size: 17 }),
        " Game saves"
      ] }),
      /* @__PURE__ */ u(Link, { href: "/games/", prefetch: false, className: city_default.back, children: [
        /* @__PURE__ */ u(ChevronLeft, { size: 17 }),
        " Arcade"
      ] }),
      /* @__PURE__ */ u("div", { className: city_default.headline, children: [
        /* @__PURE__ */ u("span", { className: city_default.logo, children: /* @__PURE__ */ u(Logo, {}) }),
        /* @__PURE__ */ u("h1", { className: "sc-display", children: [
          "Day Shift ",
          /* @__PURE__ */ u("em", { children: "LA" })
        ] }),
        /* @__PURE__ */ u("p", { children: saved && ops.c.seen.includes("me") ? (resumable || "Day " + ops.c.day + " \xB7 " + ranks[ops.c.rank].name) + " \xB7 $" + a.money.toLocaleString() : "Fix homes, drive the van, skate to work and earn your own electrical license." }),
        /* @__PURE__ */ u("div", { className: city_default.row, children: [
          /* @__PURE__ */ u("button", { className: city_default.primary, "data-start": "story", onClick: () => start(), children: [
            /* @__PURE__ */ u(Play, { fill: "currentColor", size: 18 }),
            saved && hired() ? "Continue" : "Play now"
          ] }),
          /* @__PURE__ */ u("button", { "data-roam": "", "data-start": "roam", onClick: () => start(true), children: [
            /* @__PURE__ */ u(Compass, { size: 19 }),
            "Free roam"
          ] }),
          !resumable && !game.boating && /* @__PURE__ */ u("button", { "data-start": "gigs", onClick: () => {
            setSaved(true);
            show("dispatch");
          }, children: [
            /* @__PURE__ */ u(Radio, { size: 17 }),
            "Side gigs"
          ] }),
          /* @__PURE__ */ u(Link, { href: "/games/night-shift/", prefetch: false, children: [
            "Night Shift ",
            /* @__PURE__ */ u(ArrowRight, { size: 17 })
          ] })
        ] }),
        /* @__PURE__ */ u("small", { children: game.saving ? "Autosaves in this browser" : "Storage unavailable \xB7 Keep this page open" })
      ] })
    ] }),
    open && /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ u("div", { ref: holder, className: city_default.world, onPointerDown: (e) => touch2(e, "press"), onPointerMove: (e) => touch2(e, "drag"), onPointerUp: (e) => touch2(e, "release"), onPointerCancel: (e) => touch2(e, "release"), onLostPointerCapture: (e) => touch2(e, "release"), onWheel: wheel, onContextMenu: (e) => e.preventDefault() }),
      screen === "site" && ready && /* @__PURE__ */ u(OpsView, { ops, progress, pause: () => show("pause") }),
      screen === "site" && ready && ops.mode === "site" && !ops.talk && !ops.card && !ops.panel && /* @__PURE__ */ u("div", { className: city_default.stick, "aria-label": "Drag to move", onPointerDown: stick, onPointerMove: stick, onContextMenu: (e) => e.preventDefault(), children: [
        /* @__PURE__ */ u("i", { ref: ring }),
        /* @__PURE__ */ u("span", { ref: knob })
      ] }),
      !ready && ["play", "jam", "rush"].includes(screen) && /* @__PURE__ */ u(Loading, { share: 0.98 }),
      (playing || free) && ride === "skate" && /* @__PURE__ */ u(SkateSurface, { game }),
      playing && /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ u("div", { className: city_default.hud, children: [
          /* @__PURE__ */ u("button", { className: city_default.goal, onClick: travel, children: [
            goal && /* @__PURE__ */ u(Navigation2, { fill: "currentColor", style: { transform: "rotate(" + nav + "rad)" } }),
            /* @__PURE__ */ u("span", { children: [
              /* @__PURE__ */ u("small", { children: game.boating ? "Swan race \xB7 " + a.lapTime.toFixed(1) + "s" : !goal && !hired() ? district2 + " \xB7 " + clock(game.hour) : "Day " + ops.c.day + " \xB7 " + (ops.c.worked && !ops.c.active && game.tracking === "call" ? "Done for today" : goal ? Math.round(distance(goal, game.player)) + " m" : ranks[ops.c.rank].name) }),
              goal?.name || nextDeed(game)?.title || "Explore LA"
            ] }),
            /* @__PURE__ */ u("b", { children: game.route.length ? "Stop" : !goal ? "List" : near && near === a.track && game.tracking === "place" && !game.objectives.length ? "Talk" : "Go" })
          ] }),
          /* @__PURE__ */ u("div", { className: city_default.tools, children: /* @__PURE__ */ u("button", { "aria-label": "Pause", onClick: () => show("pause"), children: /* @__PURE__ */ u(Pause, { size: 20, fill: "currentColor" }) }) })
        ] }),
        ride !== "skate" && /* @__PURE__ */ u("button", { className: city_default.wallet, onClick: () => show("kit"), "aria-label": "Gear shop, $" + a.money + (a.lunchBoost ? " \xB7 " + Math.ceil(a.lunchBoost) + " seconds of faster running" : ""), children: /* @__PURE__ */ u("span", { children: [
          "$",
          a.money.toLocaleString(),
          a.lunchBoost > 0 && /* @__PURE__ */ u("small", { children: [
            "+20% \xB7 ",
            Math.ceil(a.lunchBoost),
            "s"
          ] })
        ] }) }),
        ride !== "skate" && !flatView && !game.boating && hired() && /* @__PURE__ */ u("button", { className: city_default.phone, "aria-label": "Phone", "data-new": !ops.c.active && !ops.c.worked, onClick: () => show("phone"), children: /* @__PURE__ */ u(Phone, {}) }),
        won && /* @__PURE__ */ u(DeedDone, { deed: won.d, left: deeds.length - game.log.list.length }, won.id),
        ride !== "skate" && /* @__PURE__ */ u("button", { className: city_default.mini, "aria-label": "City map", onClick: () => show("map"), children: [
          /* @__PURE__ */ u(MapBook, { ...mapProps, mini: true }),
          /* @__PURE__ */ u("span", { children: district2 })
        ] }),
        (game.hold > 0 || !game.saving) && (ride !== "skate" || !game.skate.airborne && !game.skate.chain) && /* @__PURE__ */ u("div", { className: city_default.toast, role: "status", children: game.hold > 0 ? game.message : "Storage unavailable \xB7 Keep this tab open" }, game.message)
      ] }),
      (playing || free) && /* @__PURE__ */ u(k, { children: [
        ride === "skate" && /* @__PURE__ */ u(SkateMeter, { game, banner }),
        /* @__PURE__ */ u("div", { className: city_default.stick, "aria-label": "Drag to move", onPointerDown: stick, onPointerMove: stick, onContextMenu: (e) => e.preventDefault(), children: [
          /* @__PURE__ */ u("i", { ref: ring }),
          /* @__PURE__ */ u("span", { ref: knob })
        ] }),
        ride === "skate" && /* @__PURE__ */ u(SkateControls, { game, off: free ? void 0 : () => {
          game.board();
          update();
        }, list: () => act("moves") }),
        !free && /* @__PURE__ */ u("div", { className: city_default.actions, "data-skate": ride === "skate", children: [
          !game.boating && !game.driving && !flatView && atDoor && /* @__PURE__ */ u("button", { className: city_default.talk, onClick: goIn, children: [
            /* @__PURE__ */ u(DoorOpen, {}),
            ops.call.job ? "Knock" : "Go inside"
          ] }),
          friend && !atDoor && /* @__PURE__ */ u("button", { className: city_default.talk, onClick: lend, children: [
            /* @__PURE__ */ u(MessageCircle, {}),
            "Help ",
            friend.favor.name
          ] }),
          near && !game.boating && !atDoor && !friend && /* @__PURE__ */ u("button", { className: city_default.talk, onClick: () => talk(near), children: [
            /* @__PURE__ */ u(MessageCircle, {}),
            "Talk to ",
            tasks[near].who
          ] }),
          ride !== "skate" && /* @__PURE__ */ u("div", { children: game.boating ? /* @__PURE__ */ u("button", { onClick: () => {
            game.dock();
            update();
          }, children: [
            /* @__PURE__ */ u(Anchor, {}),
            "Dock"
          ] }) : /* @__PURE__ */ u(k, { children: [
            hasBoard && !game.driving && /* @__PURE__ */ u("button", { onClick: () => {
              game.board();
              update();
            }, children: [
              /* @__PURE__ */ u(Board, {}),
              "Skate"
            ] }),
            !game.driving && /* @__PURE__ */ u("button", { onClick: () => game.jumpNow(), children: [
              /* @__PURE__ */ u(MoveUp, {}),
              "Jump"
            ] }),
            game.driving && /* @__PURE__ */ u("button", { "aria-label": "Hold to slide", onPointerDown: (e) => {
              slide.current = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
              }
            }, onPointerUp: () => {
              slide.current = false;
            }, onPointerCancel: () => {
              slide.current = false;
            }, onLostPointerCapture: () => {
              slide.current = false;
            }, onContextMenu: (e) => e.preventDefault(), children: [
              /* @__PURE__ */ u(Tornado, {}),
              "Slide"
            ] }),
            game.driving && /* @__PURE__ */ u("button", { onClick: honk, children: [
              /* @__PURE__ */ u(Megaphone, {}),
              "Honk"
            ] }),
            /* @__PURE__ */ u("button", { onClick: () => {
              game.toggleRide();
              update();
            }, children: [
              /* @__PURE__ */ u(Truck, {}),
              game.driving ? "Park" : game.canBoard ? "Drive" : "Van"
            ] })
          ] }) })
        ] })
      ] }),
      ["phone", "street"].includes(screen) && ready && /* @__PURE__ */ u(OpsView, { ops, progress, pause: () => show("pause") }),
      screen === "finale" && ready && /* @__PURE__ */ u(Finale, { game, c: ops.c, done: play }),
      screen === "old" && /* @__PURE__ */ u("div", { className: city_default.shade, children: /* @__PURE__ */ u("section", { className: city_default.panel, children: [
        /* @__PURE__ */ u("h2", { className: "sc-display", children: "Newer save found" }),
        /* @__PURE__ */ u("p", { children: "Your game was played in another tab. Reopen the latest save to keep that progress." }),
        /* @__PURE__ */ u("div", { className: city_default.row, children: /* @__PURE__ */ u("button", { autoFocus: true, className: city_default.primary, onClick: () => window.location.reload(), children: "Load latest save" }) })
      ] }) }),
      (free || screen === "rush" && ready || ["dispatch", "break", "moves", "finish"].includes(screen)) && /* @__PURE__ */ u(Bonus, { game, screen, act, openDesk, startGig }),
      screen === "lab" && task && /* @__PURE__ */ u(FieldLab, { seed: task.seed, initial: task.text, onFeedback: feedback, onChange: (text, solved) => game.study(text, solved), onExit: () => endTask("lab"), onWin: () => endTask("lab") }),
      screen === "call" && task && /* @__PURE__ */ u(TroubleCall, { seed: task.seed, initial: task.text, onFeedback: feedback, onChange: (text, solved) => game.fix(text, solved), onExit: () => endTask("call"), onWin: () => endTask("call") }),
      screen === "camera" && game.camera && /* @__PURE__ */ u("div", { className: city_default.camera, children: [
        /* @__PURE__ */ u("div", { className: city_default.row, children: [
          /* @__PURE__ */ u("span", { children: [
            near ? byId[near].name : district2,
            /* @__PURE__ */ u("small", { children: [
              a.photos.length,
              "/11 stamps \xB7 ",
              near ? a.photos.includes(near) ? "Stamped" : "New stop!" : "Stand by a neighbor for a stamp"
            ] })
          ] }),
          /* @__PURE__ */ u("button", { "aria-label": "Close camera", onClick: play, children: /* @__PURE__ */ u(X, { size: 18 }) })
        ] }),
        /* @__PURE__ */ u("div", { className: city_default.lens, children: [
          receipt && /* @__PURE__ */ u("span", { role: "status", children: receipt }),
          !flatView && /* @__PURE__ */ u(k, { children: [
            /* @__PURE__ */ u("label", { children: [
              "Angle",
              /* @__PURE__ */ u("input", { type: "range", min: "-180", max: "180", defaultValue: "0", onChange: (e) => {
                if (game.camera) game.camera.yaw = +e.target.value * Math.PI / 180;
              } })
            ] }),
            /* @__PURE__ */ u("label", { children: [
              "Distance",
              /* @__PURE__ */ u("input", { type: "range", min: "3", max: "14", step: ".1", defaultValue: "6", onChange: (e) => {
                if (game.camera) game.camera.range = +e.target.value;
              } })
            ] })
          ] }),
          /* @__PURE__ */ u("div", { className: city_default.row, children: [
            /* @__PURE__ */ u("button", { autoFocus: true, className: city_default.primary, onClick: capture, children: [
              /* @__PURE__ */ u(Camera, { size: 20 }),
              "Save postcard"
            ] }),
            /* @__PURE__ */ u("button", { onClick: play, children: "Done" })
          ] })
        ] })
      ] }),
      screen === "map" && /* @__PURE__ */ u(MapBook, { ...mapProps, mini: false }),
      screen === "job" && job && (ActivityPanel ? /* @__PURE__ */ u(
        ActivityPanel,
        {
          seed: job.stash.seed,
          initial: job.stash.text,
          onFeedback: feedback,
          onExit: exitJob,
          onWin: exitJob,
          onChange: (text, solved) => {
            if (job.side) game.updateGig(job.stash, text, solved);
            else if (game.data.mini[job.id] === job.stash) {
              if (solved) reward(job.id);
              else {
                job.stash.text = text;
                game.save();
              }
            }
          }
        }
      ) : typeof kind === "number" ? /* @__PURE__ */ u(
        GridLab,
        {
          onFeedback: feedback,
          level: kind,
          practice: false,
          location: byId[job.id].district,
          seed: job.stash.seed,
          initial: job.stash.board,
          onBoard: (board, solved) => {
            job.stash.board = board;
            if (solved) reward(job.id);
            else game.save();
          },
          onSolve: () => {
            reward(job.id);
            exitJob();
          },
          onExit: exitJob
        }
      ) : /* @__PURE__ */ u(
        SideJobs,
        {
          onFeedback: feedback,
          onPad: (note) => audio.playPad(note),
          kind,
          seed: job.stash.seed,
          initial: job.stash.text,
          onChange: (text) => {
            job.stash.text = text;
            const type = kind;
            const state = restore(type, job.stash.seed, text);
            if (state.step === totals[type]) {
              setResult(state.score);
              game.log.scores[job.id] = Math.max(game.log.scores[job.id] || 0, state.score);
              reward(job.id);
            } else game.save();
          },
          onWin: () => {
            reward(job.id);
            exitJob();
          },
          onExit: exitJob
        }
      )),
      ["talk", "pause", "kit", "win", "deeds"].includes(screen) && /* @__PURE__ */ u("div", { className: city_default.shade, "data-panel": screen, children: /* @__PURE__ */ u("section", { className: city_default.panel, role: "dialog", "aria-modal": "true", "aria-labelledby": "conversation", children: [
        screen === "talk" && /* @__PURE__ */ u(k, { children: [
          close,
          /* @__PURE__ */ u("div", { className: city_default.tag, children: [
            /* @__PURE__ */ u(MessageCircle, { size: 16 }),
            person.who,
            " \xB7 ",
            byId[speaker].district
          ] }),
          /* @__PURE__ */ u("h2", { id: "conversation", className: "sc-display", children: person.title }),
          /* @__PURE__ */ u("p", { children: locked ? "Opening night is almost here. Help the crew at the other ten stops, then come back for the big switch-on. " + done + " of 10 ready." : person.pitch }),
          /* @__PURE__ */ u("div", { className: city_default.row, children: [
            /* @__PURE__ */ u("button", { autoFocus: true, className: city_default.primary, onClick: () => {
              if (locked) {
                show("map");
                return;
              }
              game.accept(speaker);
              startJob();
            }, children: [
              locked ? "City map" : a.started.includes(speaker) ? "Resume" : person.verb,
              !locked && " \xB7 $" + (a.completed.includes(speaker) ? 15 : person.pay),
              " ",
              /* @__PURE__ */ u(ArrowRight, { size: 18 })
            ] }),
            /* @__PURE__ */ u("button", { onClick: play, children: "Later" })
          ] })
        ] }),
        screen === "pause" && /* @__PURE__ */ u(k, { children: [
          close,
          /* @__PURE__ */ u("div", { className: city_default.tag, children: [
            "Day ",
            ops.c.day,
            " \xB7 ",
            ranks[ops.c.rank].name,
            " \xB7 $",
            a.money.toLocaleString()
          ] }),
          /* @__PURE__ */ u("h2", { id: "conversation", className: "sc-display", children: "On break" }),
          /* @__PURE__ */ u("div", { className: city_default.menu, children: [
            /* @__PURE__ */ u("button", { "data-main": "", autoFocus: true, onClick: back, children: [
              /* @__PURE__ */ u(Play, { fill: "currentColor" }),
              "Resume"
            ] }),
            ops.mode === "city" && /* @__PURE__ */ u(k, { children: [
              /* @__PURE__ */ u("button", { onClick: () => show("map"), children: [
                /* @__PURE__ */ u(MapPinned, {}),
                "Map"
              ] }),
              !game.boating && !flatView && (hired() ? /* @__PURE__ */ u("button", { onClick: () => show("phone"), children: [
                /* @__PURE__ */ u(Phone, {}),
                "Phone"
              ] }) : /* @__PURE__ */ u("button", { onClick: goIn, children: [
                /* @__PURE__ */ u(DoorOpen, {}),
                "Start the story"
              ] })),
              !game.boating && /* @__PURE__ */ u("button", { onClick: () => show("dispatch"), children: [
                /* @__PURE__ */ u(Radio, {}),
                "Side gigs"
              ] }),
              (ride === "skate" || hasBoard) && /* @__PURE__ */ u("button", { onClick: () => act("moves"), children: [
                /* @__PURE__ */ u(BookOpen, {}),
                "Skate list"
              ] }),
              /* @__PURE__ */ u("button", { onClick: () => show("deeds"), children: [
                /* @__PURE__ */ u(ListChecks, {}),
                "LA list ",
                game.log.list.length,
                "/",
                deeds.length
              ] }),
              /* @__PURE__ */ u("button", { onClick: () => show("kit"), children: [
                /* @__PURE__ */ u(Backpack, {}),
                "Gear"
              ] }),
              /* @__PURE__ */ u("button", { onClick: () => {
                setReceipt("");
                game.camera = { yaw: 0, range: 6 };
                show("camera");
              }, children: [
                /* @__PURE__ */ u(Camera, {}),
                "Postcards ",
                a.photos.length,
                "/11"
              ] })
            ] }),
            /* @__PURE__ */ u("button", { "aria-pressed": sound, onClick: () => soundToggle(), children: [
              sound ? /* @__PURE__ */ u(Volume2, {}) : /* @__PURE__ */ u(VolumeX, {}),
              sound ? "Sound on" : "Sound off"
            ] }),
            a.completed.includes("station") && /* @__PURE__ */ u("button", { "aria-pressed": a.companion, onClick: () => {
              a.companion = !a.companion;
              game.save();
              update();
            }, children: [
              /* @__PURE__ */ u(PawPrint, {}),
              a.companion ? "Leave Pancake home" : "Bring Pancake"
            ] }),
            a.completed.includes("downtown") && /* @__PURE__ */ u("button", { onClick: () => {
              a.night = !a.night;
              game.save();
              back();
            }, children: [
              a.night ? /* @__PURE__ */ u(Sun, {}) : /* @__PURE__ */ u(Moon, {}),
              a.night ? "Play by day" : "Play at night"
            ] }),
            /* @__PURE__ */ u("button", { onClick: openDesk, children: [
              /* @__PURE__ */ u(Cloud, {}),
              "Game saves"
            ] }),
            /* @__PURE__ */ u("button", { onClick: () => {
              setReady(false);
              show("title");
            }, children: [
              /* @__PURE__ */ u(LogOut, {}),
              game.saving ? "Save and exit" : "Back to title"
            ] })
          ] }),
          /* @__PURE__ */ u("p", { children: ops.mode === "city" ? "Drag anywhere on the left to move. Tap a street to walk there. The blue pin is today\u2019s job." : "Tap something to walk over and use it. On the workbench, your finger is your hand." }),
          /* @__PURE__ */ u("small", { children: [
            done,
            " of 11 city stops \xB7 ",
            a.visited.length,
            " places visited \xB7 ",
            game.saving ? "Saved in this browser." : "Storage unavailable. Closing this tab can lose progress."
          ] })
        ] }),
        screen === "deeds" && /* @__PURE__ */ u(k, { children: [
          close,
          /* @__PURE__ */ u(DeedList, { game, done: play })
        ] }),
        screen === "kit" && /* @__PURE__ */ u(k, { children: [
          close,
          /* @__PURE__ */ u("div", { className: city_default.tag, children: [
            "Your cash \xB7 $",
            a.money
          ] }),
          /* @__PURE__ */ u("h2", { id: "conversation", className: "sc-display", children: "Gear shop" }),
          gear.map((g2) => /* @__PURE__ */ u("button", { className: city_default.gear, disabled: a.owned.includes(g2.id) || a.money < g2.cost, onClick: () => {
            game.buy(g2.id);
            update();
          }, children: [
            /* @__PURE__ */ u("span", { children: [
              g2.name,
              /* @__PURE__ */ u("small", { children: g2.detail })
            ] }),
            a.owned.includes(g2.id) ? /* @__PURE__ */ u(Check, {}) : "$" + g2.cost
          ] }, g2.id)),
          /* @__PURE__ */ u("div", { className: city_default.row, children: /* @__PURE__ */ u("button", { autoFocus: true, className: city_default.primary, onClick: play, children: [
            "Back to LA ",
            /* @__PURE__ */ u(ArrowRight, { size: 17 })
          ] }) })
        ] }),
        screen === "win" && /* @__PURE__ */ u(k, { children: [
          /* @__PURE__ */ u("div", { className: city_default.tag, children: [
            /* @__PURE__ */ u(Zap, { size: 18, fill: "currentColor" }),
            done,
            "/11 jobs \xB7 $",
            a.money
          ] }),
          /* @__PURE__ */ u("h2", { id: "conversation", className: "sc-display", children: done === 11 ? "LA lights up!" : "Job complete" }),
          result !== null && game.win in game.log.scores && /* @__PURE__ */ u("p", { children: [
            "Style ",
            result,
            "/100 \xB7 Best ",
            game.log.scores[game.win],
            "/100"
          ] }),
          /* @__PURE__ */ u("p", { children: [
            game.message,
            game.win === "echo" ? " \xB7 Best lap " + a.lap.toFixed(1) + "s" : ""
          ] }),
          meter,
          /* @__PURE__ */ u("p", { children: game.win === "station" ? "Pancake can join you on walks and skate runs now. Choose whether to bring her in Pause." : done === 11 ? "Opening night is a hit. Explore the lights or switch back to daytime from Pause." : current ? "Next up at " + current.name + " in " + current.district + ". Or pick your own stop." : "Pick your next stop." }),
          /* @__PURE__ */ u("div", { className: city_default.row, children: [
            /* @__PURE__ */ u("button", { autoFocus: true, className: city_default.primary, onClick: () => after("play"), children: [
              "Keep playing ",
              /* @__PURE__ */ u(ArrowRight, { size: 18 })
            ] }),
            /* @__PURE__ */ u("button", { onClick: () => after("map"), children: [
              /* @__PURE__ */ u(Compass, { size: 18 }),
              "Map"
            ] }),
            done === 11 ? /* @__PURE__ */ u(Link, { href: "/games/night-shift/", prefetch: false, children: "Night Shift" }) : /* @__PURE__ */ u("button", { onClick: () => after("kit"), children: "Gear" })
          ] })
        ] })
      ] }) })
    ] })
  ] });
}

// app/games/day-shift/play/shell.tsx
function mount(home, picked, behind = false) {
  const root = document.createElement("div");
  G(/* @__PURE__ */ u(DayShift, { auto: picked || void 0 }), root);
  if (!behind) home.querySelectorAll(":scope>div").forEach((d2) => d2.remove());
  home.append(root);
  window.__dayShiftStop = () => {
    G(null, root);
    root.remove();
  };
}
export {
  mount
};
