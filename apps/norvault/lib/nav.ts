import { components } from "@/lib/registry";

export type NavItem = { title: string; href: string; id?: string };
export type NavSection = { title: string; items: NavItem[] };
export type Area = "foundation" | "components" | "pawtail";

/* ------------------------------------------------------------ foundation -- */

export const foundations: NavItem[] = [
  { title: "Colors", href: "/foundation#colors", id: "colors" },
  { title: "Typography", href: "/foundation#typography", id: "typography" },
  { title: "Icons", href: "/foundation#icons", id: "icons" },
  { title: "Motion", href: "/foundation#motion", id: "motion" },
];

export const baseComponents: NavItem[] = [
  { title: "Button", href: "/foundation#button", id: "button" },
  { title: "Menu Item", href: "/foundation#menu-item", id: "menu-item" },
  { title: "Tabs", href: "/foundation#tabs", id: "tabs" },
  { title: "Pill Tabs", href: "/foundation#pill-tabs", id: "pill-tabs" },
];

export const foundationNav: NavSection[] = [
  { title: "Getting started", items: [{ title: "Introduction", href: "/foundation#introduction", id: "introduction" }] },
  { title: "Foundations", items: foundations },
  { title: "Base components", items: baseComponents },
];

/* ------------------------------------------------------------ components -- */

/**
 * Custom component categories, in sidebar order. Add a category here and tag
 * registry items with it (`"categories": ["<key>"]` in registry.json).
 * Empty categories are hidden.
 */
export const categories = [
  { key: "gallery", title: "Gallery" },
  { key: "cards", title: "Cards" },
  { key: "text-animation", title: "Text animation" },
  { key: "animation", title: "Animation" },
  { key: "section-transition", title: "Section transition" },
  { key: "textures", title: "Textures" },
] as const;

const customComponents = components.filter((c) =>
  categories.some((cat) => (c.categories as string[] | undefined)?.includes(cat.key)),
);

export const componentsNav: NavSection[] = categories
  .map((cat) => ({
    title: cat.title,
    items: customComponents
      .filter((c) => (c.categories as string[] | undefined)?.includes(cat.key))
      .map((c) => ({ title: c.title ?? c.name, href: `/components/${c.name}` })),
  }))
  .filter((s) => s.items.length > 0);

/** Where "Components" lands: the first custom component in the sidebar. */
export const firstComponentHref = componentsNav[0]?.items[0]?.href ?? "/foundation";

export const customComponentNames = new Set(customComponents.map((c) => c.name));

/** Which top-level area a path belongs to (base component pages count as Foundation). */
export function areaFor(pathname: string): Area {
  if (pathname.startsWith("/foundation")) return "foundation";
  if (pathname.startsWith("/pawtail-cursor")) return "pawtail";
  const m = pathname.match(/^\/components\/([^/]+)/);
  return m && !customComponentNames.has(m[1]!) ? "foundation" : "components";
}

export const topNav: { title: string; href: string; area: Area; icon?: string }[] = [
  { title: "Components", href: "/components", area: "components" },
  { title: "Foundation", href: "/foundation", area: "foundation" },
  { title: "Pawtail Cursor", href: "/pawtail-cursor", area: "pawtail", icon: "/pawtail/icon.webp" },
];

/** Areas that are a single page with no sidebar on desktop. */
export const sidebarless = new Set<Area>(["pawtail"]);
