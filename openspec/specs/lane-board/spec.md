# lane-board Specification

## Purpose
Single-page Kanban-style lane board for organizing and viewing project shortcuts as horizontal columns with drag-and-drop ordering.
## Requirements
### Requirement: User can view lanes as columns

The system SHALL display all lanes as horizontal columns on a single-page board. Each lane SHALL show a compact header with its title and project shortcuts as flat minimal tiles ordered top to bottom. Lane columns SHALL use lightweight dividers rather than heavy boxed panel backgrounds.

#### Scenario: Board renders multiple lanes with minimal chrome

- **WHEN** the user opens the dashboard and saved lanes exist
- **THEN** the system displays each lane as a column separated by subtle dividers, with compact headers and flat shortcut tiles in order

#### Scenario: Empty lane displays compact placeholder

- **WHEN** a lane contains no project cards
- **THEN** the system displays a single-line empty-state placeholder within that lane column without a large bordered drop zone box

### Requirement: User can create and rename lanes

The system SHALL allow the user to create new lanes and rename existing lanes. Each lane MUST have a unique identifier and a display title.

#### Scenario: Create a new lane

- **WHEN** the user adds a lane with title "Side Projects"
- **THEN** a new lane column appears on the board with that title

#### Scenario: Rename an existing lane

- **WHEN** the user edits a lane title from "Active" to "In Progress"
- **THEN** the lane column header updates to "In Progress"

### Requirement: User can delete lanes

The system SHALL allow the user to delete a lane. When a lane is deleted, cards in that lane MUST be moved to another lane or deleted according to user confirmation. When a lane contains no cards, the system MUST NOT prompt the user to select a target lane for card relocation.

#### Scenario: Delete empty lane

- **WHEN** the user deletes a lane that contains no cards
- **THEN** the lane is removed from the board after confirmation, without prompting for a target lane

#### Scenario: Delete lane with cards

- **WHEN** the user deletes a lane that contains cards and confirms relocation
- **THEN** the lane is removed and its cards are moved to the selected target lane

### Requirement: User can reorder lanes

The system SHALL allow the user to reorder lanes horizontally via drag-and-drop. Lane order MUST persist after page reload.

#### Scenario: Drag lane to new position

- **WHEN** the user drags a lane column to a new horizontal position and drops it
- **THEN** the lane appears in the new position and the updated order is saved

### Requirement: User can reorder and move cards across lanes

The system SHALL allow the user to reorder project cards within a lane and move cards between lanes via drag-and-drop. Card order MUST persist after page reload.

#### Scenario: Reorder card within lane

- **WHEN** the user drags a card to a new vertical position within the same lane
- **THEN** the card appears in the new position and the updated order is saved

#### Scenario: Move card to another lane

- **WHEN** the user drags a card from one lane and drops it into another lane
- **THEN** the card appears in the target lane at the drop position and the updated assignment is saved

