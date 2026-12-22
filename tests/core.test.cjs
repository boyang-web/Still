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
const { exportRecords, remainingRecords } = require("../ui/records.js");
test("export preserves notes and includes unsuccessful sessions with zero counted time", () => {
  const rows = [
    {
      title: "=1+1",
      start: 1000,
      end: 6000,
      workSec: 4,
      restSec: 1,
      failed: true,
      mode: 2,
      cat: "阅读",
      out: '第一行, "摘录"\n第二行',
    },
  ];
  assert.deepEqual(JSON.parse(exportRecords(rows, "json")).records, rows);
  const csv = exportRecords(rows, "csv");
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.ok(
    csv.includes("'=1+1") &&
      csv.includes('""摘录""') &&
      csv.includes('"0","未成功"'),
  );
});
test("only confirmed IDs are removed, including during a concurrent save", () => {
  const rows = [{ start: 3 }, { start: 2 }, { start: 1 }];
  assert.deepEqual(remainingRecords(rows, [2]), [rows[0], rows[2]]);
  assert.deepEqual(remainingRecords(rows, [1, 2]), [rows[0]]);
  assert.equal(rows.length, 3);
});
