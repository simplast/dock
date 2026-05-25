## MODIFIED Requirements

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
- **THEN** the system migrates the data to schema version 2 and replaces the current board
