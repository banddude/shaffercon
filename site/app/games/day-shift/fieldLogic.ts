// Ideal DC resistor, constant grid draw, and a forecast of five 15-minute averages.
export const resistances = [12, 15, 20, 30];
export const hours = [0.5, 1, 1.5, 2];
export const times = ['4:00', '4:15', '4:30', '4:45', '5:00'];
export const current = (volts:number, ohms:number) => volts / ohms;
export const energy = (kw:number, duration:number) => Math.round(kw * 10 * duration) / 10;

export function fieldLayout(seed:number) {
  let value = Math.imul(seed ^ 0x97b3, 2654435761) >>> 0;
  function pick(n:number) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return Math.floor(n * value / 4294967296);
  }
  const volts = [3, 6, 9, 12][pick(4)];
  const amps = current(volts, resistances[pick(4)]);
  const kw = [3.6, 6, 7.2, 8][pick(4)];
  const kwh = energy(kw, hours[pick(4)]);

  // Exactly one adjacent pair has enough room for the entire half hour.
  const charge = [6, 8, 10][pick(3)];
  const peak = 24 + pick(15);
  const start = pick(4);
  const base = times.map((_, i) => peak - (i === start || i === start + 1
    ? charge + pick(5) : 1 + pick(charge - 1)));
  const high = pick(3);
  base[high < start ? high : high + 2] = peak;
  return {volts, amps, kw, kwh, base, peak, charge};
}
export type Layout = ReturnType<typeof fieldLayout>;

export function schedule({base, charge}:Layout, start:number) {
  return base.map((load, i) => load + (start >= 0 && (i === start || i === start + 1) ? charge : 0));
}

export function matches(layout:Layout, stage:number, choice:number) {
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) return false;
  if (stage === 0) return current(layout.volts, resistances[choice]) === layout.amps;
  if (stage === 1) return energy(layout.kw, hours[choice]) === layout.kwh;
  return stage === 2 && Math.max(...schedule(layout, choice)) <= layout.peak;
}

export type FieldState = {seed:number; answers:number[]; selected:number; checked:boolean; hint:boolean};
export type FieldMove = {kind:'choose'; index:number} | {kind:'check'|'hint'|'next'};
const fresh = (seed:number):FieldState => ({seed, answers:[], selected:-1, checked:false, hint:false});
export const passed = (state:FieldState) => state.checked && matches(fieldLayout(state.seed), state.answers.length, state.selected);
export const fieldSolved = (state:FieldState) => state.answers.length === 2 && passed(state);

export function moveField(state:FieldState, action:FieldMove):FieldState {
  if (passed(state)) {
    if (action.kind !== 'next' || fieldSolved(state)) return state;
    return {...fresh(state.seed), answers:[...state.answers, state.selected]};
  }
  if (action.kind === 'hint') return {...state, hint:!state.hint};
  if (action.kind === 'choose' && Number.isInteger(action.index) && action.index >= 0 && action.index < 4) {
    return {...state, selected:action.index, checked:false};
  }
  if (action.kind === 'check' && state.selected !== -1) return {...state, checked:true, hint:false};
  return state;
}

export function restoreField(seed:number, initial?:string):FieldState {
  const empty = fresh(seed);
  if (!initial || initial.length > 512) return empty;
  try {
    const {seed:key, answers, selected, checked, hint} = JSON.parse(initial);
    if (key !== seed || !Array.isArray(answers) || answers.length > 2 ||
        !Number.isInteger(selected) || selected < -1 || selected > 3 ||
        typeof checked !== 'boolean' || typeof hint !== 'boolean' || (checked && selected === -1)) return empty;
    const layout = fieldLayout(seed);
    if (!answers.every((choice, stage) => matches(layout, stage, choice))) return empty;
    const state = {seed, answers, selected, checked, hint};
    return passed(state) && hint ? empty : state;
  } catch {
    return empty;
  }
}
