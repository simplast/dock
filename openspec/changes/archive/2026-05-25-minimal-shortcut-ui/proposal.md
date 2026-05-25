## Why

The current Dock board uses heavy card chrome—dark filled backgrounds, thick borders, always-visible action buttons, and full path text—that makes each shortcut feel bulky. With a typical personal setup of ~20 project shortcuts across a few lanes, the board becomes visually noisy and harder to scan at a glance. A minimal, flat presentation will keep launch as the primary action while making dense layouts readable and intuitive.

## What Changes

- Redesign shortcut tiles to a **minimal flat style**: no card shadows, lighter surfaces, color accent as a thin left stripe or dot instead of heavy chrome
- **Hide secondary actions** (edit, delete, drag) behind hover/focus or a compact overflow menu so 20+ entries stay scannable
- **Remove path from default tile view**; show path only in tooltip or edit modal
- Slim down lane columns: lighter headers, reduced padding, subtle dividers instead of boxed columns
- Introduce **semantic design tokens** (CSS variables) aligned with a flat minimal palette; **default to light theme** (dark theme optional later via tokens)
- Compact empty states and header chrome to maximize space for shortcuts
- Apply token-based styling to modals and overlays (`CardFormModal`, `SettingsPanel`, `Toast`)
- Preserve all existing behavior: drag-and-drop, lane management, editor URL launch (`cursor://file/...`), localStorage persistence

## Capabilities

### New Capabilities

- `minimal-ui`: Visual presentation rules for flat minimal shortcut tiles, lane chrome, design tokens, density targets for ~20 shortcuts, and interaction patterns (primary click = launch, secondary actions on demand)

### Modified Capabilities

- `project-shortcuts`: Card visual identity requirement changes—minimal tile presentation, path hidden by default, secondary actions not always visible
- `lane-board`: Lane column presentation changes—lighter chrome, compact headers, density-friendly layout for many cards per lane

## Impact

- **Frontend components**: `ProjectCard.tsx`, `LaneColumn.tsx`, `Board.tsx`, `Header.tsx`, `CardFormModal.tsx`, `SettingsPanel.tsx`, `Toast.tsx`, `index.css`
- **No data model or API changes** — board schema and launch logic unchanged
- **No new dependencies** — styling and component structure only; continue using Tailwind CSS and existing `@dnd-kit` setup
