// app/games/night-shift/gridLogic.ts
var gridTitles = ["Light the Block", "Split the Load", "Solar Shift", "Cross Town", "Transformer Showdown"];
var ports = [1, 2, 4, 8];
var turn = (tile) => tile << 1 & 15 | tile >> 3;
var opposite = (port) => turn(turn(port));
var sum = (xs) => xs.reduce((a, b) => a + b, 0);
var weighted = (values, weights) => sum(values.map((v, i) => v * weights[i]));
var distance = (a, b) => sum(a.map((v, i) => Math.abs(v - b[i])));
var direction = (a, b, n) => b === a + 1 ? 2 : b === a - 1 ? 8 : b > a ? 4 : 1;
function random(seed) {
  let state = seed >>> 0;
  return (limit) => {
    state = state + 1831565813 >>> 0;
    let x = Math.imul(state ^ state >>> 15, 1 | state);
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
    return Math.floor(((x ^ x >>> 14) >>> 0) / 4294967296 * limit);
  };
}
function shuffled(xs, pick) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function combos(size, base) {
  return Array.from({ length: base ** size }, (_, i) => Array.from({ length: size }, (_2, j) => Math.floor(i / base ** j) % base));
}
function makeRoute(big, pick) {
  const n = big ? 4 : 3;
  const paths = big ? [
    [0, 1, 5, 4, 8, 12, 13, 9, 10, 6, 2, 3, 7, 11],
    [4, 0, 1, 5, 9, 8, 12, 13, 14, 10, 6, 7],
    [8, 9, 5, 4, 0, 1, 2, 6, 10, 14, 15, 11, 7],
    [0, 4, 8, 9, 5, 1, 2, 6, 10, 14, 15]
  ] : [
    [0, 1, 4, 3, 6, 7, 8],
    [3, 0, 1, 4, 7, 8],
    [0, 3, 4, 7, 8],
    [3, 4, 1, 2]
  ];
  let path = [...paths[pick(paths.length)]];
  if (pick(2)) path = path.reverse().map((i) => i + n - 1 - 2 * (i % n));
  if (pick(2)) path = path.map((i) => (n - 1 - Math.floor(i / n)) * n + i % n);
  const checkpoints = big ? [path[Math.floor(path.length * 0.33)], path[Math.floor(path.length * 0.68)]] : [];
  const goal = Array.from({ length: n * n }, () => [3, 5, 6, 9, 10, 12][pick(6)]);
  path.forEach((cell, i) => {
    const incoming = i ? direction(cell, path[i - 1], n) : 8;
    const outgoing = i === path.length - 1 ? 2 : direction(cell, path[i + 1], n);
    goal[cell] = incoming | outgoing;
  });
  const initial = goal.slice();
  path.slice(1).forEach((cell, i) => {
    let count = i < 2 || pick(4) !== 0 ? goal[cell] % 5 === 0 ? 1 : 1 + pick(3) : 0;
    while (count-- > 0) initial[cell] = turn(initial[cell]);
    if (i === 0) while (initial[cell] & direction(cell, path[0], n)) initial[cell] = turn(initial[cell]);
  });
  return { kind: "route", n, path, checkpoints, initial, goal };
}
function makeBalance(hard, pick) {
  const items = shuffled([0, 1, 2, 3, 4, 5], pick).slice(0, hard ? 6 : 4);
  const watts = shuffled(hard ? [2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6], pick).slice(0, items.length);
  const fixed = hard ? [1 + pick(4), 1 + pick(4)] : [0, 0];
  const states = combos(items.length, 2);
  const split = items.length / 2;
  const options = states.filter((a) => sum(a) === split && !watts.includes(weighted(a, watts)));
  const loadB = weighted(options[pick(options.length)], watts);
  const capacity = [fixed[0] + sum(watts) - loadB, fixed[1] + loadB];
  const solutions = states.filter((a) => weighted(a, watts) === loadB);
  const candidates = states.filter((a) => solutions.every((b) => distance(a, b) >= split));
  const initial = candidates.length ? candidates[pick(candidates.length)] : Array(items.length).fill(0);
  return { kind: "balance", items, watts, fixed, capacity, initial, solutions };
}
function makeSolar(pick) {
  const power = shuffled([2, 3, 4, 5, 6], pick).slice(0, 3);
  const states = combos(3, 4);
  const target = weighted([1 + pick(2), 1 + pick(2), 1 + pick(2)], power);
  const solutions = states.filter((a) => weighted(a, power) === target);
  return { kind: "solar", power, target, solutions, initial: [0, 0, 0] };
}
function makeGrid(level, seed) {
  const pick = random(seed + level * 7703);
  if (level === 2) return makeSolar(pick);
  if (level === 0 || level === 3) return makeRoute(level === 3, pick);
  return makeBalance(level === 4, pick);
}
function trace(board, values) {
  const { n, path, checkpoints } = board;
  const live = [];
  const flow = [];
  let cell = path[0], entry = 8, arrived = false;
  while (cell >= 0 && cell < n * n && !live.includes(cell) && values[cell] & entry) {
    live.push(cell);
    const out = values[cell] ^ entry;
    flow.push({ cell, entry, out });
    if (out === 2 && cell % n === n - 1) {
      arrived = cell === path[path.length - 1];
      break;
    }
    if (out === 8 && cell % n === 0) break;
    cell += [-n, 1, n, -1][ports.indexOf(out)];
    entry = opposite(out);
  }
  const lit = checkpoints.filter((i) => live.includes(i)).length;
  const solved = arrived && lit === checkpoints.length;
  const hintIndex = path.find((i) => values[i] !== board.goal[i]) ?? -1;
  return { kind: "route", live, flow, arrived, lit, solved, hintIndex, hintStep: 1 };
}
function inspectGrid(board, values) {
  if (board.kind === "route") return trace(board, values);
  const next = board.solutions.reduce((a, b2) => distance(a, values) <= distance(b2, values) ? a : b2);
  const hintIndex = next.findIndex((v, i) => v !== values[i]);
  const hintStep = next[hintIndex] > values[hintIndex] ? 1 : -1;
  if (board.kind === "solar") {
    const stored = weighted(values, board.power);
    return { kind: "solar", stored, solved: stored === board.target, hintIndex, hintStep };
  }
  const b = weighted(values, board.watts);
  const loads = [sum(board.watts) - b + board.fixed[0], b + board.fixed[1]];
  const solved = loads.every((amount, i) => amount <= board.capacity[i]);
  return { kind: "balance", loads, solved, hintIndex, hintStep };
}
function playTile(board, values, index, step = 1) {
  if (index < 0 || index >= values.length) return values;
  const copy = values.slice();
  const v = values[index];
  copy[index] = board.kind === "route" ? turn(v) : board.kind === "balance" ? 1 - v : Math.min(3, Math.max(0, v + step));
  return copy;
}

