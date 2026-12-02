"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Pill Tabs — a solid black pill marks the selection; a faint highlight
 * glides between tabs on hover (fluid hover) instead of blinking per tab.
 */

export type PillTabItem = { value: string; label: React.ReactNode; disabled?: boolean };

export type PillTabsProps = {
  items: PillTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  "aria-label"?: string;
};

const spring = { type: "spring", bounce: 0, duration: 0.32 } as const;

export function PillTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  "aria-label": ariaLabel,
}: PillTabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value);
  const [hovered, setHovered] = useState<string | null>(null);
  const current = value ?? inner;
  const id = useId();
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
    const pos = enabled.indexOf(index);
    const next =
      e.key === "ArrowRight" ? enabled[(pos + 1) % enabled.length]
      : e.key === "ArrowLeft" ? enabled[(pos - 1 + enabled.length) % enabled.length]
      : e.key === "Home" ? enabled[0]
      : e.key === "End" ? enabled[enabled.length - 1]
      : undefined;
    if (next === undefined) return;
    e.preventDefault();
    refs.current[next]?.focus();
    select(items[next]!.value);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onPointerLeave={() => setHovered(null)}
      className={cn(
        "inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-neutral-3 bg-neutral-0 p-1",
        className,
      )}
    >
      {items.map((item, i) => {
        const active = item.value === current;
        const lit = hovered === item.value && !active;
        return (
          <button
            key={item.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(item.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            onPointerEnter={() => setHovered(item.value)}
            className={cn(
              "relative isolate h-8 shrink-0 cursor-pointer rounded-full px-3.5 text-body-sm font-medium whitespace-nowrap",
              "transition-colors duration-150 outline-offset-1 focus-visible:outline-2 focus-visible:outline-neutral-10",
              "disabled:cursor-not-allowed disabled:opacity-40",
              active ? "text-neutral-0" : "text-neutral-9",
            )}
          >
            {active && (
              <motion.span
                aria-hidden
                layoutId={`${id}-selection`}
                className="absolute inset-0 -z-10 rounded-full bg-neutral-10"
                transition={reduce ? { duration: 0 } : spring}
              />
            )}
            <AnimatePresence>
              {lit && (
                <motion.span
                  aria-hidden
                  layoutId={`${id}-hover`}
                  className="absolute inset-0 -z-10 rounded-full bg-black/5"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={reduce ? { duration: 0 } : { ...spring, opacity: { duration: 0.15 } }}
                />
              )}
            </AnimatePresence>
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
