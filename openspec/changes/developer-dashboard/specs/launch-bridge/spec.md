## ADDED Requirements

### Requirement: Bridge exposes health endpoint

The launch bridge SHALL expose a health endpoint on localhost that the dashboard can poll to determine availability.

#### Scenario: Health check succeeds when bridge is running

- **WHEN** the dashboard sends a request to the bridge health endpoint
- **THEN** the bridge responds with a success status indicating it is ready

### Requirement: Bridge opens project folders on macOS

The launch bridge SHALL accept requests to reveal a project folder in Finder on macOS.

#### Scenario: Open valid folder path

- **WHEN** the dashboard sends a folder launch request with an existing absolute path
- **THEN** the bridge executes the macOS folder open action for that path and returns success

#### Scenario: Reject missing folder path

- **WHEN** the dashboard sends a folder launch request with a path that does not exist
- **THEN** the bridge returns an error response and does not execute a launch command

### Requirement: Bridge launches configured editors

The launch bridge SHALL accept requests to open a project path in Cursor, VS Code, or a user-defined custom command.

#### Scenario: Launch Cursor

- **WHEN** the dashboard sends an editor launch request with editor "cursor" and a valid path
- **THEN** the bridge opens the path in Cursor and returns success

#### Scenario: Launch VS Code

- **WHEN** the dashboard sends an editor launch request with editor "vscode" and a valid path
- **THEN** the bridge opens the path in VS Code and returns success

#### Scenario: Launch custom command

- **WHEN** the dashboard sends an editor launch request with editor "custom" and a command template containing `{path}`
- **THEN** the bridge substitutes the path into the command, executes it, and returns success

### Requirement: Bridge binds to localhost only

The launch bridge SHALL listen on `127.0.0.1` only and MUST NOT accept connections from non-local interfaces in v1.

#### Scenario: Bridge listens on localhost

- **WHEN** the bridge process starts with default configuration
- **THEN** it accepts HTTP requests only on the configured localhost port

### Requirement: Bridge restricts cross-origin access

The launch bridge SHALL enable CORS only for configured dashboard origins.

#### Scenario: Allow dashboard origin

- **WHEN** a request originates from an allowed dashboard origin
- **THEN** the bridge includes CORS headers permitting the request

#### Scenario: Block unknown origin

- **WHEN** a request originates from a non-allowed origin
- **THEN** the bridge does not permit cross-origin access from that origin
