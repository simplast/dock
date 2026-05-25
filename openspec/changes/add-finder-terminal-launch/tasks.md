## 1. Launch module and types

- [ ] 1.1 Extend `EditorType` in `types/board.ts` to include `"finder" | "terminal"`
- [ ] 1.2 Update `normalizeEditor`, `isAppSettings`, import validation, and `schemaVersion` to `3` with v2→v3 migration
- [ ] 1.3 Add `buildLaunchUrl()` / extend `buildEditorUrl()` in `launch.ts` with static registry for all four targets (cursor, vscode, finder, terminal)
- [ ] 1.4 Update `editorLabel()` and launch toast messages for Finder and Terminal

## 2. Terminal URL handler (macOS)

- [ ] 2.1 Create `tools/dock-terminal-handler/` minimal macOS app registering `dock-terminal://` scheme
- [ ] 2.2 Implement handler logic: parse path from URL, run `open -a Terminal file://{path}`
- [ ] 2.3 Add README section documenting one-time install (`~/Applications` + `lsregister -f`)

## 3. UI updates

- [ ] 3.1 Add Finder and Terminal options to `CardFormModal` editor select
- [ ] 3.2 Add Finder and Terminal options to `SettingsPanel` default editor select

## 4. Tests

- [ ] 4.1 Add `launch.test.ts` cases for Finder (`file:///…`) and Terminal (`dock-terminal://open/…`) URL builders
- [ ] 4.2 Add `board.test.ts` cases for v2→v3 migration and finder/terminal validation
- [ ] 4.3 Update `storage.test.ts` for schema version 3

## 5. Dev validation (optional)

- [ ] 5.1 Add `npm run verify:schemes` script that greps `lsregister -dump` for `cursor:`, `vscode:`, `file:` bindings as a dev-time sanity check
