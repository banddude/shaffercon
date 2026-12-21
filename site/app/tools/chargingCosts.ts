// Prices below are round numbers for a worked example. Never treat these as live rates.
export const exampleDrive = {
  miles: '1000', consumption: '30', homeShare: '80', mode: 'flat',
  homeRate: '0.25', peakRate: '0.45', offPeakShare: '75', publicRate: '0.50',
  mpg: '30', gasRate: '4.50', install: '',
};

// Energy amounts are billed kWh. Use the vehicle label at the wall without adding
// charging losses again. Round only at display time so small daily costs accumulate.
export function chargingCosts(v: Record<string,string>) {
  const read = (name: string, min: number, max: number) => {
    const entry = v[name]?.trim();
    const n = entry ? Number(entry) : NaN;
    return Number.isFinite(n) && n >= min && n <= max ? n : NaN;
  };
  const miles = read('miles', 1, 50000);
  const use = read('consumption', 5, 200);
  const share = read('homeShare', 0, 100) / 100;
  const offPeak = read('homeRate', 0, 5);
  const peak = v.mode === 'tou' ? read('peakRate', 0, 5) : offPeak;
  const lowShare = v.mode === 'tou' ? read('offPeakShare', 0, 100) / 100 : 1;
  const station = read('publicRate', 0, 5);
  const mpg = read('mpg', 1, 300);
  const gasRate = read('gasRate', 0, 30);
  const install = v.install?.trim() ? read('install', 0, 1000000) : null;
  if (!['flat','tou'].includes(v.mode) ||
      ![miles,use,share,offPeak,peak,lowShare,station,mpg,gasRate,install ?? 0].every(Number.isFinite)) return null;

  const kWh = miles * use / 100;
  const homeKWh = kWh * share;
  const rate = offPeak * lowShare + peak * (1 - lowShare);
  const home = homeKWh * rate;
  const away = (kWh - homeKWh) * station;
  const mixed = home + away;
  const gas = miles / mpg * gasRate;
  const allPublic = kWh * station;
  const avoided = homeKWh * (station - rate);
  const allOffPeakChange = homeKWh * (rate - offPeak);
  // Sub-cent differences can't support a useful payback estimate.
  const payback = install === null || install === 0 || avoided < 0.005
    ? null : Math.ceil(install / avoided - 1e-9);
  return {
    kWh, homeKWh, home, away, mixed, gas, allPublic, avoided, allOffPeakChange,
    per100: mixed * 100 / miles, gasPer100: 100 * gasRate / mpg,
    parityRate: 100 * gasRate / mpg / use, install, payback,
  };
}
