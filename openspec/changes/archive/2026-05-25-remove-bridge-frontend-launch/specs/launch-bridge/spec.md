## REMOVED Requirements

### Requirement: Bridge exposes health endpoint

**Reason**: Launch bridge package removed; frontend uses URL schemes directly

**Migration**: Remove bridge process and bridge status UI from dashboard

### Requirement: Bridge opens project folders on macOS

**Reason**: Folder launch out of scope for frontend-only model

**Migration**: Not available without future local helper or browser extension

### Requirement: Bridge launches configured editors

**Reason**: Replaced by `editor-url-launch` capability using URL schemes

**Migration**: Card clicks navigate to `cursor://file...` or `vscode://file...`

### Requirement: Bridge binds to localhost only

**Reason**: Bridge package deleted

**Migration**: No action required

### Requirement: Bridge restricts cross-origin access

**Reason**: Bridge package deleted

**Migration**: No action required
