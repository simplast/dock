## MODIFIED Requirements

### Requirement: Persisted data includes schema version

The system SHALL include a schema version in persisted board data to support future migrations. The current schema version MUST be `2`.

#### Scenario: Saved payload includes schema version

- **WHEN** the system writes board state to local storage
- **THEN** the stored JSON includes `schemaVersion: 2`

## ADDED Requirements

### Requirement: System migrates v1 board data to v2

The system SHALL automatically migrate board data from schema version 1 to version 2 on load.

#### Scenario: Migrate v1 card with openMode and customCommand

- **WHEN** the system loads board data with `schemaVersion: 1` containing cards with `openMode`, `customCommand`, or `editor: "custom" | "none"`
- **THEN** the system saves migrated data as `schemaVersion: 2` with `openMode` and `customCommand` removed and `editor` normalized to `cursor` or `vscode`

#### Scenario: Preserve lanes and card order during migration

- **WHEN** the system migrates v1 board data
- **THEN** all lanes, card names, paths, colors, and ordering remain unchanged
