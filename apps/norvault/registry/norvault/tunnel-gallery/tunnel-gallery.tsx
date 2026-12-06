"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Tunnel Gallery — the camera glides forward through a tunnel whose walls,
 * ceiling and floor are lined with images. Scrolling the page speeds it up.
 * Hovering a card lifts it off its wall; clicking flies it to the centre as a
 * modal, and closing puts it back on the wall. An optional headline waits at
 * the far end.
 *
 * Model (CSS 3D, one perspective on the root; the camera sits at z = 0 and
 * looks down −z). Segment j sits at depth z = near − ((j · gap − travel) mod
 * length), so segments loop forever; each segment holds one card per wall:
 *   left   translate3d(−X, 0, z) rotateY(90deg)     right  translate3d(X, 0, z) rotateY(−90deg)
 *   top    translate3d(0, −Y, z) rotateX(−90deg)    bottom translate3d(0, Y, z) rotateX(90deg)
 * Cards fade in from the far end and out as they pass the camera, so the loop
 * is never seen. Ceiling and floor run half a segment behind the side walls.
 * Opening interpolates translate, rotation and scale to a flat, centred card.
 */

export type TunnelGalleryItem = string | { src: string; alt?: string };
export type TunnelGalleryWall = "left" | "right" | "top" | "bottom";
export type TunnelGalleryAspect = "landscape" | "square" | "portrait";
export type TunnelGalleryHandle = { replay: () => void; open: (index: number) => void; close: () => void };

export type TunnelGalleryProps = {
  /** Image URLs or { src, alt }. Repeats when there are more slots than images. */
  images: readonly TunnelGalleryItem[];
  /** Which surfaces carry images. */
  walls?: readonly TunnelGalleryWall[];
  /** Image segments along the tunnel (each has one card per wall). */
  segments?: number;
  /** Card width in px at full size (runs along the tunnel on the walls). */
  cardSize?: number;
  cardAspect?: TunnelGalleryAspect;
  /** px */
  cardRadius?: number;
  /** Distance between segments, px at the same scale as cardSize. */
  gap?: number;
  /** Tunnel width, 0–1.5 of the container width. */
  tunnelWidth?: number;
  /** Tunnel height, 0–1.5 of the container height. */
  tunnelHeight?: number;
  /** CSS perspective, px at the same scale as cardSize. Lower = wider lens. */
  perspective?: number;
  /** Travel speed, px per second at the same scale as cardSize. */
  speed?: number;
  direction?: "forward" | "backward";
  /** Page scroll adds speed while the tunnel is on screen. */
  scrollBoost?: number;
  /** px the hovered card lifts off its wall. */
  hoverLift?: number;
  /** 0–1: how much travel slows while a card is hovered (1 = stops). */
  hoverSlowdown?: number;
  /** 0–1: share of the tunnel over which far cards fade in. */
  fog?: number;
  /** Headline at the far end of the tunnel. Empty hides it. */
  title?: string;
  showText?: boolean;
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  /** Height of the opened card, 0–1 of the container height. */
  openSize?: number;
  /** s, roughly how long opening and closing take. */
  openDuration?: number;
  backdropColor?: string;
  /** 0–1 */
  backdropOpacity?: number;
  cardShadow?: boolean;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  paused?: boolean;
  onOpenChange?: (index: number | null) => void;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<TunnelGalleryHandle>;
};

const ASPECT: Record<TunnelGalleryAspect, number> = { landscape: 4 / 3, square: 1, portrait: 3 / 4 };
const ALL_WALLS: readonly TunnelGalleryWall[] = ["left", "right", "top", "bottom"];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const srcOf = (it: TunnelGalleryItem) => (typeof it === "string" ? it : it.src);
const altOf = (it: TunnelGalleryItem) => (typeof it === "string" ? "" : (it.alt ?? ""));

