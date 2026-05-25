#!/usr/bin/env bash
# Install (or reinstall) the Dock URL handler into ~/Applications.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/tools/dock-terminal-handler.app"
DEST="$HOME/Applications/DockTerminalHandler.app"
LSREGISTER="/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister"

if [[ ! -d "$SRC" ]]; then
  echo "Missing handler bundle at $SRC — run npm run build:handler first." >&2
  exit 1
fi

rm -rf "$DEST"
cp -R "$SRC" "$DEST"
codesign -s - --force --deep --identifier dev.dock.terminal-handler "$DEST" >/dev/null
"$LSREGISTER" -f "$DEST"
# Avoid Launch Services routing to stale copies (repo bundle, Trash).
"$LSREGISTER" -u "$SRC" 2>/dev/null || true
for stale in "$HOME/.Trash/DockTerminalHandler.app" "$HOME/.Trash/dock-terminal-handler.app"; do
  if [[ -d "$stale" ]]; then
    "$LSREGISTER" -u "$stale" 2>/dev/null || true
  fi
done
echo "Installed DockTerminalHandler.app -> $DEST"
