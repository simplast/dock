# local-persistence Specification

## Purpose
Local storage persistence, export/import, and schema migration for board state.

## Requirements
### Requirement: Board state persists in local storage

The system SHALL persist lanes, cards, lane order, and card order to browser local storage whenever board state changes.

#### Scenario: State survives page reload

- **WHEN** the user modifies the board and reloads the page
- **THEN** the system restores the same lanes, cards, and ordering as before reload

#### Scenario: First visit initializes default board

- **WHEN** the user opens the dashboard with no saved board state
- **THEN** the system creates a default board with one lane titled "Active" and no cards

### Requirement: Persisted data includes schema version

The system SHALL include a schema version in persisted board data to support future migrations. The current schema version MUST be `3`.

#### Scenario: Saved payload includes schema version

- **WHEN** the system writes board state to local storage
- **THEN** the stored JSON includes `schemaVersion: 3`

### Requirement: System migrates v1 board data to v2

The system SHALL automatically migrate board data from schema version 1 to version 2 on load.

#### Scenario: Migrate v1 card with openMode and customCommand

- **WHEN** the system loads board data with `schemaVersion: 1` containing cards with `openMode`, `customCommand`, or `editor: "custom" | "none"`
- **THEN** the system saves migrated data as `schemaVersion: 2` with `openMode` and `customCommand` removed and `editor` normalized to `cursor` or `vscode`

#### Scenario: Preserve lanes and card order during migration

- **WHEN** the system migrates v1 board data
- **THEN** all lanes, card names, paths, colors, and ordering remain unchanged

### Requirement: System migrates v2 board data to v3

The system SHALL automatically migrate board data from schema version 2 to version 3 on load.

#### Scenario: Migrate v2 board unchanged

- **WHEN** the system loads board data with `schemaVersion: 2` containing cards with editor "cursor" or "vscode"
- **THEN** the system saves migrated data as `schemaVersion: 3` with all lanes, cards, names, paths, colors, and ordering unchanged

#### Scenario: Accept finder and terminal editor values in v3

- **WHEN** the system loads or imports board data with `schemaVersion: 3` containing cards with editor "finder" or "terminal"
- **THEN** the system accepts and persists those editor values without modification

### Requirement: User can export board configuration

The system SHALL allow the user to export the current board state as a downloadable JSON file.

#### Scenario: Export board to file

- **WHEN** the user chooses export from settings
- **THEN** the system downloads a JSON file containing the full board state

### Requirement: User can import board configuration

The system SHALL allow the user to import board state from a JSON file, replacing the current board after confirmation. Import validation MUST be strict: invalid or structurally incomplete board data MUST be rejected with an error message and MUST NOT modify the current board. Load-time recovery from corrupt localStorage MAY still fall back to a default board without user confirmation.

#### Scenario: Import valid board file

- **WHEN** the user selects a valid board JSON file and confirms import
- **THEN** the board updates to match the imported lanes and cards

#### Scenario: Reject invalid import file

- **WHEN** the user selects a JSON file that does not match the expected board schema
- **THEN** the system displays an error and does not modify the current board

#### Scenario: Reject import with missing lanes or cards arrays

- **WHEN** the user confirms import of JSON that parses successfully but lacks valid `lanes` and `cards` arrays
- **THEN** the system displays an error and does not modify the current board

#### Scenario: Import accepts migratable v1 board data

- **WHEN** the user confirms import of valid v1 board JSON with legacy card fields
- **THEN** the system migrates the data to schema version 3 and replaces the current board
