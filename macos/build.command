#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c "import json; print(json.load(open('package.json'))['version'])")
out="dist/Still-$version-macOS-Universal.dmg"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
p="$stage/image/Still.app/Contents"
mkdir -p "$p/MacOS" "$p/Resources" dist
cp -R ui/. "$p/Resources/"
cp assets/Still.icns "$p/Resources/"
cat > "$p/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>local.boyang.StillDemo</string>
<key>CFBundleExecutable</key><string>Still</string>
<key>CFBundleName</key><string>Still</string>
<key>CFBundleShortVersionString</key><string>$version</string>
<key>CFBundleVersion</key><string>$version</string>
<key>CFBundleIconFile</key><string>Still</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>LSUIElement</key><true/>
</dict></plist>
PLIST
for arch in arm64 x86_64; do
 swiftc -O -target "$arch-apple-macos13.0" macos/main.swift -o "$stage/$arch"
done
lipo -create "$stage/arm64" "$stage/x86_64" -output "$p/MacOS/Still"
codesign --force --sign - "$stage/image/Still.app"
codesign --verify --deep --strict "$stage/image/Still.app"
ln -s /Applications "$stage/image/Applications"
ditto "$stage/image/Still.app" "dist/Still.app"
hdiutil create -ov -volname Still -srcfolder "$stage/image" -format UDZO "$out"
hdiutil verify "$out"
