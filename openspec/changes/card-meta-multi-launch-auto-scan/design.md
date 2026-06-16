## Context

Dock is a lane-based project launch board stored in browser localStorage. Currently each card has a single launch target (editor), no metadata, and must be added manually. The user wants to evolve it into a more powerful efficiency tool with three key additions:

1. **Card metadata** — store and quickly copy project info (staging/prod URLs, credentials)
2. **Multi-launch** — each card can be opened in any supported tool, not just one
3. **Auto-scan** — scan a local directory for Git repos and batch-create cards

The app is a React SPA with no backend, using URL schemes to launch native apps. Finder/Terminal launch requires a custom macOS URL handler app.

## Goals / Non-Goals

**Goals:**
- Users can see and copy key project metadata without opening an editor
- Users can launch any project in Cursor, VS Code, Finder, or Terminal with one click
- Users can batch-import projects by scanning a directory
- All existing data is migrated seamlessly (schema v3 → v4)
- UI remains efficient and dense (efficiency tool positioning, not decorative)

**Non-Goals:**
- No file preview / content reading (user explicitly excluded this)
- No backend server — all logic stays in the browser
- No cloud sync — localStorage remains the storage layer
- No theme/visual redesign beyond what's needed for new features

## Decisions

### 1. Data model: `metadata` object on ProjectCard

Add an optional `metadata` field to `ProjectCard` with shape:
```ts
{
  stagingUrl?: string;
  productionUrl?: string;
  username?: string;
  password?: string;
}
```

**Rationale:** Simple flat structure, easy to serialize and migrate. All fields optional for backward compatibility.

**Alternatives considered:**
- Free-form key-value metadata → overkill for current needs, harder to build UI for
- Nested `credentials` object → unnecessary indirection for 4 fields

### 2. Multi-launch: primary target + all-target quick buttons

Each card retains a `primaryTarget` (reuses existing `editor` field) as the default launch. Hovering/focusing the card reveals compact icon buttons for all four launch targets.

**Rationale:** Keeps the primary interaction (click to open) unchanged. Secondary launch options discoverable on hover without cluttering the default view.

**Alternatives considered:**
- Right-click menu → slower, less discoverable
- Dropdown on card → heavier UI, more clicks
- Separate cards per launch target → duplicates clutter

### 3. Auto-scan: File System Access API with directory picker

Use the browser's File System Access API (`window.showDirectoryPicker()`) to let users select a directory, then traverse it to find `.git` directories. Fallback to a manual path input for browsers that don't support it.

**Rationale:** Native browser API, no server needed. Users grant explicit access per directory. Chrome-based browsers (which most developers use) support it well.

**Alternatives considered:**
- `<input type="file" webkitdirectory>` — also works, but FSA gives more control
- Electron app — overkill, adds complexity
- Backend service — breaks the "no server" philosophy

**Scan algorithm:**
- BFS/DFS from selected root, max depth 2 (configurable)
- Check for `.git` subdirectory to identify repos
- Use directory name as card name
- Deduplicate against existing card paths

### 4. Schema version bump to v4

Bump `schemaVersion` from 3 to 4. Migration adds empty `metadata: {}` to cards that don't have it. The existing `editor` field continues as the primary launch target (no rename needed for now).

**Rationale:** Minimal migration, fully backward compatible. Keeping `editor` field name avoids unnecessary churn.

### 5. Metadata display: compact hover/expand

Metadata appears in a compact row below the card name on hover/focus, or via an expand toggle. Password is masked by default with an eye icon to reveal. Copy buttons use the Clipboard API.

**Rationale:** Keeps the dense layout intact. Metadata is "one click away" but not always visible.

## Risks / Trade-offs

- **[Risk] File System Access API browser support** → Only Chromium-based browsers support it. Mitigation: fall back to manual path input or note the requirement.
- **[Risk] Password security in localStorage** → Passwords stored in plain text in localStorage is not secure. Mitigation: clear warning in UI, note that this is for convenience only, not for high-security credentials.
- **[Risk] Card UI becoming cluttered** → Adding metadata + multi-launch buttons could make cards busy. Mitigation: hide secondary actions behind hover, keep the default view minimal.
- **[Trade-off] Scan depth limit** → Depth 2 may miss nested monorepos, but deeper scans are slower. Mitigation: make depth configurable in settings.
- **[Trade-off] Schema v4 keeps `editor` field name** → Naming doesn't match "primary target" concept, but avoids migration churn. Can be cleaned up later.

## Migration Plan

1. Schema v3 → v4 migration adds `metadata: {}` to each card
2. Existing `editor` field is used as the primary launch target (no change)
3. Export/import updated to include metadata fields
4. No rollback needed — v4 data with empty metadata is loadable by v3 code (extra fields ignored)

## Open Questions

- Should the scan feature live in Settings, in the header, or in each lane's header?
- Should metadata be visible in a tooltip, an expandable section, or both?
- Do we need a "master password" or any encryption for stored passwords? (Likely not for v1, but worth discussing)
- Should scanned cards be added at the top or bottom of the target lane?
