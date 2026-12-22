function phase(s, x) {
  if (x.mode === 0) return [s, "", s];
  if (x.mode === 1)
    return [Math.abs(x.target - s), s >= x.target ? "已超时" : "倒计时", s];
  let cycle = x.work + x.rest,
    r = s % cycle;
  return [
    r < x.work ? x.work - r : cycle - r,
    r < x.work ? "专注" : "休息",
    Math.floor(s / cycle) * x.work + Math.min(r, x.work),
  ];
}
function closeSegment(a, now) {
  if (!a.since) return;
  const end = Math.max(a.since, now);
  a.segments?.push([a.since, end]);
  a.ms += end - a.since;
  a.since = 0;
}
function amount(r) {
  return r.failed ? 0 : r.workSec + r.restSec;
}

if (typeof module !== "undefined")
  module.exports = { phase, closeSegment, amount };
