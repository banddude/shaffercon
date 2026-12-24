// app/games/day-shift/play/tight.ts
function job() {
  const me = self;
  me.onmessage = async (e) => {
    const { url, all, size, sum, tool } = e.data;
    try {
      const x = (await WebAssembly.instantiate(tool)).instance.exports;
      x.start();
      let have = 0, n = 0;
      for (let tries = 0; ; tries++) try {
        const r = await fetch(url, have ? { headers: { Range: "bytes=" + have + "-" } } : { priority: "high" });
        if (!r.ok || !r.body) throw 0;
        let skip = r.status === 206 ? 0 : have;
        const read = r.body.getReader();
        for (; ; ) {
          const { done, value } = await read.read();
          if (done) break;
          const v = value.subarray(Math.min(skip, value.length));
          skip -= value.length - v.length;
          if (!v.length) continue;
          if (have + v.length > all) throw 0;
          new Uint8Array(x.memory.buffer).set(v, x.input() + have);
          have += v.length;
          tries = 0;
          me.postMessage(have);
          n = x.more(have, all, size);
        }
        if (have === all) break;
        throw 0;
      } catch {
        if (tries > 9) throw 0;
        await new Promise((d) => setTimeout(d, Math.min(8e3, 500 * 1.8 ** tries)));
      }
      const text2 = new Uint8Array(x.memory.buffer).slice(x.output(), x.output() + n);
      let h = 2166136261;
      for (let i = 0; i < n; i++) h = Math.imul(h ^ text2[i], 16777619);
      if (n !== size || h >>> 0 !== sum) throw 0;
      me.postMessage(text2, [text2.buffer]);
    } catch {
      me.postMessage(null);
    }
  };
}
var text = /* @__PURE__ */ new Map();
var links = /* @__PURE__ */ new Map();
var base = "";
var able = (tool) => {
  try {
    return typeof Worker === "function" && WebAssembly.validate(tool);
  } catch {
    return false;
  }
};
function unpack(k2, tell2) {
  return new Promise((done, fail) => {
    const tool = Uint8Array.from(atob(k2.tool), (c) => c.charCodeAt(0));
    if (!able(tool)) {
      fail(new Error("No unpacker"));
      return;
    }
    const src = URL.createObjectURL(new Blob(["(" + job + ")()"], { type: "text/javascript" })), w = new Worker(src), end = () => {
      w.terminate();
      URL.revokeObjectURL(src);
    };
    w.onerror = () => {
      end();
      fail(new Error("Unpacker stopped"));
    };
    w.onmessage = (e) => {
      if (typeof e.data === "number") {
        tell2(e.data);
        return;
      }
      end();
      if (!e.data) {
        fail(new Error("Bad package"));
        return;
      }
      const all = e.data, read = new TextDecoder();
      let at = 0;
      for (const [name, n] of k2.parts) {
        text.set(name, read.decode(all.subarray(at, at + n)));
        at += n;
      }
      base = k2.f.replace(/[^/]+$/, "");
      const css = k2.parts.find(([n]) => n.endsWith(".css"));
      if (css) {
        const s = document.createElement("style");
        s.dataset.dayShift = "";
        s.textContent = text.get(css[0]);
        document.head.append(s);
      }
      done();
    };
    w.postMessage({ url: new URL(k2.f, location.href).href, all: k2.b, size: k2.n, sum: k2.sum, tool });
  });
}
function link(name) {
  let p = links.get(name);
  if (p) return p;
  p = (async () => {
    let t = text.get(name);
    if (t === void 0) {
      const r = await fetch(base + name);
      if (!r.ok) throw new Error(name);
      t = await r.text();
    }
    const needs = [...new Set([...t.matchAll(/(?:from|import)"\.\/([\w-]+\.js)"/g)].map((m) => m[1]))], at = new Map(await Promise.all(needs.map(async (n) => [n, await link(n)])));
    t = t.replace(/(from|import)"\.\/([\w-]+\.js)"/g, (_, w, n) => w + '"' + at.get(n) + '"').replace(/import\("\.\/([\w-]+\.js)"\)/g, '__dayShiftPart("$1")');
    return URL.createObjectURL(new Blob([t], { type: "text/javascript" }));
  })();
  p.catch(() => links.delete(name));
  links.set(name, p);
  return p;
}
var run = (name) => link(name).then((u) => import(
  /* @vite-ignore */
  u
));
globalThis.__dayShiftPart = run;
async function stash() {
  if (!text.size || typeof caches === "undefined") return;
  const c = await caches.open("day-shift-unpacked");
  for (const [n, t] of text) await c.put(base + n, new Response(t, { headers: { "content-type": n.endsWith(".css") ? "text/css" : "text/javascript" } }));
}

