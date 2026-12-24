/** When it rains. Counted in hours of play on the city clock, so everybody gets their first storm around their first sunset. */
const FIRST=4.4,EVERY=29,LASTS=6.2;
const ease=(t:number)=>{const k=Math.max(0,Math.min(1,t));return k*k*(3-2*k);};
const since=(h:number)=>h<FIRST?-1:(h-FIRST)%EVERY;
/** How hard it is coming down. 0 is every other day in Los Angeles. */
export const rainAt=(h:number)=>{const t=since(h);return t<0||t>LASTS?0:ease(t/.55)*ease((LASTS-t)/.8);};
/** How wet the street is. It takes longer to dry than it took to get soaked. */
export const wetAt=(h:number)=>{const t=since(h);return t<0?0:ease(t/1.1)*ease((LASTS+3.6-t)/3.4);};
/** How much of the sky is cloud. The clouds show up first. */
export const cloudAt=(h:number)=>{const k=h<FIRST-1.4?-1:(h-FIRST+1.4)%EVERY;return k<0?0:ease(k/1.3)*ease((LASTS+2.6-k)/1.9);};
