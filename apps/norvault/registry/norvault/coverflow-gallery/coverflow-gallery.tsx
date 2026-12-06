"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Coverflow Gallery — one row of cards: the centre card faces you, the rest
 * turn away and stack to each side. Drag, swipe, trackpad (horizontal), arrow
 * keys or a click on a side card move it; clicking the centre card opens it as
 * a modal.
 *
 * Model. A float `pos` (the index at the centre) follows a target on a
 * critically damped spring. Card i sits at d = i − pos (wrapped when looping):
 *   x = sign(d) · (centerGap · min(|d|, 1) + spacing · max(|d| − 1, 0))
 *   rotateY = −sign(d) · angle · min(|d|, 1),   z = −depth · min(|d|, 1)
 * Cards are flat siblings under one perspective, stacked by z-index from |d|,
 * so the order is exact and never left to 3D sorting.
 */

export type CoverflowGalleryItem = string | { src: string; alt?: string };
export type CoverflowGalleryAspect = "portrait" | "square" | "landscape";
export type CoverflowGalleryHandle = {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  open: () => void;
  close: () => void;
};

export type CoverflowGalleryProps = {
  images: readonly CoverflowGalleryItem[];
  /** Index shown at the centre first. */
  startIndex?: number;
  /** Wrap around the ends. */
  loop?: boolean;
  /** Card width in px at full size; scaled to at most ~30% of the width and ~60% of the height. */
  cardSize?: number;
  cardAspect?: CoverflowGalleryAspect;
  /** px */
  cardRadius?: number;
  /** Degrees the side cards turn away. */
  angle?: number;
  /** Space between the centre card and the first side card, 0–1.5 of a card width. */
  centerGap?: number;
  /** Space between stacked side cards, 0–1 of a card width. */
  spacing?: number;
  /** How far side cards sit behind the centre card, px at full size. */
  depth?: number;
  /** Side cards shown on each side. */
  visible?: number;
  /** CSS perspective, px at full size. */
  perspective?: number;
  /** 0–1: darkening of the side cards. */
  shading?: number;
  /** Mirror each card on the floor below it. */
  reflection?: boolean;
  /** Show the centre card's alt text under the row. */
  showCaption?: boolean;
  /** s between automatic steps; 0 turns autoplay off. */
  autoplay?: number;
  /** s, roughly how long one step takes. */
  duration?: number;
  draggable?: boolean;
  /** Click the centre card to open it as a modal. */
  openOnClick?: boolean;
  /** Height of the opened card, 0–1 of the container height. */
  openSize?: number;
  backdropColor?: string;
  /** 0–1 */
  backdropOpacity?: number;
  color?: string;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  onIndexChange?: (index: number) => void;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<CoverflowGalleryHandle>;
};

const ASPECT: Record<CoverflowGalleryAspect, number> = { portrait: 3 / 4, square: 1, landscape: 4 / 3 };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const srcOf = (it: CoverflowGalleryItem) => (typeof it === "string" ? it : it.src);
const altOf = (it: CoverflowGalleryItem) => (typeof it === "string" ? "" : (it.alt ?? ""));
const wrapIndex = (i: number, n: number) => ((Math.round(i) % n) + n) % n;

