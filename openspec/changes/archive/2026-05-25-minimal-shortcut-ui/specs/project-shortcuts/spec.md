## MODIFIED Requirements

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
