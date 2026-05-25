# Dock

Personal developer dashboard — a lane-based launch board for local projects. Add project shortcuts, organize them in Kanban lanes, and open editors with one click.

## Prerequisites

- Node.js 20+
- macOS with [Cursor](https://cursor.com) and/or [VS Code](https://code.visualstudio.com) installed (URL scheme handlers registered)

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Usage

1. Add lanes to group projects (e.g. Active, Side Projects).
2. Add project cards with name, absolute path, and editor (Cursor or VS Code).
3. Click a card to open the project in your editor via URL scheme (`cursor://file/...` or `vscode://file/...`).
4. Drag lanes horizontally and cards vertically or across lanes.
5. Use **Settings** to export/import board JSON or set a default editor.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start web app in development |
| `npm run build` | Build web app for production |
| `npm run start` | Preview production build |

## Data

Board state is stored in browser `localStorage` under `dock:v1:board` with `schemaVersion: 2`. v1 data is migrated automatically on load. Export regularly from Settings for backup.

## Architecture

```
apps/web   → React SPA (lane board, cards, URL scheme launch)
```

No local server required. The browser navigates to editor URL schemes when you click a project card.

## Limitations

- Cannot open Finder folders from the browser (no local helper)
- Cannot detect whether the editor actually opened after click
- macOS-focused; URL schemes may differ on other platforms
