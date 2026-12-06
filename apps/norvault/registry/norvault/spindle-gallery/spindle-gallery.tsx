"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Spindle Gallery — image cards stand upright and fan out from one vertical
 * axis, like the pages of a rolodex, slowly turning in 3D. Hovering a card
 * lifts it and turns it a little towards you. Clicking it flies the card out
 * of the ring into a centred modal; closing flies it back into its slot.
 *
 * Model (CSS 3D, one perspective on the root):
 *   card transform = translate3d(0, 0, z) rotateX(tilt) rotateY(φ)
 *                    translateX(gap + w/2) rotateY(turn) translateY(-lift) scale(s)
 * φ is the card's angle around the axis; it faces the viewer at φ = 0° or 180°.
 * Opening interpolates every one of those terms to a flat, centred, enlarged
 * card in front of the ring (z > ring radius), driven by one critically damped
 * spring, so open and close are the same path and can interrupt each other.
 * Cards have a front and a back face, so a card is never shown mirrored.
 */

export type SpindleGalleryItem = string | { src: string; alt?: string };
export type SpindleGalleryAspect = "portrait" | "square" | "landscape";
export type SpindleGalleryHandle = { replay: () => void; open: (index: number) => void; close: () => void };

export type SpindleGalleryProps = {
  /** Image URLs or { src, alt }. Cards repeat the list when count is larger. */
  images: readonly SpindleGalleryItem[];
  count?: number;
  /** Card width in px at full size; scaled down so cards stay within half the height and the ring ~75% of the width. */
  cardSize?: number;
  cardAspect?: SpindleGalleryAspect;
  /** px */
  cardRadius?: number;
  /** Distance from the axis to each card's inner edge, px at the same scale as cardSize. */
  gap?: number;
  /** Camera tilt in degrees; negative looks down from above. */
  tilt?: number;
  /** CSS perspective in px at the same scale as cardSize; lower is more dramatic. */
  perspective?: number;
  /** deg / s */
  speed?: number;
  direction?: "clockwise" | "counterclockwise";
  /** Drag (or swipe) sideways to spin the ring, with inertia. */
  draggable?: boolean;
  /** px the hovered card rises. */
  hoverLift?: number;
  /** 0–1: how far the hovered card turns towards the viewer. */
  hoverTurn?: number;
  /** 0–1: how much the ring slows while a card is hovered (1 = stops). */
  hoverSlowdown?: number;
  /** 0–1: darkening of cards turned away from the viewer. */
  shading?: number;
  cardBorder?: boolean;
  borderColor?: string;
  /** Height of the opened card, 0–1 of the container height. */
  openSize?: number;
  /** s, roughly how long opening and closing take. */
  openDuration?: number;
  backdropColor?: string;
  /** 0–1 */
  backdropOpacity?: number;
  /** s; cards fan out from a closed stack. 0 skips it. */
  entryDuration?: number;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  paused?: boolean;
  onOpenChange?: (index: number | null) => void;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<SpindleGalleryHandle>;
};

const ASPECT: Record<SpindleGalleryAspect, number> = { portrait: 3 / 4, square: 1, landscape: 4 / 3 };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const srcOf = (it: SpindleGalleryItem) => (typeof it === "string" ? it : it.src);
const altOf = (it: SpindleGalleryItem) => (typeof it === "string" ? "" : (it.alt ?? ""));

