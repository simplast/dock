## MODIFIED Requirements

### Requirement: Persisted data includes schema version

The system SHALL include a schema version in persisted board data to support future migrations. The current schema version MUST be `3`.

#### Scenario: Saved payload includes schema version

- **WHEN** the system writes board state to local storage
- **THEN** the stored JSON includes `schemaVersion: 3`

## ADDED Requirements

### Requirement: System migrates v2 board data to v3

The system SHALL automatically migrate board data from schema version 2 to version 3 on load.

#### Scenario: Migrate v2 board unchanged

- **WHEN** the system loads board data with `schemaVersion: 2` containing cards with editor "cursor" or "vscode"
- **THEN** the system saves migrated data as `schemaVersion: 3` with all lanes, cards, names, paths, colors, and ordering unchanged

#### Scenario: Accept finder and terminal editor values in v3

- **WHEN** the system loads or imports board data with `schemaVersion: 3` containing cards with editor "finder" or "terminal"
- **THEN** the system accepts and persists those editor values without modification
