# Working rules for this repo

Standing rules from the project owner. Follow them for every change; details live in
`docs/SETUP.md`.

## Norvault playgrounds (`apps/norvault`)

- Every custom component with controls uses `PlaygroundLayout`
  (`components/playground/playground-layout.tsx`). Don't build a separate frame.
- **The preview must never be cut off.** Keep the default preview height at 600px
  (don't pass a larger `previewHeight`). The layout caps it at the room beside the
  sticky controls (`min(600px, max(360px, calc(100dvh - 175px)))`), so the tabs stay
  right under the navbar (top 88px) and the preview's bottom lines up with the
  controls on short screens. If you change the tabs row, navbar or gaps, update that
  175px and re-check.
- Verify each new playground at viewport heights 700 / 800 / 900 / 1100: tabs top
  stays at 88px, nothing scrolls under the navbar, and the composition still fits
  (no cards or images clipped by the frame at rest).
- Controls on the right, sticky header with Reset, Properties only in the Code tab,
  Code / Prompt tabs, device widths with tooltips and an editable width.
- Number fields: editable text, ArrowUp/Down steps (Shift ×10), decimals respected.
- Rounded scroll areas: put the border, radius and `overflow-hidden` on an outer box
  and scroll an inner one. Firefox doesn't clip a scroll container's own scrollbar
  (or `backdrop-blur` children) to its radius, which squares the corners.
- CSS 3D scenes: keep overlays (modal backdrops, dimming) as 2D layers outside the
  `preserve-3d` scene; a big plane inside it gets cut up by Chrome's 3D sorting.
  Put opacity on a card's faces, never on a `preserve-3d` card (that flattens it
  and draws both faces), and leave it unset when fully opaque.
- No flicker: when elements overlap and move, give them a stable, fine-grained
  z-order and check for order flips.

## Content and visuals

- Demos use the shared sample images (`sampleImages` / `sampleItems` in
  `lib/sample-images.ts`), never per-component assets.
- Light mode only, black and white. Fluid hover and motion (`ease-fluid-out`).
- Icons: write Phosphor names (`"ph:name"`); they render as Solar Outline, unmapped
  ones fall back to the warning icon. Brand icons use `"brand:name"`.
- Components are our own implementations; don't copy code from reference sites.

## Before pushing

- `pnpm exec tsc --noEmit -p apps/norvault`, a production build, and a Playwright
  check (screenshots) of what changed.
