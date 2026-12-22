const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  ipcMain,
  screen,
  dialog,
} = require("electron");
const path = require("node:path"),
  fs = require("node:fs"),
  os = require("node:os");
const smoke = process.argv.includes("--smoke-test");
function trace(message) {
  if (smoke)
    fs.appendFileSync(
      path.join(os.tmpdir(), "still-test.log"),
      String(message) + "\n",
    );
}
trace("launch");
const quiet = process.argv.includes("--still-login");
if (smoke)
  app.setPath(
    "userData",
    fs.mkdtempSync(path.join(os.tmpdir(), "still-check-")),
  );
if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}
app.setAppUserModelId("com.boyangweb.still");
const icon = path.join(__dirname, "../assets/Still.ico");
const webPreferences = {
  sandbox: true,
  contextIsolation: true,
  nodeIntegration: false,
  backgroundThrottling: false,
  preload: path.join(__dirname, "preload.cjs"),
  additionalArguments: quiet ? ["--still-login"] : [],
};
let journalReady;
let panel,
  stats,
  tray,
  quitting = false,
  started = false,
  center,
  anchor,
  edgeTimer;
const position = path.join(app.getPath("userData"), "position.json");
function create(options) {
  const win = new BrowserWindow({
    icon,
    webPreferences,
    show: false,
    autoHideMenuBar: true,
    ...options,
  });
  if (smoke) {
    win.webContents.on("preload-error", (_event, _path, e) => trace(e.stack));
    win.webContents.on("console-message", (_event, details) =>
      trace(details.message),
    );
  }
  win.setMenu(null);
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event) => event.preventDefault());
  return win;
}
function call(win, script) {
  return win.webContents.executeJavaScript(script);
}
async function refresh() {
  const target = stats;
  if (!target || !journalReady) return;
  await journalReady;
  if (target !== stats) return;
  const data = await call(panel, "JSON.stringify({logs:db.logs,font:db.font})");
  if (stats === target) await call(target, "receive(" + data + ")");
}
async function journal() {
  if (!stats) {
    stats = create({
      width: 940,
      height: 790,
      minWidth: 580,
      minHeight: 450,
      title: "Still. 统计与记录",
    });
    stats.on("closed", () => {
      stats = null;
      journalReady = null;
    });
    journalReady = stats.loadFile(path.join(__dirname, "../ui/stats.html"));
  }
  if (stats) {
    await refresh();
    stats?.show();
  }
}
function show(script = "reveal()") {
  panel.show();
  call(panel, script);
}
function layout(w, h) {
  const f = screen.getDisplayNearestPoint({ x: center, y: 0 }).workArea;
  const x = Math.max(
    f.x,
    Math.min(f.x + f.width - w, Math.round(center - w / 2)),
  );
  panel.setBounds({ x, y: f.y, width: w, height: h });
  if (h <= 30 && !edgeTimer) {
    anchor = screen.getCursorScreenPoint();
    edgeTimer = setInterval(() => {
      if (!panel.isVisible()) return;
      const p = screen.getCursorScreenPoint(),
        b = panel.getBounds();
      if (
        p.x < b.x ||
        p.x >= b.x + b.width ||
        p.y < b.y ||
        p.y >= b.y + b.height
      ) {
        anchor = null;
        return;
      }
      if (!anchor || anchor.x !== p.x || anchor.y !== p.y)
        call(panel, "reveal()");
    }, 50);
  } else if (h > 30 && edgeTimer) {
    clearInterval(edgeTimer);
    edgeTimer = null;
  }
}
function login(value) {
  let enabled = false,
    note = "";
  try {
    const args = ["--still-login"];
    if (value !== undefined)
      app.setLoginItemSettings({ openAtLogin: Boolean(value), args });
    enabled = app.getLoginItemSettings({ args }).openAtLogin;
    if (value !== undefined && enabled !== Boolean(value))
      note = "请检查 Windows 启动应用设置。";
  } catch {
    note = "无法读取或更改启动项，请检查 Windows 设置。";
  }
  call(panel, "loginState(" + enabled + "," + JSON.stringify(note) + ")");
}
ipcMain.on("panel", (event, args) => {
  if (
    event.sender !== panel.webContents ||
    !Array.isArray(args) ||
    !args.every(Number.isFinite)
  )
    return;
  const [w, h, pin, focus] = args;
  if (w === -7) return login(h);
  if (w === -4) return void journal();
  if (w === -5) return void refresh();
  if (w === -1) return panel.hide();
  if (w <= 0 || !h) return;
  layout(w, h);
  panel.setAlwaysOnTop(Boolean(pin));
  if (!started) {
    started = true;
    if (quiet) panel.showInactive();
    else panel.show();
  } else if (focus && !panel.isVisible()) panel.show();
});
ipcMain.on("status", async (event, data) => {
  if (event.sender !== stats?.webContents) return;
  if (["csv", "json"].includes(data.format) && typeof data.text === "string") {
    const target = stats;
    const result = await dialog.showSaveDialog(target, {
      defaultPath: "Still." + data.format,
      filters: [{ name: data.format.toUpperCase(), extensions: [data.format] }],
    });
    if (result.canceled) return;
    try {
      await fs.promises.writeFile(result.filePath, data.text, "utf8");
      if (!target.isDestroyed()) await call(target, "exportResult('导出完成')");
    } catch {
      if (!target.isDestroyed())
        await call(target, "exportResult('写入失败，请选择其他位置。')");
    }
    return;
  }
  if (Array.isArray(data.remove) && data.remove.every(Number.isFinite)) {
    await call(panel, "deleteSaved(" + JSON.stringify(data.remove) + ")");
    await refresh();
    return;
  }
  if (
    event.sender !== stats?.webContents ||
    !Number.isFinite(data.start) ||
    typeof data.failed !== "boolean"
  )
    return;
  await call(panel, "setFailed(" + data.start + "," + data.failed + ")");
  await refresh();
});
async function check() {
  const first = await call(
    panel,
    `(()=>{db.title='测试';start();a.since-=2000;a.start-=2000;pause();pause();finish();a.out='一行';commit();settings();return db.logs.length===1&&document.body.innerText.includes('eeen正在专注')})()`,
  );
  trace("panel=" + first + " visible=" + panel.isVisible());
  await journal();
  const second = await call(
    stats,
    `(()=>{period=2;reset();document.querySelector('.today').click();return {period,count:subset.length,rows:logs.length,rendered:document.querySelectorAll('article').length}})()`,
  );
  trace("journal=" + JSON.stringify(second));
  if (
    !first ||
    second.period !== 0 ||
    second.count !== 1 ||
    second.rendered !== 1 ||
    !panel.isVisible()
  )
    throw Error("Smoke test failed");
  app.exit(0);
}
app.on("second-instance", () => {
  if (panel) show();
});
app.on("before-quit", () => {
  quitting = true;
});
app
  .whenReady()
  .then(async () => {
    const area = screen.getPrimaryDisplay().workArea;
    center = area.x + area.width - 240;
    try {
      const v = JSON.parse(fs.readFileSync(position, "utf8"));
      if (Number.isInteger(v.center)) center = v.center;
    } catch {}
    panel = create({
      width: 354,
      height: 360,
      frame: false,
      transparent: true,
      resizable: false,
      skipTaskbar: true,
      hasShadow: false,
    });
    panel.on("will-move", (event, bounds) => {
      event.preventDefault();
      center = Math.round(bounds.x + bounds.width / 2);
      layout(bounds.width, bounds.height);
      fs.writeFileSync(position, JSON.stringify({ center }));
    });
    panel.on("close", (e) => {
      if (!quitting) {
        e.preventDefault();
        panel.hide();
      }
    });
    tray = new Tray(icon);
    tray.setToolTip("Still.");
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: "显示书签", click: () => show() },
        { label: "统计与记录", click: () => journal() },
        { label: "偏好设置", click: () => show("settings()") },
        { type: "separator" },
        { label: "退出 Still.", click: () => app.quit() },
      ]),
    );
    tray.on("click", () => show());
    await panel.loadFile(path.join(__dirname, "../ui/demo.html"));
    if (smoke) await check();
  })
  .catch((e) => {
    if (!smoke) dialog.showErrorBox("Still.", e.message);
    trace(e.stack || e);
    console.error(e);
    app.exit(1);
  });
