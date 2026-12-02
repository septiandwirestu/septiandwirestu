"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Fluid hover (after fluidfunctionalism.com): one highlight per group that
 * glides between items instead of each item fading on its own.
 *
 *   <FluidHoverGroup>
 *     <FluidHoverItem value="a">…</FluidHoverItem>
 *     <FluidHoverItem value="b">…</FluidHoverItem>
 *   </FluidHoverGroup>
 */

const spring = { type: "spring", bounce: 0, duration: 0.32 } as const;

type Ctx = { hovered: string | null; setHovered: (v: string | null) => void; id: string };
const FluidHoverContext = createContext<Ctx | null>(null);

export function FluidHoverGroup({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const [hovered, setHovered] = useState<string | null>(null);
  const id = useId();
  return (
    <FluidHoverContext.Provider value={{ hovered, setHovered, id }}>
      <LayoutGroup id={id}>
        <div
          {...props}
          className={className}
          onPointerLeave={(e) => {
            setHovered(null);
            props.onPointerLeave?.(e);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(null);
            props.onBlur?.(e);
          }}
        >
          {children}
        </div>
      </LayoutGroup>
    </FluidHoverContext.Provider>
  );
}

export function useFluidHover(value: string) {
  const ctx = useContext(FluidHoverContext);
  return {
    hovered: ctx?.hovered === value,
    bind: {
      onPointerEnter: () => ctx?.setHovered(value),
      onFocus: () => ctx?.setHovered(value),
    },
  };
}

/** The gliding highlight. Place it inside a `relative` element. */
export function FluidHighlight({ show, className }: { show: boolean; className?: string }) {
  const ctx = useContext(FluidHoverContext);
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          aria-hidden
          layoutId={ctx ? `${ctx.id}-highlight` : undefined}
          className={cn("pointer-events-none absolute inset-0 -z-10 rounded-full bg-black/5", className)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduce ? { duration: 0 } : { ...spring, opacity: { duration: 0.15 } }}
        />
      )}
    </AnimatePresence>
  );
}

/** Sliding "selected" pill for segmented controls / filter chips. */
export function FluidSelection({ className }: { className?: string }) {
  const ctx = useContext(FluidHoverContext);
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      layoutId={ctx ? `${ctx.id}-selection` : undefined}
      className={cn("pointer-events-none absolute inset-0 -z-10 rounded-full bg-neutral-10", className)}
      transition={reduce ? { duration: 0 } : spring}
    />
  );
}
