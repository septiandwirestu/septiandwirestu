"use client";

import { useEffect } from "react";

/** Adds `data-scrolling` while the element scrolls (and ~0.8s after) to reveal its scrollbar. */
export function useScrollReveal(ref: React.RefObject<HTMLElement | null>, active = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    let t = 0;
    const onScroll = () => {
      el.setAttribute("data-scrolling", "");
      window.clearTimeout(t);
      t = window.setTimeout(() => el.removeAttribute("data-scrolling"), 800);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.clearTimeout(t);
    };
  }, [ref, active]);
}