// app/games/day-shift/play/files.ts
var pack = () => typeof window === "undefined" ? void 0 : window.__dayShift;
var got = /* @__PURE__ */ new Map();
var part = /* @__PURE__ */ new Map();
var bins = /* @__PURE__ */ new Map();
var hears = /* @__PURE__ */ new Set();
var goal = [];
var tell = () => {
  const all = goal.reduce((s, x) => s + x.b, 0) || 1, have = goal.reduce((s, x) => s + Math.min(x.b, part.get(x.f) ?? 0), 0);
  for (const h of hears) h(have / all);
};
var pause = (ms) => new Promise((d) => {
  const t = setTimeout(done, ms);
  function done() {
    clearTimeout(t);
    window.removeEventListener("online", done);
    d();
  }
  window.addEventListener("online", done);
});
function judge() {
  const c = navigator.connection;
  if (c && (c.saveData || c.effectiveType && c.effectiveType !== "4g" || (c.downlink ?? 9) < 1.5)) return true;
  const n = performance.getEntriesByType?.("navigation")[0];
  if (!n?.responseStart || n.transferSize === 0 || new URL(n.name).pathname !== location.pathname) return false;
  const far = n.responseStart - n.requestStart, took = performance.now() - n.responseStart;
  return took > 100 && (took > 200 || far > 110);
}
var verdict;
var slowLine = () => verdict ?? (verdict = judge());
function grab(x, urgent = true) {
  if (x.f.endsWith(".css")) return sheet(x);
  let p = got.get(x.f);
  if (p) return p;
  p = (async () => {
    for (let n = 0; ; n++) try {
      const r = await fetch(x.f, { priority: urgent ? "high" : "low" });
      if (!r.ok) throw new Error(x.f + " " + r.status);
      const bin = x.f.includes(".bin");
      if (!r.body) {
        const b = await r.arrayBuffer();
        if (bin) bins.set(x.f, new Uint8Array(b));
        part.set(x.f, x.b);
        tell();
        return;
      }
      const read = r.body.getReader(), k2 = /\.(js|css)/.test(x.f) ? 0.31 : 1, keep2 = [];
      let sum = 0;
      for (; ; ) {
        const { done, value } = await read.read();
        if (done) break;
        if (bin) keep2.push(value);
        sum += value.length * k2;
        part.set(x.f, Math.min(x.b * 0.97, sum));
        tell();
      }
      if (bin) {
        const b = new Uint8Array(sum);
        let at = 0;
        for (const v of keep2) {
          b.set(v, at);
          at += v.length;
        }
        bins.set(x.f, b);
      }
      part.set(x.f, x.b);
      tell();
      return;
    } catch (e) {
      if (n >= 9) throw e;
      await pause(Math.min(8e3, 500 * 1.8 ** n));
    }
  })();
  p.catch(() => got.delete(x.f));
  got.set(x.f, p);
  return p;
}
function sheet(x) {
  let p = got.get(x.f);
  if (p) return p;
  p = (async () => {
    for (let n = 0; ; n++) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = x.f;
      l.dataset.dayShift = "";
      const ok = await new Promise((d) => {
        l.onload = () => d(true);
        l.onerror = () => d(false);
        document.head.append(l);
      });
      if (ok) {
        part.set(x.f, x.b);
        tell();
        return;
      }
      l.remove();
      if (n >= 9) throw new Error(x.f);
      await pause(Math.min(8e3, 500 * 1.8 ** n));
    }
  })();
  p.catch(() => got.delete(x.f));
  got.set(x.f, p);
  return p;
}
var tight = null;
function boxed(k2) {
  return tight ?? (tight = !k2.tight || !slowLine() ? Promise.resolve(false) : unpack(k2.tight, (b) => {
    part.set(k2.tight.f, b);
    tell();
  }).then(() => true, () => false));
}
async function first(story = false) {
  const k2 = pack();
  if (!k2) return;
  const more = story ? k2.story : [], loose = [k2.css, ...k2.now], big = k2.now.filter((x) => x.f.includes(".bin")), small = !!k2.tight && slowLine();
  goal = small ? [k2.tight, ...big, ...more] : [...loose, ...more];
  tell();
  for (const x of [...big, ...more]) grab(x).catch(() => {
  });
  if (await boxed(k2)) return;
  if (small) {
    goal = [...loose, ...more];
    tell();
  }
  await Promise.all(loose.filter((x) => !big.includes(x)).map((x) => grab(x)));
}
var rooms = () => Promise.all((pack()?.story ?? []).map((x) => grab(x)));
var take = async (f) => {
  const k2 = pack(), x = [...k2.now, ...k2.story].find((q) => q.f === f) ?? { f, b: 0 };
  await grab(x);
  return bins.get(f);
};
var shell = async () => await tight ? run(pack().tight.shell) : import("./shell-YG7GB2E6.js");
var wear = (wave) => {
  const x = pack()?.[wave].find((q) => q.f.endsWith(".css"));
  return x ? sheet(x) : Promise.resolve();
};
async function rest() {
  const k2 = pack();
  if (!k2) return;
  const list = [...k2.story, ...k2.later];
  await Promise.all([0, 1, 2].map(async () => {
    for (let x = list.shift(); x; x = list.shift()) try {
      await grab(x, false);
    } catch {
    }
  }));
}
function keep() {
  if (!pack() || !("serviceWorker" in navigator) || location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
  void stash().catch(() => {
  }).then(() => navigator.serviceWorker.register("/games/day-shift/sw.js", { scope: "/games/day-shift/" })).catch(() => {
  });
}

// app/games/day-shift/play/commute.ts
function commute(box, ready) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%", touchAction: "none" });
  box.prepend(c);
  let W = 0, H = 0, k2 = 1, on = true, last = 0, far = 0, v = 250, y = 0, vy = 0, flip = 0, spin = 0, crash = 0, next = 420, bolts = 0, air = 0, pushes = 0, played = false, t = 0;
  const things = [], rnd = (a, b) => a + Math.random() * (b - a), G = 1900;
  const fit = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = box.clientWidth;
    H = box.clientHeight;
    c.width = W * d;
    c.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    k2 = Math.max(0.8, Math.min(1.35, Math.min(W / 480, H / 620)));
  };
  const jump = (e) => {
    if (e.target.closest?.("button")) return;
    if (e.type === "keydown" && e.code !== "Space" && e.code !== "ArrowUp") return;
    e.preventDefault();
    played = true;
    if (crash > 0) return;
    if (y <= 0) {
      vy = 690;
      pushes = 1;
      air = 0;
    } else if (pushes === 1 && y > 8) {
      pushes = 2;
      flip = 1;
      vy = Math.max(vy, 330);
    }
  };
  const at = (x) => (x - far) * k2 + W * 0.26, rect = (x, yy, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(x, yy, w, h);
  };
  const poly = (p, col) => {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  const limb = (p, w, col) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  };
  const seed = (i) => {
    const s = Math.sin(i * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  function city(base2) {
    const sky = g.createLinearGradient(0, 0, 0, base2);
    sky.addColorStop(0, "#3f86c4");
    sky.addColorStop(0.55, "#f2b98d");
    sky.addColorStop(1, "#ffd9ad");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, base2);
    g.fillStyle = "#fff1cf";
    g.beginPath();
    g.arc(W * 0.72, base2 - 150 * k2, 46 * k2, 0, 7);
    g.fill();
    const layer = (speed, w, paint) => {
      const o = far * speed * k2, first2 = Math.floor(o / w) - 1;
      for (let i = first2; i * w - o < W + w; i++) paint(i * w - o, i);
    };
    layer(0.06, 260 * k2, (x, i) => poly([x - 60 * k2, base2, x + 110 * k2, base2 - (90 + 60 * seed(i)) * k2, x + 330 * k2, base2], "#c98d86"));
    layer(0.14, 46 * k2, (x, i) => {
      const h = (46 + 150 * seed(i * 3) ** 2) * k2;
      rect(x, base2 - h, 42 * k2, h, "#8b7f9d");
      for (let q = 0; q < h / (15 * k2) - 1; q++) if (seed(i * 9 + q) > 0.45) rect(x + 7 * k2, base2 - h + (8 + q * 15) * k2, 28 * k2, 4 * k2, "#ffd99a");
    });
    layer(0.42, 150 * k2, (x, i) => {
      const h = (66 + 46 * seed(i * 5)) * k2, w = 112 * k2, col = ["#f3e2c7", "#e9b59a", "#b9d3cd", "#f1cf86"][Math.floor(seed(i * 7) * 4)];
      rect(x, base2 - h, w, h, col);
      rect(x - 3 * k2, base2 - h - 7 * k2, w + 6 * k2, 9 * k2, "#fff6e6");
      rect(x + 10 * k2, base2 - 40 * k2, w - 46 * k2, 28 * k2, "#3b6f8f");
      rect(x + w - 28 * k2, base2 - 44 * k2, 18 * k2, 44 * k2, "#7b4a35");
      for (let q = 0; q < 6; q++) rect(x + (8 + q * 13) * k2, base2 - 52 * k2, 13 * k2, 12 * k2, q % 2 ? "#ffffff" : "#2b7fbd");
    });
    layer(0.8, 230 * k2, (x, i) => {
      const h = (170 + 60 * seed(i * 11)) * k2, q = 6 * k2;
      poly([x, base2, x + q * 1.4, base2, x + q * 2.2, base2 - h, x + q * 1.3, base2 - h], "#7a4c37");
      for (let n = 0; n < 9; n++) {
        const a = n / 8 * Math.PI * 1.25 - 0.4, r = (46 + 9 * Math.sin(t * 2 + n)) * k2, ex = x + q * 1.7 + Math.cos(a) * r, ey = base2 - h - Math.sin(a) * r * 0.55 + Math.abs(Math.cos(a)) * 17 * k2;
        g.strokeStyle = n % 2 ? "#3f8d52" : "#2f6f49";
        g.lineWidth = 9 * k2;
        g.beginPath();
        g.moveTo(x + q * 1.7, base2 - h);
        g.quadraticCurveTo(x + q * 1.7 + Math.cos(a) * r * 0.6, base2 - h - 26 * k2 * Math.max(0.25, Math.sin(a) + 0.45), ex, ey);
        g.stroke();
      }
    });
  }
  function rider(px, py) {
    const s = k2 * 1.05, down = crash > 0, lean = down ? 1.25 : Math.max(-0.22, Math.min(0.22, vy / 3400)), low = y <= 0 && !down ? Math.max(0, 0.24 - air) * 26 : y > 0 ? 9 : 0;
    g.save();
    g.translate(px, py);
    g.save();
    g.translate(0, -11 * s - (flip ? 14 * s * Math.sin(spin / 2) : 0));
    if (down) g.translate(46 * s * (1 - crash), 0);
    g.rotate(down ? -crash * 7 : -lean);
    g.scale(1, flip ? Math.cos(spin) : 1);
    rect(-27 * s, -3 * s, 54 * s, 6 * s, "#24262b");
    rect(-27 * s, 2 * s, 54 * s, 3 * s, "#2b7fbd");
    g.restore();
    if (!flip) for (const x of [-16, 16]) {
      g.fillStyle = "#f7f5ef";
      g.beginPath();
      g.arc(x * s * Math.cos(lean), -5 * s - x * s * Math.sin(lean), 4.6 * s, 0, 7);
      g.fill();
    }
    g.rotate(down ? 1.35 - crash * 0.4 : -lean * 0.4);
    const hip = -46 * s + low * s, kick = y > 0 ? 6 : 0;
    limb([-13 * s, -14 * s, -17 * s, (-31 - kick) * s + low * 0.4 * s, -4 * s, hip], 10 * s, "#34445f");
    limb([14 * s, -14 * s, 17 * s, (-32 - kick) * s + low * 0.4 * s, -2 * s, hip], 10 * s, "#3d5074");
    limb([-4 * s, hip, 2 * s, hip - 26 * s], 21 * s, "#2b7fbd");
    limb([-3 * s, hip - 3 * s, 2 * s, hip - 23 * s], 14 * s, "#ff6a1f");
    const arm = y > 0 ? -22 : -4 + 5 * Math.sin(t * 7);
    limb([1 * s, hip - 24 * s, 17 * s, hip + (arm - 12) * s * 0.7, 28 * s, hip + arm * s], 7 * s, "#2b7fbd");
    limb([0, hip - 24 * s, -17 * s, hip + (arm - 8) * s * 0.6, -26 * s, hip + (arm + 3) * s], 7 * s, "#2b7fbd");
    g.fillStyle = "#c98557";
    g.beginPath();
    g.arc(6 * s, hip - 39 * s, 11 * s, 0, 7);
    g.fill();
    g.fillStyle = "#ffc21c";
    g.beginPath();
    g.arc(5 * s, hip - 42 * s, 13 * s, Math.PI, 0);
    g.fill();
    rect(-8 * s, hip - 43 * s, 30 * s, 4 * s, "#ffc21c");
    rect(10 * s, hip - 52 * s, 7 * s, 7 * s, "#1d2024");
    g.restore();
  }
  function draw() {
    const base2 = H * 0.62;
    city(base2);
    rect(0, base2, W, H - base2, "#4b4854");
    rect(0, base2, W, 20 * k2, "#d8c7ae");
    rect(0, base2 + 20 * k2, W, 4 * k2, "#9a8d80");
    const road = base2 + 62 * k2;
    for (let i = Math.floor(far / 120) - 3; at(i * 120) < W + 80; i++) rect(at(i * 120), road + 34 * k2, 58 * k2, 6 * k2, "#f0c45a");
    for (const q of things) {
      const x = at(q.x), s = k2;
      if (q.kind === 0) {
        poly([x - 15 * s, road, x + 15 * s, road, x + 5 * s, road - 36 * s, x - 5 * s, road - 36 * s], "#ff6a1f");
        poly([x - 10.5 * s, road - 13 * s, x + 10.5 * s, road - 13 * s, x + 7.4 * s, road - 24 * s, x - 7.4 * s, road - 24 * s], "#ffffff");
        rect(x - 19 * s, road - 3 * s, 38 * s, 5 * s, "#d9541a");
      } else if (q.kind === 1) {
        rect(x - 9 * s, road - 30 * s, 18 * s, 30 * s, "#d8433b");
        rect(x - 14 * s, road - 22 * s, 28 * s, 7 * s, "#d8433b");
        g.fillStyle = "#d8433b";
        g.beginPath();
        g.arc(x, road - 30 * s, 9 * s, Math.PI, 0);
        g.fill();
        rect(x - 12 * s, road - 4 * s, 24 * s, 4 * s, "#9c2f29");
      } else if (q.kind === 2) {
        g.fillStyle = "#8a5b34";
        g.beginPath();
        g.arc(x, road - 20 * s, 20 * s, 0, 7);
        g.fill();
        g.fillStyle = "#f07a2e";
        g.beginPath();
        g.arc(x, road - 20 * s, 13 * s, 0, 7);
        g.fill();
        g.fillStyle = "#5c3b20";
        g.beginPath();
        g.arc(x, road - 20 * s, 5 * s, 0, 7);
        g.fill();
      } else if (!q.hit) {
        const b = road - q.y * s + 4 * Math.sin(t * 5 + q.x) * s;
        poly([x + 2 * s, b - 15 * s, x + 9 * s, b - 15 * s, x + 3 * s, b - 3 * s, x + 9 * s, b - 3 * s, x - 5 * s, b + 16 * s, x - 1 * s, b + 2 * s, x - 8 * s, b + 2 * s], "#ffe27a");
      }
    }
    g.fillStyle = "rgba(20,18,30,.28)";
    g.beginPath();
    g.ellipse(W * 0.26, road + 3 * k2, Math.max(12, 34 - y * 0.12) * k2, 5 * k2, 0, 0, 7);
    g.fill();
    rider(W * 0.26, road - y * k2);
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.font = "800 " + Math.round(19 * k2) + "px Manrope,Arial,sans-serif";
    if (!played && t % 1.6 < 1.15) g.fillText("Tap to ollie. Tap again to flip.", W / 2, road + 92 * k2);
    if (bolts) {
      g.textAlign = "right";
      g.font = "800 " + Math.round(24 * k2) + "px Manrope,Arial,sans-serif";
      g.fillText("\u26A1 " + bolts, W - 20, Math.max(44, H * 0.07));
    }
  }
  function step(dt) {
    t += dt;
    if (crash > 0) {
      crash -= dt * 1.1;
      v = Math.max(0, v - dt * 620);
      far += v * dt;
      if (crash <= 0) {
        crash = 0;
        v = 160;
        for (const q of things) if (q.kind < 3 && Math.abs(q.x - far) < 130) q.x = -1e6;
      }
      return;
    }
    v = Math.min(430, v + dt * 7) + Math.max(0, 250 - v) * dt;
    far += v * dt;
    air += dt;
    if (y > 0 || vy > 0) {
      vy -= G * dt;
      y += vy * dt;
      if (flip) {
        spin += dt * 13;
        if (spin >= Math.PI * 2) {
          spin = 0;
          flip = 0;
          bolts++;
        }
      }
      if (y <= 0) {
        y = vy = 0;
        air = 0;
        pushes = 0;
        if (flip) {
          flip = 0;
          spin = 0;
          crash = 1;
        }
      }
    }
    if (far + W / k2 > next) {
      next = far + W / k2 + rnd(210, 420) + v * 0.45;
      const n = Math.floor(rnd(0, 3));
      things.push({ x: next, kind: n, y: 0 });
      if (Math.random() < 0.35) things.push({ x: next + 34, kind: 0, y: 0 });
      for (let i = -1; i <= 1; i++) things.push({ x: next + i * 46, kind: 3, y: 96 - Math.abs(i) * 16 });
      if (Math.random() < 0.5) for (let i = 0; i < 3; i++) things.push({ x: next + 190 + i * 42, kind: 3, y: 24 });
    }
    while (things.length && things[0].x < far - W) things.shift();
    for (const q of things) {
      const d = Math.abs(q.x - far);
      if (q.kind === 3) {
        if (!q.hit && d < 30 && Math.abs(q.y - y - 32) < 46) {
          q.hit = true;
          bolts++;
        }
      } else if (d < 21 && y < (q.kind === 2 ? 26 : 21)) {
        crash = 1;
        y = Math.max(0, y);
        vy = 0;
        y = 0;
        flip = 0;
        spin = 0;
      }
    }
  }
  function frame(now) {
    if (!on) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1e3);
    last = now;
    for (let i = 0; i < 4; i++) step(dt / 4);
    draw();
    void ready;
  }
  fit();
  addEventListener("resize", fit);
  c.addEventListener("pointerdown", jump);
  addEventListener("keydown", jump);
  requestAnimationFrame(frame);
  return { get played() {
    return played;
  }, get bolts() {
    return bolts;
  }, stop() {
    on = false;
    removeEventListener("resize", fit);
    removeEventListener("keydown", jump);
    c.remove();
  } };
}

