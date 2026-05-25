## Context

Dock is a personal developer launch board: project shortcuts live on a Kanban-style lane board and open in Cursor or VS Code via URL schemes (`cursor://file/Users/doer/dev/dock`). The current UI uses dark, boxed cards with borders, shadows, always-visible Edit/Delete buttons, and truncated path text—each tile occupies significant vertical space.

A typical user maintains ~20 shortcuts across 2–4 lanes. At that density the heavy card chrome creates visual clutter and slows scanning. The user wants a **minimal mode**: flat, lightweight tiles where launch is obvious and secondary actions stay out of the way.

Design direction comes from ui-ux-pro-max **Flat Design** recommendations: no shadows/gradients, typography-focused, simple hover (color/opacity), 150–200ms transitions, semantic color tokens, WCAG AA contrast, 44×44px touch targets for interactive controls.

## Goals / Non-Goals

**Goals:**

- Make ~20 shortcuts scannable in one viewport without horizontal scroll on a 1440px display (typical: 4 lanes × 5 cards)
- Reduce per-tile visual weight: flat surface, thin color accent, single-line name, no path in default view
- Keep **primary click = launch editor** as the dominant affordance
- Move edit, delete, and drag handles to hover/focus-revealed controls or a compact overflow menu
- Slim lane columns: transparent/light dividers instead of boxed `#0f172a` panels
- Introduce CSS custom properties for semantic colors (light + dark) so theming is consistent
- Preserve drag-and-drop, lane CRUD, localStorage persistence, and URL-scheme launch unchanged

**Non-Goals:**

- Changing data model, storage schema, or launch mechanism
- Adding search, filtering, or keyboard launcher (future enhancement)
- Replacing lane board with a single grid (lanes remain the organizational model)
- Icon picker or favicon detection per project
- Light mode as default (dark remains default; tokens support both)

## Decisions

### 1. Tile anatomy: compact row, not card box

**Choice:** Each shortcut renders as a **flat row** (~36–40px height): thin left color stripe (3px), project name (truncated), optional editor badge on hover. No background fill by default; subtle `hover:bg-surface-hover` on interaction.

**Rationale:** At 20 items, vertical rhythm matters more than card elevation. A row list within each lane matches macOS Finder / Raycast mental models for dense shortcuts.

**Alternatives considered:**
- Grid of square tiles — harder to read names at small sizes; wastes horizontal space in narrow lanes
- Keep boxed cards but smaller — still reads as "heavy" due to borders and padding stacks

### 2. Secondary actions: reveal on hover/focus, overflow on touch

**Choice:**
- **Desktop:** Drag handle (⋮⋮) and overflow menu (⋯) appear on row hover or keyboard focus-within
- **Touch / no hover:** Overflow menu always visible but icon-only at 44×44px hit area; drag via long-press or dedicated drag handle in menu (keep existing dnd-kit handle)
- Edit and Delete live inside overflow dropdown, not inline buttons

**Rationale:** Removes 2 always-visible buttons per tile × 20 = 40 fewer UI elements on screen.

### 3. Path visibility: tooltip only

**Choice:** Hide `card.path` from the default tile. Show full path in `title` attribute tooltip and in the edit modal.

**Rationale:** Paths are long and repetitive; name is the scan key. Tooltip preserves discoverability without clutter.

### 4. Lane column chrome: divider columns, not boxes

**Choice:**
- Remove filled column background and rounded border box
- Lane header: small caps label (`text-xs uppercase tracking-wide text-muted`) + inline actions on hover
- Columns separated by 1px vertical divider (`border-r border-border`)
- Column width: `min-w-[220px] max-w-[280px]` (down from fixed `w-80`)
- Empty lane: single-line dashed placeholder, not a large bordered box

**Rationale:** Columns become regions, not containers—reduces nested-box feeling.

### 5. Design tokens in CSS

**Choice:** Define semantic tokens in `index.css`:

```css
:root {
  --color-background: #0b0f14;
  --color-surface: transparent;
  --color-surface-hover: rgba(255, 255, 255, 0.04);
  --color-foreground: #e5e7eb;
  --color-muted: #94a3b8;
  --color-border: rgba(255, 255, 255, 0.08);
  --color-primary: #0d9488;
  --color-ring: #0d9488;
  --transition-ui: 150ms ease;
}
```

Use Tailwind arbitrary values or `@theme` mapping where practical. Dark mode stays default (`color-scheme: dark`).

**Rationale:** Aligns with ui-ux-pro-max token-driven theming; enables future light mode toggle without component rewrites.

### 6. Header minimization

**Choice:** Single-line header: "Dock" wordmark + settings icon button. Remove subtitle tagline from default view (or move to settings/about).

**Rationale:** Reclaims ~24px vertical space; subtitle adds little for daily use.

### 7. Density target validation

**Choice:** Design for this layout benchmark:
- Viewport: 1440×900
- Header: ~48px
- Board padding: 24px
- 4 lanes × ~5 cards each = 20 shortcuts visible without vertical scroll inside lanes

Each tile ~40px + 4px gap → ~220px per lane content height for 5 items.

### 8. Accessibility preserved

**Choice:**
- Launch button remains a real `<button>` with descriptive label ("Open {name} in Cursor")
- Focus ring on all interactive elements (`ring-2 ring-ring`)
- `prefers-reduced-motion: reduce` disables transform transitions on drag overlay
- Overflow menu keyboard navigable; drag handle has `aria-label`

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Hidden actions reduce discoverability for new users | First-run hint in empty state; overflow icon visible at reduced opacity even without hover |
| Smaller drag targets harder to grab | Expand hit area with padding; keep 44px touch target on handle |
| Removing path from view hides wrong-path errors | Show path in edit modal; tooltip on hover |
| Flat style may feel too sparse | Color accent stripe preserves identity; hover state gives feedback |
| Touch devices lack hover reveal | Always show overflow icon on coarse pointer (`@media (pointer: coarse)`) |

## Migration Plan

Pure frontend restyle — no data migration.

1. Update CSS tokens in `index.css`
2. Refactor `ProjectCard.tsx` to row tile layout
3. Refactor `LaneColumn.tsx` to divider-column layout
4. Slim `Header.tsx` and `Board.tsx` chrome
5. Manual QA with 20 seeded shortcuts across 4 lanes at 375px, 1024px, 1440px widths

**Rollback:** Revert component/CSS commits; localStorage data unaffected.

## Open Questions

- Should editor badge (Cursor/VS Code) show on every tile or only in overflow? **Proposal:** icon/badge on hover only to reduce noise.
- Light mode toggle in settings now or defer? **Proposal:** defer; ship tokens that support it later.
