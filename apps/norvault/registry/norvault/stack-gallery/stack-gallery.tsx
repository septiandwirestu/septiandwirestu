"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Stack Gallery — a loose pile of photos. Drag the top one and throw it; it
 * flies off and slides back in at the bottom of the pile. A click (or Space /
 * →) throws it for you, ← pulls the bottom photo back on top. Hovering the
 * pile fans it out a little.
 *
 * Model. `order` lists card indices from the top. Each card eases (critically
 * damped springs on x, y, rotation and scale) towards the pose of its place in
 * the pile: a seeded random tilt and nudge, offset by its depth. A thrown card
 * keeps the top z-index until it is clear of the pile, and only then moves to
 * the bottom, so the reorder never shows.
 */

export type StackGalleryItem = string | { src: string; alt?: string };
export type StackGalleryAspect = "portrait" | "square" | "landscape";
export type StackGalleryHandle = { next: () => void; prev: () => void; replay: () => void };

export type StackGalleryProps = {
  images: readonly StackGalleryItem[];
  /** Cards drawn in the pile (the rest wait underneath). */
  visible?: number;
  /** Card width in px at full size; scales down to fit the container. */
  cardSize?: number;
  cardAspect?: StackGalleryAspect;
  /** px */
  cardRadius?: number;
  /** White photo border width in px; 0 for none. */
  frame?: number;
  cardShadow?: boolean;
  /** Max random tilt of each card, degrees. */
  spread?: number;
  /** px each card sits below the one above it. */
  stackOffset?: number;
  /** How much hovering fans the pile out (1 = no change). */
  hoverSpread?: number;
  /** "alternate" swaps sides; the others always throw that way. */
  throwDirection?: "alternate" | "left" | "right";
  /** Share of a card width a drag must travel to throw, 0–1. */
  throwThreshold?: number;
  /** s, roughly how long a card takes to settle. */
  duration?: number;
  /** s between automatic throws; 0 is off. Pauses while hovered. */
  autoplay?: number;
  /** Random seed for the pile's tilts. */
  seed?: number;
  /** Show the top card's alt text under the pile. */
  showCaption?: boolean;
  color?: string;
  background?: string;
  /** px number or any CSS length. */
  height?: number | string;
  onChange?: (topIndex: number) => void;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<StackGalleryHandle>;
};

type Spring = { v: number; vel: number };
type Card = { x: Spring; y: Spring; r: Spring; s: Spring; thrown: 0 | 1 | -1 };

const ASPECT: Record<StackGalleryAspect, number> = { portrait: 3 / 4, square: 1, landscape: 4 / 3 };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const srcOf = (it: StackGalleryItem) => (typeof it === "string" ? it : it.src);
const altOf = (it: StackGalleryItem) => (typeof it === "string" ? "" : (it.alt ?? ""));

