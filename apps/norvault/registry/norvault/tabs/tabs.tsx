"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Tabs — a white pill that glides along a soft gray track.
 * Inactive labels sit at 58% opacity and come to full strength on hover or
 * when selected (0.7s fluid ease, like reactdrops.dev's catalog filters).
 */

export type TabItem = { value: string; label: React.ReactNode; disabled?: boolean };

export type TabsProps = {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  "aria-label"?: string;
};

const spring = { type: "spring", bounce: 0.12, duration: 0.5 } as const;

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  "aria-label": ariaLabel,
}: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value);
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
      className={cn("inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-neutral-1 p-1", className)}
    >
      {items.map((item, i) => {
        const active = item.value === current;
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
            className={cn(
              "relative isolate h-7 shrink-0 cursor-pointer rounded-full px-3.5 text-body-sm whitespace-nowrap",
              "transition-colors duration-700 ease-fluid-out outline-offset-1 focus-visible:outline-2 focus-visible:outline-neutral-10",
              "disabled:cursor-not-allowed disabled:opacity-40",
              active ? "text-neutral-10" : "text-neutral-10/58 hover:text-neutral-10",
            )}
          >
            {active && (
              <motion.span
                aria-hidden
                layoutId={`${id}-tab`}
                className="absolute inset-0 -z-10 rounded-full bg-neutral-0 shadow-[0_1px_2px_0_rgb(0_0_0/0.12)]"
                transition={reduce ? { duration: 0 } : spring}
              />
            )}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
