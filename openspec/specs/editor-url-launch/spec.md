# editor-url-launch Specification

## Purpose
Frontend URL scheme launch for opening project paths in Cursor, VS Code, Finder, or Terminal from the dashboard.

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

### Requirement: User can reveal a folder in Finder via URL scheme

The system SHALL open a project path in Finder by navigating to a `dock-finder://` URL when the user activates a card configured with editor `finder`. Browsers block direct `file://` navigation, so a registered custom URL handler bridges the browser to Finder.

#### Scenario: Launch Finder from card click

- **WHEN** the user clicks a card with editor "finder" and path "/Users/doer/dev/dock"
- **THEN** the system navigates to `dock-finder:///Users/doer/dev/dock`

### Requirement: User can open Terminal at project directory via URL scheme

The system SHALL open Terminal.app at a project path by navigating to a `dock-terminal://` URL when the user activates a card configured with editor `terminal`.

#### Scenario: Launch Terminal from card click

- **WHEN** the user clicks a card with editor "terminal" and path "/Users/doer/dev/dock"
- **THEN** the system navigates to `dock-terminal:///Users/doer/dev/dock`

### Requirement: Launch shows informational feedback

The system SHALL display a brief informational message when a launch is triggered, without claiming success or failure. The message SHALL identify the launch target (Cursor, VS Code, Finder, or Terminal).

#### Scenario: Toast on launch attempt

- **WHEN** the user clicks a card to launch an editor, Finder, or Terminal
- **THEN** the system displays an informational toast indicating which target is being opened