/** Deterministic 0–1 random per (seed, index, channel). */
function rand(seed: number, i: number, ch: number) {
  let t = (seed * 9301 + i * 49297 + ch * 233280) >>> 0;
  t += 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const spring = (v = 0): Spring => ({ v, vel: 0 });
function stepSpring(s: Spring, target: number, omega: number, dt: number) {
  s.vel += (-omega * omega * (s.v - target) - 2 * omega * s.vel) * dt;
  s.v += s.vel * dt;
}

export function StackGallery(props: StackGalleryProps) {
  const {
    images,
    cardRadius = 6,
    frame = 8,
    cardShadow = true,
    showCaption = false,
    color = "#29282D",
    background = "inherit",
    height = 600,
    onChange,
    className,
    style,
    ref,
  } = props;
  const n = images.length;

  const live = useRef(props);
  live.current = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const [top, setTop] = useState(0);

  const state = useRef({
    order: [] as number[],
    cards: [] as Card[],
    w: 0,
    h: 0,
    hovering: false,
    flip: 1,
    lastAuto: 0,
    t: 0,
    drag: null as null | { id: number; x0: number; y0: number; x: number; y: number; vx: number; vy: number; time: number; moved: boolean },
    dragged: false,
  });

  // (Re)build the pile when the image count changes.
  const reset = useCallback(() => {
    const c = state.current;
    const len = live.current.images.length;
    c.order = Array.from({ length: len }, (_, i) => i);
    c.cards = Array.from({ length: len }, () => ({ x: spring(), y: spring(-1), r: spring(), s: spring(1), thrown: 0 }) as Card);
    c.t = 0;
    setTop(0);
  }, []);
  useEffect(reset, [n, reset]);

  const throwTop = useCallback((dir?: number) => {
    const c = state.current;
    const p = live.current;
    if (c.order.length < 2) return;
    const id = c.order.find((i) => c.cards[i]!.thrown === 0);
    if (id === undefined) return;
    const td = p.throwDirection ?? "alternate";
    const d = dir ?? (td === "left" ? -1 : td === "right" ? 1 : ((c.flip = -c.flip), c.flip));
    c.cards[id]!.thrown = d > 0 ? 1 : -1;
    c.lastAuto = performance.now();
  }, []);

  const bringBack = useCallback(() => {
    const c = state.current;
    if (c.order.length < 2) return;
    const id = c.order[c.order.length - 1]!;
    const card = c.cards[id]!;
    // start off to the left, already on top, then settle into the top pose
    c.order = [id, ...c.order.slice(0, -1)];
    card.x.v = -(c.w / 2 + 300);
    card.r.v = -22;
    c.lastAuto = performance.now();
  }, []);

  useImperativeHandle(ref, () => ({ next: () => throwTop(), prev: bringBack, replay: reset }), [throwTop, bringBack, reset]);
  useEffect(() => onChange?.(top), [top, onChange]);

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

  // Drag the top card
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const c = state.current;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const id = c.order.find((i) => c.cards[i]!.thrown === 0);
      if (id === undefined) return;
      const card = cardEls.current[id];
      if (!card || !card.contains(e.target as Node)) return;
      c.drag = { id, x0: e.clientX, y0: e.clientY, x: 0, y: 0, vx: 0, vy: 0, time: performance.now(), moved: false };
      c.dragged = false;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const d = c.drag;
      if (!d) return;
      const x = e.clientX - d.x0;
      const y = e.clientY - d.y0;
      if (!d.moved && Math.hypot(x, y) > 5) (d.moved = true), (c.dragged = true);
      const now = performance.now();
      const dt = Math.max(1, now - d.time);
      d.vx = ((x - d.x) / dt) * 1000;
      d.vy = ((y - d.y) / dt) * 1000;
      d.x = x;
      d.y = y;
      d.time = now;
    };
    const up = (e: PointerEvent) => {
      const d = c.drag;
      if (!d) return;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      const card = c.cards[d.id]!;
      // hand the drag position to the springs so the card continues from there
      card.x.v += d.x;
      card.y.v += d.y;
      card.x.vel = d.vx;
      card.y.vel = d.vy;
      const cw = Number(cardEls.current[d.id]?.dataset.w ?? 200);
      const fresh = performance.now() - d.time < 80;
      if (d.moved && (Math.abs(d.x) > cw * (live.current.throwThreshold ?? 0.35) || (fresh && Math.abs(d.vx) > 700))) {
        card.thrown = (fresh && Math.abs(d.vx) > 700 ? d.vx : d.x) > 0 ? 1 : -1;
        c.lastAuto = performance.now();
      } else if (!d.moved) {
        throwTop();
      }
      c.drag = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [throwTop]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let shownTop = -1;

    const frame = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const p = live.current;
      const c = state.current;
      const {
        visible = 6, cardSize = 300, cardAspect = "portrait", spread = 8, stackOffset = 4, hoverSpread = 1.8,
        duration = 0.55, autoplay = 0, seed = 7, showCaption = false,
      } = p;
      const root = rootRef.current;
      const len = c.order.length;
      if (!root || c.w === 0 || !len) {
        raf = requestAnimationFrame(frame);
        return;
      }
      c.t += dt;

      if (autoplay > 0 && !reduce && !c.hovering && !c.drag && now - c.lastAuto > autoplay * 1000) throwTop();

      const ar = ASPECT[cardAspect];
      const reserve = showCaption ? 48 : 0;
      const k = clamp(Math.min((c.h * 0.68 - reserve) / (cardSize / ar), (c.w * 0.5) / cardSize), 0.2, 1.6);
      const cw = cardSize * k;
      const ch = cw / ar;
      const cy = c.h / 2 - reserve / 2;
      const omega = 9 / Math.max(0.12, reduce ? 0.12 : duration);
      const fan = c.hovering && !c.drag ? hoverSpread : 1;
      const out = c.w / 2 + cw * 0.9;

      // Thrown cards that are clear of the pile go to the bottom.
      for (let pos = 0; pos < len; pos++) {
        const id = c.order[pos]!;
        const card = c.cards[id]!;
        if (card.thrown && Math.abs(card.x.v) > c.w / 2 + cw * 0.45) {
          card.thrown = 0;
          c.order = [...c.order.filter((x) => x !== id), id];
        }
      }

      for (let pos = 0; pos < len; pos++) {
        const id = c.order[pos]!;
        const card = c.cards[id]!;
        const el = cardEls.current[id];
        if (!el) continue;
        if (el.dataset.w !== cw.toFixed(1)) {
          el.dataset.w = cw.toFixed(1);
          el.style.width = `${cw.toFixed(1)}px`;
          el.style.height = `${ch.toFixed(1)}px`;
          el.style.margin = `${(-ch / 2).toFixed(1)}px 0 0 ${(-cw / 2).toFixed(1)}px`;
        }
        const depth = Math.min(pos, visible);
        // pose of this place in the pile
        let tx = (rand(seed, id, 1) - 0.5) * cw * 0.08 * fan;
        let ty = depth * stackOffset * k * fan + (rand(seed, id, 2) - 0.5) * cw * 0.04 * fan;
        let tr = (rand(seed, id, 0) - 0.5) * 2 * spread * (pos === 0 ? 0.35 : 1) * fan;
        let ts = 1 - depth * 0.012;
        if (card.thrown) {
          tx = card.thrown * (out + cw * 0.3);
          tr = card.thrown * 24;
          ty = card.y.v * 0.6;
          ts = 1;
        }
        // first frame / replay: deal in from above, staggered from the bottom up
        if (card.y.v === -1 && card.x.v === 0) card.y.v = -c.h;
        const ready = c.t > (len - pos) * 0.05;

        const d = c.drag?.id === id ? c.drag : null;
        if (ready || card.thrown) {
          stepSpring(card.x, tx, omega, dt);
          stepSpring(card.y, ty, omega, dt);
          stepSpring(card.r, tr, omega, dt);
          stepSpring(card.s, ts, omega, dt);
        }
        const x = card.x.v + (d ? d.x : 0);
        const y = card.y.v + (d ? d.y : 0);
        const r = card.r.v + (d ? d.x * 0.05 : 0);
        el.style.transform = `translate(${x.toFixed(2)}px, ${(cy + y).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${(card.s.v * (d ? 1.03 : 1)).toFixed(4)})`;
        el.style.zIndex = String(1000 - pos);
        el.style.visibility = pos > visible && !card.thrown ? "hidden" : "";
        el.style.cursor = pos === 0 ? "grab" : "";
      }

      const topId = c.order.find((i) => c.cards[i]!.thrown === 0) ?? 0;
      if (topId !== shownTop) {
        shownTop = topId;
        setTop(topId);
      }
      root.dataset.top = String(topId);
      root.dataset.order = c.order.slice(0, 4).join(",");

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [throwTop]);

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photo stack"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") (e.preventDefault(), throwTop(1));
        else if (e.key === "ArrowLeft") (e.preventDefault(), bringBack());
      }}
      onPointerEnter={() => void (state.current.hovering = true)}
      onPointerLeave={() => void (state.current.hovering = false)}
      className={cn(
        "relative isolate w-full overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-neutral-10 focus-visible:ring-inset",
        className,
      )}
      style={{ height, background, color, ...style }}
    >
      {images.map((item, i) => (
        <div
          key={i}
          ref={(el) => {
            cardEls.current[i] = el;
          }}
          role="group"
          aria-label={altOf(item) || `Photo ${i + 1}`}
          aria-hidden={i !== top}
          className="absolute top-0 left-1/2 touch-none will-change-transform"
          style={{ visibility: "hidden" }}
        >
          <div
            className="size-full overflow-hidden bg-white"
            style={{
              padding: frame,
              borderRadius: cardRadius + frame,
              boxShadow: cardShadow ? "0 1px 2px rgb(0 0 0 / 0.08), 0 18px 40px -18px rgb(0 0 0 / 0.45)" : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={srcOf(item)}
              alt={altOf(item)}
              draggable={false}
              decoding="async"
              className="pointer-events-none block size-full object-cover"
              style={{ borderRadius: cardRadius }}
            />
          </div>
        </div>
      ))}

      {showCaption && n > 0 && (
        <p aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-[7%] text-center text-body font-medium">
          {altOf(images[top]!)}
        </p>
      )}
    </div>
  );
}
