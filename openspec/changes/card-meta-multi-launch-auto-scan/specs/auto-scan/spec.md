# auto-scan Specification

## Purpose
Automatically discover Git projects in a local directory and batch-create project cards from them, reducing the manual effort of adding each project individually.

## Requirements

### Requirement: User can select a directory to scan

The system SHALL allow the user to select a local directory (default suggestion: `~/company`) to scan for projects.

#### Scenario: Select directory via file picker
- **WHEN** the user clicks "Scan Directory" and selects a folder
- **THEN** the system begins scanning the selected directory for projects

#### Scenario: Default directory suggestion
- **WHEN** the scan feature is first used
- **THEN** the system suggests `~/company` as the default scan directory (if the UI allows path input)

### Requirement: Scanning discovers Git repositories

The system SHALL identify Git repositories (directories containing a `.git` subdirectory) as project candidates during a scan.

#### Scenario: Scan finds Git repos
- **WHEN** the user scans a directory containing subdirectories with `.git` folders
- **THEN** each Git repository is listed as a project candidate

#### Scenario: Non-Git directories are skipped
- **WHEN** the scanned directory contains subdirectories without `.git`
- **THEN** those directories are not included in the project candidates list

### Requirement: User can select which discovered projects to add

The system SHALL present the list of discovered projects to the user with checkboxes, allowing selection of which projects to add as cards.

#### Scenario: Select all discovered projects
- **WHEN** the user selects all discovered projects and confirms
- **THEN** all selected projects are added as cards to the target lane

#### Scenario: Select subset of projects
- **WHEN** the user selects only some discovered projects and confirms
- **THEN** only the selected projects are added as cards

#### Scenario: Cancel scan import
- **WHEN** the user cancels the scan dialog
- **THEN** no cards are created and the board remains unchanged

### Requirement: User can choose target lane for scanned projects

The system SHALL allow the user to select which lane the scanned project cards will be added to.

#### Scenario: Add scanned projects to "Active" lane
- **WHEN** the user selects "Active" as the target lane and confirms the scan import
- **THEN** all selected project cards are created in the "Active" lane

### Requirement: Scanned cards use default editor as primary target

Cards created from scanned projects SHALL use the global default editor as their primary launch target.

#### Scenario: Scanned cards inherit default editor
- **WHEN** the default editor is "cursor" and the user imports scanned projects
- **THEN** the created cards have "cursor" as their primary launch target

### Requirement: Scan depth is configurable or bounded

The system SHALL limit scan depth to avoid excessive filesystem traversal. The default maximum depth SHALL be 2 levels.

#### Scenario: Deeply nested repos are not found
- **WHEN** the user scans a directory and a Git repo exists at a depth greater than the maximum
- **THEN** that repo is not included in the discovered projects

### Requirement: Duplicate detection

The system SHALL detect when a discovered project's path matches an existing card's path and mark it as already added.

#### Scenario: Existing project marked as duplicate
- **WHEN** the user scans a directory containing a project that already has a card on the board
- **THEN** that project is shown in the list but marked as already added and is unchecked by default
