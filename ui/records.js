function exportRecords(logs, format) {
  if (format === "json")
    return JSON.stringify(
      { schema: 1, exportedAt: new Date().toISOString(), records: logs },
      null,
      2,
    );
  const field = (value) => {
    let s = String(value ?? "");
    if (typeof value === "string" && /^[\s\uFEFF]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const rows = [
    [
      "标题",
      "分类",
      "开始时间 UTC",
      "结束时间 UTC",
      "计时模式",
      "专注秒数",
      "番茄休息秒数",
      "计入统计秒数",
      "状态",
      "感想",
    ],
  ];
  for (const r of logs)
    rows.push([
      r.title,
      r.cat,
      new Date(r.start).toISOString(),
      new Date(r.end).toISOString(),
      ["正计时", "倒计时", "番茄钟"][r.mode],
      r.workSec,
      r.restSec,
      r.failed ? 0 : r.workSec + r.restSec,
      r.failed ? "未成功" : "成功",
      r.out,
    ]);
  return "\uFEFF" + rows.map((row) => row.map(field).join(",")).join("\r\n");
}
function remainingRecords(logs, ids) {
  const selected = new Set(ids);
  return logs.filter((r) => !selected.has(r.start));
}
if (typeof module !== "undefined")
  module.exports = { exportRecords, remainingRecords };
