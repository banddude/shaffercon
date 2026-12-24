// app/games/night-shift/view.ts
var paint = {
  steel: 4213097,
  deck: 2239052,
  edge: 1121332,
  aluminum: 7964838,
  blue: 3590911,
  hot: 16733041,
  mint: 5570529,
  gold: 16759605,
  white: 16774606,
  lamp: 16772232,
  sky: 3745886,
  sun: 16767164,
  hemi: 15330303,
  under: 11900626,
  seam: 2963027,
  tile: 3687262,
  paint: 6911384,
  violet: 7627450
};
var ink = (n) => "rgb(" + [n >> 16, n >> 8 & 255, n & 255].join(",") + ")";

export {
  paint,
  ink
};
