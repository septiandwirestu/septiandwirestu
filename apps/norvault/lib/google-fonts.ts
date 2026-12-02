/** Heading fonts offered in playgrounds, loaded on demand from Google Fonts. */

export type FontOption = {
  family: string;
  category: "Sans serif" | "Serif" | "Grotesk" | "Mono";
  /** Google Fonts css2 axis spec; must match weights the family actually has. */
  axis?: string;
  fallback: string;
};

export const fonts: FontOption[] = [
  { family: "Inter", category: "Sans serif", axis: "wght@400;600;700", fallback: "sans-serif" },
  { family: "Plus Jakarta Sans", category: "Sans serif", axis: "wght@400;600;700", fallback: "sans-serif" },
  { family: "Manrope", category: "Sans serif", axis: "wght@400;600;700", fallback: "sans-serif" },
  { family: "Playfair Display", category: "Serif", axis: "wght@400;600;700", fallback: "serif" },
  { family: "Instrument Serif", category: "Serif", fallback: "serif" },
  { family: "Fraunces", category: "Serif", axis: "wght@400;600;700", fallback: "serif" },
  { family: "Space Grotesk", category: "Grotesk", axis: "wght@400;600;700", fallback: "sans-serif" },
  { family: "Schibsted Grotesk", category: "Grotesk", axis: "wght@400;600;700", fallback: "sans-serif" },
  { family: "Hanken Grotesk", category: "Grotesk", axis: "wght@400;600;700", fallback: "sans-serif" },
  { family: "JetBrains Mono", category: "Mono", axis: "wght@400;600;700", fallback: "monospace" },
  { family: "IBM Plex Mono", category: "Mono", axis: "wght@400;600;700", fallback: "monospace" },
  { family: "Space Mono", category: "Mono", axis: "wght@400;700", fallback: "monospace" },
];

export const fontStack = (f: FontOption) => `'${f.family}', ${f.fallback}`;

export function googleFontsHref(f: FontOption) {
  const family = f.family.replace(/ /g, "+") + (f.axis ? `:${f.axis}` : "");
  return `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
}

/** Injects the Google Fonts stylesheet once per family. */
export function loadGoogleFont(f: FontOption) {
  if (typeof document === "undefined") return;
  const id = `gf-${f.family.replace(/ /g, "-").toLowerCase()}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = googleFontsHref(f);
  document.head.appendChild(link);
}
