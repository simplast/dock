## Why

A spec compliance audit found the implementation is largely aligned with current artifacts, but one behavioral gap (invalid board import silently replaces the board with defaults) violates `local-persistence`. Empty-lane deletion UX is unnecessarily frictionful, two spec Purpose sections remain "TBD" after archive, and there are no automated tests for critical scenarios (migration, import rejection, URL launch).

## What Changes

- **Strict import validation**: Reject invalid board JSON with an error toast; never replace the current board when import data fails schema validation
- **Empty lane delete UX**: Skip the "move cards to lane" prompt when deleting a lane that contains no cards
- **Spec documentation**: Fill in Purpose sections for `lane-board` and `minimal-ui` specs
- **Automated tests**: Add unit tests for board migration (v1→v2), import validation/rejection, and editor URL construction
- **Test infrastructure**: Add a minimal test runner (Vitest) to `apps/web`

## Capabilities

### New Capabilities

<!-- None — this change closes compliance gaps in existing capabilities -->

### Modified Capabilities

- `local-persistence`: Clarify that invalid import MUST reject without modifying board state; distinguish load-time fallback from user-initiated import
- `lane-board`: Clarify empty-lane deletion does not require selecting a target lane

## Impact

- `apps/web/src/types/board.ts` — validation helpers, stricter import path
- `apps/web/src/lib/storage.ts` — separate load vs import migration behavior
- `apps/web/src/components/SettingsPanel.tsx` — error handling for rejected imports
- `apps/web/src/components/LaneColumn.tsx` — simplified delete flow for empty lanes
- `openspec/specs/local-persistence/spec.md` — Purpose unchanged; import requirement clarified via delta
- `openspec/specs/lane-board/spec.md` — Purpose filled; empty-lane delete scenario clarified
- `openspec/specs/minimal-ui/spec.md` — Purpose filled (documentation only)
- `apps/web/package.json` — Vitest dev dependency and test script
