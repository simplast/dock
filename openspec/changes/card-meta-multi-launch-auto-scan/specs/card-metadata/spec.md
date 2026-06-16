# card-metadata Specification

## Purpose
Project cards can carry key project metadata (testing/staging URLs, credentials) that users can quickly view and copy without opening the full editor.

## Requirements

### Requirement: Cards support metadata fields

The system SHALL allow each project card to store optional metadata fields: `stagingUrl`, `productionUrl`, `username`, and `password`. All fields SHALL be plain strings and MAY be empty.

#### Scenario: Card with all metadata fields populated
- **WHEN** a card has staging URL, production URL, username, and password set
- **THEN** all four values are persisted as part of the card data

#### Scenario: Card with no metadata
- **WHEN** a card has no metadata set
- **THEN** the card data contains empty metadata fields or the metadata object is absent

### Requirement: Metadata is viewable on the card

The system SHALL display metadata values on the card in a compact form. Sensitive fields (password) SHALL be obscured by default with a toggle to reveal.

#### Scenario: Hover reveals metadata
- **WHEN** the user hovers over or focuses a card that has metadata
- **THEN** the metadata values appear in a compact inline or tooltip view

#### Scenario: Password field is obscured
- **WHEN** a card has a password set and is displayed in default view
- **THEN** the password value is shown as masked characters (e.g., `••••••`)

#### Scenario: Password can be revealed
- **WHEN** the user clicks or taps the password reveal icon on a card
- **THEN** the password value is shown in plain text

### Requirement: Metadata values are copyable

The system SHALL allow one-click copying of any metadata field value to the clipboard.

#### Scenario: Copy staging URL to clipboard
- **WHEN** the user clicks the copy icon next to the staging URL on a card
- **THEN** the staging URL is copied to the system clipboard and a confirmation toast is shown

#### Scenario: Copy password to clipboard
- **WHEN** the user clicks the copy icon next to the password field on a card
- **THEN** the plain text password value is copied to the system clipboard

### Requirement: Metadata is editable in the card form

The system SHALL expose metadata fields in the add/edit card form so users can set and update them.

#### Scenario: Set metadata when creating a card
- **WHEN** the user fills in metadata fields in the add-card form and submits
- **THEN** the created card contains the provided metadata values

#### Scenario: Update metadata on existing card
- **WHEN** the user edits a card and changes metadata values
- **THEN** the card's metadata is updated to the new values

### Requirement: Metadata is included in export/import

The system SHALL include card metadata in board export JSON and parse metadata from imported board data.

#### Scenario: Export includes metadata
- **WHEN** the user exports the board and cards have metadata
- **THEN** the exported JSON contains the metadata for each card

#### Scenario: Import preserves metadata
- **WHEN** the user imports a board JSON that includes card metadata
- **THEN** the imported cards retain their metadata values
