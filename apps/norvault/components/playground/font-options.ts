"use client";

import { useEffect } from "react";
import { fonts, fontStack, loadGoogleFont } from "@/lib/google-fonts";

/** Google Fonts grouped for SelectField, each option previewed in its own face. */
export const fontGroups = (["Sans serif", "Serif", "Grotesk", "Mono"] as const).map((category) => ({
  label: category,
  options: fonts
    .filter((f) => f.category === category)
    .map((f) => ({ value: f.family, label: f.family, style: { fontFamily: fontStack(f) } })),
}));

/** A heading size given at a 1200px-wide container, scaling down with it (cqw). */
export const fontSizeCss = (px: number) =>
  `clamp(${Math.round(px * 0.4)}px, ${(px / 12).toFixed(2)}cqw, ${px}px)`;

/** Load the chosen font now; the rest when idle, so the dropdown can preview them. */
export function useFontLoader(family: string) {
  useEffect(() => {
    const f = fonts.find((x) => x.family === family);
    if (f) loadGoogleFont(f);
  }, [family]);
  useEffect(() => {
    const id = window.setTimeout(() => fonts.forEach(loadGoogleFont), 1500);
    return () => window.clearTimeout(id);
  }, []);
}
