## 1. Design Tokens & Global Styles

- [x] 1.1 Add semantic CSS custom properties to `index.css` (background, foreground, muted, border, primary, surface-hover, ring, transition-ui)
- [x] 1.2 Add `prefers-reduced-motion` rule to disable non-essential transitions
- [x] 1.3 Add `@media (pointer: coarse)` utility class or pattern for always-visible overflow on touch devices

## 2. Shortcut Tile Refactor

- [x] 2.1 Refactor `ProjectCard.tsx` from boxed card to compact flat row (~40px height, thin left color stripe)
- [x] 2.2 Remove inline path display; add `title` tooltip with full path
- [x] 2.3 Make launch button the primary row click target with descriptive `aria-label`
- [x] 2.4 Move Edit and Delete into an overflow dropdown menu (⋯); show menu + drag handle on hover/focus-within
- [x] 2.5 Ensure drag handle retains 44×44px hit area and existing dnd-kit sortable behavior
- [x] 2.6 Remove box-shadow and heavy border/background classes from tile

## 3. Lane Column Refactor

- [x] 3.1 Refactor `LaneColumn.tsx` to divider-column layout (remove filled panel background and rounded box)
- [x] 3.2 Slim lane header to compact uppercase label with hover-revealed actions
- [x] 3.3 Replace large dashed empty-state box with single-line compact placeholder
- [x] 3.4 Adjust column width to `min-w-[220px] max-w-[280px]` with vertical divider between lanes

## 4. Board & Header Chrome

- [x] 4.1 Slim `Header.tsx` to single-line wordmark + settings icon button
- [x] 4.2 Reduce padding and remove redundant "Lanes" section label in `Board.tsx`
- [x] 4.3 Update drag overlay in `Board.tsx` to match new flat tile dimensions

## 5. Verification

- [x] 5.1 Seed or manually add 20 shortcuts across 4 lanes and verify no inner-lane scroll at 1440×900
- [x] 5.2 Verify keyboard tab order and visible focus rings on all interactive elements
- [x] 5.3 Verify launch still opens `cursor://file/...` and VS Code URLs correctly
- [x] 5.4 Spot-check responsive layout at 375px and 1024px widths
