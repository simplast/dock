## 1. Import validation (P0)

- [x] 1.1 Add `BoardImportError` class and `validateBoardPayload()` in `types/board.ts` with structural checks for lanes, cards, and schema version
- [x] 1.2 Refactor `parseBoardImport()` in `lib/storage.ts` to validate strictly and throw on invalid data; keep lenient `migrateBoard()` for load-time recovery only
- [x] 1.3 Update `SettingsPanel.tsx` to catch import errors, show error toast, and skip `replaceBoard` on failure
- [x] 1.4 Add unit tests for import rejection (missing arrays, malformed cards, invalid JSON) and successful v1/v2 import

## 2. Empty lane delete UX (P2)

- [x] 2.1 Update `LaneColumn.tsx` delete handler to skip target-lane prompt when the lane has zero cards
- [x] 2.2 Confirm delete-only flow still works when multiple lanes exist and lane is empty

## 3. Spec documentation (P3)

- [x] 3.1 Update Purpose in `openspec/specs/lane-board/spec.md` (replace TBD with concise description)
- [x] 3.2 Update Purpose in `openspec/specs/minimal-ui/spec.md` (replace TBD with concise description)

## 4. Automated tests (P3)

- [x] 4.1 Add Vitest to `apps/web` (devDependency, config, `test` script in package.json)
- [x] 4.2 Add `board.test.ts` covering v1→v2 migration, legacy field removal, and order preservation
- [x] 4.3 Add `launch.test.ts` covering `buildEditorUrl` for cursor and vscode paths
- [x] 4.4 Verify `npm run test` and `npm run build` pass
