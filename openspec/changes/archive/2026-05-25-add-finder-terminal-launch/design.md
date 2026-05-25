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
- Provide a one-time-install URL handler for Finder and Terminal where browsers cannot navigate directly
- Document how `lsregister` fits into discovery vs runtime

**Non-Goals:**

- Runtime `lsregister` calls from the web app (browser cannot execute shell commands)
- Windows/Linux launch support
- iTerm2, Warp, Ghostty, or other terminal emulators (Terminal.app only in v1)
- Launch success/failure detection from the browser
- Reintroducing the full launch bridge
- Committing compiled `.app` bundles to git

## Decisions

### 1. Static launch registry in code (not runtime lsregister)

**Choice:** Define a `LAUNCH_TARGETS` map in `launch.ts`:

| Target | URL pattern | Source |
|--------|-------------|--------|
| `cursor` | `cursor://file{path}` | Info.plist / lsregister `cursor:` |
| `vscode` | `vscode://file{path}` | Info.plist / lsregister `vscode:` |
| `finder` | `dock-finder://{path}` | Custom handler (see decision 2) |
| `terminal` | `dock-terminal://{path}` | Custom handler (see decision 2) |

Browser navigates to (example):
- `dock-finder:///Users/doer/dev/dock`
- `dock-terminal:///Users/doer/dev/dock`

**Rationale:** The web app runs in a browser and cannot call `lsregister`. Schemes for the four targets are stable and known; a static map is simpler and testable.

**Role of `lsregister`:** Use as a **dev-time validation tool**, not runtime discovery:

```bash
npm run verify:schemes
```

This confirms registered schemes on the developer's machine. It cannot replace the static map because:

1. Browsers cannot run shell commands
2. `lsregister -dump` output is verbose and unstructured (grep is fragile)
3. Terminal.app has no directory URL binding to discover — the gap must be filled explicitly

**Alternatives considered:**

- **Runtime lsregister in a local helper daemon** — rejected; reintroduces a background process
- **Parse lsregister at build time to generate `launch.ts`** — overkill for four fixed targets; optional future enhancement
- **Read Info.plist at build time** — same overkill; static map sufficient

### 2. Finder and Terminal launch via Swift URL handler app

**Choice:** Ship a minimal macOS app built from source at `tools/dock-terminal-handler/`:

1. **Source:** `handler.swift` + `Contents/Info.plist` register `dock-finder://` and `dock-terminal://`
2. **Runtime:** Swift binary receives URLs via `NSApplicationDelegate.application(_:open:)` and runs `/usr/bin/open`:
   - Terminal: `open -a Terminal file://{path}`
   - Finder: `open -a Finder {path}`
3. **URL parsing:** Accepts `dock-*:///{path}` (primary) and legacy `dock-*://open/{path}`
4. **Build:** `npm run build:handler` compiles with `swiftc`, copies Info.plist, ad-hoc signs
5. **Install:** `npm run install:handler` removes stale `~/Applications/DockTerminalHandler.app`, copies fresh bundle, re-signs, runs `lsregister -f`, unregisters repo/trash copies

The compiled `.app` (`tools/dock-terminal-handler.app`) is a **build artifact** — gitignored, not committed.

**Rationale:** Browsers block direct `file://` navigation. Terminal.app has no browser-launchable directory URL scheme. A native Swift handler is more reliable than an AppleScript applet: AppleScript bundles run from an embedded `applet` binary that does not update when only `main.scpt` is copied, which caused silent launch failures in practice.

**Alternatives considered:**

- **Native `file://` for Finder** — rejected; browsers block direct file URL navigation
- **AppleScript applet handler** — rejected after production issues; stale embedded binary vs updated script
- **Depend on Hatch (`terminal://default/path`)** — external dependency; URL format not under our control
- **Reintroduce Node bridge** — rejected per prior design
- **Commit pre-built `.app` to git** — rejected; binary drift, arch lock-in, noisy diffs

### 3. Rename type conceptually but keep field name `editor`

**Choice:** Extend `EditorType` to `"cursor" | "vscode" | "finder" | "terminal"`. Keep the JSON field name `editor` to avoid a broad rename; update `editorLabel()` to return human labels for all four.

**Rationale:** Minimal migration surface. The field name is slightly misleading for Finder/Terminal but changing to `launchTarget` would touch every reference and exported JSON field.

### 4. Schema version bump to 3

**Choice:** Bump `schemaVersion` from `2` to `3`. v2 boards load unchanged (cards with `cursor`/`vscode` remain valid). New values `finder`/`terminal` accepted only in v3 validation.

**Migration:** On load, if `schemaVersion === 2`, set to `3` in memory and save. No card field changes needed for existing data.

### 5. UI updates

**Choice:** Add "Finder" and "Terminal" options to:

- `CardFormModal` editor `<select>`
- `SettingsPanel` default editor `<select>`

Toast message: "Opening in Finder…" / "Opening in Terminal…" (informational, same pattern as editors).

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Finder and Terminal require one-time handler install | Document in README; `npm run install:handler`; toast on launch is informational only |
| Browser cannot confirm app opened | Informational toast only (existing limitation) |
| Handler app lacks Apple notarization | Personal tool; ad-hoc signed on install; Gatekeeper may prompt once |
| Stale Launch Services registrations (repo/trash copies) | `install:handler` unregisters stale bundles before `lsregister -f` |
| `lsregister` grep is fragile for automated discovery | Use only as dev validation; static map is source of truth |
| AppleScript applet binary drift | Replaced with Swift compile-from-source workflow |

## Migration Plan

1. Ship code + handler source (`handler.swift`, build/install scripts)
2. On first load, v2 boards auto-migrate to v3 in memory and save
3. User runs `npm run build:handler && npm run install:handler` once for Finder and Terminal support
4. **Rollback:** Revert commit; v3 localStorage still readable if v2 code treats unknown editor values as fallback

## Open Questions

- None blocking — Terminal handler approach confirmed as necessary given lsregister/Info.plist findings
