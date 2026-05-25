## Context

The Dock dashboard (`apps/web`) persists board state in `localStorage` and supports JSON export/import via Settings. Board loading uses `migrateBoard()`, which leniently falls back to `createDefaultBoard()` when data is malformed — appropriate for automatic load recovery, but wrong for user-initiated import where the spec requires rejection without modifying state.

Lane deletion in `LaneColumn.tsx` always prompts for a target lane when multiple lanes exist, even when the lane being deleted has zero cards.

Two spec files (`lane-board`, `minimal-ui`) still have placeholder Purpose sections from archive. No automated tests exist for board migration, import validation, or URL launch helpers.

## Goals / Non-Goals

**Goals:**

- Separate **load-time recovery** (corrupt/missing localStorage → default board) from **import-time validation** (invalid JSON → error, board unchanged)
- Implement strict board schema validation reusable by import and tests
- Simplify empty-lane deletion to confirm-only flow
- Fill in spec Purpose sections for `lane-board` and `minimal-ui`
- Add Vitest unit tests for migration, import validation, and `buildEditorUrl`

**Non-Goals:**

- End-to-end or browser automation tests
- Visual regression or WCAG contrast automation
- Changing export format or schema version
- Refactoring drag-and-drop or broader UI work

## Decisions

### 1. Split migration into load vs import paths

**Choice:** Keep `migrateBoard()` for load (lenient fallback). Add `parseBoardImport(raw: string): BoardState` that throws a typed `BoardImportError` on invalid input instead of returning defaults.

**Rationale:** Load and import have different failure semantics per spec. A single function cannot serve both without a mode flag that is easy to misuse.

**Alternatives considered:**

- `migrateBoard(raw, { strict: true })` — rejected; mode flags propagate silently to wrong call sites
- Always strict, no load fallback — rejected; corrupt localStorage would brick the app

### 2. Validation via dedicated `validateBoardPayload`

**Choice:** Add `validateBoardPayload(parsed: unknown): asserts BoardState | LegacyBoard` (or return discriminated result) checking:

- Root is object with `lanes` and `cards` arrays
- Each lane has `id`, `title`, `order`
- Each card has `id`, `laneId`, `order`, `name`, `path`, and valid `editor` (or legacy v1 fields for migration path)
- `schemaVersion` is `1`, `2`, or absent (treated as v1)

Import path: parse JSON → validate → migrate → return. Any failure throws with a human-readable message for the toast.

**Rationale:** Centralizes rules; tests can assert against the same validator the UI uses.

### 3. Import error surfacing in SettingsPanel

**Choice:** Wrap import in try/catch; on `BoardImportError` or `SyntaxError`, call `showError(message)` and do not call `replaceBoard`.

**Rationale:** Matches existing toast pattern; no new UI components needed.

### 4. Empty lane delete: branch on card count

**Choice:** In `LaneColumn` delete handler, if `cardsForLane(lane.id).length === 0`, skip target-lane prompt and call `deleteLane(lane.id)` after confirm only.

**Rationale:** Spec scenario "Delete empty lane" implies direct removal; no cards means no relocation decision.

### 5. Vitest in apps/web

**Choice:** Add Vitest + `@vitest/coverage-v8` (optional, skip if overkill) as devDependencies. Test files colocated as `*.test.ts` next to source (`board.test.ts`, `launch.test.ts`, `storage.test.ts`).

**Rationale:** Vite project already uses Vite; Vitest integrates with zero config overhead. No separate test framework needed.

**Test coverage targets:**

| Module | Cases |
|--------|-------|
| `board.ts` | v1→v2 migration strips legacy fields; preserves order; `normalizeEditor` |
| `storage.ts` / import | valid v2 import succeeds; missing lanes rejects; malformed card rejects; invalid JSON rejects |
| `launch.ts` | `cursor://file/path` and `vscode://file/path` URL construction |

### 6. Spec Purpose updates

**Choice:** Update Purpose in canonical `openspec/specs/lane-board/spec.md` and `openspec/specs/minimal-ui/spec.md` during implementation (tasks), not via requirement deltas.

**Rationale:** Purpose is metadata, not a requirement block; delta format targets Requirements sections.

## Risks / Trade-offs

- **[Risk] Over-strict validation rejects previously tolerated imports** → Mitigation: accept v1 payloads with legacy fields (migration path); only reject structurally invalid data
- **[Risk] Validator drift from runtime types** → Mitigation: single validator function; tests lock behavior
- **[Risk] Vitest adds dev dependency weight** → Mitigation: minimal config, only unit tests for pure functions

## Migration Plan

No deployment migration. Users with valid localStorage unaffected. Invalid manual imports that previously silently reset the board will now correctly show an error.

## Open Questions

None — scope is well bounded from the compliance audit.
