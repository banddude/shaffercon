// app/games/day-shift/cityMap.ts
var HALF_W = 180;
var HALF_H = 150;
var latScale = 111.195 * 32;
var lngScale = latScale * Math.cos(34.085 * Math.PI / 180);
var fromLatLng = (lat, lng) => [(lng + 118.28) * lngScale, (34.085 - lat) * latScale];
var point = (lat, lng) => {
  const [x, z] = fromLatLng(lat, lng);
  return { x, z };
};
var place = (id, name, district, lat, lng) => ({ id, name, district, ...point(lat, lng) });
var places = [
  place("shop", "Shaffer garage", "Silver Lake", 34.0924, -118.2747),
  place("griffith", "Griffith Observatory", "Griffith Park", 34.11821, -118.30037),
  place("hollywood", "Sunset Cinema", "Hollywood", 34.0953, -118.3318),
  place("lake", "Reservoir Coffee", "Silver Lake", 34.0925, -118.269),
  place("tacos", "Taco stand", "East Hollywood", 34.0939, -118.296),
  place("echo", "Swan boats", "Echo Park Lake", 34.07332, -118.26004),
  place("river", "River skate spot", "Frogtown", 34.102, -118.2475),
  place("stadium", "Ballpark", "Elysian Park", 34.07378, -118.24004),
  place("downtown", "City Hall", "Civic Center", 34.05378, -118.2429),
  place("market", "Grand Central Market", "Downtown LA", 34.05086, -118.249),
  place("station", "Union Station", "El Pueblo", 34.05515, -118.23525)
];
var byId = Object.fromEntries(places.map((p) => [p.id, p]));
var line = (points) => points.map(([lat, lng]) => fromLatLng(lat, lng));
var river = line([
  [34.1272, -118.2692],
  [34.122, -118.2695],
  [34.116, -118.2679],
  [34.113, -118.266],
  [34.111, -118.2608],
  [34.10845, -118.25365],
  [34.107, -118.2473],
  [34.1035, -118.2406],
  [34.098, -118.2369],
  [34.0946, -118.2362],
  [34.089, -118.231],
  [34.086, -118.2256],
  [34.081, -118.2228],
  [34.076, -118.2226],
  [34.072, -118.224],
  [34.062, -118.2255],
  [34.055, -118.2263],
  [34.0479, -118.2299],
  [34.0428, -118.2316]
]);
var oval = (lat, lng, rx, rz) => ({ ...point(lat, lng), rx, rz });
var parks = [
  oval(34.123, -118.302, 78, 37),
  // Griffith Park
  oval(34.0975, -118.2645, 14, 26),
  // Silver Lake recreation area
  oval(34.0727, -118.2627, 10, 13),
  // Echo Park
  oval(34.082, -118.238, 29, 39),
  // Elysian Park
  oval(34.074, -118.2401, 24, 19),
  // Chavez Ravine
  oval(34.102, -118.2475, 12, 9),
  // Marsh Park
  oval(34.099, -118.2947, 10, 7),
  // Barnsdall Art Park
  oval(34.0585, -118.2792, 10, 8),
  // MacArthur Park
  oval(34.0684, -118.2785, 9, 9)
  // Lafayette Park
];
var lakes = [oval(34.09747, -118.26433, 6.5, 17.8), oval(34.0727, -118.2633, 3.4, 6.75)];
var road = (name, points, width = 7.6) => ({ name, points: line(points), width });
var roads = [
  road("Hollywood Blvd", [[34.1015, -118.341], [34.1015, -118.3266], [34.1015, -118.3092], [34.1013, -118.2917], [34.1011, -118.2875], [34.098, -118.2875]], 7),
  road("Sunset Blvd", [
    [34.0982, -118.341],
    [34.0982, -118.3266],
    [34.0982, -118.3092],
    [34.0982, -118.2917],
    [34.098, -118.2875],
    [34.0959, -118.2844],
    [34.0921, -118.2798],
    [34.0876, -118.276],
    [34.08315, -118.2733],
    [34.0805, -118.2703],
    [34.0775, -118.2639],
    [34.0769, -118.2602],
    [34.0768, -118.2576],
    [34.0727, -118.2513],
    [34.067, -118.2485],
    [34.0627, -118.2465]
  ], 8.5),
  road("Los Feliz Blvd", [
    [34.111, -118.3092],
    [34.111, -118.296],
    [34.111, -118.2917],
    [34.1117, -118.2876],
    [34.1128, -118.2838],
    [34.114, -118.2792],
    [34.1166, -118.2716],
    [34.1184, -118.2654],
    [34.122, -118.2618],
    [34.1271, -118.2596]
  ], 8),
  road("Observatory Rd", [
    [34.111, -118.296],
    [34.1143, -118.2968],
    [34.116, -118.2959],
    [34.1185, -118.2954],
    [34.1212, -118.2984],
    [34.1213, -118.3019],
    [34.1199, -118.3045],
    [34.1166, -118.3054],
    [34.1139, -118.3104],
    [34.111, -118.3092]
  ], 6.3),
  road("Vermont Ave", [[34.111, -118.2917], [34.1013, -118.2917], [34.0982, -118.2917], [34.0908, -118.2917], [34.0764, -118.2917], [34.0618, -118.2917], [34.0429, -118.2917]], 8),
  road("Western Ave", [[34.111, -118.3092], [34.1015, -118.3092], [34.0982, -118.3092], [34.0908, -118.3092], [34.0764, -118.3092], [34.0618, -118.3092], [34.0429, -118.3092]]),
  road("Vine St", [[34.105, -118.3266], [34.1015, -118.3266], [34.0982, -118.3266], [34.0908, -118.3266], [34.083, -118.3266]], 6.8),
  road("Santa Monica Blvd", [[34.0908, -118.341], [34.0908, -118.3266], [34.0908, -118.3092], [34.0908, -118.2917], [34.0908, -118.2847], [34.0921, -118.2798]], 7),
  road("Hyperion Ave", [[34.0921, -118.2798], [34.096, -118.2779], [34.1013, -118.2739], [34.1057, -118.2734], [34.1099, -118.2705], [34.113, -118.266], [34.117, -118.262]], 7),
  road("Silver Lake Blvd", [
    [34.076, -118.2805],
    [34.0801, -118.2752],
    [34.08315, -118.2733],
    [34.0858, -118.2699],
    [34.0882, -118.265],
    [34.09, -118.2616],
    [34.0945, -118.2602],
    [34.1006, -118.2592]
  ], 6.5),
  road("Glendale Blvd", [
    [34.1271, -118.2534],
    [34.12253, -118.25384],
    [34.12, -118.2594],
    [34.113, -118.266],
    [34.1112, -118.2649],
    [34.108, -118.2639],
    [34.104, -118.2592],
    [34.1006, -118.2592],
    [34.0945, -118.257],
    [34.0895, -118.2581],
    [34.084, -118.2599],
    [34.08, -118.2603],
    [34.0769, -118.2602],
    [34.0763, -118.266],
    [34.0707, -118.2661],
    [34.068, -118.2606],
    [34.0634, -118.2601]
  ], 6.5),
  road("Fletcher Dr", [[34.104, -118.2592], [34.1059, -118.2567], [34.10845, -118.25365], [34.1151, -118.2459], [34.121, -118.2388]], 7),
  road("Riverside Dr", [
    [34.1271, -118.2733],
    [34.1166, -118.2716],
    [34.1112, -118.2649],
    [34.1059, -118.2567],
    [34.101, -118.253],
    [34.097, -118.248],
    [34.094, -118.2448],
    [34.089, -118.2384],
    [34.084, -118.2309],
    [34.08, -118.2278],
    [34.074, -118.228]
  ], 7),
  road("Stadium Way", [
    [34.094, -118.2448],
    [34.09, -118.2463],
    [34.086, -118.2439],
    [34.084, -118.248],
    [34.079, -118.2487],
    [34.0746, -118.2464],
    [34.0702, -118.245],
    [34.0686, -118.24],
    [34.068, -118.234]
  ], 6.8),
  road("Alvarado St", [[34.084, -118.2599], [34.0775, -118.2639], [34.0702, -118.268], [34.0665, -118.2704], [34.063, -118.2727], [34.0575, -118.2762], [34.0429, -118.2849]], 7),
  road("Beverly Blvd", [
    [34.0764, -118.341],
    [34.0764, -118.3092],
    [34.0764, -118.2917],
    [34.0755, -118.287],
    [34.07, -118.2775],
    [34.0665, -118.2704],
    [34.0634, -118.263],
    [34.0634, -118.2601],
    [34.06, -118.254]
  ], 7.5),
  road("Wilshire Blvd", [[34.0618, -118.341], [34.0618, -118.3092], [34.0618, -118.2917], [34.0617, -118.2825], [34.0575, -118.2762], [34.0554, -118.27], [34.0502, -118.2589], [34.048, -118.255]], 8.5),
  road("Broadway", [
    [34.072, -118.219],
    [34.072, -118.224],
    [34.068, -118.234],
    [34.064, -118.2375],
    [34.0588, -118.2405],
    [34.0557, -118.246],
    [34.0517, -118.24595],
    [34.04865, -118.24595],
    [34.0475, -118.2494],
    [34.0452, -118.2532],
    [34.0429, -118.255]
  ], 5.6),
  road("Main St", [[34.0516, -118.2391], [34.049, -118.244], [34.0429, -118.25]], 6.5),
  road("Cesar Chavez Ave", [[34.0627, -118.2465], [34.0588, -118.2405], [34.0587, -118.2389], [34.05865, -118.235], [34.0578, -118.2322], [34.054, -118.219]], 8),
  road("First St", [[34.06, -118.254], [34.0557, -118.2488], [34.0543, -118.246], [34.0517, -118.24595], [34.0512, -118.2429], [34.0489, -118.2382], [34.0479, -118.2299], [34.0479, -118.219]], 5.6),
  road("Alameda St", [[34.064, -118.235], [34.0587, -118.2389], [34.0549, -118.2392], [34.0516, -118.2391], [34.0489, -118.2382], [34.0429, -118.2377]], 6.5),
  road("Figueroa St", [[34.074, -118.228], [34.068, -118.247], [34.0627, -118.2465], [34.057, -118.252], [34.0502, -118.2589], [34.0429, -118.266]], 7.5),
  road("Temple St", [[34.076, -118.2805], [34.0702, -118.268], [34.068, -118.2606], [34.065, -118.255], [34.0575, -118.246], [34.0567, -118.242]], 6.7),
  road("Virgil Ave", [[34.098, -118.2875], [34.0908, -118.2873], [34.0755, -118.287], [34.0618, -118.287]], 6.6),
  road("Melrose Ave", [[34.083, -118.341], [34.083, -118.3266], [34.083, -118.3092], [34.083, -118.2917], [34.083, -118.2872], [34.076, -118.2805]], 7),
  road("Normandie Ave", [[34.1015, -118.3003], [34.0982, -118.3003], [34.0908, -118.3003], [34.0764, -118.3003], [34.0618, -118.3003], [34.0429, -118.3003]], 6.6),
  road("Rossmore Ave", [[34.083, -118.3266], [34.0764, -118.3278], [34.069, -118.3277], [34.0618, -118.3278]], 6.7),
  road("Third St", [[34.069, -118.341], [34.069, -118.3277], [34.069, -118.3092], [34.069, -118.2917], [34.069, -118.284], [34.063, -118.2727], [34.059, -118.263], [34.0544, -118.2549]], 7),
  road("N Main St", [[34.066, -118.219], [34.062, -118.23], [34.0587, -118.2389]], 6.5),
  road("San Fernando Rd", [
    [34.1271, -118.2596],
    [34.12253, -118.25384],
    [34.1151, -118.2459],
    [34.10442, -118.23843],
    [34.0985, -118.23418],
    [34.093, -118.2285],
    [34.0889, -118.219]
  ], 7.4),
  road("Eagle Rock Blvd", [[34.10442, -118.23843], [34.113, -118.2344], [34.11832, -118.23216], [34.11989, -118.22897], [34.12431, -118.22081]], 7),
  road("Franklin Ave", [[34.105, -118.341], [34.105, -118.3266], [34.105, -118.3092], [34.1054, -118.2917], [34.1054, -118.2875]], 6.5),
  road("Rowena Ave", [[34.1099, -118.2705], [34.1077, -118.268], [34.108, -118.2639]], 6.5)
];
function segment(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
function distanceTo(x, z, line2) {
  let minimum = Infinity;
  for (let i = 1; i < line2.length; i++) minimum = Math.min(minimum, segment(x, z, line2[i - 1], line2[i]));
  return minimum;
}
var streetAt = (x, z) => roads.find((r) => distanceTo(x, z, r.points) <= r.width / 2);
var lots = [];
var state = 571;
function roll() {
  state = Math.imul(1664525, state) + 1013904223 >>> 0;
  return state / 4294967296;
}
var blocks = roads.flatMap(({ points, width }) => points.slice(1).map((b, i) => {
  const a = points[i], r = width / 2;
  return {
    a,
    b,
    r,
    x0: Math.min(a[0], b[0]) - r,
    x1: Math.max(a[0], b[0]) + r,
    z0: Math.min(a[1], b[1]) - r,
    z1: Math.max(a[1], b[1]) + r
  };
}));
var riverWest = Math.min(...river.map(([x]) => x));
function addLot(x, z, w, d) {
  const margin = Math.hypot(w, d) / 2 + 0.8;
  if (parks.some((p) => ((x - p.x) / (p.rx + 2)) ** 2 + ((z - p.z) / (p.rz + 2)) ** 2 < 1)) return;
  if (places.some((p) => {
    const setback = p.id === "stadium" ? 15 : p.id === "shop" ? 12 : 9;
    return Math.abs(x - p.x) < setback + w / 2 && Math.abs(z - p.z - 2) < setback + 1 + d / 2;
  })) return;
  if (blocks.some((b) => x > b.x0 - margin && x < b.x1 + margin && z > b.z0 - margin && z < b.z1 + margin && segment(x, z, b.a, b.b) < b.r + margin)) return;
  if (x > riverWest - margin - 5 && distanceTo(x, z, river) < margin + 5) return;
  if (lots.some((b) => Math.abs(x - b.x) < (b.w + w) / 2 + 1.8 && Math.abs(z - b.z) < (b.d + d) / 2 + 1.8)) return;
  const tower = x > 36 && x < 125 && z > 92;
  const h = tower ? 7 + roll() * 20 : 2.8 + roll() * (z > 18 ? 5 : 3.1);
  lots.push({ x, z, w, d, h, style: Math.floor(roll() * 6) });
}
for (let z = 10 - HALF_H; z < HALF_H - 7; z += 12) for (let x = 9 - HALF_W; x < HALF_W - 7; x += 12) {
  if (roll() > 0.12) addLot(x, z, 6 + roll() * 3, 5 + roll() * 3);
}
for (let i = 0; i < 5600 && lots.length < 270; i++) {
  addLot((roll() * 2 - 1) * (HALF_W - 9), (roll() * 2 - 1) * (HALF_H - 9), 4.7 + roll() * 1.8, 4.1 + roll() * 1.8);
}

// app/games/day-shift/ramps.ts
var size = { w: 2.6, len: 3, h: 1.05 };
var q = Math.PI / 2;
var ramps = [
  { id: "shop", name: "Shop kicker", x: 24, z: -11, angle: q, ...size },
  { id: "frogtown", name: "Frogtown kicker", x: 88, z: -40, angle: q, ...size },
  { id: "echo", name: "Echo Park kicker", x: 79, z: 55, angle: q, ...size },
  { id: "elysian", name: "Elysian kicker", x: 128, z: 23, angle: Math.PI, ...size },
  { id: "griffith", name: "Griffith kicker", x: -60, z: -100, angle: 0, ...size },
  { id: "broadway", name: "Market kicker", x: 82, z: 129, angle: q, ...size }
];
var local = (r, p) => {
  const s = Math.sin(r.angle), c = Math.cos(r.angle), dx = p.x - r.x, dz = p.z - r.z;
  return { u: dx * s + dz * c, v: dx * c - dz * s };
};
var face = (r, k) => r.h * (1 - Math.cos(Math.min(1, Math.max(0, k)) * 1.02)) / (1 - Math.cos(1.02));
var steep = (r, k) => Math.atan(r.h / r.len * 1.02 * Math.sin(Math.min(1, Math.max(0, k)) * 1.02) / (1 - Math.cos(1.02)));
function rampAt(p) {
  for (const r of ramps) {
    if (Math.abs(p.x - r.x) > 4 || Math.abs(p.z - r.z) > 4) continue;
    const { u, v } = local(r, p), k = u / r.len + 0.5;
    if (k >= 0 && k <= 1 && Math.abs(v) <= r.w / 2) return { ramp: r, k, height: face(r, k), slope: steep(r, k) };
  }
  return null;
}
function rampSolid(x, z, r) {
  for (const a of ramps) {
    if (Math.abs(x - a.x) > 6 || Math.abs(z - a.z) > 6) continue;
    const q2 = local(a, { x, z });
    if (Math.abs(q2.u) < a.len / 2 + r && Math.abs(q2.v) < a.w / 2 + r) return true;
  }
  return false;
}
function rampBlocks(x, z, from) {
  for (const a of ramps) {
    if (Math.abs(x - a.x) > 5 || Math.abs(z - a.z) > 5) continue;
    const q2 = local(a, { x, z }), half = a.len / 2;
    if (Math.abs(q2.u) > half || Math.abs(q2.v) > a.w / 2 + 0.1) continue;
    const o = local(a, from);
    if (Math.abs(o.u) <= half && Math.abs(o.v) <= a.w / 2 + 0.1) continue;
    if (o.u > -half) return true;
  }
  return false;
}

// app/games/day-shift/travel.ts
var distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
var clamp = (x, min, max) => Math.max(min, Math.min(max, x));
var vanRadius = 2.43;
var W = 2 * HALF_W + 1;
var H = 2 * HALF_H + 1;
var garageCurb = { x: byId.shop.x + 5.3, z: byId.shop.z + 8 };
var index = (x, z) => (Math.round(z) + HALF_H) * W + Math.round(x) + HALF_W;
var point2 = (i) => ({ x: i % W - HALF_W, z: Math.floor(i / W) - HALF_H });
var buckets = /* @__PURE__ */ new Map();
var bucket = (x, z) => Math.floor(x / 12) + Math.floor(z / 12) * 50;
function build(list) {
  for (const b of list) {
    const wall = { ...b, c: Math.cos(b.turn ?? 0), s: Math.sin(b.turn ?? 0) };
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
      const key = bucket(b.x + x * 12, b.z + z * 12), l = buckets.get(key);
      if (l) l.push(wall);
      else buckets.set(key, [wall]);
    }
  }
}
build([...places.map((p) => p.id === "river" ? { x: p.x, z: p.z - 1.14, w: 12, d: 6.72 } : { x: p.x, z: p.z, w: 12, d: 9 }), ...lots.map(({ x, z, w, d, h }) => ({ x, z, w, d, h }))]);
var within = (b, x, z, r) => {
  const dx = x - b.x, dz = z - b.z;
  return b.turn ? Math.abs(dx * b.c - dz * b.s) < b.w / 2 + r && Math.abs(dx * b.s + dz * b.c) < b.d / 2 + r : Math.abs(dx) < b.w / 2 + r && Math.abs(dz) < b.d / 2 + r;
};
function rasterize(line2, r, paint) {
  for (let n = 1; n < line2.length; n++) {
    const a = line2[n - 1], b = line2[n];
    const minZ = Math.max(-HALF_H, Math.floor(Math.min(a[1], b[1]) - r)), maxZ = Math.min(HALF_H, Math.max(a[1], b[1]) + r);
    const minX = Math.max(-HALF_W, Math.floor(Math.min(a[0], b[0]) - r)), maxX = Math.min(HALF_W, Math.max(a[0], b[0]) + r);
    for (let z = minZ; z <= maxZ; z++) for (let x = minX; x <= maxX; x++) {
      const d = segment(x, z, a, b);
      if (d <= r) paint(index(x, z), d);
    }
  }
}
var surface = new Uint8Array(W * H);
var bridge = new Uint8Array(W * H);
var nearRiver = new Uint8Array(W * H);
for (const road2 of roads) rasterize(road2.points, road2.width / 2, (i, d) => {
  surface[i] = 1;
  if (d <= road2.width / 2 - 2.1) bridge[i] = 1;
});
var bankWidth = 3.55;
rasterize(river, bankWidth + vanRadius + 1, (i) => {
  nearRiver[i] = 1;
});
function clear(x, z, r = 0.43, kickers = true) {
  if (kickers && rampSolid(x, z, r)) return false;
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > HALF_W - 1 - r || Math.abs(z) > HALF_H - 2 - r) return false;
  const i = index(x, z);
  if (nearRiver[i] && !(r >= vanRadius ? bridge : surface)[i] && distanceTo(x, z, river) < bankWidth + r) return false;
  if (lakes.some((a) => ((x - a.x) / (a.rx + r)) ** 2 + ((z - a.z) / (a.rz + r)) ** 2 < 1)) return false;
  const blocks2 = buckets.get(bucket(x, z));
  return !blocks2 || !blocks2.some((b) => within(b, x, z, r));
}
var boots = { room: null, tight: null };
var roomy = (x, z, r) => !boots.room || boots.room(x, z) >= r;
var step = (x, z, r) => clear(x, z, r) && (r > 1 || roomy(x, z, 0.36));
function wallAt(x, z, r = 0.45) {
  let h = 0;
  for (const b of buckets.get(bucket(x, z)) ?? []) if (within(b, x, z, r)) h = Math.max(h, b.h ? b.h + 1 : 7);
  return h;
}
function sightline(p, dx, dz, far, rise) {
  for (let d = 0.5; d <= far; d += 0.22) if (wallAt(p.x - dx * d, p.z - dz * d, 0.32) > 1.28 + rise * d / far) return Math.max(0.55, d - 0.3);
  return far;
}
function nearby(goal, r = 0.43) {
  if (clear(goal.x, goal.z, r)) return { ...goal };
  const x = clamp(goal.x, 4 - HALF_W, HALF_W - 4), z = clamp(goal.z, 5 - HALF_H, HALF_H - 5);
  if (clear(x, z, r)) return { x, z };
  for (let k = 0.5; k < 20; k += 0.5) for (let i = 0; i < 32; i++) {
    const a = x + k * Math.sin(i * Math.PI / 16), b = z + k * Math.cos(i * Math.PI / 16);
    if (clear(a, b, r)) return { x: a, z: b };
  }
  return { ...garageCurb };
}
var meshes = /* @__PURE__ */ new Map();
var snug = null;
function mesh(drive, r) {
  const found = meshes.get(r);
  if (found) return found;
  const a = new Uint8Array(W * H), full = r > 1 ? null : snug ?? (snug = boots.tight?.(0.36, index, W * H) ?? null);
  for (let i = 0; i < a.length; i++) {
    if (full?.[i]) continue;
    const p = point2(i);
    if (nearRiver[i] && !(drive ? bridge : surface)[i] && distanceTo(p.x, p.z, river) < bankWidth + r + Math.SQRT1_2) continue;
    if (clear(p.x, p.z, r)) a[i] = surface[i] ? 1 : drive ? 4 : 2;
  }
  const linked = new Uint8Array(a.length);
  const queue = [index(garageCurb.x, garageCurb.z)];
  linked[queue[0]] = a[queue[0]];
  for (const i of queue) for (const j of [i - 1, i + 1, i - W, i + W]) {
    if (a[j] && !linked[j]) {
      linked[j] = a[j];
      queue.push(j);
    }
  }
  meshes.set(r, linked);
  return linked;
}
function visible(a, b, r, open = clear) {
  const length = distance(a, b);
  if (!Number.isFinite(length) || length > Math.hypot(W, H)) return false;
  const steps = Math.ceil(length * 5);
  let z = a.z;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, x = a.x + (b.x - a.x) * t, nextZ = a.z + (b.z - a.z) * t;
    if (!open(x, z, r) || !open(x, nextZ, r)) return false;
    z = nextZ;
  }
  return true;
}
function closest(p, m, r = 0) {
  const ox = Math.round(p.x), oz = Math.round(p.z);
  let best = -1, d = Infinity;
  for (let z = oz - 8; z <= oz + 8; z++) for (let x = ox - 8; x <= ox + 8; x++) {
    if (Math.abs(x) >= HALF_W || Math.abs(z) >= HALF_H) continue;
    const i = index(x, z);
    if (!m[i]) continue;
    const a = Math.hypot(x - p.x, z - p.z);
    if (a < d && (!r || visible(p, { x, z }, r) && (r > 1 || a < 1.6 || visible(p, { x, z }, r, step)))) {
      best = i;
      d = a;
    }
  }
  return best;
}
function canPark(p, angle) {
  return Number.isFinite(angle) && clear(p.x, p.z, vanRadius) && closest(p, mesh(true, vanRadius), vanRadius) >= 0;
}
function reachable(p) {
  const i = clear(p.x, p.z) && roomy(p.x, p.z, 0.5) ? closest(p, mesh(false, 0.74), 0.43) : -1;
  return i >= 0 && distance(point2(i), p) < 1.5;
}
function nearestStreet(p, m) {
  let best = -1, cost = Infinity;
  for (let i = 0; i < m.length; i++) if (m[i]) {
    const q2 = point2(i), d = (q2.x - p.x) ** 2 + (q2.z - p.z) ** 2 + (surface[i] ? 0 : 36);
    if (d < cost) {
      best = i;
      cost = d;
    }
  }
  return point2(best);
}
function recoverPosition(p, drive) {
  const r = drive ? vanRadius : 0.43, m = mesh(drive, r);
  if (clear(p.x, p.z, r) && closest(p, m, r) >= 0) return { x: p.x, z: p.z };
  return nearestStreet(p, m);
}
function curbPickup(p) {
  const q2 = nearestStreet(p, mesh(true, vanRadius));
  const bearing = Math.atan2(p.x - q2.x, p.z - q2.z);
  return {
    van: { ...q2, angle: bearing + Math.PI / 2 },
    approach: { x: q2.x + 2 * Math.sin(bearing), z: q2.z + 2 * Math.cos(bearing) }
  };
}
function path(start, end, drive, busy = []) {
  if (![start, end].every((p) => Math.abs(p.x) <= HALF_W && Math.abs(p.z) <= HALF_H)) return [];
  const radius = drive ? vanRadius : 0.43;
  const list = busy.filter((b) => distance(b, start) > b.r + radius + 0.1 && distance(b, end) > b.r + radius + 0.1), free = list.length ? (x, z, r) => step(x, z, r) && !list.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + r) : step;
  if (distance(start, end) < 8 && free(end.x, end.z, radius) && visible(start, end, radius, free)) return [{ x: end.x, z: end.z }];
  const shut = /* @__PURE__ */ new Set();
  for (const b of list) for (let z = Math.floor(b.z - b.r - 1); z <= b.z + b.r + 1; z++) for (let x = Math.floor(b.x - b.r - 1); x <= b.x + b.r + 1; x++) if (Math.hypot(b.x - x, b.z - z) < b.r + radius + 0.08 && Math.abs(x) <= HALF_W && Math.abs(z) <= HALF_H) shut.add(index(x, z));
  for (const m of drive ? [mesh(true, vanRadius)] : [mesh(false, 0.74), mesh(false, radius)]) {
    const route = findPath(start, end, radius, m, shut, free);
    if (route.length) return route;
  }
  return list.length ? path(start, end, drive) : [];
}
function findPath(start, end, r, m, shut, free) {
  const from = closest(start, m, r), to = closest(end, m);
  if (from < 0 || to < 0) return [];
  const goal = point2(to), cost = new Float32Array(m.length).fill(Infinity), prior = new Int32Array(m.length).fill(-1);
  const done = new Uint8Array(m.length);
  const heap = [];
  const put = (i, score) => {
    let k = heap.length;
    while (k) {
      const j = k - 1 >> 1;
      if (heap[j].score <= score) break;
      heap[k] = heap[j];
      k = j;
    }
    heap[k] = { i, score };
  };
  const pop = () => {
    const first = heap[0], last = heap.pop();
    if (heap.length) {
      let n = 0;
      while (n * 2 + 1 < heap.length) {
        let k = n * 2 + 1;
        if (k + 1 < heap.length && heap[k + 1].score < heap[k].score) k++;
        if (heap[k].score >= last.score) break;
        heap[n] = heap[k];
        n = k;
      }
      heap[n] = last;
    }
    return first.i;
  };
  put(from, 0);
  cost[from] = 0;
  while (heap.length) {
    const i = pop();
    if (i === to) {
      const route = [];
      let previous = 0;
      for (let k = to; k >= 0; k = prior[k]) {
        const direction = k - prior[k];
        if (!route.length || k === from || direction !== previous) route.push(point2(k));
        previous = direction;
      }
      route.reverse();
      if (free(end.x, end.z, r) && visible(goal, end, r, free) && distance(goal, end) > 1e-3)
        route.push({ x: end.x, z: end.z });
      return soften(start, route, r, free);
    }
    if (done[i]) continue;
    done[i] = 1;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = i + dy * W + dx;
      if (!m[j] || done[j] || !m[i + dx] || !m[i + dy * W] || shut.size && (shut.has(j) || shut.has(i + dx) || shut.has(i + dy * W))) continue;
      const price = cost[i] + (dx && dy ? 1.414 : 1) * (m[j] === 1 ? 1 : m[j] === 2 ? 1.19 : 2.8);
      if (price >= cost[j]) continue;
      cost[j] = price;
      prior[j] = i;
      put(j, price + distance(point2(j), goal));
    }
  }
  return [];
}
function soften(start, route, r, free) {
  const output = [];
  let base = start;
  for (let i = 0; i < route.length; i++) {
    let take = i;
    for (let n = Math.min(i + 6, route.length - 1); n > i; n--) {
      const to = route[n], length = distance(base, to);
      if (length > 19) continue;
      if (r === vanRadius && length > 5) {
        const count = Math.ceil(length);
        let onRoad = 0;
        for (let k = 1; k <= count; k++) {
          if (surface[index(base.x + (to.x - base.x) * k / count, base.z + (to.z - base.z) * k / count)]) onRoad++;
        }
        if (onRoad < count * 0.8) continue;
      }
      if (visible(base, to, r, free)) {
        take = n;
        break;
      }
    }
    base = route[take];
    output.push(base);
    i = take;
  }
  return output;
}

export {
  HALF_W,
  HALF_H,
  fromLatLng,
  places,
  byId,
  river,
  parks,
  lakes,
  roads,
  segment,
  distanceTo,
  streetAt,
  lots,
  ramps,
  face,
  rampAt,
  rampBlocks,
  distance,
  clamp,
  vanRadius,
  garageCurb,
  build,
  clear,
  boots,
  roomy,
  sightline,
  nearby,
  visible,
  canPark,
  reachable,
  recoverPosition,
  curbPickup,
  path
};
