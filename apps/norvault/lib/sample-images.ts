/**
 * Default sample images for every Norvault component demo (public/samples).
 * Use these in previews and playgrounds instead of per-component assets.
 */
export const sampleImages = Array.from(
  { length: 19 },
  (_, i) => `/samples/sample-${String(i + 1).padStart(2, "0")}.webp`,
);

/** Short captions for the sample images, in the same order. */
export const sampleLabels = [
  "Motion study", "Product shot", "Object render", "Furniture", "Still life",
  "Interior", "Product shot", "Floral", "Still life", "Editorial",
  "Botanical", "Set design", "Product shot", "Campaign", "Campaign",
  "Graphic object", "Motion study", "Interior", "Lighting",
] as const;

/** Sample images with captions, for components that show labels. */
export const sampleItems = sampleImages.map((src, i) => ({ src, label: sampleLabels[i] ?? "Reference" }));
