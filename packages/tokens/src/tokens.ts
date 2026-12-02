/**
 * Design tokens — single source of truth for septiandwirestu.com and Norvault.
 *
 * Edit values here, then run `pnpm --filter @repo/tokens build` (turbo does it
 * automatically before dev/build). Outputs:
 *   dist/tokens.css  → imported by both apps (Tailwind v4 `@theme`)
 *   dist/theme.json  → injected into the Norvault shadcn registry theme item
 *
 * Color names follow shadcn/ui semantics so registry components work in any
 * shadcn project. `brand` is the extra Norvault/portfolio accent.
 */

export type ColorScale = {
  background: string;
  foreground: string;
  card: string;
  "card-foreground": string;
  popover: string;
  "popover-foreground": string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  "muted-foreground": string;
  accent: string;
  "accent-foreground": string;
  destructive: string;
  border: string;
  input: string;
  ring: string;
  brand: string;
  "brand-foreground": string;
};

export const light: ColorScale = {
  background: "oklch(0.985 0.002 250)",
  foreground: "oklch(0.18 0.01 260)",
  card: "oklch(1 0 0)",
  "card-foreground": "oklch(0.18 0.01 260)",
  popover: "oklch(1 0 0)",
  "popover-foreground": "oklch(0.18 0.01 260)",
  primary: "oklch(0.22 0.012 260)",
  "primary-foreground": "oklch(0.985 0.002 250)",
  secondary: "oklch(0.955 0.004 250)",
  "secondary-foreground": "oklch(0.22 0.012 260)",
  muted: "oklch(0.955 0.004 250)",
  "muted-foreground": "oklch(0.52 0.014 260)",
  accent: "oklch(0.955 0.004 250)",
  "accent-foreground": "oklch(0.22 0.012 260)",
  destructive: "oklch(0.58 0.22 27)",
  border: "oklch(0.91 0.005 250)",
  input: "oklch(0.91 0.005 250)",
  ring: "oklch(0.62 0.15 172)",
  brand: "oklch(0.62 0.15 172)",
  "brand-foreground": "oklch(0.985 0.002 250)",
};

export const dark: ColorScale = {
  background: "oklch(0.145 0.006 260)",
  foreground: "oklch(0.96 0.004 250)",
  card: "oklch(0.18 0.008 260)",
  "card-foreground": "oklch(0.96 0.004 250)",
  popover: "oklch(0.18 0.008 260)",
  "popover-foreground": "oklch(0.96 0.004 250)",
  primary: "oklch(0.96 0.004 250)",
  "primary-foreground": "oklch(0.18 0.01 260)",
  secondary: "oklch(0.24 0.01 260)",
  "secondary-foreground": "oklch(0.96 0.004 250)",
  muted: "oklch(0.24 0.01 260)",
  "muted-foreground": "oklch(0.68 0.012 260)",
  accent: "oklch(0.26 0.01 260)",
  "accent-foreground": "oklch(0.96 0.004 250)",
  destructive: "oklch(0.66 0.2 25)",
  border: "oklch(1 0 0 / 10%)",
  input: "oklch(1 0 0 / 14%)",
  ring: "oklch(0.8 0.14 172)",
  brand: "oklch(0.8 0.14 172)",
  "brand-foreground": "oklch(0.18 0.01 260)",
};

export const radius = "0.625rem";

export const fonts = {
  sans: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  mono: "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
} as const;

export const tokens = { light, dark, radius, fonts } as const;
export default tokens;