export function TunnelGallery(props: TunnelGalleryProps) {
  const {
    images,
    walls = ALL_WALLS,
    segments = 8,
    cardRadius = 10,
    title = "Step inside the Vault.",
    showText = true,
    fontFamily,
    fontSize = "clamp(1.75rem, 4cqw, 3rem)",
    color = "#29282D",
    cardShadow = true,
    background = "inherit",
    height = 600,
    onOpenChange,
    className,
    style,
    ref,
  } = props;

  const live = useRef(props);
  live.current = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const state = useRef({
    t: 0,
    travel: 0,
    boost: 0,
    slow: 1,
    w: 0,
    h: 0,
    visible: true,
    hovered: -1,
    hover: [] as number[],
    open: -1,
    target: 0,
    p: 0,
    pv: 0,
  });

  const open = useCallback((i: number) => {
    const c = state.current;
    if (i < 0) return;
    c.open = i;
    c.target = 1;
    c.hovered = -1;
    setOpenIndex(i);
  }, []);
  const close = useCallback(() => {
    state.current.target = 0;
    setOpenIndex(null);
  }, []);

  useImperativeHandle(ref, () => ({ replay: () => void ((state.current.t = 0), (state.current.travel = 0)), open, close }), [open, close]);

  const lastOpened = useRef(-1);
  useEffect(() => {
    onOpenChange?.(openIndex);
    if (openIndex !== null) {
      lastOpened.current = openIndex;
      const id = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 120);
      return () => window.clearTimeout(id);
    }
    cardEls.current[lastOpened.current]?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, close]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      state.current.w = e!.contentRect.width;
      state.current.h = e!.contentRect.height;
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => void (state.current.visible = e!.isIntersecting));
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Scrolling the page adds speed (both directions push forward), decaying after.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const c = state.current;
      if (c.visible && c.target === 0) c.boost += Math.abs(y - last) * 6 * ((live.current.scrollBoost ?? 50) / 50);
      c.boost = Math.min(c.boost, 6000);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = live.current;
      const c = state.current;
      const {
        walls = ALL_WALLS, segments = 8, cardSize = 260, cardAspect = "landscape", gap = 320,
        tunnelWidth = 0.82, tunnelHeight = 0.8, perspective = 520, speed = 90, direction = "forward",
        hoverLift = 24, hoverSlowdown = 1, fog = 0.45, openSize = 0.8, openDuration = 0.7,
        backdropOpacity = 0.85,
      } = p;
      const root = rootRef.current;
      if (!root || c.w === 0) {
        raf = requestAnimationFrame(frame);
        return;
      }
      c.t += dt;

      const omega = 9 / Math.max(0.15, reduce ? 0.15 : openDuration);
      c.pv += (-omega * omega * (c.p - c.target) - 2 * omega * c.pv) * dt;
      c.p += c.pv * dt;
      if (Math.abs(c.p - c.target) < 0.0005 && Math.abs(c.pv) < 0.001) {
        c.p = c.target;
        c.pv = 0;
      }
      const po = clamp(c.p, 0, 1);
      const busy = c.target > 0 || po > 0.001;

      // Scale: the tunnel cross-section follows the container; card sizes follow its height.
      const k = clamp(Math.min(c.h / 600, c.w / 700), 0.35, 1.8);
      const ar = ASPECT[cardAspect];
      const cw = cardSize * k;
      const ch = cw / ar;
      const X = (c.w * tunnelWidth) / 2;
      const Y = (c.h * tunnelHeight) / 2;
      const P = perspective * k;
      const spacing = Math.max(cw * 0.6, gap * k);
      const length = spacing * segments;
      const near = P * 0.92;
      root.style.perspective = `${P.toFixed(1)}px`;

      const targetSlow = busy ? 0 : c.hovered >= 0 ? 1 - clamp(hoverSlowdown, 0, 1) : 1;
      c.slow += (targetSlow - c.slow) * (1 - Math.exp(-dt * 6));
      const dir = direction === "forward" ? 1 : -1;
      if (!p.paused && !reduce) c.travel += (speed * k + c.boost) * dir * c.slow * dt;
      c.boost *= Math.exp(-dt * 2.5);

      // The opened card comes forward of the tunnel's middle, fitted on screen.
      const zOpen = near * 0.5;
      const fit = Math.min((c.w * 0.86) / cw, (c.h * openSize) / ch);
      const sOpen = (fit * (P - zOpen)) / P;
      const dim = 1 - clamp(backdropOpacity, 0, 1) * po;
      const e = smooth(clamp(c.t / 1.2, 0, 1));
      const slots = ALL_WALLS.filter((w) => walls.includes(w));
      const total = segments * slots.length;

      for (let i = 0; i < total; i++) {
        const el = cardEls.current[i];
        if (!el) continue;
        const wpx = `${cw.toFixed(1)}px`;
        const hpx = `${ch.toFixed(1)}px`;
        if (el.style.width !== wpx || el.style.height !== hpx) {
          el.style.width = wpx;
          el.style.height = hpx;
          el.style.margin = `${(-ch / 2).toFixed(1)}px 0 0 ${(-cw / 2).toFixed(1)}px`;
        }
        const seg = Math.floor(i / slots.length);
        const wall = slots[i % slots.length]!;
        const stagger = wall === "top" || wall === "bottom" ? spacing / 2 : 0;
        const along = (((seg * spacing + stagger - c.travel) % length) + length) % length;
        const z = near - along;

        const isOpen = i === c.open;
        const q = isOpen ? po : 0;
        const h = (c.hover[i] ??= 0);
        const lift = hoverLift * k * h;

        let x = 0, y = 0, ry = 0, rx = 0;
        if (wall === "left") (x = -X + lift), (ry = 90);
        else if (wall === "right") (x = X - lift), (ry = -90);
        else if (wall === "top") (y = -Y + lift), (rx = -90);
        else (y = Y - lift), (rx = 90);

        const tx = x * (1 - q);
        const ty = y * (1 - q);
        const tz = z * (1 - q) + zOpen * q;
        const sc = 1 + (sOpen - 1) * q;
        el.style.transform =
          `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) ` +
          `rotateY(${(ry * (1 - q)).toFixed(3)}deg) rotateX(${(rx * (1 - q)).toFixed(3)}deg) scale(${sc.toFixed(4)})`;

        // Fade in from the far end, out as it nears the camera; while a card is
        // open the rest dim, and any between it and the camera clear out of the way.
        const farA = smooth(clamp((length - along) / Math.max(1, length * fog), 0, 1));
        const nearA = smooth(clamp(along / (P * 0.35), 0, 1));
        const inFront = !isOpen && z > zOpen - 10 * k ? 1 - po : 1;
        const alpha = isOpen && q > 0.001 ? 1 : farA * nearA * e * dim * inFront;
        el.style.opacity = alpha >= 0.999 ? "" : alpha.toFixed(3);
        el.style.pointerEvents = (alpha < 0.4 || busy) && !isOpen ? "none" : "";

        if (isOpen) {
          const r = `${(cardRadius / (1 + (fit - 1) * q)).toFixed(2)}px`; // constant on screen
          if (el.dataset.r !== r) {
            el.dataset.r = r;
            el.style.borderRadius = r;
          }
        }
      }

      const bd = backdropRef.current;
      if (bd) {
        bd.style.opacity = (clamp(backdropOpacity, 0, 1) * po).toFixed(3);
        bd.style.pointerEvents = c.target > 0 ? "auto" : "none";
      }
      const btn = closeRef.current;
      if (btn) {
        btn.style.transform = `translate(${(c.w / 2 + (cw * fit) / 2 - 52).toFixed(1)}px, ${(c.h / 2 - (ch * fit) / 2 + 12).toFixed(1)}px)`;
        btn.style.opacity = smooth(clamp((po - 0.55) / 0.4, 0, 1)).toFixed(3);
      }
      if (titleRef.current) titleRef.current.style.opacity = ((1 - po) * e).toFixed(3);

      for (let i = 0; i < total; i++) {
        const target = i === c.hovered && !busy ? 1 : 0;
        const cur = c.hover[i] ?? 0;
        c.hover[i] = Math.abs(target - cur) < 0.001 ? target : cur + (target - cur) * (1 - Math.exp(-dt * 10));
      }
      root.dataset.hovered = c.hovered >= 0 ? String(c.hovered) : "";
      root.dataset.open = c.target > 0 ? String(c.open) : "";
      root.dataset.progress = po.toFixed(3);
      root.dataset.offset = c.travel.toFixed(1);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const slots = ALL_WALLS.filter((w) => walls.includes(w));
  const n = images.length ? segments * slots.length : 0;

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate w-full overflow-hidden [container-type:inline-size]", className)}
      style={{ height, background, color, perspectiveOrigin: "50% 50%", ...style }}
    >
      {/* Modal backdrop: a 2D layer under the 3D scene; clicking it closes. */}
      <div
        ref={backdropRef}
        aria-hidden
        className="absolute inset-0"
        style={{ background: props.backdropColor ?? "#FFFFFF", opacity: 0, pointerEvents: "none" }}
        onClick={(ev) => {
          ev.stopPropagation();
          close();
        }}
      />

      <div className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]">
        {Array.from({ length: n }, (_, i) => {
          const item = images[i % images.length]!;
          return (
            <div
              key={i}
              ref={(el) => {
                cardEls.current[i] = el;
              }}
              role="button"
              tabIndex={openIndex === null ? 0 : -1}
              aria-label={altOf(item) ? `Open ${altOf(item)}` : `Open image ${i + 1}`}
              className="absolute top-0 left-0 cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-neutral-10"
              style={{
                opacity: 0,
                borderRadius: cardRadius,
                boxShadow: cardShadow ? "0 12px 28px -12px rgb(0 0 0 / 0.35)" : undefined,
              }}
              onPointerEnter={() => {
                if (state.current.target === 0) state.current.hovered = i;
              }}
              onPointerLeave={() => {
                if (state.current.hovered === i) state.current.hovered = -1;
              }}
              onClick={(ev) => {
                ev.stopPropagation();
                if (state.current.target === 0) open(i);
              }}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  open(i);
                }
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={srcOf(item)} alt={altOf(item)} draggable={false} decoding="async" className="pointer-events-none block size-full object-cover select-none" />
            </div>
          );
        })}
      </div>

      {/* Headline above the 3D scene (the far end of the tunnel converges behind it). */}
      {showText && title && (
        <div ref={titleRef} className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center px-[10cqw] text-center" style={{ opacity: 0 }}>
          <h2 className="max-w-[18ch] font-semibold tracking-[-0.035em] whitespace-pre-line" style={{ fontFamily, fontSize, lineHeight: 1.05 }}>
            {title}
          </h2>
        </div>
      )}

      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        tabIndex={openIndex === null ? -1 : 0}
        onClick={(ev) => {
          ev.stopPropagation();
          close();
        }}
        className="absolute top-0 left-0 z-10 inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        style={{ opacity: 0, pointerEvents: openIndex === null ? "none" : "auto" }}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
