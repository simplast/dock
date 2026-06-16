# project-shortcuts Specification (delta)

## MODIFIED Requirements

### Requirement: User can create project shortcut cards

The system SHALL allow the user to create a project shortcut card with a name, filesystem path, lane assignment, primary launch target (`cursor`, `vscode`, `finder`, or `terminal`), and optional metadata fields (`stagingUrl`, `productionUrl`, `username`, `password`).

#### Scenario: Create a valid project card
- **WHEN** the user submits the add-shortcut form with name "My App", path "/Users/dev/my-app", lane "Active", and primary target "cursor"
- **THEN** a new card appears in the assigned lane with the given name

#### Scenario: Create a Finder shortcut card
- **WHEN** the user submits the add-shortcut form with primary target "finder"
- **THEN** a new card is created that launches Finder when the main card area is clicked

#### Scenario: Create a Terminal shortcut card
- **WHEN** the user submits the add-shortcut form with primary target "terminal"
- **THEN** a new card is created that launches Terminal when the main card area is clicked

#### Scenario: Reject card with missing required fields
- **WHEN** the user submits the add-shortcut form without a name or path
- **THEN** the system displays validation errors and does not create the card

#### Scenario: Create card with metadata
- **WHEN** the user submits the add-shortcut form with staging URL, production URL, username, and password filled in
- **THEN** the created card includes all provided metadata values

### Requirement: User can edit project shortcut cards

The system SHALL allow the user to edit all configurable fields on an existing project card, including metadata fields and primary launch target.

#### Scenario: Update card name and path
- **WHEN** the user edits a card and changes its name and path, then saves
- **THEN** the card displays the updated name and uses the updated path for launch actions

#### Scenario: Update primary launch target
- **WHEN** the user edits a card and changes its primary launch target from "cursor" to "vscode"
- **THEN** the card's default launch behavior changes to VS Code

#### Scenario: Update metadata fields
- **WHEN** the user edits a card and changes its staging URL or password
- **THEN** the card's metadata is updated to the new values

### Requirement: User can launch a project from a card

The system SHALL open the configured primary launch target via URL scheme when the user clicks the main area of a project card. Alternative launch targets SHALL be accessible via quick-launch buttons.

#### Scenario: Launch Cursor from card main area
- **WHEN** the user clicks the main area of a card with primary target "cursor" and path "/Users/dev/my-app"
- **THEN** the system navigates to `cursor://file/Users/dev/my-app`

#### Scenario: Launch VS Code from card main area
- **WHEN** the user clicks the main area of a card with primary target "vscode" and path "/Users/dev/my-app"
- **THEN** the system navigates to `vscode://file/Users/dev/my-app`

#### Scenario: Launch Finder from card main area
- **WHEN** the user clicks the main area of a card with primary target "finder" and path "/Users/dev/my-app"
- **THEN** the system navigates to `dock-finder:///Users/dev/my-app`

#### Scenario: Launch Terminal from card main area
- **WHEN** the user clicks the main area of a card with primary target "terminal" and path "/Users/dev/my-app"
- **THEN** the system navigates to `dock-terminal:///Users/dev/my-app`

### Requirement: Cards display visual identity

The system SHALL display each shortcut as a compact flat tile with its project name and an optional color accent. The color accent SHALL appear as a thin visual indicator (e.g., left stripe or dot), not as heavy card chrome. The filesystem path SHALL NOT be shown in the default tile view. Metadata fields MAY be shown in a compact form on hover or expansion.

#### Scenario: Tile shows name and minimal accent
- **WHEN** a card has name "API Service" and color accent "#3b82f6"
- **THEN** the tile renders the name on a single line with a thin color accent indicator and no boxed card background

#### Scenario: Path hidden from default view
- **WHEN** a card has path "/Users/dev/my-app"
- **THEN** the default tile does not display the path text inline

#### Scenario: Path available on demand
- **WHEN** the user hovers a tile or opens the edit modal for a card with path "/Users/dev/my-app"
- **THEN** the full path is accessible via tooltip or the edit form

#### Scenario: Metadata shown on hover
- **WHEN** the user hovers a card that has metadata values set
- **THEN** metadata values are visible in a compact format

## ADDED Requirements

### Requirement: Schema migration for metadata and multi-launch

The system SHALL migrate existing board data from schema version 3 to version 4, adding a `metadata` object (initially empty) to each card and setting the `editor` field as the primary launch target.

#### Scenario: Migration from v3 to v4
- **WHEN** the app loads and finds schema version 3 board data
- **THEN** each card is migrated to v4 format with `metadata: {}` and the existing `editor` value preserved as the primary target

#### Scenario: Migration preserves existing data
- **WHEN** a v3 board is migrated to v4
- **THEN** all lanes, card names, paths, colors, and editor values remain unchanged
