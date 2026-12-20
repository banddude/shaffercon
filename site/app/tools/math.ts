// Public planning math. Source links and limits are shown with each tool.
export function dwelling(
  area: number,
  small: number,
  laundry: number,
  fixed: number,
  hvac: number,
  evVA: number,
) {
  const general = area * 3 + (small + laundry) * 1500 + fixed;
  const ev = evVA > 0 ? Math.max(evVA, 7200) : 0;
  const demand = (v: number) => Math.min(10000, v) + Math.max(0, v - 10000) * 0.4;
  const total = demand(general + ev) + hvac;
  return { general, ev, before: (demand(general) + hvac) / 240, total, amps: total / 240 };
}

export function chargePlan(budget: number, kw: number, ports: number, hours: number) {
  const connected = kw * ports;
  const draw = Math.min(budget, connected);
  return {
    connected,
    draw,
    full: Math.floor((budget * 10000) / Math.round(kw * 10000)),
    average: draw / ports,
    energy: (draw * hours) / ports,
  };
}

export const gauges = ['14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0'];
const cmil = [4110, 6530, 10380, 16510, 26240, 41740, 52620, 66360, 83690, 105600];
export function drop(awg: string, metal: string, phases: number, feet: number, amps: number) {
  return (
    ((phases === 3 ? Math.sqrt(3) : 2) * (metal === 'Copper' ? 12.9 : 21.2) * feet * amps) /
    cmil[gauges.indexOf(awg)]
  );
}

const copper60 = [15, 20, 30, 40, 55, 70, 85, 95, 110, 125];
const copper75 = [20, 25, 35, 50, 65, 85, 100, 115, 130, 150];
const copper90 = [25, 30, 40, 55, 75, 95, 115, 130, 145, 170];
export function wireOptions(temperature: number, derate: number) {
  return gauges.map((g, i) => {
    const terminal = (temperature === 60 ? copper60 : copper75)[i];
    const adjusted = (copper90[i] * derate) / 100;
    // Limit the screening value for small conductors even where exceptions may apply.
    return { g, terminal, adjusted, limit: Math.min(terminal, adjusted, i < 3 ? copper60[i] : Infinity) };
  });
}

const thhn = [0.0097, 0.0133, 0.0211, 0.0366, 0.0507, 0.0824, 0.0973, 0.1158, 0.1562, 0.1855];
export const trades = ['1/2', '3/4', '1', '1-1/4', '1-1/2', '2'];
const emt = [0.304, 0.533, 0.864, 1.496, 2.036, 3.356];
export function fill(trade: string, groups: [string, number][]) {
  const count = groups.reduce((a, [, n]) => a + n, 0);
  const area = groups.reduce((a, [g, n]) => a + n * thhn[gauges.indexOf(g)], 0);
  const limit = count === 1 ? 0.53 : count === 2 ? 0.31 : 0.4;
  const inside = emt[trades.indexOf(trade)];
  const pass = area <= limit * inside + 1e-10;
  return {
    count,
    area,
    inside,
    limit,
    pass,
    first: trades[emt.findIndex((a) => area <= a * limit + 1e-10)],
  };
}
