// The mock shoe stamps are the calibration for this bench only.
// Lengths are exact quarter inches and the jig accepts square bends only.
export const maxMark = 14;
export const maxAngle = 105;
export function bendOrders(seed:number) {
  const roll = Math.imul(seed ^ 0xb3e2, 2654435761) >>> 0;
  return [
    {target:12, takeUp:5},
    {target:13.5 + roll % 4, takeUp:6},
    {target:10.25 + ((roll >>> 10) % 15) / 2, takeUp:(roll >>> 5) % 2 ? 4 : 5},
  ];
}
export type BendState = {
  seed:number; done:number[]; mark:number; angle:number;
  phase:'mark'|'bend'|'fit'; hint:boolean;
};
export type BendMove = {kind:'set';value:number} | {kind:'lock'|'check'|'remark'|'next'|'hint'};

export function inspectBend(state:BendState) {
  const {target,takeUp} = bendOrders(state.seed)[state.done.length];
  const length = state.mark + takeUp;
  const delta = length - target;
  const square = state.angle === 90;
  return {target,takeUp,length,delta,square,fit:state.phase === 'fit' && square && delta === 0};
}
export const bendSolved = (state:BendState) => state.done.length === 2 && inspectBend(state).fit;
const empty = (seed:number):BendState => ({seed,done:[],mark:0,angle:0,phase:'mark',hint:false});
const validMark = (n:number) => Number.isFinite(n) && n >= 0 && n <= maxMark && Number.isInteger(n*4);
const validAngle = (n:number) => Number.isInteger(n) && n >= 0 && n <= maxAngle;

export function moveBend(state:BendState, move:BendMove):BendState {
  const {phase,mark,angle,done,seed} = state;
  const {square,fit} = inspectBend(state);
  if (fit) {
    if (move.kind !== 'next' || bendSolved(state)) return state;
    return {...empty(seed),done:[...done,mark]};
  }
  if (move.kind === 'remark' && phase !== 'mark') return {...state,phase:'mark',angle:0,hint:false};
  if (phase === 'mark') {
    if (move.kind === 'hint') return {...state,hint:!state.hint};
    if (move.kind === 'set' && validMark(move.value) && move.value !== mark) return {...state,mark:move.value};
    if (move.kind === 'lock') return {...state,phase:'bend',hint:false};
  } else if (phase === 'bend' || !square) {
    if (move.kind === 'set' && validAngle(move.value) && move.value !== angle)
      return {...state,phase:'bend',angle:move.value};
    if (move.kind === 'check' && phase === 'bend') return {...state,phase:'fit'};
  }
  return state;
}

export function restoreBend(seed:number, initial?:string):BendState {
  const fresh = empty(seed);
  if (!initial || initial.length > 512) return fresh;
  try {
    const {seed:key,done,mark,angle,phase,hint} = JSON.parse(initial);
    if (key !== seed || !Array.isArray(done) || done.length > 2 || !validMark(mark) ||
        !validAngle(angle) || typeof hint !== 'boolean' || !['mark','bend','fit'].includes(phase) ||
        (phase === 'mark' ? angle !== 0 : hint)) return fresh;
    const orders = bendOrders(seed);
    if (!done.every((m,i) => validMark(m) && m + orders[i].takeUp === orders[i].target)) return fresh;
    return {seed,done,mark,angle,phase,hint};
  } catch { return fresh; }
}

// In this centerline model, L = straight tail + swept arc.
// Calibrate L so the 90° height is exactly the marked length plus the shoe stamp.
export const radius = 3;
export function bendShape(length:number, angle:number) {
  const a = angle * Math.PI / 180;
  const stock = length + radius * (Math.PI / 2 - 1);
  const tail = stock - radius * a;
  const arcX = radius * Math.sin(a), arcY = radius * (1 - Math.cos(a));
  return {arcX, arcY, endX:arcX + tail*Math.cos(a), endY:arcY + tail*Math.sin(a), stock};
}
