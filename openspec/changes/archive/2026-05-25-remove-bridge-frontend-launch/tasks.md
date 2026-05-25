## 1. Remove bridge package

- [x] 1.1 Delete `bridge/` directory
- [x] 1.2 Remove `bridge` from root npm workspaces and simplify `dev`/`build`/`start` scripts
- [x] 1.3 Remove `concurrently` and bridge-related env vars from root `package.json`
- [x] 1.4 Update README for single-process web-only setup

## 2. Frontend URL scheme launch

- [x] 2.1 Add `apps/web/src/lib/launch.ts` with `cursor://file` and `vscode://file` navigation
- [x] 2.2 Replace `lib/bridge.ts` usage in `ProjectCard` with URL scheme launch
- [x] 2.3 Add informational toast on launch (replace bridge error toasts)
- [x] 2.4 Delete `lib/bridge.ts`, `BridgeContext.tsx`, and remove `BridgeProvider` from `App.tsx`

## 3. Simplify UI and data model

- [x] 3.1 Simplify `ProjectCard` type: editor `cursor | vscode` only; remove `openMode`, `customCommand`
- [x] 3.2 Bump `schemaVersion` to 2 and implement v1→v2 migration in `loadBoard()`
- [x] 3.3 Remove open mode, custom command, and `none`/`custom` editor options from `CardFormModal`
- [x] 3.4 Remove bridge status indicator from `Header`
- [x] 3.5 Restrict settings default editor to `cursor | vscode` only

## 4. Verification

- [x] 4.1 Build web app successfully (`npm run build`)
- [x] 4.2 Verify card click generates `cursor://file/...` URL for Cursor cards
- [x] 4.3 Verify v1 localStorage data migrates to v2 without losing lanes/cards
