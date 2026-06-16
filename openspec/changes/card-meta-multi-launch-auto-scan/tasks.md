## 1. Data Model & Migration

- [x] 1.1 Add `CardMetadata` type and `metadata` field to `ProjectCard` in `types/board.ts`
- [x] 1.2 Bump schema version to 4 and add v3 → v4 migration logic
- [x] 1.3 Update `isBoardState`, `validateBoardPayload`, `migrateBoard` to handle v4
- [x] 1.4 Update storage tests for v4 schema and metadata migration

## 2. Card Metadata UI

- [x] 2.1 Add metadata fields (stagingUrl, productionUrl, username, password) to `CardFormModal`
- [x] 2.2 Implement password mask/reveal toggle in the form
- [x] 2.3 Add compact metadata display to `ProjectCard` (visible on hover/focus)
- [x] 2.4 Add one-click copy buttons for each metadata field (Clipboard API)
- [x] 2.5 Add password mask/reveal toggle on the card display

## 3. Multi-Launch Support

- [x] 3.1 Refactor `ProjectCard` to show quick-launch buttons for all 4 targets on hover
- [x] 3.2 Keep primary target as main click action; add icon buttons for alternatives
- [x] 3.3 Update `CardFormModal` to set primary launch target
- [x] 3.4 Update `editorLabel` and `launchEditor` utilities if needed
- [x] 3.5 Ensure all launch actions show appropriate toast notifications

## 4. Auto-Scan Feature

- [x] 4.1 Create `lib/scan.ts` with directory scanning logic (File System Access API)
- [x] 4.2 Implement `.git` directory detection with configurable max depth (default 2)
- [x] 4.3 Implement duplicate detection against existing card paths
- [x] 4.4 Create `ScanModal` component: directory picker, results list with checkboxes, lane selector
- [x] 4.5 Add "Scan Projects" entry point in the board UI (header or lane header)
- [x] 4.6 Implement batch card creation from selected scan results

## 5. Settings & Export/Import

- [x] 5.1 Update board export to include metadata fields
- [x] 5.2 Update board import to parse and validate metadata fields
- [x] 5.3 Add scan settings (default directory, max depth) to SettingsPanel if needed

## 6. Polish & Verification

- [x] 6.1 Ensure dense layout is preserved (cards don't become too tall)
- [x] 6.2 Verify keyboard navigation and accessibility for new controls
- [x] 6.3 Verify `prefers-reduced-motion` is respected for new animations
- [x] 6.4 Run existing tests and add new tests for metadata + multi-launch + scan
- [x] 6.5 Test migration: load v3 data, verify it migrates to v4 correctly
