"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useScrollReveal } from "@/components/playground/use-scroll-reveal";
import { cn } from "@/lib/utils";

/**
 * Minimal anchored popover rendered in a portal (so scrolling panels never clip
 * it). Closes on outside click and Escape; follows the anchor on scroll/resize.
 */
export function Popover({
  anchor,
  open,
  onClose,
  className,
  children,
  match = true,
}: {
  anchor: React.RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
  /** Match the anchor's width. */
  match?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollReveal(ref, open);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; flip: boolean } | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      if (!a) return;
      const h = ref.current?.offsetHeight ?? 0;
      const flip = a.bottom + 6 + h > window.innerHeight && a.top - 6 - h > 0;
      const width = match ? a.width : ref.current?.offsetWidth ?? 0;
      const left = Math.min(a.left, window.innerWidth - width - 8);
      setPos({ top: flip ? a.top - 6 - h : a.bottom + 6, left: Math.max(8, left), width: a.width, flip });
    };
    place();
    const raf = requestAnimationFrame(place);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, anchor, match]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor.current?.contains(t)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        anchor.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchor]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={ref}
      style={{
        position: "fixed",
        top: pos?.top ?? -9999,
        left: pos?.left ?? -9999,
        width: match ? pos?.width : undefined,
        visibility: pos ? "visible" : "hidden",
      }}
      className={cn(
        "nv-scroll z-[100] rounded-xl border border-neutral-3 bg-neutral-0 shadow-[0_12px_32px_-8px_rgb(0_0_0/0.18),0_2px_6px_rgb(0_0_0/0.06)]",
        className,
      )}
    >
      {children}
    </div>,
    document.body,
  );
}
