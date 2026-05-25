## Why

Dock shortcut cards currently only support opening projects in Cursor or VS Code. Users also need quick access to the project folder in Finder and a shell at the project directory in Terminal.app — the same actions the old launch bridge provided, but without bringing the bridge back.

## What Changes

- Extend the card `editor` field (launch target) to include `finder` and `terminal` alongside `cursor` and `vscode`
- Add URL-based launch paths for Finder and Terminal via registered custom URL schemes (`dock-finder://`, `dock-terminal://` — see design)
- Update card form, settings default editor select, launch module, labels, and validation to support all four targets
- Bump persisted board schema to version 3 with backward-compatible migration from v2
- Add tests for new launch URL builders and schema normalization

## Capabilities

### New Capabilities

_(none — extending existing launch and shortcut behavior)_

### Modified Capabilities

- `editor-url-launch`: Add Finder and Terminal launch requirements alongside Cursor and VS Code
- `project-shortcuts`: Allow `finder` and `terminal` as card editor options and launch targets
- `local-persistence`: Bump schema version to 3; migrate v2 boards that only use `cursor`/`vscode` unchanged

## Impact

- `apps/web/src/types/board.ts` — extend `EditorType`, validation, migration
- `apps/web/src/lib/launch.ts` — new URL builders for Finder and Terminal
- `apps/web/src/components/CardFormModal.tsx`, `SettingsPanel.tsx` — new select options
- `apps/web/src/lib/launch.test.ts`, `board.test.ts`, `storage.test.ts` — new cases
- `tools/dock-terminal-handler/` — Swift URL handler source, built via `npm run build:handler`, installed via `npm run install:handler` (see design)
- `openspec/specs/editor-url-launch`, `project-shortcuts`, `local-persistence` — requirement updates on archive
