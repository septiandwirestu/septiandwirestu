/**
 * Default sample images for every Norvault component demo (public/samples).
 * Use these in previews and playgrounds instead of per-component assets.
 */
export const sampleImages = Array.from(
  { length: 19 },
  (_, i) => `/samples/sample-${String(i + 1).padStart(2, "0")}.webp`,
);
