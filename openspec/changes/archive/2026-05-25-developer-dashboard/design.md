## Context

The `dock` repository is greenfield. The goal is a personal developer dashboard: a single-page app where project shortcuts live on a Kanban-style lane board and trigger local actions (open folder, launch editor).

Browsers cannot open arbitrary local paths or spawn desktop apps for security reasons. On macOS, a small localhost bridge is required to translate dashboard clicks into `open`, `cursor`, or `code` invocations. The dashboard is for a single user on their own machine — no auth, no multi-tenant hosting.

## Goals / Non-Goals

**Goals:**

- Fast, visually clear lane board for daily project navigation
- One-click launch of a project folder and/or preferred editor from a card
- Drag-and-drop organization of lanes and cards with persisted layout
- Local-first data: no backend database, works offline after first load
- macOS launch bridge with a simple, inspectable HTTP API on localhost
- Pleasant developer aesthetic: dark mode default, compact cards, keyboard-friendly add/edit

**Non-Goals:**

- Cloud sync, accounts, or collaboration
- Windows/Linux support in v1 (bridge API should be extensible later)
- Git status, CI badges, or live project metadata (future enhancement)
- Replacing full project management (issues, sprints, assignments)
- Native menu-bar app or Electron wrapper in v1 (browser + local bridge is sufficient)

## Decisions

### 1. Frontend stack: React + Vite + TypeScript

**Choice:** React 19, Vite, TypeScript, Tailwind CSS.

**Rationale:** Fast dev loop, strong ecosystem for drag-and-drop and forms, aligns with common developer tooling familiarity.

**Alternatives considered:**
- Svelte — lighter bundle, but fewer DnD examples for lane boards
- Plain HTML — too much bespoke state/DnD code for v1 timeline

### 2. Drag-and-drop: `@dnd-kit/core`

**Choice:** `@dnd-kit/core` + `@dnd-kit/sortable` for lane and card reordering.

**Rationale:** Accessible, composable, works well with React; supports cross-lane moves.

**Alternatives considered:**
- `react-beautiful-dnd` — maintenance mode
- Native HTML5 DnD — poor cross-browser UX and accessibility

### 3. Persistence: localStorage + JSON schema versioning

**Choice:** Serialize board state to `localStorage` under a versioned key (e.g., `dock:v1:board`). Include `schemaVersion` in the payload for future migrations.

**Rationale:** Zero infrastructure, instant load, sufficient for personal use. Export/import as downloadable JSON covers backup and machine migration.

**Alternatives considered:**
- IndexedDB — overkill for small JSON documents in v1
- File-based config edited by hand — poor UX for drag-and-drop state

### 4. Launch bridge: Node.js HTTP server on fixed localhost port

**Choice:** Small Express (or native `http`) server in `bridge/` listening on `127.0.0.1:9473` (configurable). Endpoints:

- `POST /launch/folder` — `{ "path": "/Users/..." }` → runs `open "<path>"`
- `POST /launch/editor` — `{ "path": "...", "editor": "cursor" | "vscode" | "custom", "command"?: "..." }`
- `GET /health` — liveness check for UI status indicator

CORS restricted to dashboard origin(s). No auth token in v1; bind to localhost only.

**Rationale:** Simple to debug with curl, easy to extend, works from any browser tab pointed at the SPA.

**Alternatives considered:**
- Custom URL schemes only (`cursor://`) — inconsistent across editors, no folder-only open
- Tauri/Electron shell — heavier build and distribution for a personal tool
- Browser extension — extra install friction

### 5. Editor launch mapping (macOS)

| Editor key | Command |
|------------|---------|
| `cursor`   | `cursor "<path>"` |
| `vscode`   | `code "<path>"` |
| `custom`   | user-provided shell command with `{path}` placeholder |

Folder-only open uses `open "<path>"` (reveals in Finder).

Validate paths exist before executing; return 400 with message if missing.

### 6. App layout and routing

**Choice:** Single route (`/`) — true SPA. Modal or slide-over for add/edit shortcut. Header shows bridge connection status and settings (export/import, default editor).

**Rationale:** Matches "personal home screen" mental model; no navigation complexity.

### 7. Data model (v1)

```ts
type BoardState = {
  schemaVersion: 1;
  lanes: Lane[];
  cards: ProjectCard[];
};

type Lane = {
  id: string;
  title: string;
  order: number;
};

type ProjectCard = {
  id: string;
  laneId: string;
  order: number;
  name: string;
  path: string;           // absolute filesystem path
  editor: "cursor" | "vscode" | "custom" | "none";
  customCommand?: string;
  color?: string;           // optional accent for card
  openMode: "editor" | "folder" | "both"; // primary click behavior
};
```

Default seed on first load: one lane ("Active") and empty cards array.

### 8. Monorepo layout

```
dock/
  apps/
    web/          # Vite SPA
  bridge/         # Node launch server
  package.json    # npm workspaces root
```

Root scripts: `dev` (concurrent web + bridge), `build`, `start`.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Bridge not running → clicks fail silently | UI shows bridge status; disable launch buttons when offline; clear error toast on failed request |
| Invalid or moved project paths | Validate on save and on launch; surface path errors in card UI |
| localStorage cleared by browser | Export/import JSON in settings; document backup habit |
| localhost port conflict | Configurable port via env; health check on startup |
| Security: bridge executes shell commands | Bind to 127.0.0.1 only; no remote access; custom commands require explicit user entry |
| Drag-and-drop state bugs | Persist on every drop; optimistic UI with debounced write |

## Migration Plan

Greenfield — no migration from existing systems.

**Deploy locally:**
1. `npm install` at repo root
2. `npm run dev` — starts web (e.g., `:5173`) and bridge (`:9473`)
3. Open dashboard in browser; pin tab or set as browser homepage optional

**Rollback:** Stop processes; board state remains in localStorage until cleared.

## Open Questions

- Should primary card click open editor, folder, or both by default? **Proposal:** default `editor`, configurable per card.
- Icon picker vs color-only cards in v1? **Proposal:** color accent only in v1; defer icons.
- Auto-detect installed editors on bridge startup? **Nice-to-have post-v1.**
