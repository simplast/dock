# multi-launch Specification

## Purpose
Each project card supports multiple launch targets (Cursor, VS Code, Finder, Terminal) so users can open the same project in different tools without switching cards.

## Requirements

### Requirement: Cards have a primary launch target

Each card SHALL have a primary (default) launch target that is used when the user clicks the main card area. The primary target SHALL be one of: `cursor`, `vscode`, `finder`, `terminal`.

#### Scenario: Click main card area launches default editor
- **WHEN** the user clicks the main body of a card with primary target "cursor"
- **THEN** the project opens in Cursor via URL scheme

#### Scenario: Primary target is configurable
- **WHEN** the user sets a card's primary launch target to "vscode" in the edit form
- **THEN** subsequent clicks on the main card area launch VS Code

### Requirement: Quick-launch buttons for alternative targets

The system SHALL display compact launch buttons on each card for the non-primary targets (or all targets), allowing one-click launch in any supported tool.

#### Scenario: Hover shows all launch options
- **WHEN** the user hovers over a card
- **THEN** compact launch buttons for all supported tools (Cursor, VS Code, Finder, Terminal) appear on the card

#### Scenario: Click Finder quick-launch button
- **WHEN** the user clicks the Finder launch button on a card with primary target "cursor"
- **THEN** the project opens in Finder via `dock-finder://` URL scheme

#### Scenario: Click Terminal quick-launch button
- **WHEN** the user clicks the Terminal launch button on a card
- **THEN** the project opens in Terminal via `dock-terminal://` URL scheme

### Requirement: Available launch targets are consistent

All launch targets (Cursor, VS Code, Finder, Terminal) SHALL be available on every card regardless of the primary target.

#### Scenario: All targets available on every card
- **WHEN** viewing any card on the board
- **THEN** all four launch targets (Cursor, VS Code, Finder, Terminal) are accessible

### Requirement: Default editor setting affects new cards

The global default editor setting SHALL determine the primary launch target of newly created cards.

#### Scenario: New card uses global default as primary target
- **WHEN** the default editor is set to "cursor" and the user creates a new card
- **THEN** the new card's primary launch target is "cursor"

#### Scenario: Changing default does not affect existing cards
- **WHEN** the user changes the default editor setting
- **THEN** existing cards retain their current primary launch targets
