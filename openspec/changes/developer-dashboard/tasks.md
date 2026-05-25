## 1. Project scaffolding

- [ ] 1.1 Initialize npm workspaces root with `apps/web` and `bridge` packages
- [ ] 1.2 Scaffold Vite + React + TypeScript app in `apps/web` with Tailwind CSS
- [ ] 1.3 Scaffold Node + TypeScript launch bridge in `bridge/`
- [ ] 1.4 Add root scripts: `dev` (concurrent web + bridge), `build`, `start`
- [ ] 1.5 Add README with local setup and usage instructions

## 2. Data model and persistence

- [ ] 2.1 Define shared TypeScript types for `BoardState`, `Lane`, and `ProjectCard`
- [ ] 2.2 Implement localStorage read/write with versioned key (`dock:v1:board`)
- [ ] 2.3 Seed default board (one "Active" lane) on first visit
- [ ] 2.4 Implement board state hook/context with auto-save on change
- [ ] 2.5 Add export-to-JSON download in settings
- [ ] 2.6 Add import-from-JSON with schema validation and confirmation dialog

## 3. Launch bridge

- [ ] 3.1 Implement Express (or native HTTP) server bound to `127.0.0.1:9473`
- [ ] 3.2 Add `GET /health` endpoint returning ready status
- [ ] 3.3 Add `POST /launch/folder` with path validation and `open "<path>"` on macOS
- [ ] 3.4 Add `POST /launch/editor` supporting `cursor`, `vscode`, and `custom` with `{path}` substitution
- [ ] 3.5 Configure CORS for dashboard dev and prod origins
- [ ] 3.6 Return structured error responses for missing paths and launch failures

## 4. Lane board UI

- [ ] 4.1 Build horizontal lane column layout with dark-mode styling
- [ ] 4.2 Integrate `@dnd-kit` for lane horizontal reordering
- [ ] 4.3 Integrate `@dnd-kit` for card reordering within lanes and cross-lane moves
- [ ] 4.4 Add lane create, rename, and delete flows (with card relocation on delete)
- [ ] 4.5 Show empty-state placeholder in lanes with no cards
- [ ] 4.6 Persist lane and card order after every drag-and-drop operation

## 5. Project shortcut cards

- [ ] 5.1 Build project card component with name and optional color accent
- [ ] 5.2 Add modal/slide-over form for create and edit (name, path, lane, editor, open mode, color)
- [ ] 5.3 Add form validation for required fields and path format
- [ ] 5.4 Implement card delete with confirmation
- [ ] 5.5 Wire primary card click to launch bridge based on open mode (`editor`, `folder`, `both`)
- [ ] 5.6 Show error toast when bridge is unreachable or launch fails

## 6. Dashboard chrome and bridge status

- [ ] 6.1 Build header with app title and settings entry point
- [ ] 6.2 Poll bridge `/health` and show connected/disconnected indicator
- [ ] 6.3 Disable launch actions when bridge is offline
- [ ] 6.4 Add settings panel for export/import and default editor preference

## 7. Polish and verification

- [ ] 7.1 Verify full flow: add lane → add card → drag reorder → reload → state restored
- [ ] 7.2 Verify launch flow: click card opens Cursor/VS Code and/or Finder on macOS
- [ ] 7.3 Verify export/import round-trip preserves board state
- [ ] 7.4 Add basic keyboard accessibility for add/edit modals and lane actions
