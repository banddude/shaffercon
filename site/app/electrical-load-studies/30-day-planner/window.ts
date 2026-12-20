// Count elapsed quarter hours even when a Los Angeles clock changes mid-study.
const zone = "America/Los_Angeles";
const hour = 3_600_000;
const localHour = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "2-digit", hourCycle: "h23" });
const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: zone, month: "short", day: "numeric", year: "numeric", hour: "numeric", timeZoneName: "short",
});

export function planWindow(points: string, date: string) {
  if (!/^(?:[1-9]\d?|100)$/.test(points)) return null;
  const count = Number(points);
  const intervals = 30 * 24 * 4 * count;
  let start = "";
  let end = "";
  if (date) {
    if (!/^20\d\d-\d\d-\d\d$/.test(date)) return null;
    // 16:00 UTC is 8 or 9 am in LA, always after the clock change.
    const ref = Date.parse(date + "T16:00:00Z");
    if (!Number.isFinite(ref) || new Date(ref).toISOString().slice(0, 10) !== date) return null;
    const t = ref + (9 - Number(localHour.format(ref))) * hour;
    start = dateFormat.format(t);
    end = dateFormat.format(t + 720 * hour);
  }
  const request = `Please quote 30 days of continuous monitoring at ${count} ${count === 1 ? "point" : "simultaneous points"} in 15-minute intervals.${start ? " Preferred start: " + start + "." : ""} Please include installation, removal, peak demand by point, a PDF summary and timestamped CSV data. Please confirm availability and the report date.`;
  return { intervals, start, end, request };
}
