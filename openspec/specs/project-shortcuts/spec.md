# project-shortcuts Specification

## Purpose
Project shortcut cards with metadata and click-to-launch behavior via editor URL schemes.

## Requirements
### Requirement: User can create project shortcut cards

The system SHALL allow the user to create a project shortcut card with a name, filesystem path, lane assignment, and editor preference (`cursor` or `vscode`).

#### Scenario: Create a valid project card

- **WHEN** the user submits the add-shortcut form with name "My App", path "/Users/dev/my-app", lane "Active", and editor "cursor"
- **THEN** a new card appears in the assigned lane with the given name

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

The system SHALL open the configured editor via URL scheme when the user clicks a project card.

#### Scenario: Launch Cursor from card

- **WHEN** the user clicks a card with editor "cursor" and path "/Users/dev/my-app"
- **THEN** the system navigates to `cursor://file/Users/dev/my-app`

#### Scenario: Launch VS Code from card

- **WHEN** the user clicks a card with editor "vscode" and path "/Users/dev/my-app"
- **THEN** the system navigates to `vscode://file/Users/dev/my-app`

### Requirement: Cards display visual identity

The system SHALL display each card with its project name and an optional color accent configured by the user.

#### Scenario: Card shows name and color

- **WHEN** a card has name "API Service" and color accent "#3b82f6"
- **THEN** the card renders the name and applies the color accent to the card chrome
