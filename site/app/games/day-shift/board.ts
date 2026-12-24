/** The skateboard, in meters, measured from the ground up. Everything that touches it reads these:
 * the drawing, the feet, the hands, and the way it sits on a rail. */
export const board={
 /** Middle to tip, middle to side, and middle to a truck. */
 half:.45,wide:.125,truck:.25,
 /** Heights with all four wheels down: grip tape, underside, axles. */
 top:.124,under:.102,axle:.046,
 /** Where the nose and the tail start to turn up. */
 kick:.30
};
/** How far the nose or the tail has turned up, this far from the middle. */
export const curl=(z:number)=>{const a=Math.abs(z);return a>board.kick-.01?(a-board.kick+.01)*.36+Math.max(0,a-board.kick-.05)**2*1.1:0;};
