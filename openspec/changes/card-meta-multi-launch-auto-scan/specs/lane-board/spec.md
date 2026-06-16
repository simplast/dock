# lane-board Specification (delta)

## MODIFIED Requirements

### Requirement: User can view lanes as columns

The system SHALL display all lanes as horizontal columns on a single-page board. Each lane SHALL show a compact header with its title and project shortcuts as flat minimal tiles ordered top to bottom. Lane columns SHALL use lightweight dividers rather than heavy boxed panel backgrounds. Cards within lanes SHALL support expanded metadata display and multiple launch buttons without breaking column layout.

#### Scenario: Board renders multiple lanes with minimal chrome
- **WHEN** the user opens the dashboard and saved lanes exist
- **THEN** the system displays each lane as a column separated by subtle dividers, with compact headers and flat shortcut tiles in order

#### Scenario: Empty lane displays compact placeholder
- **WHEN** a lane contains no project cards
- **THEN** the system displays a single-line empty-state placeholder within that lane column without a large bordered drop zone box

#### Scenario: Cards with metadata do not break layout
- **WHEN** a lane contains cards with expanded metadata views
- **THEN** the lane column maintains its width and layout integrity

## ADDED Requirements

### Requirement: Scan and import projects from the board UI

The system SHALL provide an entry point in the board UI (e.g., a button in a lane header or header bar) to trigger directory scanning and batch card creation.

#### Scenario: Scan button accessible from board
- **WHEN** the user is viewing the board
- **THEN** a "Scan Projects" or similar action is accessible to initiate directory scanning

#### Scenario: Imported cards appear in target lane
- **WHEN** the user confirms a scan import into a specific lane
- **THEN** the newly created cards appear at the end of that lane
