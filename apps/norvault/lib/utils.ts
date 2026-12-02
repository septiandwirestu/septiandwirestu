import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { type } from "@repo/tokens/norvault";

// Teach tailwind-merge that `text-display-1`, `text-body-sm`, … are font sizes,
// not colors — otherwise `text-body-sm text-neutral-9` drops the size.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: Object.keys(type) }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
