# editor-url-launch Specification

## Purpose
Frontend URL scheme launch for opening project paths in Cursor or VS Code from the dashboard.

## Requirements
### Requirement: User can launch Cursor via URL scheme

The system SHALL open a project path in Cursor by navigating to a `cursor://file` URL when the user activates a card configured with editor `cursor`.

#### Scenario: Launch Cursor from card click

- **WHEN** the user clicks a card with editor "cursor" and path "/Users/doer/dev/dock"
- **THEN** the system navigates to `cursor://file/Users/doer/dev/dock`

### Requirement: User can launch VS Code via URL scheme

The system SHALL open a project path in VS Code by navigating to a `vscode://file` URL when the user activates a card configured with editor `vscode`.

#### Scenario: Launch VS Code from card click

- **WHEN** the user clicks a card with editor "vscode" and path "/Users/dev/my-app"
- **THEN** the system navigates to `vscode://file/Users/dev/my-app`

### Requirement: Launch shows informational feedback

The system SHALL display a brief informational message when a launch is triggered, without claiming success or failure.

#### Scenario: Toast on launch attempt

- **WHEN** the user clicks a card to launch an editor
- **THEN** the system displays an informational toast indicating which editor is being opened
