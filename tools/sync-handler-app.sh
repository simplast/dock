#!/usr/bin/env bash
# Compile handler AppleScript/Swift and sync Info.plist into the installable .app bundle.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/tools/dock-terminal-handler"
APP="$ROOT/tools/dock-terminal-handler.app"
PLIST="$SRC/Contents/Info.plist"
SWIFT="$SRC/handler.swift"
TMP="$ROOT/tools/.dock-terminal-handler-build.app"

rm -rf "$TMP"
mkdir -p "$TMP/Contents/MacOS" "$TMP/Contents/Resources"

swiftc -O -o "$TMP/Contents/MacOS/applet" "$SWIFT" -framework AppKit -framework Foundation
cp "$PLIST" "$TMP/Contents/Info.plist"
cp "$SRC/Contents/PkgInfo" "$TMP/Contents/PkgInfo" 2>/dev/null || printf 'APPL????' > "$TMP/Contents/PkgInfo"
codesign -s - --force --identifier dev.dock.terminal-handler "$TMP" >/dev/null

rm -rf "$APP"
mv "$TMP" "$APP"
echo "Built handler -> dock-terminal-handler.app"
