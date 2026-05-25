## MODIFIED Requirements

### Requirement: User can view lanes as columns

The system SHALL display all lanes as horizontal columns on a single-page board. Each lane SHALL show a compact header with its title and project shortcuts as flat minimal tiles ordered top to bottom. Lane columns SHALL use lightweight dividers rather than heavy boxed panel backgrounds.

#### Scenario: Board renders multiple lanes with minimal chrome

- **WHEN** the user opens the dashboard and saved lanes exist
- **THEN** the system displays each lane as a column separated by subtle dividers, with compact headers and flat shortcut tiles in order

#### Scenario: Empty lane displays compact placeholder

- **WHEN** a lane contains no project cards
- **THEN** the system displays a single-line empty-state placeholder within that lane column without a large bordered drop zone box
