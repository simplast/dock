## Why

The dashboard currently requires a local Node.js bridge process alongside the web app to launch editors. For a personal tool where the primary action is opening Cursor or VS Code, this adds unnecessary operational overhead (two processes, health polling, offline states) without delivering unique value—editor launch works via browser URL schemes on macOS. Simplifying to a frontend-only launch model makes the app lighter to run and easier to maintain.

## What Changes

- **BREAKING**: Remove the `bridge/` package and all bridge-related UI (health indicator, offline disabling, HTTP launch calls)
- Replace editor launch with URL scheme navigation (`cursor://file/...`, `vscode://file/...`)
- **BREAKING**: Remove folder launch (Finder), `openMode` (`folder`, `both`), custom shell commands, and `editor: none`
- Simplify project cards to `editor: cursor | vscode` with click-to-open behavior only
- Migrate persisted board data to the simplified card schema
- Simplify root scripts to web-only (`dev`, `build`, `start` no longer start bridge)
- Update README to reflect single-process setup

## Capabilities

### New Capabilities

- `editor-url-launch`: Frontend URL scheme launch for Cursor and VS Code from project card clicks

### Modified Capabilities

- `project-shortcuts`: Card launch uses URL schemes instead of bridge HTTP; editor options reduced to Cursor and VS Code; folder/both/custom launch modes removed
- `local-persistence`: Board schema migration strips deprecated card fields (`openMode`, `customCommand`, unsupported editor values)

### Removed Capabilities

- `launch-bridge`: No longer needed; entire capability deprecated

## Impact

- Delete `bridge/` package and remove from npm workspaces
- Remove `BridgeContext`, `lib/bridge.ts`, bridge status UI in header
- Replace launch logic in `ProjectCard` with URL scheme helper
- Simplify `CardFormModal` fields and `ProjectCard` type definitions
- Remove `concurrently` and bridge scripts from root `package.json`
- Remove Express, cors, and bridge devDependencies
- `lane-board` capability unchanged
