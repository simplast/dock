# minimal-ui Specification

## Purpose
Flat minimal visual design system for the dashboard: semantic color tokens, dense shortcut tiles, and accessibility standards without heavy card chrome.
## Requirements
### Requirement: Board uses flat minimal visual style

The system SHALL render the board using a flat minimal design: no card shadows, no gradient backgrounds, and simple color/opacity hover transitions (150–200ms). Visual hierarchy SHALL rely on typography and spacing, not elevation.

#### Scenario: Shortcut tiles have no shadow

- **WHEN** the board renders project shortcuts
- **THEN** no shortcut tile displays box-shadow or drop-shadow effects

#### Scenario: Hover uses subtle surface change

- **WHEN** the user hovers or focuses a shortcut tile
- **THEN** the tile shows a subtle background highlight without changing layout bounds

### Requirement: Design tokens drive theme colors

The system SHALL define semantic color tokens (background, foreground, muted, border, primary, surface-hover, ring) as CSS custom properties and use them consistently across board components, modals, and toast notifications. The default theme SHALL be light.

#### Scenario: Tokens available at root

- **WHEN** the application loads
- **THEN** semantic color CSS variables are defined on `:root` and referenced by board UI components

#### Scenario: Light theme is default

- **WHEN** the application loads without a theme override
- **THEN** the page renders with a light background and dark foreground text meeting WCAG AA contrast

### Requirement: Board supports dense shortcut layouts

The system SHALL present approximately 20 shortcuts across a typical multi-lane layout without requiring vertical scroll within each lane on a 1440px-wide viewport, assuming ~5 shortcuts per lane in 4 lanes.

#### Scenario: Twenty shortcuts fit comfortably

- **WHEN** the board contains 20 project shortcuts distributed across 4 lanes
- **THEN** all lane headers and their shortcut lists are visible without inner-lane vertical scrolling on a 1440×900 viewport

### Requirement: Primary action is visually dominant

The system SHALL make launch (open in editor) the visually dominant action on each shortcut tile. Secondary actions (edit, delete, drag) SHALL NOT be always visible at full prominence.

#### Scenario: Secondary actions hidden by default on desktop

- **WHEN** a shortcut tile is rendered on a fine-pointer device and not hovered or focused
- **THEN** edit and delete controls are not displayed as inline buttons on the tile

#### Scenario: Secondary actions available on interaction

- **WHEN** the user hovers, focuses, or opens the overflow menu on a shortcut tile
- **THEN** edit, delete, and drag affordances become available

### Requirement: Accessibility standards for minimal tiles

The system SHALL maintain WCAG AA text contrast for primary and secondary text, visible focus rings on interactive elements, descriptive aria-labels on icon-only controls, and respect `prefers-reduced-motion` for non-essential animations.

#### Scenario: Keyboard focus visible

- **WHEN** the user tabs to an interactive element on a shortcut tile
- **THEN** a visible focus ring is displayed

#### Scenario: Launch button labeled

- **WHEN** a screen reader focuses the launch control for a shortcut named "My App"
- **THEN** the control announces an action equivalent to opening "My App" in the configured editor

