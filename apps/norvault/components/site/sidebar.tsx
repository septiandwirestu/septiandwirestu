"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { FluidHoverGroup } from "@/components/fluid-hover";
import { Icon } from "@/components/icon";
import { MenuItem } from "@/components/menu-item";
import { Logo } from "@/components/site/logo";
import { useActiveSection } from "@/components/site/use-active-section";
import type { NavSection } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function Sidebar({ nav }: { nav: NavSection[] }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const sectionIds = useMemo(
    () => nav.flatMap((s) => s.items.map((i) => i.id).filter((id): id is string => !!id)),
    [nav],
  );
  const activeSection = useActiveSection(sectionIds);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return nav;
    return nav
      .map((s) => ({ ...s, items: s.items.filter((i) => i.title.toLowerCase().includes(q)) }))
      .filter((s) => s.items.length > 0);
  }, [nav, query]);

  const isActive = (href: string, id?: string) =>
    id ? pathname === "/" && activeSection === id : pathname === href;

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/90 px-4 backdrop-blur lg:hidden">
        <Link href="/" aria-label="NoR Vault home">
          <Logo className="h-6 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-nav"
          className="relative isolate inline-flex size-9 items-center justify-center rounded-full text-neutral-10 hover:bg-black/5"
        >
          <Icon name={open ? "ph:x" : "ph:list"} size={20} label={open ? "Close menu" : "Open menu"} />
        </button>
      </div>

      <aside
        id="site-nav"
        className={cn(
          "fixed inset-y-0 left-0 z-20 w-72 flex-col border-r bg-background lg:flex",
          open ? "flex pt-14" : "hidden",
        )}
      >
        <div className="hidden px-6 pt-7 pb-6 lg:block">
          <Link href="/" aria-label="NoR Vault home" className="inline-block">
            <Logo className="h-7 w-auto" />
          </Link>
        </div>

        <div className="px-4 pt-4 lg:pt-0">
          <label className="relative flex h-9 items-center rounded-full border border-neutral-3 bg-neutral-0 pr-3 pl-9 text-body-sm transition-colors focus-within:border-neutral-10">
            <Icon name="ph:magnifying-glass" size={18} className="absolute left-3 text-neutral-7" />
            <span className="sr-only">Search</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-full w-full bg-transparent text-neutral-10 outline-none placeholder:text-neutral-6"
            />
          </label>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pt-6 pb-10" aria-label="Styleguide">
          {filtered.map((section) => (
            <div key={section.title} className="mb-6">
              <p className="mb-1 flex items-center justify-between px-3 text-label font-medium text-neutral-7">
                {section.title}
                <span className="tabular-nums">{section.items.length}</span>
              </p>
              <FluidHoverGroup className="flex flex-col">
                {section.items.map((item) => (
                  <MenuItem
                    key={item.href}
                    label={item.title}
                    href={item.href}
                    active={isActive(item.href, item.id)}
                    onClick={() => setOpen(false)}
                  />
                ))}
              </FluidHoverGroup>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="px-3 text-body-sm text-neutral-7">Nothing matches “{query}”.</p>
          )}
        </nav>

        <div className="border-t px-6 py-4 text-label text-neutral-7">
          by{" "}
          <a href="https://septiandwirestu.com" className="font-semibold text-neutral-10 hover:underline">
            Septian Dwi Restu
          </a>
        </div>
      </aside>
    </>
  );
}
