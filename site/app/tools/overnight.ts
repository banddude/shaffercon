// Consumption is energy at the wall per 100 miles, including charging losses.
export function overnight(miles: number, hours: number, rate: number, limit: number, voltage: number) {
  if (![miles,hours,rate,limit,voltage].every(Number.isFinite) || miles <= 0 || hours <= 0 ||
      hours > 24 || rate <= 0 || limit <= 0 || ![208,240].includes(voltage)) return null;
  const kwh = miles * rate / 100;
  const options = [12, 16, 24, 32, 40, 48].map(amps => {
    const volts = amps === 12 ? 120 : voltage;
    const nominal = (volts * amps) / 1000;
    const kw = Math.min(limit, nominal);
    const time = kwh / kw;
    return { amps, volts, kw, time, capped: kw < nominal, fits: time <= hours + 1e-10 };
  });
  return { kwh, required: kwh / hours, options, first: options.find(r => r.fits) };
}
