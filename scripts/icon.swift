import Cocoa

let svg = try String(contentsOfFile: "ui/fonts/feather.svg", encoding: .utf8).replacingOccurrences(
  of: "currentColor", with: "#fff3e0")
let feather = NSImage(data: Data(svg.utf8))!
for dim in [16, 32, 48, 64, 128, 256, 512, 1024] {
  let n = CGFloat(dim)
  let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: dim, pixelsHigh: dim, bitsPerSample: 8, samplesPerPixel: 4,
    hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  let path = NSBezierPath()
  path.move(to: NSPoint(x: 0.15 * n, y: 0.96 * n))
  for (x, y) in [(0.85, 0.96), (0.85, 0.04), (0.50, 0.20), (0.15, 0.04)] {
    path.line(to: NSPoint(x: x * n, y: y * n))
  }
  path.close()
  NSGradient(
    starting: NSColor(srgbRed: 0.78, green: 0.35, blue: 0.20, alpha: 1),
    ending: NSColor(srgbRed: 0.52, green: 0.16, blue: 0.10, alpha: 1))!.draw(in: path, angle: 270)
  feather.draw(in: NSRect(x: 0.215 * n, y: 0.285 * n, width: 0.57 * n, height: 0.57 * n))
  NSGraphicsContext.restoreGraphicsState()
  try rep.representation(using: .png, properties: [:])!.write(
    to: URL(fileURLWithPath: "dist/\(dim).png"))
}
