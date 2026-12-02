/**
 * NoR Vault design tokens — light mode only, black & white.
 * Source: Figma "NoR-Vault" → 🕹 Components (Colors, Type Style, Button, Menu Item).
 *
 * Values marked `derived: true` are not published as Figma variables; they are
 * interpolated between the neighbouring Figma values. Replace them once the
 * full Neutral/0–10 scale exists in Figma.
 */

export type Swatch = { name: string; value: string; derived?: boolean };

/** Figma variables `Neutral/0`–`Neutral/10`. */
export const neutral: Record<string, Swatch> = {
  "0": { name: "Neutral/0 (White)", value: "#FFFFFF" },
  "1": { name: "Neutral/1", value: "#F2F2F3", derived: true },
  "2": { name: "Neutral/2", value: "#E5E4E7", derived: true },
  "3": { name: "Neutral/3", value: "#D8D7DB" },
  "4": { name: "Neutral/4", value: "#BFBEC4" },
  "5": { name: "Neutral/5", value: "#A5A4AA", derived: true },
  "6": { name: "Neutral/6", value: "#8B8A91", derived: true },
  "7": { name: "Neutral/7", value: "#727077", derived: true },
  "8": { name: "Neutral/8", value: "#58565E", derived: true },
  "9": { name: "Neutral/9", value: "#3E3C44" },
  "10": { name: "Neutral/10 (Black)", value: "#29282D" },
};

/** Figma variables `Surface/*`. */
export const surface: Record<string, Swatch> = {
  light: { name: "Surface/Light", value: "#FEFCF6" },
  medium: { name: "Surface/Medium", value: "#F8F7F5" },
  shade: { name: "Surface/Shade", value: "#F4F3F0" },
};

const scale = (label: string, hexes: string[]): Record<string, Swatch> =>
  Object.fromEntries(
    hexes.map((value, i) => [
      String(i + 1),
      { name: `${label}/${i + 1}${i === 5 ? " (Main)" : ""}`, value },
    ]),
  );

/** Semantic colors — for status only (errors, success…), never for decoration. */
export const semantic = {
  info: scale("Info", [
    "#EAF7FF", "#CDEBFF", "#A5DBFF", "#7BCAFF", "#53BAFF",
    "#2DABFF", "#2691D9", "#2079B5", "#1A6191", "#144D73",
  ]),
  warning: scale("Warning", [
    "#FFFAEC", "#FFF3D0", "#FFE9AC", "#FFDF85", "#FFD560",
    "#FFCC3D", "#D9AD34", "#B5912B", "#917423", "#735C1B",
  ]),
  error: scale("Error", [
    "#FFEDED", "#FFD3D3", "#FFB1B1", "#FF8C8C", "#FF6A6A",
    "#FF4949", "#D93E3E", "#B53434", "#912A2A", "#732121",
  ]),
  success: scale("Success", [
    "#E7FAF5", "#C6F3E6", "#9AEAD2", "#6AE0BD", "#3DD7A9",
    "#13CE96", "#10AF80", "#0D926B", "#0B7556", "#095D44",
  ]),
} as const;

/** shadcn-compatible semantic roles, so registry components work anywhere. */
export const roles = {
  background: neutral["0"]!.value,
  foreground: neutral["10"]!.value,
  card: neutral["0"]!.value,
  "card-foreground": neutral["10"]!.value,
  popover: neutral["0"]!.value,
  "popover-foreground": neutral["10"]!.value,
  primary: neutral["10"]!.value,
  "primary-foreground": neutral["0"]!.value,
  secondary: surface.medium!.value,
  "secondary-foreground": neutral["10"]!.value,
  muted: surface.medium!.value,
  "muted-foreground": neutral["7"]!.value,
  accent: "rgb(0 0 0 / 5%)",
  "accent-foreground": neutral["10"]!.value,
  destructive: semantic.error["6"]!.value,
  border: neutral["3"]!.value,
  input: neutral["4"]!.value,
  ring: neutral["10"]!.value,
  brand: neutral["10"]!.value,
  "brand-foreground": neutral["0"]!.value,
} as const;

export type TypeStyle = {
  name: string;
  size: number;
  lineHeight: number;
  /** em */
  tracking?: number;
  weights: number[];
};

