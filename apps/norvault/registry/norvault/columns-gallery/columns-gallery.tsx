"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Columns Gallery — a tilted plane of image columns drifting up and down in
 * alternating directions, endlessly. Hovering a column holds it; page scroll
 * pushes the columns along; clicking a card flies it off the plane into a flat
 * modal, and closing lays it back in its slot. Optional headline over a soft
 * edge fade, so it works as a hero background.
 *
 * Model. One flat plane (no preserve-3d) under a perspective:
 *   plane = rotateX(tilt) rotateZ(turn) scale(zoom)
 * Column c drifts by offset_c (direction alternates); card j sits at
 *   y = wrap(j · pitch + offset_c + stagger_c, length) − length / 2
 * The plane is sized from the frame's diagonal so the wrap always happens out
 * of view. Opening hides the card and shows a copy in front of the plane at
 * the same place: rotateX · rotateZ · scale · translate(card centre), each term
 * eased to flat and centred on one critically damped spring.
 */

export type ColumnsGalleryItem = string | { src: string; alt?: string };
export type ColumnsGalleryAspect = "portrait" | "square" | "landscape";
export type ColumnsGalleryHandle = { open: (index: number) => void; close: () => void };

export type ColumnsGalleryProps = {
  images: readonly ColumnsGalleryItem[];
  /** Card width in px at full size (scales with the container). */
  cardSize?: number;
  cardAspect?: ColumnsGalleryAspect;
  /** px */
  cardRadius?: number;
  cardShadow?: boolean;
  /** Gap between columns, px at the same scale as cardSize. */
  columnGap?: number;
  /** Gap between cards in a column, px at the same scale as cardSize. */
  rowGap?: number;
  /** Plane tilt back, degrees. */
  tilt?: number;
  /** Plane turn, degrees. */
  turn?: number;
  /** Plane zoom. */
  zoom?: number;
  /** CSS perspective, px at the same scale as cardSize. */
  perspective?: number;
  /** px per second at the same scale as cardSize. */
  speed?: number;
  /** "alternate" swaps direction column by column; "up" / "down" move all together. */
  direction?: "alternate" | "up" | "down";
  /** Page scroll pushes the columns while on screen (0 = off). */
  scrollBoost?: number;
  /** 0–1: how much a hovered column slows (1 = holds still). */
  hoverSlowdown?: number;
  /** Fade the plane's edges into a color. */
  edgeFade?: boolean;
  /** Color the edges fade into; defaults to the background. */
  fadeColor?: string;
  /** 0–1: how far in from the edges the fade reaches. */
  fadeSize?: number;
  title?: string;
  subtitle?: string;
  showText?: boolean;
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  /** Click a card to open it as a modal. */
  openOnClick?: boolean;
  /** Height of the opened card, 0–1 of the container height. */
  openSize?: number;
  /** s, roughly how long opening and closing take. */
  openDuration?: number;
  backdropColor?: string;
  /** 0–1 */
  backdropOpacity?: number;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  paused?: boolean;
  onOpenChange?: (index: number | null) => void;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<ColumnsGalleryHandle>;
};

const ASPECT: Record<ColumnsGalleryAspect, number> = { portrait: 3 / 4, square: 1, landscape: 4 / 3 };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const srcOf = (it: ColumnsGalleryItem) => (typeof it === "string" ? it : it.src);
const altOf = (it: ColumnsGalleryItem) => (typeof it === "string" ? "" : (it.alt ?? ""));

/** Columns and rows needed to cover the frame, from its size and the settings. */
function gridFor(w: number, h: number, p: ColumnsGalleryProps) {
  const { cardSize = 180, cardAspect = "portrait", columnGap = 18, rowGap = 18, zoom = 1 } = p;
  const k = clamp(Math.min(w / 1200, h / 600), 0.45, 1.6);
  const cw = cardSize * k;
  const ch = cw / ASPECT[cardAspect];
  const diag = Math.hypot(w, h) / Math.max(0.3, zoom);
  const cols = Math.max(3, Math.ceil((diag * 1.25) / (cw + columnGap * k)) | 1);
  const rows = Math.max(4, Math.ceil((diag * 1.7) / (ch + rowGap * k)) + 1);
  return { k, cw, ch, cols, rows };
}

