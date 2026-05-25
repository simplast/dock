## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Launch shows informational feedback

The system SHALL display a brief informational message when a launch is triggered, without claiming success or failure. The message SHALL identify the launch target (Cursor, VS Code, Finder, or Terminal).

#### Scenario: Toast on launch attempt

- **WHEN** the user clicks a card to launch an editor, Finder, or Terminal
- **THEN** the system displays an informational toast indicating which target is being opened
