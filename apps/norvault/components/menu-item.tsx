"use client";

import Link from "next/link";
import { FluidHighlight, useFluidHover } from "@/components/fluid-hover";
import { cn } from "@/lib/utils";

/*
 * Figma "Menu Item": 32px pill, Body Small (14). Default/Hover = Medium,
 * Active = SemiBold. On hover the label "ticks" up to a second copy of itself
 * and the shared fluid highlight (black 5%) glides underneath.
 */

export type MenuItemProps = {
  label: string;
  href?: string;
  value?: string;
  active?: boolean;
  trailing?: React.ReactNode;
  /** Shown before the label, e.g. a small app icon. */
  leading?: React.ReactNode;
  /** Documentation only: render the hover state statically. */
  forceHover?: boolean;
  /** Label rolls up to a copy of itself on hover (Figma "Item Ticker"). */
  ticker?: boolean;
  className?: string;
  onClick?: () => void;
};

export function MenuItem({
  label,
  href,
  value,
  active,
  trailing,
  leading,
  forceHover,
  ticker = true,
  className,
  onClick,
}: MenuItemProps) {
  const { hovered, bind } = useFluidHover(value ?? href ?? label);
  const lit = hovered || forceHover;

  const inner = (
    <>
      <FluidHighlight show={Boolean(lit)} />
      {leading != null && <span className="relative inline-flex shrink-0 items-center">{leading}</span>}
      <span
        className={cn(
          "relative block h-6 overflow-hidden text-body-sm text-neutral-9",
          active ? "font-semibold" : "font-medium",
        )}
      >
        <span
          className={cn(
            "flex flex-col transition-transform duration-[240ms] ease-fluid-out motion-reduce:transition-none",
            lit && ticker && "-translate-y-1/2",
          )}
        >
          <span className="block h-6 truncate">{label}</span>
          <span aria-hidden className="block h-6 truncate">
            {label}
          </span>
        </span>
      </span>
      {trailing != null && (
        <span className="inline-flex items-center text-neutral-9">{trailing}</span>
      )}
    </>
  );

  const classes = cn(
    "relative isolate flex h-8 items-center gap-1 rounded-full px-3 py-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-neutral-10",
    className,
  );

  if (href) {
    return (
      <Link href={href} {...bind} onClick={onClick} aria-current={active ? "page" : undefined} className={classes}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" {...bind} onClick={onClick} aria-pressed={active} className={cn(classes, "text-left")}>
      {inner}
    </button>
  );
}
