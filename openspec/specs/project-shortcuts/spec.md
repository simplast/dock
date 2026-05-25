# project-shortcuts Specification

## Purpose
Project shortcut cards with metadata and click-to-launch behavior via URL schemes.

## Requirements
### Requirement: User can create project shortcut cards

The system SHALL allow the user to create a project shortcut card with a name, filesystem path, lane assignment, and editor preference (`cursor`, `vscode`, `finder`, or `terminal`).

#### Scenario: Create a valid project card

- **WHEN** the user submits the add-shortcut form with name "My App", path "/Users/dev/my-app", lane "Active", and editor "cursor"
- **THEN** a new card appears in the assigned lane with the given name

#### Scenario: Create a Finder shortcut card

- **WHEN** the user submits the add-shortcut form with editor "finder"
- **THEN** a new card is created that launches Finder when clicked

#### Scenario: Create a Terminal shortcut card

- **WHEN** the user submits the add-shortcut form with editor "terminal"
- **THEN** a new card is created that launches Terminal when clicked

#### Scenario: Reject card with missing required fields

- **WHEN** the user submits the add-shortcut form without a name or path
- **THEN** the system displays validation errors and does not create the card

### Requirement: User can edit project shortcut cards

The system SHALL allow the user to edit all configurable fields on an existing project card.

#### Scenario: Update card name and path

- **WHEN** the user edits a card and changes its name and path, then saves
- **THEN** the card displays the updated name and uses the updated path for launch actions

### Requirement: User can delete project shortcut cards

The system SHALL allow the user to delete a project shortcut card from the board.

#### Scenario: Delete a card

- **WHEN** the user confirms deletion of a project card
- **THEN** the card is removed from the board and from persisted state

### Requirement: User can launch a project from a card

The system SHALL open the configured launch target via URL scheme when the user clicks a project card.

#### Scenario: Launch Cursor from card

- **WHEN** the user clicks a card with editor "cursor" and path "/Users/dev/my-app"
- **THEN** the system navigates to `cursor://file/Users/dev/my-app`

#### Scenario: Launch VS Code from card

- **WHEN** the user clicks a card with editor "vscode" and path "/Users/dev/my-app"
- **THEN** the system navigates to `vscode://file/Users/dev/my-app`

#### Scenario: Launch Finder from card

- **WHEN** the user clicks a card with editor "finder" and path "/Users/dev/my-app"
- **THEN** the system navigates to `dock-finder:///Users/dev/my-app`

#### Scenario: Launch Terminal from card

- **WHEN** the user clicks a card with editor "terminal" and path "/Users/dev/my-app"
- **THEN** the system navigates to `dock-terminal:///Users/dev/my-app`

### Requirement: Cards display visual identity

The system SHALL display each shortcut as a compact flat tile with its project name and an optional color accent. The color accent SHALL appear as a thin visual indicator (e.g., left stripe or dot), not as heavy card chrome. The filesystem path SHALL NOT be shown in the default tile view.

#### Scenario: Tile shows name and minimal accent

- **WHEN** a card has name "API Service" and color accent "#3b82f6"
- **THEN** the tile renders the name on a single line with a thin color accent indicator and no boxed card background

#### Scenario: Path hidden from default view

- **WHEN** a card has path "/Users/dev/my-app"
- **THEN** the default tile does not display the path text inline

#### Scenario: Path available on demand

- **WHEN** the user hovers a tile or opens the edit modal for a card with path "/Users/dev/my-app"
- **THEN** the full path is accessible via tooltip or the edit form