// app/games/day-shift/play/boot.ts
var home = document.getElementById("day-shift");
var k = pack();
var shell2 = null;
var picked = "";
var open = () => shell2 ?? (shell2 = first(picked === "story").then(() => {
  window.dispatchEvent(new Event("day-shift-here"));
  return shell();
}).catch((e) => {
  shell2 = null;
  throw e;
}));
function tune() {
  try {
    if (localStorage.getItem("shaffer-day-shift-sound") === "off") return;
    const w = window, A = window.AudioContext || w.webkitAudioContext;
    if (!A) return;
    const c = w.__dayShiftAudio ?? (w.__dayShiftAudio = new A({ latencyHint: "interactive" }));
    void c.resume();
    const s = c.createBufferSource();
    s.buffer = c.createBuffer(1, 1, 22050);
    s.connect(c.destination);
    s.start();
  } catch {
  }
}
function press(e) {
  const b = e.target?.closest("[data-start]");
  if (!b || !home || picked) return;
  e.preventDefault();
  e.stopPropagation();
  picked = b.dataset.start;
  tune();
  shell2 = null;
  const frame = home.querySelector(":scope>div");
  if (frame && k) {
    frame.dataset.open = "true";
    frame.innerHTML = k.loading;
    const bar = frame.querySelector("[data-bar]"), say = frame.querySelector("[data-say]");
    let slow = 0;
    const show = (s) => {
      if (bar) bar.style.transform = "scaleX(" + Math.max(0.04, s) + ")";
    };
    hears.add(show);
    let ride = null;
    const box = frame.querySelector("[role=status]");
    const hop = () => {
      if (ride) return;
      ride = commute(box, () => false);
      box.dataset.ride = "";
      if (say) say.textContent = "LA is on its way";
    };
    if (slowLine()) hop();
    const t = setInterval(() => {
      slow++;
      if (slow === 1) hop();
      if (say && slow === 9) say.textContent = "Traffic is bad. Still coming.";
      if (say && slow === 20) say.textContent = "Taking side streets. Almost there.";
    }, 900);
    let open2 = () => {
    };
    const w = window;
    const city = picked !== "gigs";
    if (city) {
      w.__dayShiftGate = new Promise((d) => {
        open2 = d;
      });
      frame.style.zIndex = "9102";
    }
    window.addEventListener("day-shift-playing", () => {
      w.__dayShiftGate = void 0;
      frame.remove();
    }, { once: true });
    const enter = () => {
      clearInterval(t);
      const n = ride?.bolts;
      ride?.stop();
      if (n) try {
        sessionStorage.setItem("day-shift-bolts", String(n));
      } catch {
      }
      open2();
    };
    window.addEventListener("day-shift-built", () => {
      hears.delete(show);
      show(1);
      clearInterval(t);
      if (!ride?.played) {
        enter();
        return;
      }
      if (say) say.textContent = "LA is ready";
      const b2 = document.createElement("button");
      b2.type = "button";
      b2.textContent = "Drop in";
      b2.addEventListener("click", enter, { once: true });
      box.append(b2);
    }, { once: true });
    void go(city).then(() => {
      if (!city) {
        clearInterval(t);
        ride?.stop();
      }
    });
  } else void go();
}
async function go(behind = false) {
  for (; ; ) try {
    const m = await open();
    home.removeEventListener("click", press, true);
    m.mount(home, picked, behind);
    break;
  } catch {
    const say = home?.querySelector("[data-say]");
    if (say) say.textContent = "No signal. Trying again.";
    await new Promise((d) => setTimeout(d, 2500));
  }
}
function welcome() {
  try {
    const s = JSON.parse(localStorage.getItem("shaffer-day-shift-v1") || "null");
    if (!s?.company?.seen?.includes("me")) return;
    const b = home.querySelector("[data-start=story]");
    if (b?.lastChild) b.lastChild.textContent = "Continue";
  } catch {
  }
}
if (home) {
  if (k) Object.assign(k, { wear, rooms, take });
  home.addEventListener("click", press, true);
  welcome();
  const lean = navigator.connection?.saveData;
  const dress = () => {
    home.dataset.art = "";
    if (k?.fonts && !document.querySelector("style[data-fonts]")) {
      const s = document.createElement("style");
      s.dataset.fonts = "";
      s.textContent = k.fonts;
      document.head.append(s);
    }
  };
  if (lean || !slowLine()) dress();
  else window.addEventListener("day-shift-here", dress, { once: true });
  if (!lean) open().then((m) => {
    if (!picked) {
      home.removeEventListener("click", press, true);
      m.mount(home, "");
    }
  }).then(rest).then(() => {
    window.dispatchEvent(new Event("day-shift-ready"));
    keep();
  }).catch(() => {
  });
  window.addEventListener("day-shift-playing", () => {
    void rest().then(() => {
      window.dispatchEvent(new Event("day-shift-ready"));
      keep();
    });
  }, { once: true });
}
