## 1. Launch module and types

- [x] 1.1 Extend `EditorType` in `types/board.ts` to include `"finder" | "terminal"`
- [x] 1.2 Update `normalizeEditor`, `isAppSettings`, import validation, and `schemaVersion` to `3` with v2→v3 migration
- [x] 1.3 Add `buildLaunchUrl()` / extend `buildEditorUrl()` in `launch.ts` with static registry for all four targets (cursor, vscode, finder, terminal)
- [x] 1.4 Update `editorLabel()` and launch toast messages for Finder and Terminal

## 2. URL handler (macOS)

- [x] 2.1 Create `tools/dock-terminal-handler/` registering `dock-terminal://` and `dock-finder://` schemes
- [x] 2.2 Implement handler logic: Terminal via `open -a Terminal file://{path}`, Finder via `open -a Finder {path}`
- [x] 2.3 Add README section documenting one-time install
- [x] 2.4 Rewrite handler as Swift binary (`handler.swift`) replacing AppleScript applet
- [x] 2.5 Add `npm run build:handler` (swiftc compile + codesign) and `npm run install:handler` (fresh install + lsregister)
- [x] 2.6 Gitignore `tools/*.app` build output; do not commit compiled handler bundle

## 3. UI updates

- [x] 3.1 Add Finder and Terminal options to `CardFormModal` editor select
- [x] 3.2 Add Finder and Terminal options to `SettingsPanel` default editor select

## 4. Tests

- [x] 4.1 Add `launch.test.ts` cases for Finder (`dock-finder:///…`) and Terminal (`dock-terminal:///…`) URL builders
- [x] 4.2 Add `board.test.ts` cases for v2→v3 migration and finder/terminal validation
- [x] 4.3 Update `storage.test.ts` for schema version 3

## 5. Dev validation (optional)

- [x] 5.1 Add `npm run verify:schemes` script that greps `lsregister -dump` for `cursor:`, `vscode:`, `dock-finder:`, and `dock-terminal:` bindings as a dev-time sanity check