export function ColumnsGallery(props: ColumnsGalleryProps) {
  const {
    images,
    cardRadius = 12,
    cardShadow = true,
    edgeFade = true,
    fadeSize = 0.35,
    title = "Every reference,\nkept in the Vault.",
    subtitle = "",
    showText = true,
    fontFamily,
    fontSize = "clamp(1.75rem, 4.4cqw, 3.5rem)",
    color = "#29282D",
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
  const sceneRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const colEls = useRef<(HTMLDivElement | null)[]>([]);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const flyerRef = useRef<HTMLDivElement>(null);
  const flyerSceneRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ cols: 0, rows: 0 });
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const state = useRef({
    t: 0,
    w: 0,
    h: 0,
    visible: true,
    offsets: [] as number[],
    slow: [] as number[],
    hoverCol: -1,
    boost: 0,
    open: -1,
    target: 0,
    p: 0,
    pv: 0,
    /** card to focus once the closing card has landed */
    refocus: -1,
    /** card centre in plane coordinates when it was opened */
    at: { x: 0, y: 0 },
  });

  const open = useCallback((i: number) => {
    const c = state.current;
    const el = cardEls.current[i];
    if (!el || c.target > 0) return;
    c.open = i;
    c.target = 1;
    c.at = { x: Number(el.dataset.x), y: Number(el.dataset.y) };
    const img = flyerRef.current?.querySelector("img");
    const src = el.querySelector("img")?.getAttribute("src");
    if (img && src) img.setAttribute("src", src);
    setOpenIndex(i);
  }, []);
  const close = useCallback(() => {
    state.current.target = 0;
    setOpenIndex(null);
  }, []);
  useImperativeHandle(ref, () => ({ open, close }), [open, close]);

  const lastOpened = useRef(-1);
  useEffect(() => {
    onOpenChange?.(openIndex);
    if (openIndex !== null) {
      lastOpened.current = openIndex;
      const id = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 120);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
      window.addEventListener("keydown", onKey);
      return () => {
        window.clearTimeout(id);
        window.removeEventListener("keydown", onKey);
      };
    }
    // The card stays hidden while its copy flies back; the frame loop focuses it once it lands.
    if (lastOpened.current >= 0) state.current.refocus = lastOpened.current;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex, close]);

  // Size → grid (re-render only when the column/row count changes)
  const sizeKey = `${props.cardSize}|${props.cardAspect}|${props.columnGap}|${props.rowGap}|${props.zoom}`;
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const apply = () => {
      const c = state.current;
      const g = gridFor(c.w, c.h, live.current);
      setGrid((prev) => (prev.cols === g.cols && prev.rows === g.rows ? prev : { cols: g.cols, rows: g.rows }));
    };
    const ro = new ResizeObserver(([e]) => {
      state.current.w = e!.contentRect.width;
      state.current.h = e!.contentRect.height;
      apply();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => void (state.current.visible = e!.isIntersecting));
    io.observe(el);
    apply();
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [sizeKey]);

  // Page scroll pushes the columns along.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const c = state.current;
      if (c.visible && c.target === 0) c.boost += (y - last) * ((live.current.scrollBoost ?? 50) / 50) * 2.2;
      c.boost = clamp(c.boost, -4000, 4000);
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
      const plane = planeRef.current;
      const scene = sceneRef.current;
      if (!plane || !scene || c.w === 0) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const {
        rowGap = 18, columnGap = 18, tilt = 38, turn = -24, zoom = 1, perspective = 1800, speed = 28,
        direction = "alternate", hoverSlowdown = 1, openSize = 0.82, openDuration = 0.7, backdropOpacity = 0.85,
      } = p;
      c.t += dt;
      const g = gridFor(c.w, c.h, p);
      const { k, cw, ch } = g;
      const cols = colEls.current.filter(Boolean).length;
      const rows = cols ? Math.round(cardEls.current.filter(Boolean).length / cols) : 0;
      const pitch = ch + rowGap * k;
      const length = rows * pitch;
      const colW = cw + columnGap * k;
      const P = perspective * k;

      // Open / close spring
      const omega = 9 / Math.max(0.15, reduce ? 0.15 : openDuration);
      c.pv += (-omega * omega * (c.p - c.target) - 2 * omega * c.pv) * dt;
      c.p += c.pv * dt;
      if (Math.abs(c.p - c.target) < 0.0005 && Math.abs(c.pv) < 0.001) (c.p = c.target), (c.pv = 0);
      const po = clamp(c.p, 0, 1);
      const busy = c.target > 0 || po > 0.001;

      scene.style.perspective = `${P.toFixed(1)}px`;
      if (flyerSceneRef.current) flyerSceneRef.current.style.perspective = scene.style.perspective;
      const planeW = cols * colW;
      plane.style.width = `${planeW.toFixed(1)}px`;
      plane.style.height = `${length.toFixed(1)}px`;
      plane.style.margin = `${(-length / 2).toFixed(1)}px 0 0 ${(-planeW / 2).toFixed(1)}px`;
      plane.style.transform = `rotateX(${tilt}deg) rotateZ(${turn}deg) scale(${zoom})`;

      const boostNow = c.boost;
      c.boost *= Math.exp(-dt * 3);
      for (let col = 0; col < cols; col++) {
        const sign = direction === "up" ? -1 : direction === "down" ? 1 : col % 2 ? 1 : -1;
        const target = busy ? 0 : c.hoverCol === col ? 1 - clamp(hoverSlowdown, 0, 1) : 1;
        c.slow[col] = (c.slow[col] ?? 1) + (target - (c.slow[col] ?? 1)) * (1 - Math.exp(-dt * 6));
        const move = (!p.paused && !reduce ? speed * k : 0) + (busy ? 0 : boostNow);
        c.offsets[col] = (c.offsets[col] ?? 0) + sign * move * c.slow[col]! * dt;
        const stagger = ((col * 0.37) % 1) * pitch;
        const x = (col - (cols - 1) / 2) * colW;
        for (let r = 0; r < rows; r++) {
          const i = col * rows + r;
          const el = cardEls.current[i];
          if (!el) continue;
          const y = ((((r * pitch + c.offsets[col]! + stagger) % length) + length) % length) - length / 2 + pitch / 2;
          const wpx = `${cw.toFixed(1)}px`;
          if (el.style.width !== wpx) {
            el.style.width = wpx;
            el.style.height = `${ch.toFixed(1)}px`;
          }
          el.style.transform = `translate(${(x + planeW / 2 - cw / 2).toFixed(2)}px, ${(y + length / 2 - ch / 2).toFixed(2)}px)`;
          el.dataset.x = x.toFixed(2);
          el.dataset.y = y.toFixed(2);
          const vis = c.open === i && po > 0.001 ? "hidden" : "";
          if (el.style.visibility !== vis) el.style.visibility = vis;
        }
      }

      // Flyer: the opened card, from its slot on the plane to flat and centred.
      const fl = flyerRef.current;
      if (fl) {
        const fit = Math.min((c.w * 0.86) / cw, (c.h * openSize) / ch);
        const q = po;
        fl.style.width = `${cw.toFixed(1)}px`;
        fl.style.height = `${ch.toFixed(1)}px`;
        fl.style.margin = `${(-ch / 2).toFixed(1)}px 0 0 ${(-cw / 2).toFixed(1)}px`;
        fl.style.transform =
          `rotateX(${(tilt * (1 - q)).toFixed(3)}deg) rotateZ(${(turn * (1 - q)).toFixed(3)}deg) ` +
          `scale(${(zoom * (1 - q) + fit * q).toFixed(4)}) translate(${(c.at.x * (1 - q)).toFixed(2)}px, ${(c.at.y * (1 - q)).toFixed(2)}px)`;
        fl.style.visibility = po > 0.001 ? "visible" : "hidden";
        const img = fl.querySelector<HTMLElement>("img");
        if (img) img.style.borderRadius = `${((p.cardRadius ?? 12) / (zoom * (1 - q) + fit * q)).toFixed(2)}px`;
        const btn = closeRef.current;
        if (btn) {
          btn.style.transform = `translate(${(c.w / 2 + (cw * fit) / 2 - 52).toFixed(1)}px, ${(c.h / 2 - (ch * fit) / 2 + 12).toFixed(1)}px)`;
          btn.style.opacity = smooth(clamp((po - 0.55) / 0.4, 0, 1)).toFixed(3);
        }
      }
      if (c.refocus >= 0 && c.target === 0 && po === 0) {
        cardEls.current[c.refocus]?.focus({ preventScroll: true });
        c.refocus = -1;
      }
      const bd = backdropRef.current;
      if (bd) {
        bd.style.opacity = (clamp(backdropOpacity, 0, 1) * po).toFixed(3);
        bd.style.pointerEvents = c.target > 0 ? "auto" : "none";
      }
      if (textRef.current) textRef.current.style.opacity = ((1 - po) * smooth(clamp(c.t / 0.8, 0, 1))).toFixed(3);

      const root = rootRef.current!;
      root.dataset.progress = po.toFixed(3);
      root.dataset.open = c.target > 0 ? String(c.open) : "";
      root.dataset.offset = (c.offsets[0] ?? 0).toFixed(1);
      root.dataset.hovercol = String(c.hoverCol);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const n = images.length;
  const fade = props.fadeColor ?? (background === "inherit" || background === "transparent" ? "#FFFFFF" : background);
  const inner = Math.round((1 - clamp(fadeSize, 0, 1)) * 70);

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate w-full overflow-hidden [container-type:inline-size]", className)}
      style={{ height, background, color, ...style }}
    >
      <div ref={sceneRef} className="absolute inset-0 z-0" style={{ perspectiveOrigin: "50% 50%" }}>
        <div ref={planeRef} className="absolute top-1/2 left-1/2">
          {n > 0 &&
            Array.from({ length: grid.cols }, (_, col) => (
              <div
                key={col}
                ref={(el) => {
                  colEls.current[col] = el;
                }}
                className="contents"
              >
                {Array.from({ length: grid.rows }, (_, r) => {
                  const i = col * grid.rows + r;
                  const item = images[(i * 7 + col * 3) % n]!;
                  return (
                    <div
                      key={r}
                      ref={(el) => {
                        cardEls.current[i] = el;
                      }}
                      role="button"
                      tabIndex={openIndex === null ? 0 : -1}
                      aria-label={altOf(item) ? `Open ${altOf(item)}` : `Open image ${i + 1}`}
                      className="group/card absolute top-0 left-0 cursor-pointer outline-none"
                      onPointerEnter={() => void (state.current.hoverCol = col)}
                      onPointerLeave={() => {
                        if (state.current.hoverCol === col) state.current.hoverCol = -1;
                      }}
                      onClick={() => (live.current.openOnClick ?? true) && open(i)}
                      onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && (live.current.openOnClick ?? true)) (e.preventDefault(), open(i));
                      }}
                    >
                      <div
                        className="size-full overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.04] group-focus-visible/card:ring-2 group-focus-visible/card:ring-neutral-10"
                        style={{ borderRadius: cardRadius, boxShadow: cardShadow ? "0 1px 2px rgb(0 0 0 / 0.08), 0 14px 30px -14px rgb(0 0 0 / 0.4)" : undefined }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={srcOf(item)} alt={altOf(item)} draggable={false} decoding="async" loading="lazy" className="pointer-events-none block size-full object-cover select-none" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
        </div>
      </div>

      {edgeFade && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: `radial-gradient(ellipse at center, transparent ${inner}%, ${fade} 100%)` }}
        />
      )}

      {showText && (title || subtitle) && (
        <div ref={textRef} className="pointer-events-none absolute inset-0 z-[2] flex flex-col items-center justify-center gap-3 px-[8cqw] text-center" style={{ opacity: 0 }}>
          {/* soft glow so the headline reads over busy images */}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(ellipse 38% 26% at 50% 50%, ${fade} 0%, transparent 100%)`, opacity: 0.9 }} />
          {title && (
            <h2 className="max-w-[20ch] font-semibold tracking-[-0.035em] whitespace-pre-line" style={{ fontFamily, fontSize, lineHeight: 1.05, textShadow: `0 0 40px ${fade}, 0 0 18px ${fade}` }}>
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="max-w-[44ch] whitespace-pre-line opacity-75" style={{ fontFamily, fontSize: "clamp(0.9375rem, 1.4cqw, 1.125rem)", textShadow: `0 0 16px ${fade}` }}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Modal: a 2D backdrop, then the flying copy in front of the plane. */}
      <div
        ref={backdropRef}
        aria-hidden
        className="absolute inset-0 z-[3]"
        style={{ background: props.backdropColor ?? "#FFFFFF", opacity: 0, pointerEvents: "none" }}
        onClick={close}
      />
      <div ref={flyerSceneRef} className="pointer-events-none absolute inset-0 z-[4]" style={{ perspectiveOrigin: "50% 50%" }}>
        <div ref={flyerRef} className="absolute top-1/2 left-1/2" style={{ visibility: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" draggable={false} className="block size-full object-cover shadow-[0_24px_60px_-24px_rgb(0_0_0/0.5)]" style={{ borderRadius: cardRadius }} />
        </div>
      </div>

      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        tabIndex={openIndex === null ? -1 : 0}
        onClick={close}
        className="absolute top-0 left-0 z-[5] inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        style={{ opacity: 0, pointerEvents: openIndex === null ? "none" : "auto" }}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