// app/games/night-shift/puzzleSave.ts
function distance2(board, target) {
  const goal = target.join(",");
  const queue = [{ values: board.initial, depth: 0 }];
  const seen = /* @__PURE__ */ new Set([board.initial.join(",")]);
  for (const { values, depth } of queue) {
    if (values.join(",") === goal) return depth;
    if (inspectGrid(board, values).solved) continue;
    for (let i = 0; i < values.length; i++) {
      for (const step of board.kind === "solar" ? [1, -1] : [1]) {
        const next = playTile(board, values, i, step);
        const key = next.join(",");
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({ values: next, depth: depth + 1 });
        }
      }
    }
  }
  return Infinity;
}
function reachable(board, values, moves) {
  if (board.kind !== "route") {
    const min2 = distance2(board, values);
    return moves >= min2 && (moves - min2) % 2 === 0;
  }
  let min = 0, period = 4;
  for (let i = 0; i < values.length; i++) {
    let tile = board.initial[i];
    const cycle = turn(turn(tile)) === tile ? 2 : 4;
    period = Math.min(period, cycle);
    let count = 0;
    while (tile !== values[i] && count < cycle) {
      tile = turn(tile);
      count++;
    }
    if (count === cycle) return false;
    min += count;
  }
  return moves >= min && (moves - min) % period === 0;
}
function readBoard(board, save) {
  if (!save || typeof save !== "object") return null;
  const { values, moves, hints, assist } = save;
  if (!Array.isArray(values) || values.length !== board.initial.length || typeof assist !== "boolean" || ![moves, hints].every((n) => Number.isSafeInteger(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER)) return null;
  const tiles = Array.from(values);
  if (!tiles.every(Number.isInteger) || !reachable(board, tiles, moves)) return null;
  if (assist && (!hints || inspectGrid(board, tiles).solved)) return null;
  return { values: tiles, moves, hints, assist };
}

export {
  gridTitles,
  ports,
  makeGrid,
  inspectGrid,
  playTile,
  readBoard
};
