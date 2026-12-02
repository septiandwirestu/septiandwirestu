import { components } from "@/lib/registry";

export type NavItem = { title: string; href: string; id?: string };
export type NavSection = { title: string; items: NavItem[] };

export const foundations: NavItem[] = [
  { title: "Colors", href: "/#colors", id: "colors" },
  { title: "Typography", href: "/#typography", id: "typography" },
  { title: "Icons", href: "/#icons", id: "icons" },
  { title: "Motion", href: "/#motion", id: "motion" },
];

export const coreComponents: NavItem[] = [
  { title: "Button", href: "/#button", id: "button" },
  { title: "Menu Item", href: "/#menu-item", id: "menu-item" },
];

export const animatedComponents: NavItem[] = components
  .filter((c) => !["button"].includes(c.name))
  .map((c) => ({ title: c.title ?? c.name, href: `/components/${c.name}` }));

export const nav: NavSection[] = [
  { title: "Getting started", items: [{ title: "Introduction", href: "/#introduction", id: "introduction" }] },
  { title: "Foundations", items: foundations },
  { title: "Components", items: [...coreComponents, ...animatedComponents] },
];
