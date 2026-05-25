## MODIFIED Requirements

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
