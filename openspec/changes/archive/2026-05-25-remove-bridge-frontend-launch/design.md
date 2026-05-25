## Context

The `dock` dashboard ships as a monorepo with `apps/web` (React SPA) and `bridge/` (Express server on `127.0.0.1:9473`). Card clicks POST to the bridge, which runs `cursor`, `code`, or `open` shell commands. The user confirmed that Cursor opens directly via URL scheme: `cursor://file/Users/doer/dev/dock`.

For a personal macOS dashboard where the only required launch action is opening an editor, the bridge adds a second process and failure mode without unique capability.

## Goals / Non-Goals

**Goals:**

- Single-process dev experience: `npm run dev` starts only the Vite web app
- Launch Cursor and VS Code from card clicks using URL schemes
- Remove all bridge-related code, UI, and dependencies
- Simplify card model: name, path, editor (`cursor` | `vscode`), color, lane
- Migrate existing localStorage board data without data loss for core fields

**Non-Goals:**

- Opening Finder folders (deferred indefinitely)
- Custom shell commands
- Launch success/failure detection from the browser
- Windows/Linux URL scheme support in this change
- Changes to lane board behavior or drag-and-drop

## Decisions

### 1. URL scheme format

**Choice:**

| Editor | URL pattern |
|--------|-------------|
| Cursor | `cursor://file{absolutePath}` e.g. `cursor://file/Users/doer/dev/dock` |
| VS Code | `vscode://file{absolutePath}` e.g. `vscode://file/Users/doer/dev/project` |

Paths MUST be absolute (start with `/`). No encoding of slashes beyond what the browser applies when setting `location.href`.

**Rationale:** User-verified Cursor format. VS Code follows the same convention as Cursor (VS Code fork pattern).

**Alternatives considered:**
- Hidden `<a target="_blank">` click — equivalent; use `window.location.assign()` or anchor click, either works
- Keep bridge as fallback — rejected; user wants bridge fully removed

### 2. Launch implementation

**Choice:** New module `apps/web/src/lib/launch.ts`:

```ts
export function launchEditor(path: string, editor: "cursor" | "vscode"): void {
  const scheme = editor === "cursor" ? "cursor" : "vscode";
  window.location.assign(`${scheme}://file${path}`);
}
```

Show a brief non-blocking toast: "Opening in Cursor…" (informational, not success confirmation).

**Rationale:** Simplest approach; no async, no bridge health check.

### 3. Remove bridge package entirely

**Choice:** Delete `bridge/` directory; remove from workspaces, root scripts, README, and all web imports.

**Rationale:** No fallback path requested. Keeping dead code creates confusion.

### 4. Simplified data model (schema v2)

**Choice:** Bump `schemaVersion` from `1` to `2`. Remove from `ProjectCard`:

- `openMode`
- `customCommand`
- `editor: "custom" | "none"`

On load, if `schemaVersion === 1`, migrate:

- Drop `openMode`, `customCommand`
- Map `editor: "custom" | "none"` → default from settings (`cursor`)

**Rationale:** Clean model going forward; migration preserves lanes, cards, order, names, paths, colors.

### 5. UI simplifications

**Choice:**

- Remove `BridgeProvider`, bridge status in header, offline card disabling
- Remove open mode and custom command fields from `CardFormModal`
- Remove `editor: none` and `custom` options from editor select
- Settings panel keeps default editor (`cursor` | `vscode` only)

### 6. Root scripts

**Choice:**

```json
{
  "dev": "npm run dev -w web",
  "build": "npm run build -w web",
  "start": "npm run preview -w web"
}
```

Remove `concurrently` devDependency.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Browser cannot confirm editor opened | Informational toast only; document limitation in README |
| VS Code URL scheme untested on user's machine | Same pattern as verified Cursor format; note in README for user to verify |
| Old exported JSON with v1 fields | Import migration applies same v1→v2 transform |
| Safari/protocol handler quirks | Accept as platform limitation; macOS + Chrome/Arc typical for dev tools |

## Migration Plan

1. Deploy code changes
2. On first load, `loadBoard()` detects `schemaVersion: 1` and migrates to v2 in memory, then saves
3. No bridge process to stop — users simply stop running it
4. **Rollback:** Revert git commit; v2 localStorage still readable if v1 code ignores extra fields (partial), but full rollback may need export before upgrade

## Open Questions

- None blocking — Cursor URL format confirmed by user
