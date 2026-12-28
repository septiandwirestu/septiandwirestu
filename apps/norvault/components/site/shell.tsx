"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FluidHoverGroup } from "@/components/fluid-hover";
import { Icon } from "@/components/icon";
import { MenuItem } from "@/components/menu-item";
import { useScrollReveal } from "@/components/playground/use-scroll-reveal";
import { Logo } from "@/components/site/logo";
import { useActiveSection } from "@/components/site/use-active-section";
import { areaFor, componentsNav, firstComponentHref, foundationNav, sidebarless, topNav, type NavSection } from "@/lib/nav";
import { cn } from "@/lib/utils";

const GITHUB = "https://github.com/septiandwirestu/septiandwirestu";

/** Navbar (Foundation / Components) + area sidebar + page content. */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const area = areaFor(pathname);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <Navbar area={area} open={open} onToggle={() => setOpen((v) => !v)} />
      <Sidebar
        nav={area === "foundation" ? foundationNav : componentsNav}
        pathname={pathname}
        query={query}
        onQuery={setQuery}
        open={open}
        onNavigate={() => setOpen(false)}
        desktop={!sidebarless.has(area)}
      />
      <div className={sidebarless.has(area) ? undefined : "lg:pl-72"}>{children}</div>
    </>
  );
}

/* ---------------------------------------------------------------- navbar -- */

function SearchBox({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label
      className={cn(
        "relative flex h-9 items-center rounded-full border border-neutral-3 bg-neutral-0 pr-3 pl-9 text-body-sm transition-colors focus-within:border-neutral-10",
        className,
      )}
    >
      <Icon name="ph:magnifying-glass" size={18} className="absolute left-3 text-neutral-7" />
      <span className="sr-only">Search</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onChange("")}
        placeholder="Search"
        className="h-full w-full bg-transparent text-neutral-10 outline-none placeholder:text-neutral-6"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="-mr-1.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-neutral-7 transition-colors hover:bg-black/5 hover:text-neutral-10"
        >
          <Icon name="ph:x" size={14} />
        </button>
      )}
    </label>
  );
}

function Navbar({
  area,
  open,
  onToggle,
}: {
  area: ReturnType<typeof areaFor>;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-3 bg-neutral-0/90 backdrop-blur">
      <div className="flex h-16 items-center gap-6 px-4 sm:px-6">
        <Link href={firstComponentHref} aria-label="NoR Vault home" className="shrink-0 lg:w-[232px]">
          <Logo className="h-6 w-auto" />
        </Link>

        <FluidHoverGroup className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {topNav.map((item) => (
            <MenuItem
              key={item.href}
              label={item.title}
              href={item.href}
              value={item.href}
              active={area === item.area}
              leading={item.icon ? <NavIcon src={item.icon} /> : undefined}
            />
          ))}
        </FluidHoverGroup>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={GITHUB}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-full border border-neutral-3 px-3.5 text-body-sm font-medium text-neutral-10 transition-colors hover:bg-black/5 sm:inline-flex"
          >
            <Icon name="brand:github" size={16} /> GitHub
          </a>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="site-nav"
            className="inline-flex size-9 items-center justify-center rounded-full text-neutral-10 hover:bg-black/5 lg:hidden"
          >
            <Icon name={open ? "ph:x" : "ph:list"} size={20} label={open ? "Close menu" : "Open menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}

function NavIcon({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={20} height={20} className="size-5 object-contain" />;
}

/* --------------------------------------------------------------- sidebar -- */

function Sidebar({
  nav,
  pathname,
  query,
  onQuery,
  open,
  onNavigate,
  desktop = true,
}: {
  /** false: only the mobile drawer, no desktop sidebar (single-page areas). */
  desktop?: boolean;
  nav: NavSection[];
  pathname: string;
  query: string;
  onQuery: (v: string) => void;
  open: boolean;
  onNavigate: () => void;
}) {
  const scroller = useRef<HTMLElement>(null);
  useScrollReveal(scroller);

  const sectionIds = useMemo(
    () => nav.flatMap((s) => s.items.map((i) => i.id).filter((id): id is string => !!id)),
    [nav],
  );
  const activeSection = useActiveSection(pathname === "/foundation" ? sectionIds : []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return nav;
    return nav
      .map((s) => ({ ...s, items: s.items.filter((i) => i.title.toLowerCase().includes(q)) }))
      .filter((s) => s.items.length > 0);
  }, [nav, query]);

  const isActive = (href: string, id?: string) =>
    id ? pathname === "/foundation" && activeSection === id : pathname === href;

  return (
    <aside
      id="site-nav"
      className={cn(
        "fixed top-16 bottom-0 left-0 z-20 w-72 flex-col border-r border-neutral-3 bg-neutral-0",
        desktop && "lg:flex",
        open ? "flex" : "hidden",
      )}
    >
      <div className="px-4 pt-4">
        <FluidHoverGroup className="mb-3 flex flex-wrap gap-1 border-b border-neutral-3 pb-3 md:hidden">
          {topNav.map((item) => (
            <MenuItem
              key={item.href}
              label={item.title}
              href={item.href}
              value={item.href}
              active={areaFor(pathname) === item.area}
              leading={item.icon ? <NavIcon src={item.icon} /> : undefined}
            />
          ))}
        </FluidHoverGroup>
        <SearchBox value={query} onChange={onQuery} />
      </div>

      <nav ref={scroller} className="nv-scroll flex-1 overflow-y-auto px-4 pt-4 pb-10" aria-label="Section">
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
                  ticker={false}
                  active={isActive(item.href, item.id)}
                  onClick={onNavigate}
                />
              ))}
            </FluidHoverGroup>
          </div>
        ))}
        {filtered.length === 0 && <p className="px-3 text-body-sm text-neutral-7">Nothing matches “{query}”.</p>}
      </nav>

      <div className="border-t border-neutral-3 px-6 py-4 text-label text-neutral-7">
        by{" "}
        <a href="https://septiandwirestu.com" className="font-semibold text-neutral-10 hover:underline">
          Septiandwirestu
        </a>
      </div>
    </aside>
  );
}
