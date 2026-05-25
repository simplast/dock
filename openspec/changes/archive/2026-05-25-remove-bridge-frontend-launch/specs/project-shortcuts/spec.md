## MODIFIED Requirements

### Requirement: User can create project shortcut cards

The system SHALL allow the user to create a project shortcut card with a name, filesystem path, lane assignment, and editor preference (`cursor` or `vscode`).

#### Scenario: Create a valid project card

- **WHEN** the user submits the add-shortcut form with name "My App", path "/Users/dev/my-app", lane "Active", and editor "cursor"
- **THEN** a new card appears in the assigned lane with the given name

#### Scenario: Reject card with missing required fields

- **WHEN** the user submits the add-shortcut form without a name or path
- **THEN** the system displays validation errors and does not create the card

### Requirement: User can launch a project from a card

The system SHALL open the configured editor via URL scheme when the user clicks a project card.

#### Scenario: Launch Cursor from card

- **WHEN** the user clicks a card with editor "cursor" and path "/Users/dev/my-app"
- **THEN** the system navigates to `cursor://file/Users/dev/my-app`

#### Scenario: Launch VS Code from card

- **WHEN** the user clicks a card with editor "vscode" and path "/Users/dev/my-app"
- **THEN** the system navigates to `vscode://file/Users/dev/my-app`
