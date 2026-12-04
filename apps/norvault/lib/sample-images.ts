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

/**
 * Cut-out product shots (transparent WebP, public/samples/product-*.webp) for
 * components that layer an object over text or swap one object for another.
 * Kept apart from `sampleImages` so gallery demos stay unchanged.
 */
export const sampleProducts = Array.from(
  { length: 3 },
  (_, i) => `/samples/product-${String(i + 1).padStart(2, "0")}.webp`,
);

/** Captions for `sampleProducts`, in the same order. */
export const sampleProductLabels = ["Stone grey", "Moss olive", "Earth black"] as const;
