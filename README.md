# Dock

Personal developer dashboard — a launch board for local projects. Add project shortcuts with credentials per environment and open editors with one click.

## Prerequisites

- Node.js 20+
- macOS with [Cursor](https://cursor.com) and/or [VS Code](https://code.visualstudio.com) installed (URL scheme handlers registered)
- **For Finder and Terminal launch:** install the bundled URL handler app (see below)

## Setup

```bash
npm install
npm run build
npm run serve
```

Open http://localhost:5173. The board persists to `data/board.json` in the project directory.

Or run without the server (`npm run dev`, http://localhost:5174) — the board then lives in browser `localStorage` only, which is lost when site data is cleared.

### URL handler (one-time, Finder + Terminal)

Browsers block direct `file://` navigation, so Finder and Terminal cards use custom URL schemes (`dock-finder://`, `dock-terminal://`) handled by a small macOS app. Install it once:

```bash
npm run install:handler
```

This copies a fresh handler into `~/Applications/DockTerminalHandler.app` and registers both `dock-finder://` and `dock-terminal://`. Re-run after updating the repo handler (e.g. after `npm run build:handler`).

If schemes still fail after install, open the handler once:

```bash
open ~/Applications/DockTerminalHandler.app
```

After install, verify registered schemes:

```bash
npm run verify:schemes
```

You should see lines containing `cursor:`, `vscode:`, `dock-finder:`, and `dock-terminal:`. If Finder or Terminal still fail, rebuild and reinstall the handler (the native Swift binary must match source):

```bash
npm run build:handler && npm run install:handler
```

## Usage

1. Add project cards with name, absolute path, and launch target (Cursor, VS Code, Finder, or Terminal).
2. Click the folder button next to **Path** to pick a directory (Chrome/Edge; falls back to asking for the parent folder once).
3. Add multiple **Credentials** per project, each tagged with an environment attribute (测试环境 / 生产环境 / 预发布环境, or a custom name).
4. Click a card to open the project via URL scheme; card metadata is always visible.
5. Drag cards to reorder the grid.
6. Use **Settings** to export/import board JSON or set a default launch target.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start web app in development (localStorage only) |
| `npm run build` | Build web app for production |
| `npm run serve` | Serve the build and persist to `data/board.json` |
| `npm run serve:dev` | Serve the API while proxying the UI to Vite |
| `npm run start` | Preview production build |
| `npm run build:handler` | Sync handler source into `tools/dock-terminal-handler.app` |
| `npm run install:handler` | Install handler to `~/Applications` and register URL schemes |
| `npm run verify:schemes` | Check that Cursor, VS Code, and Dock handler schemes are registered |

## Data

Two backends, used in this order:

1. **File** — `data/board.json`, written by `npm run serve`. Survives browser cache clears. Every write keeps a timestamped copy in `data/backups/` (last 20) — those rolling backups are the only automatic safety net, since `data/` is gitignored (see the note below).
2. **localStorage** — `dock:v1:board`, used when the server is not running. Convenient but lost when site data is cleared.

On first run with the server, any existing localStorage board is copied into `data/board.json` so the two do not diverge. Schema is `schemaVersion: 5`; lanes were removed in v5 (cards flattened into one ordered list) and legacy single username/password metadata becomes one credential entry. v1–v4 data migrates automatically on load.

**注意：** `data/board.json` 含项目明文账号密码，`.gitignore` 已忽略整个 `data/`，**不要提交**。仓库里只保留 `data.example.json` 作为格式示例；装好后复制一份即可：`cp data.example.json data/board.json`。因为凭据是明文落盘的，别把 `data/` 目录同步到网盘或公开仓库。

## Architecture

```
apps/web   → React SPA (project grid, cards, URL scheme launch)
tools/     → URL handler app source (dock-finder://, dock-terminal://)
           → board-server.mjs (serves the app, persists data/board.json)
```

The browser navigates to URL schemes when you click a project card. The server is optional — without it, Dock runs entirely on localStorage.

## Limitations

- Finder and Terminal launch require one-time handler install (see Setup)
- File persistence requires `npm run serve`; a browser alone cannot write to disk silently
- Cannot detect whether the target app actually opened after click
- Folder picking requires the File System Access API (Chrome/Edge); absolute paths need `getParentHandle()` or a one-time parent folder hint
- macOS-focused; URL schemes may differ on other platforms
