## ADDED Requirements

### Requirement: User can create project shortcut cards

The system SHALL allow the user to create a project shortcut card with a name, filesystem path, lane assignment, editor preference, and open mode.

#### Scenario: Create a valid project card

- **WHEN** the user submits the add-shortcut form with name "My App", path "/Users/dev/my-app", lane "Active", editor "cursor", and open mode "editor"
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

The system SHALL send a launch request to the local bridge when the user activates a project card, according to the card's open mode.

#### Scenario: Launch editor from card

- **WHEN** the user clicks a card with open mode "editor" and editor "cursor"
- **THEN** the system sends a launch request to open the project path in Cursor

#### Scenario: Open folder from card

- **WHEN** the user clicks a card with open mode "folder"
- **THEN** the system sends a launch request to reveal the project folder in Finder

#### Scenario: Launch both editor and folder

- **WHEN** the user clicks a card with open mode "both"
- **THEN** the system sends launch requests to open the folder in Finder and the project in the configured editor

#### Scenario: Launch fails when bridge is unavailable

- **WHEN** the user clicks a card and the launch bridge is not reachable
- **THEN** the system displays an error message and does not claim the launch succeeded

### Requirement: Cards display visual identity

The system SHALL display each card with its project name and an optional color accent configured by the user.

#### Scenario: Card shows name and color

- **WHEN** a card has name "API Service" and color accent "#3b82f6"
- **THEN** the card renders the name and applies the color accent to the card chrome
