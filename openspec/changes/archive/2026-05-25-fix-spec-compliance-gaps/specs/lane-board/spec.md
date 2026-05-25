## MODIFIED Requirements

### Requirement: User can delete lanes

The system SHALL allow the user to delete a lane. When a lane is deleted, cards in that lane MUST be moved to another lane or deleted according to user confirmation. When a lane contains no cards, the system MUST NOT prompt the user to select a target lane for card relocation.

#### Scenario: Delete empty lane

- **WHEN** the user deletes a lane that contains no cards
- **THEN** the lane is removed from the board after confirmation, without prompting for a target lane

#### Scenario: Delete lane with cards

- **WHEN** the user deletes a lane that contains cards and confirms relocation
- **THEN** the lane is removed and its cards are moved to the selected target lane