export function SpindleGallery(props: SpindleGalleryProps) {
  const {
    images,
    count = 12,
    cardAspect = "portrait",
    cardRadius = 16,
    cardBorder = true,
    borderColor = "rgb(255 255 255 / 0.85)",
    background = "inherit",
    height = 600,
    draggable = true,
    onOpenChange,
    className,
    style,
    ref,
  } = props;

  const live = useRef(props);
  live.current = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const shadeEls = useRef<(HTMLDivElement | null)[]>([]);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const state = useRef({
    t: 0,
    angle: 0,
    velocity: 0,
    slow: 1,
    w: 0,
    h: 0,
    hovered: -1,
    hover: [] as number[],
    /** which card is (or was last) opened, and the spring driving it */
    open: -1,
    target: 0,
    p: 0,
    pv: 0,
    drag: null as null | { x: number; last: number; time: number; moved: boolean },
    dragged: false,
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

  useImperativeHandle(ref, () => ({ replay: () => void (state.current.t = 0), open, close }), [open, close]);

  // Tell the parent; move focus into and out of the modal.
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

  // Size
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

  // Drag to spin
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const c = state.current;
    const down = (e: PointerEvent) => {
      if (!live.current.draggable || c.target > 0 || e.button !== 0) return;
      c.drag = { x: e.clientX, last: e.clientX, time: performance.now(), moved: false };
      c.dragged = false;
    };
    const move = (e: PointerEvent) => {
      const d = c.drag;
      if (!d) return;
      if (!d.moved && Math.abs(e.clientX - d.x) > 4) {
        d.moved = true;
        c.dragged = true;
        el.setPointerCapture(e.pointerId);
      }
      if (!d.moved) return;
      const now = performance.now();
      const deg = (e.clientX - d.last) * (180 / Math.max(320, c.w));
      c.angle += deg;
      c.velocity = (deg / Math.max(1, now - d.time)) * 1000;
      d.last = e.clientX;
      d.time = now;
    };
    const up = (e: PointerEvent) => {
      if (c.drag?.moved && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (c.drag && performance.now() - c.drag.time > 80) c.velocity = 0;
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
  }, []);

  // Frame loop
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
        count = 12, cardSize = 280, cardAspect = "portrait", gap = 48, tilt = -16, perspective = 1400,
        speed = 10, direction = "clockwise", hoverLift = 16, hoverTurn = 0.35, hoverSlowdown = 1,
        shading = 0.35, openSize = 0.82, openDuration = 0.7, backdropOpacity = 0.85, entryDuration = 1.2,
      } = p;
      const root = rootRef.current;
      if (!root || c.w === 0) {
        raf = requestAnimationFrame(frame);
        return;
      }

      c.t += dt;

      // Open / close spring (critically damped: no overshoot, interruptible).
      const omega = 9 / Math.max(0.15, reduce ? 0.15 : openDuration);
      c.pv += (-omega * omega * (c.p - c.target) - 2 * omega * c.pv) * dt;
      c.p += c.pv * dt;
      if (Math.abs(c.p - c.target) < 0.0005 && Math.abs(c.pv) < 0.001) {
        c.p = c.target;
        c.pv = 0;
      }
      const po = clamp(c.p, 0, 1);
      const busy = c.target > 0 || po > 0.001;

      // Ring motion: auto-rotate (slows on hover, stops while a card is open) + drag inertia.
      const targetSlow = busy ? 0 : c.hovered >= 0 ? 1 - clamp(hoverSlowdown, 0, 1) : 1;
      c.slow += (targetSlow - c.slow) * (1 - Math.exp(-dt * 6));
      if (!p.paused && !reduce && !c.drag) c.angle += speed * (direction === "clockwise" ? 1 : -1) * c.slow * dt;
      if (!c.drag) {
        c.angle += c.velocity * dt;
        c.velocity *= Math.exp(-dt * 3);
        if (Math.abs(c.velocity) < 0.5) c.velocity = 0;
      }

      // Scale everything with the container; keep the ring inside the width.
      const ar = ASPECT[cardAspect];
      // Span about 75% of the width; cards at most half the height (the nearest
      // ones look bigger through the perspective, so this keeps them inside).
      const k = clamp(
        Math.min((c.h * 0.5) / (cardSize / ar), (c.w * 0.36) / Math.max(1, gap + cardSize)),
        0.2,
        1.6,
      );
      const cw = cardSize * k;
      const ch = cw / ar;
      const P = perspective * k;
      const radius = gap * k + cw / 2;
      const outer = gap * k + cw;
      root.style.perspective = `${P.toFixed(1)}px`;

      // Opened card: flat, centred, fitted, in front of the whole ring.
      const zOpen = Math.min(outer + 60 * k, P * 0.6);
      const fit = Math.min((c.w * 0.88) / cw, (c.h * openSize) / ch);
      const sOpen = (fit * (P - zOpen)) / P;

      const e = entryDuration > 0 ? smooth(clamp(c.t / entryDuration, 0, 1)) : 1;

      // While a card is open the others fade towards the backdrop (a 2D layer
      // under the 3D scene: a plane inside it gets cut up by Chrome's 3D sorting).
      const dim = 1 - clamp(backdropOpacity, 0, 1) * po;

      for (let i = 0; i < count; i++) {
        const el = cardEls.current[i];
        if (!el) continue;
        // Width and height are checked separately: an aspect change keeps the width.
        const wpx = `${cw.toFixed(1)}px`;
        const hpx = `${ch.toFixed(1)}px`;
        if (el.style.width !== wpx || el.style.height !== hpx) {
          el.style.width = wpx;
          el.style.height = hpx;
          el.style.margin = `${(-ch / 2).toFixed(1)}px 0 0 ${(-cw / 2).toFixed(1)}px`;
        }

        const h = (c.hover[i] ??= 0);
        const isOpen = i === c.open;
        const q = isOpen ? po : 0;
        el.style.pointerEvents = busy && !isOpen ? "none" : "";

        const phi = ((i / count) * 360 * e + c.angle) % 360;
        // nearest angle at which the card faces the viewer (0° front, 180° back)
        const facing = Math.round(phi / 180) * 180;
        const turn = (facing - phi) * clamp(hoverTurn, 0, 1) * h;

        const tz = zOpen * q;
        const rx = tilt * (1 - q);
        const ry = phi + (facing - phi) * q;
        const tr = radius * (1 - q);
        const lift = hoverLift * k * h * (1 - q);
        const sc = 1 + (sOpen - 1) * q;
        el.style.transform =
          `translate3d(0, 0, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) ` +
          `translateX(${tr.toFixed(2)}px) rotateY(${(turn * (1 - q)).toFixed(3)}deg) ` +
          `translateY(${(-lift).toFixed(2)}px) scale(${sc.toFixed(4)})`;
        // Opacity goes on the faces: on the preserve-3d card it would flatten it
        // and draw both faces on top of each other.
        const a = Math.sqrt(e) * (isOpen ? 1 : dim);
        // Leave opacity unset when opaque: any opacity value takes the face out of
        // 3D sorting in Chrome, and the modal backdrop stops covering it.
        const alpha = a >= 0.999 ? "" : a.toFixed(3);
        for (const sh of [shadeEls.current[i * 2], shadeEls.current[i * 2 + 1]]) {
          const f = sh?.parentElement;
          if (f && f.style.opacity !== alpha) f.style.opacity = alpha;
        }
        // Keep the corner radius the same on screen while the card grows.
        if (isOpen) {
          const r = `${((p.cardRadius ?? 16) / (1 + (fit - 1) * q)).toFixed(2)}px`;
          if (el.dataset.r !== r) {
            el.dataset.r = r;
            el.querySelectorAll<HTMLElement>("[data-face]").forEach((f) => (f.style.borderRadius = r));
          }
        }

        // Shade: turned away from the viewer, and towards the back of the ring.
        const rad = ((ry + turn * (1 - q)) * Math.PI) / 180;
        const away = 1 - Math.abs(Math.cos(rad));
        const back = clamp(Math.sin((ry * Math.PI) / 180) * (1 - q), 0, 1);
        const shade = clamp(shading, 0, 1) * (away * 0.85 + back * 0.35) * (1 - h * 0.6) * (1 - q);
        for (const sh of [shadeEls.current[i * 2], shadeEls.current[i * 2 + 1]]) if (sh) sh.style.opacity = shade.toFixed(3);
      }

      // Backdrop between the ring and the opened card.
      const bd = backdropRef.current;
      if (bd) {
        bd.style.opacity = (clamp(backdropOpacity, 0, 1) * po).toFixed(3);
        bd.style.pointerEvents = c.target > 0 ? "auto" : "none";
      }

      // Close button sits on the opened card's top-right corner.
      const btn = closeRef.current;
      if (btn) {
        const sw = (cw * fit) / 2;
        const shh = (ch * fit) / 2;
        btn.style.transform = `translate(${(c.w / 2 + sw - 52).toFixed(1)}px, ${(c.h / 2 - shh + 12).toFixed(1)}px)`;
        btn.style.opacity = smooth(clamp((po - 0.55) / 0.4, 0, 1)).toFixed(3);
      }

      // Hover easing
      for (let i = 0; i < count; i++) {
        const target = i === c.hovered && !busy ? 1 : 0;
        const cur = c.hover[i] ?? 0;
        c.hover[i] = Math.abs(target - cur) < 0.001 ? target : cur + (target - cur) * (1 - Math.exp(-dt * 10));
      }
      root.dataset.hovered = c.hovered >= 0 ? String(c.hovered) : "";
      root.dataset.open = c.target > 0 ? String(c.open) : "";
      root.dataset.progress = po.toFixed(3);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const n = images.length ? count : 0;
  const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden]";

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate w-full touch-pan-y overflow-hidden select-none", draggable && "cursor-grab active:cursor-grabbing", className)}
      style={{ height, background, perspectiveOrigin: "50% 50%", ...style }}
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
          const faceStyle: React.CSSProperties = {
            borderRadius: cardRadius,
            boxShadow: cardBorder ? `inset 0 0 0 1.5px ${borderColor}` : undefined,
          };
          return (
            <div
              key={i}
              ref={(el) => {
                cardEls.current[i] = el;
              }}
              role="button"
              tabIndex={openIndex === null ? 0 : -1}
              aria-label={altOf(item) ? `Open ${altOf(item)}` : `Open image ${i + 1}`}
              className="absolute top-0 left-0 cursor-pointer outline-none [transform-style:preserve-3d] focus-visible:[&>div]:ring-2 focus-visible:[&>div]:ring-neutral-10"
              onPointerEnter={() => {
                if (state.current.target === 0 && !state.current.drag) state.current.hovered = i;
              }}
              onPointerLeave={() => {
                if (state.current.hovered === i) state.current.hovered = -1;
              }}
              onClick={(ev) => {
                ev.stopPropagation();
                const c = state.current;
                if (c.dragged) {
                  c.dragged = false;
                  return;
                }
                if (c.target > 0) return;
                open(i);
              }}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  open(i);
                }
              }}
            >
              {[false, true].map((back) => (
                <div key={String(back)} data-face className={face} style={{ ...faceStyle, opacity: 0, transform: back ? "rotateY(180deg)" : undefined }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={srcOf(item)}
                    alt={back ? "" : altOf(item)}
                    draggable={false}
                    decoding="async"
                    className="pointer-events-none block size-full object-cover"
                  />
                  {/* border drawn above the image */}
                  <div data-face className="pointer-events-none absolute inset-0" style={faceStyle} />
                  <div
                    ref={(el) => {
                      shadeEls.current[i * 2 + (back ? 1 : 0)] = el;
                    }}
                    className="pointer-events-none absolute inset-0 bg-black"
                    style={{ opacity: 0 }}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>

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
