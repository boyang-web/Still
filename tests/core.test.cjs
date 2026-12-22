const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const read = (name) =>
  fs.readFileSync(__dirname + "/../ui/" + name + ".html", "utf8");
const html = read("demo");
const ctx = require("../ui/timer.js");
test("countdown continues past zero", () => {
  const a = { mode: 1, target: 60 };
  assert.equal(ctx.phase(61, a)[0], 1);
  assert.equal(ctx.phase(61, a)[2], 61);
});
test("pomodoro separates breaks and counts them once", () => {
  const [left, label, work] = ctx.phase(1600, {
    mode: 2,
    work: 1500,
    rest: 300,
  });
  assert.equal(left, 200);
  assert.equal(label, "休息");
  assert.equal(work, 1500);
  assert.equal(ctx.amount({ workSec: work, restSec: 100 }), 1600);
  assert.equal(ctx.amount({ workSec: work, restSec: 100, failed: true }), 0);
});
test("manual pause excludes gaps", () => {
  ctx.a = { since: 1000, ms: 0, segments: [] };
  ctx.closeSegment(ctx.a, 2000);
  ctx.a.since = 4000;
  ctx.closeSegment(ctx.a, 6000);
  assert.equal(ctx.a.ms, 3000);
  assert.equal(ctx.a.segments.length, 2);
});
test("views parse and preferences stay independent", () => {
  for (const name of ["demo", "stats"])
    new vm.Script(read(name).split("<script>")[1].split("</script>")[0]);
  assert.ok(html.includes("eeen正在专注"));
  assert.ok(!html.includes("字体方案"));
});