/** Figma text styles (Manrope). Keys become Tailwind `text-*` utilities. */
export const type: Record<string, TypeStyle> = {
  "display-1": { name: "Display 1", size: 88, lineHeight: 108, weights: [300, 400, 500, 700, 800] },
  "display-2": { name: "Display 2", size: 80, lineHeight: 100, weights: [300, 400, 500, 600, 800] },
  "display-3": { name: "Display 3", size: 72, lineHeight: 88, weights: [300, 400, 500, 600, 800] },
  "display-4": { name: "Display 4", size: 64, lineHeight: 80, weights: [300, 400, 500, 600, 700] },
  "display-5": { name: "Display 5", size: 56, lineHeight: 72, weights: [400, 500, 600, 800] },
  "display-6": { name: "Display 6", size: 52, lineHeight: 68, weights: [300, 400, 500, 600, 800] },
  "title-1": { name: "Title 1", size: 48, lineHeight: 64, weights: [300, 400, 500, 600, 800] },
  "title-2": { name: "Title 2", size: 44, lineHeight: 56, weights: [300, 400, 500, 600, 800] },
  "title-3": { name: "Title 3", size: 40, lineHeight: 52, weights: [300, 400, 500, 600, 800] },
  "title-4": { name: "Title 4", size: 36, lineHeight: 48, weights: [300, 400, 500, 600, 800] },
  "title-5": { name: "Title 5", size: 32, lineHeight: 44, weights: [300, 400, 500, 600, 800] },
  "title-6": { name: "Title 6", size: 28, lineHeight: 38, weights: [300, 400, 500, 600, 700] },
  "title-7": { name: "Title 7", size: 24, lineHeight: 36, weights: [300, 400, 500, 600, 800] },
  "subtitle-1": { name: "Subtitle 1", size: 22, lineHeight: 32, weights: [300, 400, 500, 800] },
  "subtitle-2": { name: "Subtitle 2", size: 20, lineHeight: 32, weights: [400, 500, 800] },
  "body-lg": { name: "Body Large", size: 18, lineHeight: 30, weights: [300, 400, 500, 800] },
  body: { name: "Body", size: 16, lineHeight: 24, weights: [300, 400, 500, 700, 800] },
  "body-sm": { name: "Body Small", size: 14, lineHeight: 24, weights: [300, 400, 500, 600, 800] },
  label: { name: "Label", size: 12, lineHeight: 18, weights: [300, 400, 500, 700] },
  badge: { name: "Badge", size: 10, lineHeight: 16, weights: [300, 400, 500, 700] },
  "badge-sm": { name: "Badge Small", size: 9, lineHeight: 14, weights: [400, 500] },
  button: { name: "Button", size: 16, lineHeight: 24, tracking: 0.01, weights: [600] },
  "button-sm": { name: "Button Small", size: 14, lineHeight: 24, tracking: 0.01, weights: [600] },
  "button-xs": { name: "Button Extra Small", size: 12, lineHeight: 18, tracking: 0.01, weights: [600] },
  link: { name: "Link", size: 16, lineHeight: 24, weights: [600] },
  "link-sm": { name: "Link Small", size: 14, lineHeight: 22, weights: [600] },
  "link-xs": { name: "Link Extra Small", size: 12, lineHeight: 18, weights: [600] },
};

export const shadow = {
  /** Figma effect "Elevation 4" — used on Fill buttons on hover. */
  "elevation-4": "0 2px 4px 0 rgb(40 41 61 / 4%), 0 8px 16px 0 rgb(96 97 112 / 16%)",
} as const;

/** Motion — fluid, quick, never bouncy. */
export const motion = {
  ease: {
    out: "cubic-bezier(0.22, 1, 0.36, 1)",
    "in-out": "cubic-bezier(0.65, 0, 0.35, 1)",
  },
  duration: { fast: "150ms", base: "240ms", slow: "400ms" },
} as const;

export const fonts = {
  sans: '"Manrope Variable", "Manrope", ui-sans-serif, system-ui, sans-serif',
  mono: "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
} as const;

export const radius = { base: "12px", full: "9999px" } as const;
