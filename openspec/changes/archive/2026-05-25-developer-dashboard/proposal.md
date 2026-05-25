## Why

Developers juggle many local projects across folders and editors, but there is no lightweight home screen to see what is active, organize work by context, and jump into the right repo with one click. A personal lane-based dashboard fills that gap: a single-page app that acts as a launch pad for daily development work without relying on bookmarks, terminal aliases, or scattered IDE recent lists.

## What Changes

- Introduce a new single-page web application served locally as the developer's personal dashboard
- Add a Kanban-style lane board where lanes represent contexts (e.g., Active, Side Projects, Archive) and cards represent projects
- Allow creating, editing, reordering, and deleting project shortcut cards within and across lanes via drag-and-drop
- Support per-card actions: open project folder in Finder, open in a chosen editor (Cursor, VS Code, or custom command), and optional URL/deep-link targets
- Persist board layout, lanes, and shortcut configuration locally so the dashboard survives restarts
- Provide a minimal add/edit flow for shortcuts (name, path, editor preference, lane assignment, optional icon/color)
- Ship with a small local bridge for macOS so browser clicks can trigger folder opens and editor launches (browsers cannot do this alone)

## Capabilities

### New Capabilities

- `lane-board`: Lane columns, card placement, drag-and-drop reordering, and lane CRUD for organizing projects by context
- `project-shortcuts`: Project card CRUD with metadata (name, path, editor, color/icon) and click-to-launch behavior
- `local-persistence`: Save and restore board state (lanes, cards, order, preferences) from local storage with export/import
- `launch-bridge`: Local helper that receives launch requests from the SPA and opens folders or spawns editor processes on macOS

### Modified Capabilities

<!-- No existing specs in this repository -->

## Impact

- New frontend SPA (likely React + Vite or similar) under a new app directory in this repo
- New local launch bridge service (Node or shell-backed HTTP/WebSocket listener on localhost)
- New dependency stack: UI framework, drag-and-drop library, local storage layer
- macOS-specific launch integration (`open`, `cursor`, `code`, custom shell commands)
- No existing APIs or modules affected — greenfield addition to the `dock` repository
