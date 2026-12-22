import Cocoa
import ServiceManagement
import WebKit

class Panel: NSPanel {
  override var canBecomeKey: Bool { true }
  var headerHeight: CGFloat = 0
  var controls: [ClosedRange<CGFloat>] = []
  var grab: CGFloat?
  func releaseBar() {
    guard grab != nil else { return }
    grab = nil
    (contentView as? WKWebView)?.evaluateJavaScript("setDragging(false)")
  }
  override func resignKey() {
    releaseBar()
    super.resignKey()
  }
  override func sendEvent(_ event: NSEvent) {
    let point = event.locationInWindow
    switch event.type {
    case .leftMouseDown:
      releaseBar()
      if !NSApp.isActive { NSApp.activate(ignoringOtherApps: true) }
      makeKey()
      if frame.height - point.y < headerHeight
        && !controls.contains(where: { $0.contains(point.x) })
      {
        grab = point.x
        (contentView as? WKWebView)?.evaluateJavaScript("setDragging(true)")
        return
      }
    case .leftMouseDragged:
      if let grab, let f = screen?.visibleFrame {
        let x = max(f.minX, min(f.maxX - frame.width, frame.minX + point.x - grab))
        setFrameOrigin(NSPoint(x: x, y: f.maxY - frame.height))
        UserDefaults.standard.set(frame.midX, forKey: "center")
        return
      }
    case .leftMouseUp:
      if grab != nil {
        releaseBar()
        return
      }
    default: break
    }
    super.sendEvent(event)
  }
}
class App: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
  var quiet = false
  func loginItem(_ request: Double?) {
    let service = SMAppService.mainApp
    var note = ""
    do {
      if request == 1 && service.status != .enabled { try service.register() }
      if request == 0 && service.status != .notRegistered { try service.unregister() }
    } catch { note = "未能更改登录项，请确认应用已移至「应用程序」，再检查系统设置。" }
    if service.status == .requiresApproval { note = "请在系统设置的「登录项」中允许 Still。" }
    web.callAsyncJavaScript(
      "loginState(enabled,note)", arguments: ["enabled": service.status == .enabled, "note": note],
      in: nil, in: .page, completionHandler: nil)
  }
  var book: NSWindow?
  var stats: WKWebView?
  let panel = Panel(
    contentRect: NSRect(x: 0, y: 0, width: 350, height: 400), styleMask: [.borderless],
    backing: .buffered, defer: false)
  let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
  var web: WKWebView!
  var edgeAnchor: NSPoint?
  var edgeCheck: Timer?
  func trackEdge(_ enabled: Bool) {
    if !enabled {
      edgeCheck?.invalidate()
      edgeCheck = nil
      return
    }
    guard edgeCheck == nil else { return }
    let timer = Timer(timeInterval: 0.05, repeats: true) { [weak self] _ in self?.hoverEdge() }
    timer.tolerance = 0.008
    RunLoop.main.add(timer, forMode: .common)
    edgeCheck = timer
  }
  // Track only this panel, including while another app owns the keyboard.
  @objc func mouseEntered(with event: NSEvent) { hoverEdge() }
  @objc func mouseMoved(with event: NSEvent) { hoverEdge() }
  @objc func mouseExited(with event: NSEvent) { edgeAnchor = nil }
  func hoverEdge() {
    guard panel.isVisible, panel.frame.height <= 30 else { return }
    guard panel.frame.contains(NSEvent.mouseLocation) else {
      edgeAnchor = nil
      return
    }
    guard panel.occlusionState.contains(.visible) else { return }
    if let anchor = edgeAnchor, anchor == NSEvent.mouseLocation { return }
    web.evaluateJavaScript("reveal()")
  }
  func applicationDidFinishLaunching(_ notification: Notification) {
    let cfg = WKWebViewConfiguration()
    quiet = SMAppService.mainApp.status == .enabled
    if quiet {
      cfg.userContentController.addUserScript(
        WKUserScript(
          source: "window.quietLaunch=true", injectionTime: .atDocumentStart, forMainFrameOnly: true
        ))
    }
    cfg.userContentController.add(self, name: "still")
    web = WKWebView(frame: panel.contentView!.bounds, configuration: cfg)
    web.setValue(false, forKey: "drawsBackground")
    panel.contentView = web
    panel.isMovable = false
    panel.isMovableByWindowBackground = false
    panel.acceptsMouseMovedEvents = true
    web.addTrackingArea(
      NSTrackingArea(
        rect: .zero, options: [.activeAlways, .mouseEnteredAndExited, .mouseMoved, .inVisibleRect],
        owner: self, userInfo: nil))
    panel.hidesOnDeactivate = false
    panel.isOpaque = false
    panel.backgroundColor = .clear
    panel.hasShadow = true
    panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
    item.button?.title = "Still."
    let menu = NSMenu()
    for (label, sel) in [
      ("显示 / 隐藏", #selector(toggle)), ("统计与记录", #selector(history)),
      ("偏好设置", #selector(preferences)), ("退出 Still.", #selector(quit)),
    ] {
      let m = menu.addItem(withTitle: label, action: sel, keyEquivalent: "")
      m.target = self
    }
    item.menu = menu
    web.loadFileURL(
      Bundle.main.url(forResource: "demo", withExtension: "html")!,
      allowingReadAccessTo: Bundle.main.resourceURL!)
  }
  @objc func toggle() {
    if panel.isVisible && panel.frame.height > 30 {
      panel.orderOut(nil)
    } else {
      show()
      web.evaluateJavaScript("reveal()")
    }
  }
  @objc func history() {
    if book == nil {
      let f = (panel.screen ?? NSScreen.main!).visibleFrame
      let win = NSWindow(
        contentRect: NSRect(
          x: 0, y: 0, width: min(940, f.width - 50), height: min(740, f.height - 75)),
        styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered,
        defer: false)
      win.title = "Still.　统计与记录"
      win.minSize = NSSize(width: 580, height: 440)
      win.isReleasedWhenClosed = false
      win.center()
      let config = WKWebViewConfiguration()
      config.userContentController.add(self, name: "status")
      let view = WKWebView(frame: win.contentView!.bounds, configuration: config)
      view.navigationDelegate = self
      win.contentView = view
      stats = view
      book = win
      let root = Bundle.main.resourceURL!
      view.loadFileURL(root.appendingPathComponent("stats.html"), allowingReadAccessTo: root)
    }
    NSApp.activate(ignoringOtherApps: true)
    book?.deminiaturize(nil)
    book?.makeKeyAndOrderFront(nil)
    refresh()
  }
  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { refresh() }
  func refresh() {
    guard let stats = stats, book?.isVisible == true, !stats.isLoading else { return }
    web.evaluateJavaScript("JSON.stringify({logs:db.logs,font:db.font})") { result, _ in
      if let json = result as? String {
        stats.callAsyncJavaScript(
          "receive(JSON.parse(payload))", arguments: ["payload": json], in: nil, in: .page,
          completionHandler: nil)
      }
    }
  }
  @objc func preferences() {
    show()
    web.evaluateJavaScript("settings()")
  }
  @objc func quit() { NSApp.terminate(nil) }
  func show() {
    NSApp.activate(ignoringOtherApps: true)
    panel.makeKeyAndOrderFront(nil)
    panel.makeFirstResponder(web)
  }
  func userContentController(
    _ controller: WKUserContentController, didReceive message: WKScriptMessage
  ) {
    if message.name == "status" {
      guard message.webView === stats, message.frameInfo.isMainFrame,
        let values = message.body as? [String: Any]
      else { return }
      if let format = values["format"] as? String, ["csv", "json"].contains(format),
        let text = values["text"] as? String, let book = book
      {
        let picker = NSSavePanel()
        picker.nameFieldStringValue = "Still." + format
        picker.beginSheetModal(for: book) { result in
          guard result == .OK, let url = picker.url else { return }
          do {
            try text.write(to: url, atomically: true, encoding: .utf8)
            self.stats?.evaluateJavaScript("exportResult('导出完成')")
          } catch { self.stats?.evaluateJavaScript("exportResult('写入失败，请选择其他位置。')") }
        }
        return
      }
      if let ids = values["remove"] as? [Double] {
        web.callAsyncJavaScript("deleteSaved(ids)", arguments: ["ids": ids], in: nil, in: .page) {
          _ in self.refresh()
        }
        return
      }
      guard let start = values["start"] as? Double,
        let failed = values["failed"] as? Bool
      else { return }
      web.callAsyncJavaScript(
        "setFailed(start,failed)", arguments: ["start": start, "failed": failed], in: nil, in: .page
      ) { _ in self.refresh() }
      return
    }
    guard let a = message.body as? [Double], let screen = panel.screen ?? NSScreen.main else {
      return
    }
    let f = screen.visibleFrame
    let def = UserDefaults.standard
    if a[0] == -7 {
      loginItem(a.count > 1 ? a[1] : nil)
      return
    }
    if a[0] == -6 {
      panel.invalidateShadow()
      return
    }
    if a[0] == -4 {
      history()
      return
    }
    if a[0] == -5 {
      refresh()
      return
    }
    if a[0] == -1 {
      trackEdge(false)
      panel.orderOut(nil)
      return
    }
    if a[0] == -8 {
      panel.headerHeight = a[1]
      panel.controls = stride(from: 2, to: a.count - 1, by: 2).map {
        CGFloat(a[$0] - 2)...CGFloat(a[$0 + 1] + 2)
      }
      if a[1] == 0 { panel.releaseBar() }
      return
    }
    let w = a[0] > 0 ? a[0] : panel.frame.width
    let h = a[0] > 0 ? a[1] : panel.frame.height
    let x = def.object(forKey: "center") as? Double ?? f.maxX - 240
    if h <= 30 && panel.frame.height > 30 {
      let point = NSEvent.mouseLocation
      edgeAnchor = panel.frame.contains(point) ? point : nil
    }
    trackEdge(h <= 30)
    panel.setFrame(
      NSRect(x: max(f.minX, min(f.maxX - w, x - w / 2)), y: f.maxY - h, width: w, height: h),
      display: true)
    if a[0] > 0 {
      panel.level = a[2] > 0 ? .floating : .normal
      panel.invalidateShadow()
      if h <= 30 && panel.isKeyWindow { panel.resignKey() }
      if quiet {
        quiet = false
        panel.orderFrontRegardless()
      } else if !panel.isVisible && a[3] > 0 {
        show()
      }
    }
  }
}
let app = NSApplication.shared
let delegate = App()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()
