## Context

Dock cards store an `editor` field (`cursor` | `vscode`) and launch via `apps/web/src/lib/launch.ts` using custom URL schemes (`cursor://file…`, `vscode://file…`). The launch bridge was removed in favor of frontend-only URL navigation.

Users now want Finder and Terminal.app as launch targets. The question arose whether macOS Launch Services (`lsregister -dump`) can discover the URL schemes needed.

**What `lsregister` shows today:**

| App | URL bindings in lsregister | Info.plist `CFBundleURLSchemes` |
|-----|---------------------------|----------------------------------|
| Cursor | `cursor:` | `cursor` |
| VS Code | `vscode:` (when installed) | `vscode` |
| Finder | `file:`, `afp:`, `ftp:`, `smb:`, … | `file` (default handler) |
| Terminal.app | `telnet:`, `ssh:`, `x-man-page:` only | No directory-opening scheme |

Finder is the macOS default handler for `file://` URLs. Terminal.app accepts `telnet://`, `ssh://`, and `x-man-page://` but **does not register a URL scheme for opening a local directory** — confirmed in both Info.plist and `lsregister -dump`.

From CLI, `open -a Terminal file:///path` works, but browsers cannot invoke `open`; they can only navigate to registered URL schemes.

## Goals / Non-Goals

**Goals:**

- Support `finder` and `terminal` as card launch targets alongside `cursor` and `vscode`
- Keep frontend-only launch model (no Node bridge)
- Use native macOS URL schemes where they exist
- Provide a one-time-install URL handler for Terminal where no native scheme exists
- Document how `lsregister` fits into discovery vs runtime

**Non-Goals:**

- Runtime `lsregister` calls from the web app (browser cannot execute shell commands)
- Windows/Linux launch support
- iTerm2, Warp, Ghostty, or other terminal emulators (Terminal.app only in v1)
- Launch success/failure detection from the browser
- Reintroducing the full launch bridge

## Decisions

### 1. Static launch registry in code (not runtime lsregister)

**Choice:** Define a `LAUNCH_TARGETS` map in `launch.ts`:

| Target | URL pattern | Source |
|--------|-------------|--------|
| `cursor` | `cursor://file{path}` | Info.plist / lsregister `cursor:` |
| `vscode` | `vscode://file{path}` | Info.plist / lsregister `vscode:` |
| `finder` | `file://{path}` | Finder Info.plist / lsregister `file:` |
| `terminal` | `dock-terminal://open/{path}` | Custom handler (see decision 3) |

**Rationale:** The web app runs in a browser and cannot call `lsregister`. Schemes for the four targets are stable and known; a static map is simpler and testable.

**Role of `lsregister`:** Use as a **dev-time validation tool**, not runtime discovery:

```bash
lsregister -dump | grep -i "bindings:" | grep -E "cursor:|vscode:|file:"
```

This confirms registered schemes on the developer's machine and can be scripted in CI or a `npm run verify:schemes` check. It cannot replace the static map because:

1. Browsers cannot run shell commands
2. `lsregister -dump` output is verbose and unstructured (grep is fragile)
3. Terminal.app has no directory URL binding to discover — the gap must be filled explicitly

**Alternatives considered:**

- **Runtime lsregister in a local helper daemon** — rejected; reintroduces a background process
- **Parse lsregister at build time to generate `launch.ts`** — overkill for four fixed targets; optional future enhancement
- **Read Info.plist at build time** — same overkill; static map sufficient

### 2. Finder launch via `file://` URL

**Choice:** Navigate to `file://{absolutePath}` (e.g. `file:///Users/doer/dev/dock`).

Paths MUST be absolute (start with `/`). Use three slashes after `file:` for absolute paths (`file:///Users/...`). The browser encodes the URL; no manual slash encoding needed beyond ensuring the path is absolute.

**Rationale:** Finder registers as the default handler for the `file:` scheme (`LSIsAppleDefaultForScheme: true` in Info.plist). This works from Chrome/Arc/Safari on macOS without any extra install.

**Alternatives considered:**

- **`openlocation:` or AppleScript URL** — not a registered browser-handoff scheme
- **Custom `finder://` scheme** — unnecessary when native `file://` works

### 3. Terminal launch via bundled URL handler app

**Choice:** Ship a minimal macOS app at `tools/dock-terminal-handler/` that:

1. Registers `dock-terminal://` URL scheme in its Info.plist
2. On URL open, parses the path segment and runs `open -a Terminal file://{path}` (or passes the path as Terminal's working-directory argument)
3. Is installed once by the user: copy to `~/Applications`, open once, optionally run `lsregister -f ~/Applications/DockTerminalHandler.app`

Browser navigates to: `dock-terminal://open/Users/doer/dev/dock`

**Rationale:** Terminal.app has no browser-launchable directory URL scheme. A ~200-line AppleScript/Swift helper is the lightest way to bridge browser → Terminal without a Node bridge. Same pattern as [Hatch](https://github.com/nerves76/hatch) (`terminal://`) but scoped to Dock's needs.

**Alternatives considered:**

- **Depend on Hatch (`terminal://default/path`)** — external dependency; user must install separately; URL format not under our control
- **Use `ssh://localhost` hack** — wrong semantics, unreliable
- **Reintroduce Node bridge for terminal only** — rejected per prior design
- **Skip Terminal, Finder only** — rejected; user explicitly requested Terminal.app

### 4. Rename type conceptually but keep field name `editor`

**Choice:** Extend `EditorType` to `"cursor" | "vscode" | "finder" | "terminal"`. Keep the JSON field name `editor` to avoid a broad rename; update `editorLabel()` to return human labels for all four.

**Rationale:** Minimal migration surface. The field name is slightly misleading for Finder/Terminal but changing to `launchTarget` would touch every reference and exported JSON field.

### 5. Schema version bump to 3

**Choice:** Bump `schemaVersion` from `2` to `3`. v2 boards load unchanged (cards with `cursor`/`vscode` remain valid). New values `finder`/`terminal` accepted only in v3 validation.

**Migration:** On load, if `schemaVersion === 2`, set to `3` in memory and save. No card field changes needed for existing data.

### 6. UI updates

**Choice:** Add "Finder" and "Terminal" options to:

- `CardFormModal` editor `<select>`
- `SettingsPanel` default editor `<select>`

Toast message: "Opening in Finder…" / "Opening in Terminal…" (informational, same pattern as editors).

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Terminal requires one-time handler install | Document in README; first Terminal launch shows toast with install link |
| Browser cannot confirm app opened | Informational toast only (existing limitation) |
| `file://` URL may behave differently across browsers | Test Chrome/Arc/Safari; document known quirks |
| Handler app not code-signed | Personal tool; user installs locally; Gatekeeper may prompt once |
| `lsregister` grep is fragile for automated discovery | Use only as dev validation; static map is source of truth |

## Migration Plan

1. Ship code + handler app
2. On first load, v2 boards auto-migrate to v3 in memory and save
3. User installs handler app once for Terminal support
4. **Rollback:** Revert commit; v3 localStorage still readable if v2 code treats unknown editor values as fallback

## Open Questions

- None blocking — Terminal handler approach confirmed as necessary given lsregister/Info.plist findings
