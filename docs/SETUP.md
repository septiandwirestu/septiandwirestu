# Monorepo setup

```
apps/
  portfolio/   → septiandwirestu.com           (Next.js, port 3000)
  norvault/    → norvault.septiandwirestu.com  (Next.js + shadcn registry, port 3001)
packages/
  tokens/      → @repo/tokens: design tokens (TS source → CSS + shadcn theme JSON)
```

The root `README.md` is the GitHub profile README, so docs live here.

## Local development

Requires Node ≥ 22.18 (runs the tokens build script as TypeScript) and pnpm 10.

```bash
pnpm install
pnpm dev               # both apps
pnpm dev:portfolio     # http://localhost:3000
pnpm dev:norvault      # http://localhost:3001
pnpm build             # tokens → registry → both apps
pnpm typecheck
```

TypeScript is pinned to `~6.0`. TS 7 (the native Go port) does not ship the JS API
that `next build` uses for type checking yet.

## Design tokens (`packages/tokens`)

Edit `packages/tokens/src/tokens.ts`. The build (run by turbo before any app
task) writes:

- `dist/tokens.css`: `:root`/`.dark` variables plus a Tailwind v4 `@theme inline`
  block. Both apps `@import "@repo/tokens/tokens.css"`.
- `dist/theme.json`: shadcn `cssVars`, copied into the `norvault-theme` registry
  item by `apps/norvault/scripts/sync-theme.mjs`.

Color names follow shadcn semantics (`background`, `primary`, `muted-foreground`…)
plus `brand`. Registry components only use the standard shadcn names, so they work
in any shadcn project with or without the Norvault theme.

## Adding a Norvault component

1. Create `apps/norvault/registry/norvault/<name>/<name>.tsx` (import `cn` from `@/lib/utils`).
2. Add an item to `apps/norvault/registry.json` (`dependencies` for npm packages,
   `registryDependencies: ["utils"]` if it uses `cn`).
3. Add a live demo to `apps/norvault/components/previews.tsx`.
4. `pnpm registry:build` writes `apps/norvault/public/r/<name>.json` (git-ignored;
   rebuilt on every deploy). The docs page `/components/<name>` is generated automatically.

Users install with:

```bash
npx shadcn@latest add https://norvault.septiandwirestu.com/r/<name>.json
# or, after adding to components.json:
#   "registries": { "@norvault": "https://norvault.septiandwirestu.com/r/{name}.json" }
npx shadcn@latest add @norvault/<name>
```

## Deploy: Vercel (two projects, one repo)

For each app, go to Vercel → **Add New → Project** and import `septiandwirestu/septiandwirestu`:

| Setting | portfolio | norvault |
| --- | --- | --- |
| Project name | `portfolio` | `norvault` |
| Root Directory | `apps/portfolio` | `apps/norvault` |
| Framework | Next.js (auto) | Next.js (auto) |
| Node.js version | 22.x or newer | 22.x or newer |

Build, install and ignore commands come from each app's `vercel.json`
(`turbo run build --filter=<app>`; `turbo-ignore` skips a deploy when that app
and its dependencies did not change). Keep **"Include files outside the root
directory"** enabled (the default) so `packages/tokens` is available.

Then go to **Settings → Domains**:

- portfolio: add `septiandwirestu.com` and `www.septiandwirestu.com` (redirect `www` → apex).
- norvault: add `norvault.septiandwirestu.com`.

## DNS: Cloudflare

Keep Cloudflare as the DNS host (no nameserver change). Under **DNS → Records**:

| Type | Name | Content | Proxy |
| --- | --- | --- | --- |
| A | `@` | `76.76.21.21` | DNS only (grey) |
| CNAME | `www` | `cname.vercel-dns.com` | DNS only (grey) |
| CNAME | `norvault` | `cname.vercel-dns.com` | DNS only (grey) |

If the Vercel Domains page shows a different value for a record (it sometimes
gives a project-specific CNAME/IP), use the value Vercel shows.

Use **DNS only**, not proxied. Vercel already provides CDN and TLS, and the orange-cloud
proxy can break Vercel's certificate issuance and add a second cache layer. If you
ever enable the proxy, set Cloudflare **SSL/TLS → Full (strict)**.

Certificates are issued once the records resolve (usually a few minutes). Check the
status on the Vercel Domains page.

## Norvault styleguide & icons

Norvault uses its own light-only, black & white tokens from Figma ("NoR-Vault"):
`packages/tokens/src/norvault.ts` → `@repo/tokens/norvault.css`. The portfolio keeps
`tokens.css`. Six Neutral steps (1, 2, 5–8) are interpolated because Figma only
publishes Neutral/0, 3, 4, 9, 10 as variables. They are marked `derived` on the page;
replace them when the scale is complete.

**Icons: Phosphor in Figma, Solar Outline in production.** Write the Phosphor name
from the design and the build converts it:

```tsx
<Icon name="ph:arrow-right" />   // renders solar:arrow-right-outline
```

- Identical names map automatically. Add differing names to
  `apps/norvault/lib/icons/overrides.json` (Phosphor → Solar, without `-outline`).
- Anything without a Solar match renders the **warning** icon (`data-unmapped`), and
  `pnpm --filter norvault icons` lists it.
- `lib/icons/phosphor-to-solar.json` is the full table for the 1,248 Phosphor icons
  in the Figma library. Only icons used in the code are bundled.

## Sample images

All component demos use the shared set in `apps/norvault/public/samples`
(`sample-01.webp` … `sample-19.webp`, max 900px, WebP), exported from
`lib/sample-images.ts` as `sampleImages`. Use it for every new component preview or
playground instead of adding per-component assets. `sampleItems` pairs each image
with a short caption (`sampleLabels`) for components that show labels.
Components that need cut-out objects (transparent background, e.g. Hover Reveal) use
`sampleProducts` (`product-01.webp` … `product-03.webp`, same folder), kept apart so
gallery demos don't change. Make sure you have the rights to
publish anything you add here: the site and its previews are public.

## Site structure

- **Foundation** (`/foundation`): foundations (colors, typography, icons, motion) and base
  components (Button, Menu Item, Tabs, Pill Tabs) on one page; the sidebar scrolls
  to sections.
- **Components** (`/components`, the landing page — `/` redirects here): custom components, one page each, grouped by
  category in the sidebar. `/components` redirects to the first one.

To add a custom component, give its registry item a category
(`"categories": ["gallery"]` in `apps/norvault/registry.json`). Categories and their
order live in `apps/norvault/lib/nav.ts` (`gallery`, `cards`, `text-animation`,
`animation`, `section-transition`, `textures`); empty ones are hidden.

Brand logos (which Solar does not have) use `<Icon name="brand:github" />`, taken from
Simple Icons at build time.

## Playgrounds

A custom component can get a full playground (Preview / Code / Prompt tabs, device
widths, fullscreen, sticky controls). Build it on
`components/playground/playground-layout.tsx` — `PlaygroundLayout` takes the preview,
the controls (fields from `components/playground/fields.tsx`), the generated usage and
prompt, and the properties table. See `orbit-gallery-playground.tsx` for a compact
example, then register it in the `playgrounds` map of `app/components/[name]/page.tsx`.

Keep the preview at the default 600px height. `PlaygroundLayout` caps it at the room
beside the sticky controls, so the preview is never cut off and the tabs never slide
under the navbar on short screens. Check new playgrounds at viewport heights
700 / 800 / 900 / 1100. The working rules for contributors (and AI agents) are in
`CLAUDE.md` at the repo root.