export function CoverflowGallery(props: CoverflowGalleryProps) {
  const {
    images,
    startIndex = 0,
    loop = true,
    cardRadius = 14,
    reflection = false,
    showCaption = true,
    draggable = true,
    color = "#29282D",
    background = "inherit",
    height = 600,
    onIndexChange,
    className,
    style,
    ref,
  } = props;
  const n = images.length;

  const live = useRef(props);
  live.current = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(clamp(startIndex, 0, Math.max(0, n - 1)));
  const [isOpen, setIsOpen] = useState(false);

  const state = useRef({
    pos: startIndex,
    vel: 0,
    target: startIndex,
    w: 0,
    h: 0,
    hovering: false,
    lastAuto: 0,
    drag: null as null | { x: number; pos: number; last: number; time: number; v: number; moved: boolean },
    dragged: false,
    open: 0,
    p: 0,
    pv: 0,
    wheel: 0,
  });

  const goTo = useCallback((i: number) => {
    const c = state.current;
    const len = live.current.images.length;
    if (!len || c.open) return;
    c.target = live.current.loop ?? true ? i : clamp(i, 0, len - 1);
    c.lastAuto = performance.now();
  }, []);
  const step = useCallback((by: number) => goTo(Math.round(state.current.target) + by), [goTo]);
  const open = useCallback(() => {
    state.current.open = 1;
    setIsOpen(true);
  }, []);
  const close = useCallback(() => {
    state.current.open = 0;
    setIsOpen(false);
  }, []);

  useImperativeHandle(ref, () => ({ next: () => step(1), prev: () => step(-1), goTo, open, close }), [step, goTo, open, close]);

  useEffect(() => onIndexChange?.(current), [current, onIndexChange]);

  // Focus into and back out of the modal; Escape closes.
  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 120);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      rootRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, close]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      state.current.w = e!.contentRect.width;
      state.current.h = e!.contentRect.height;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Drag / swipe, and horizontal wheel (trackpad). Vertical wheel scrolls the page.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const c = state.current;
    const perCard = () => Math.max(40, c.w * 0.12);
    const down = (e: PointerEvent) => {
      if (!(live.current.draggable ?? true) || c.open || e.button !== 0) return;
      c.drag = { x: e.clientX, pos: c.target, last: e.clientX, time: performance.now(), v: 0, moved: false };
      c.dragged = false;
    };
    const move = (e: PointerEvent) => {
      const d = c.drag;
      if (!d) return;
      if (!d.moved && Math.abs(e.clientX - d.x) > 5) {
        d.moved = true;
        c.dragged = true;
        el.setPointerCapture(e.pointerId);
      }
      if (!d.moved) return;
      const now = performance.now();
      d.v = (-(e.clientX - d.last) / perCard() / Math.max(1, now - d.time)) * 1000;
      d.last = e.clientX;
      d.time = now;
      c.target = d.pos - (e.clientX - d.x) / perCard();
    };
    const up = (e: PointerEvent) => {
      const d = c.drag;
      if (d?.moved && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (d?.moved) {
        const fresh = performance.now() - d.time < 80 ? d.v : 0;
        goTo(Math.round(c.target + clamp(fresh * 0.18, -4, 4)));
      }
      c.drag = null;
    };
    const wheel = (e: WheelEvent) => {
      if (c.open || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      c.wheel += e.deltaX;
      const steps = Math.trunc(c.wheel / 60);
      if (steps) {
        c.wheel -= steps * 60;
        goTo(Math.round(c.target) + steps);
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [goTo]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let shown = -1;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = live.current;
      const c = state.current;
      const len = p.images.length;
      const {
        cardSize = 280, cardAspect = "portrait", angle = 55, centerGap = 0.62, spacing = 0.16, depth = 220,
        visible = 4, perspective = 1200, shading = 0.35, autoplay = 0, duration = 0.5, openSize = 0.82,
        backdropOpacity = 0.85, loop = true, reflection = false, showCaption = true,
      } = p;
      const root = rootRef.current;
      if (!root || c.w === 0 || !len) {
        raf = requestAnimationFrame(frame);
        return;
      }

      // Autoplay (pauses while hovered, dragged or open)
      if (autoplay > 0 && !reduce && !c.hovering && !c.drag && !c.open && now - c.lastAuto > autoplay * 1000) {
        c.lastAuto = now;
        c.target = loop ? c.target + 1 : (Math.round(c.target) + 1) % len;
      }

      // Position spring (drag follows directly)
      const omega = 9 / Math.max(0.12, reduce ? 0.12 : duration);
      if (c.drag) {
        c.pos += (c.target - c.pos) * (1 - Math.exp(-dt * 30));
        c.vel = 0;
      } else {
        c.vel += (-omega * omega * (c.pos - c.target) - 2 * omega * c.vel) * dt;
        c.pos += c.vel * dt;
        if (Math.abs(c.pos - c.target) < 0.0005 && Math.abs(c.vel) < 0.001) (c.pos = c.target), (c.vel = 0);
      }
      if (!loop) c.pos = clamp(c.pos, -0.4, len - 0.6);

      // Open spring
      const om = 9 / Math.max(0.15, reduce ? 0.15 : 0.7);
      c.pv += (-om * om * (c.p - c.open) - 2 * om * c.pv) * dt;
      c.p += c.pv * dt;
      if (Math.abs(c.p - c.open) < 0.0005 && Math.abs(c.pv) < 0.001) (c.p = c.open), (c.pv = 0);
      const po = clamp(c.p, 0, 1);

      const ar = ASPECT[cardAspect];
      const reserve = (showCaption ? 56 : 16) + (reflection ? 0.25 : 0) * (cardSize / ar);
      const k = clamp(Math.min((c.h * 0.62 - reserve) / (cardSize / ar), (c.w * 0.3) / cardSize), 0.2, 1.6);
      const cw = cardSize * k;
      const ch = cw / ar;
      const P = perspective * k;
      const gap = centerGap * cw;
      const sp = spacing * cw;
      const dz = depth * k;
      const rowY = c.h / 2 - (showCaption ? 22 : 0) - (reflection ? ch * 0.08 : 0);
      root.style.perspective = `${P.toFixed(1)}px`;
      root.style.perspectiveOrigin = `50% ${rowY.toFixed(1)}px`;

      const centre = wrapIndex(c.pos, len);
      const fit = Math.min((c.w * 0.88) / cw, (c.h * openSize) / ch);

      for (let i = 0; i < len; i++) {
        const el = cardEls.current[i];
        if (!el) continue;
        const wpx = `${cw.toFixed(1)}px`;
        const hpx = `${ch.toFixed(1)}px`;
        if (el.style.width !== wpx || el.style.height !== hpx) {
          el.style.width = wpx;
          el.style.height = hpx;
          el.style.margin = `${(-ch / 2).toFixed(1)}px 0 0 ${(-cw / 2).toFixed(1)}px`;
        }
        let d = i - c.pos;
        if (loop) d = ((((d + len / 2) % len) + len) % len) - len / 2;
        const ad = Math.abs(d);
        const sgn = Math.sign(d);
        const near = Math.min(ad, 1);
        const q = i === centre ? po : 0;

        const x = sgn * (gap * near + sp * Math.max(ad - 1, 0));
        const ry = -sgn * angle * near;
        const z = -dz * near - Math.max(ad - 1, 0) * 6 * k;
        const sc = 1 + (fit - 1) * q;
        // opening moves the card from the row to the container's centre
        const y = rowY + (c.h / 2 - rowY) * q;
        el.style.transform =
          `translate3d(${(x * (1 - q)).toFixed(2)}px, ${y.toFixed(2)}px, ${(z * (1 - q)).toFixed(2)}px) ` +
          `rotateY(${(ry * (1 - q)).toFixed(3)}deg) scale(${sc.toFixed(4)})`;
        el.style.zIndex = String(i === centre && po > 0.001 ? 3000 : 1000 - Math.round(ad * 100));
        const fade = smooth(clamp(visible + 1 - ad, 0, 1));
        const alpha = i === centre ? 1 : fade * (1 - clamp(backdropOpacity, 0, 1) * po);
        el.style.opacity = alpha >= 0.999 ? "" : alpha.toFixed(3);
        el.style.visibility = alpha < 0.005 ? "hidden" : "";
        const shade = el.querySelector<HTMLElement>("[data-shade]");
        if (shade) shade.style.opacity = (clamp(shading, 0, 1) * near * (1 - q)).toFixed(3);
        const refl = el.querySelector<HTMLElement>("[data-reflection]");
        if (refl) refl.style.opacity = String(1 - q);
        if (i === centre) {
          const r = `${(clamp(p.cardRadius ?? 14, 0, 999) / (1 + (fit - 1) * q)).toFixed(2)}px`;
          el.querySelectorAll<HTMLElement>("[data-face]").forEach((f) => f.style.borderRadius !== r && (f.style.borderRadius = r));
        }
        el.toggleAttribute("data-centre", i === centre);
      }

      const bd = backdropRef.current;
      if (bd) {
        bd.style.opacity = (clamp(backdropOpacity, 0, 1) * po).toFixed(3);
        bd.style.pointerEvents = c.open ? "auto" : "none";
      }
      const btn = closeRef.current;
      if (btn) {
        btn.style.transform = `translate(${(c.w / 2 + (cw * fit) / 2 - 52).toFixed(1)}px, ${(c.h / 2 - (ch * fit) / 2 + 12).toFixed(1)}px)`;
        btn.style.opacity = smooth(clamp((po - 0.55) / 0.4, 0, 1)).toFixed(3);
      }
      if (captionRef.current) {
        captionRef.current.style.top = `${(rowY + ch / 2 + 18).toFixed(1)}px`;
        captionRef.current.style.opacity = ((1 - po) * smooth(clamp(1 - Math.abs(c.pos - Math.round(c.pos)) * 3, 0, 1))).toFixed(3);
      }
      if (centre !== shown) {
        shown = centre;
        setCurrent(centre);
      }
      root.dataset.pos = c.pos.toFixed(3);
      root.dataset.progress = po.toFixed(3);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const caption = n ? altOf(images[current]!) : "";

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Gallery"
      onKeyDown={(e) => {
        if (state.current.open) return;
        if (e.key === "ArrowRight") (e.preventDefault(), step(1));
        else if (e.key === "ArrowLeft") (e.preventDefault(), step(-1));
        else if ((e.key === "Enter" || e.key === " ") && (live.current.openOnClick ?? true)) (e.preventDefault(), open());
      }}
      onPointerEnter={() => void (state.current.hovering = true)}
      onPointerLeave={() => void (state.current.hovering = false)}
      className={cn(
        "relative isolate w-full touch-pan-y overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-neutral-10 focus-visible:ring-inset",
        draggable && "cursor-grab active:cursor-grabbing",
        className,
      )}
      style={{ height, background, color, ...style }}
    >
      <div
        ref={backdropRef}
        aria-hidden
        className="absolute inset-0 z-[2000]"
        style={{ background: props.backdropColor ?? "#FFFFFF", opacity: 0, pointerEvents: "none" }}
        onClick={(ev) => {
          ev.stopPropagation();
          close();
        }}
      />

      {images.map((item, i) => (
        <div
          key={i}
          ref={(el) => {
            cardEls.current[i] = el;
          }}
          aria-label={altOf(item) || `Image ${i + 1}`}
          role="group"
          className="absolute top-0 left-1/2 cursor-pointer"
          style={{ visibility: "hidden" }}
          onClick={(ev) => {
            ev.stopPropagation();
            const c = state.current;
            if (c.dragged) return void (c.dragged = false);
            if (c.open) return;
            const centre = wrapIndex(c.pos, live.current.images.length);
            if (i === centre) {
              if (live.current.openOnClick ?? true) open();
            } else {
              // go the short way round when looping
              let d = i - centre;
              const len = live.current.images.length;
              if (live.current.loop ?? true) d = ((((d + len / 2) % len) + len) % len) - len / 2;
              goTo(Math.round(c.target) + d);
            }
          }}
        >
          <div data-face className="absolute inset-0 overflow-hidden shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]" style={{ borderRadius: cardRadius }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={srcOf(item)} alt={altOf(item)} draggable={false} decoding="async" className="pointer-events-none block size-full object-cover" />
            <div data-shade className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: 0 }} />
          </div>
          {reflection && (
            <div
              data-reflection
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-full mt-1 h-full overflow-hidden"
              style={{
                borderRadius: cardRadius,
                transform: "scaleY(-1)",
                maskImage: "linear-gradient(to top, rgb(0 0 0 / 0.28), transparent 45%)",
                WebkitMaskImage: "linear-gradient(to top, rgb(0 0 0 / 0.28), transparent 45%)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={srcOf(item)} alt="" draggable={false} className="block size-full object-cover" />
            </div>
          )}
        </div>
      ))}

      {showCaption && (
        <div ref={captionRef} aria-live="polite" className="pointer-events-none absolute inset-x-0 z-[1500] text-center text-body font-medium" style={{ top: "80%" }}>
          {caption}
        </div>
      )}

      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        tabIndex={isOpen ? 0 : -1}
        onClick={(ev) => {
          ev.stopPropagation();
          close();
        }}
        className="absolute top-0 left-0 z-[4000] inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        style={{ opacity: 0, pointerEvents: isOpen ? "auto" : "none" }}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
