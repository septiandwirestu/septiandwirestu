"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Helix Gallery — image cards wind up a spiral that turns like a screw: as it
 * spins, every card travels along the spiral and the column never ends. Page
 * scroll and drag drive it too. Hovering a card pushes it out of the spiral;
 * clicking flies the same card into a centred modal, and closing flies it back.
 *
 * Model (CSS 3D, one perspective on the root). Card i sits at a travel position
 *   s = wrap(i − offset) ∈ [−count/2, count/2)
 * and gets: angle = s · step, height = −s · rise, both around one vertical axis.
 *   transform = translateZ(zOpen·q) rotateX(tilt) translateY(y) rotateY(angle)
 *               translateZ(radius + pop) scale(s)
 * Cards fade out at both ends of the spiral, so the wrap from one end to the
 * other is never seen. Opening interpolates each term to a flat, centred,
 * enlarged card (q: 0 → 1) on one critically damped spring.
 */

export type HelixGalleryItem = string | { src: string; alt?: string };
export type HelixGalleryAspect = "portrait" | "square" | "landscape";
export type HelixGalleryHandle = { replay: () => void; open: (index: number) => void; close: () => void };

export type HelixGalleryProps = {
  /** Image URLs or { src, alt }. Cards repeat the list when count is larger. */
  images: readonly HelixGalleryItem[];
  count?: number;
  /** Card width in px at full size; everything scales down to fit the container. */
  cardSize?: number;
  cardAspect?: HelixGalleryAspect;
  /** px */
  cardRadius?: number;
  /** Spiral radius, px at the same scale as cardSize. */
  radius?: number;
  /** Degrees between neighbouring cards around the axis. */
  step?: number;
  /** Height between neighbouring cards, px at the same scale as cardSize. */
  rise?: number;
  /** Camera tilt in degrees; negative looks down from above. */
  tilt?: number;
  /** CSS perspective, px at the same scale as cardSize. */
  perspective?: number;
  /** Cards per second travelling along the spiral. */
  speed?: number;
  direction?: "up" | "down";
  /** Page scroll moves the spiral while it is on screen. */
  scrollDriven?: boolean;
  /** How far one scroll step moves it. */
  scrollStrength?: number;
  /** Drag (or swipe) sideways to turn the spiral, with inertia. */
  draggable?: boolean;
  /** px the hovered card moves out of the spiral. */
  hoverPop?: number;
  /** 0–1: how much the spiral slows while a card is hovered (1 = stops). */
  hoverSlowdown?: number;
  /** 0–1: darkening of cards on the far side. */
  shading?: number;
  /** 0–0.5: share of the spiral, at each end, over which cards fade in and out. */
  edgeFade?: number;
  cardBorder?: boolean;
  borderColor?: string;
  /** Height of the opened card, 0–1 of the container height. */
  openSize?: number;
  /** s, roughly how long opening and closing take. */
  openDuration?: number;
  backdropColor?: string;
  /** 0–1 */
  backdropOpacity?: number;
  /** s; the spiral unwinds into place. 0 skips it. */
  entryDuration?: number;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  paused?: boolean;
  onOpenChange?: (index: number | null) => void;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HelixGalleryHandle>;
};

const ASPECT: Record<HelixGalleryAspect, number> = { portrait: 3 / 4, square: 1, landscape: 4 / 3 };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const srcOf = (it: HelixGalleryItem) => (typeof it === "string" ? it : it.src);
const altOf = (it: HelixGalleryItem) => (typeof it === "string" ? "" : (it.alt ?? ""));

export function HelixGallery(props: HelixGalleryProps) {
  const {
    images,
    count = 28,
    cardRadius = 12,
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
    offset: 0,
    velocity: 0,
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

  // Parent callback; focus into and back out of the modal.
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

  // Size and visibility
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

  // Page scroll drives the spiral while it is on screen.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const c = state.current;
      const p = live.current;
      if ((p.scrollDriven ?? true) && c.visible && c.target === 0) {
        // larger s sits higher, so "up" lowers the offset
        const dir = (p.direction ?? "up") === "up" ? -1 : 1;
        c.offset += (y - last) * 0.012 * (p.scrollStrength ?? 1) * dir;
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Drag to turn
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
      // one card per ~step° of turn; a full width drag ≈ a third of a turn
      const cards = -((e.clientX - d.last) / Math.max(320, c.w)) * (120 / (live.current.step ?? 28));
      c.offset += cards;
      c.velocity = (cards / Math.max(1, now - d.time)) * 1000;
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
        count = 28, cardSize = 130, cardAspect = "portrait", radius = 300, step = 28, rise = 20,
        tilt = -10, perspective = 1400, speed = 0.6, direction = "up", hoverPop = 30, hoverSlowdown = 1,
        shading = 0.5, edgeFade = 0.15, openSize = 0.82, openDuration = 0.7, backdropOpacity = 0.85,
        entryDuration = 1.4,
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

      // Travel: auto (slows on hover, stops while open) + drag inertia.
      const targetSlow = busy ? 0 : c.hovered >= 0 ? 1 - clamp(hoverSlowdown, 0, 1) : 1;
      c.slow += (targetSlow - c.slow) * (1 - Math.exp(-dt * 6));
      if (!p.paused && !reduce && !c.drag) c.offset += speed * (direction === "up" ? -1 : 1) * c.slow * dt;
      if (!c.drag) {
        c.offset += c.velocity * dt;
        c.velocity *= Math.exp(-dt * 3);
        if (Math.abs(c.velocity) < 0.01) c.velocity = 0;
      }

      // Fit the spiral (height = count · rise + a card, width = 2 · radius + a card).
      const ar = ASPECT[cardAspect];
      const chFull = cardSize / ar;
      const k = clamp(
        Math.min((c.h * 0.78) / (count * rise + chFull), (c.w * 0.82) / (2 * radius + cardSize)),
        0.15,
        1.6,
      );
      const cw = cardSize * k;
      const ch = chFull * k;
      const P = perspective * k;
      const R = radius * k;
      root.style.perspective = `${P.toFixed(1)}px`;

      const zOpen = Math.min(R + cw + 40 * k, P * 0.6);
      const fit = Math.min((c.w * 0.88) / cw, (c.h * openSize) / ch);
      const sOpen = (fit * (P - zOpen)) / P;
      const e = entryDuration > 0 ? smooth(clamp(c.t / entryDuration, 0, 1)) : 1;
      const half = count / 2;
      const fadeSpan = Math.max(0.5, count * clamp(edgeFade, 0, 0.5));

      // While a card is open the others fade towards the backdrop (a 2D layer
      // under the 3D scene: a plane inside it gets cut up by Chrome's 3D sorting).
      const dim = 1 - clamp(backdropOpacity, 0, 1) * po;

      for (let i = 0; i < count; i++) {
        const el = cardEls.current[i];
        if (!el) continue;
        const wpx = `${cw.toFixed(1)}px`;
        const hpx = `${ch.toFixed(1)}px`;
        if (el.style.width !== wpx || el.style.height !== hpx) {
          el.style.width = wpx;
          el.style.height = hpx;
          el.style.margin = `${(-ch / 2).toFixed(1)}px 0 0 ${(-cw / 2).toFixed(1)}px`;
        }

        const isOpen = i === c.open;
        const q = isOpen ? po : 0;
        const h = (c.hover[i] ??= 0);

        // travel position, wrapped to [−half, half)
        const s = ((((i - c.offset + half) % count) + count) % count) - half;
        const angle = s * step * (0.35 + 0.65 * e);
        const y = -s * rise * k * e;
        const facing = Math.round(angle / 180) * 180;
        const ends = smooth(clamp((half - Math.abs(s)) / fadeSpan, 0, 1));

        const tz = zOpen * q;
        const rx = tilt * (1 - q);
        const ty = y * (1 - q);
        const ry = angle + (facing - angle) * q;
        const tr = (R + hoverPop * k * h) * (1 - q) * (0.6 + 0.4 * e);
        const sc = (1 + 0.06 * h) * (1 - q) + sOpen * q;
        el.style.transform =
          `translate3d(0, 0, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) translateY(${ty.toFixed(2)}px) ` +
          `rotateY(${ry.toFixed(3)}deg) translateZ(${tr.toFixed(2)}px) scale(${sc.toFixed(4)})`;
        // Opacity goes on the faces: on the preserve-3d card it would flatten it
        // and draw both faces on top of each other.
        const a = isOpen && q > 0.001 ? 1 : ends * e * dim;
        // Leave opacity unset when opaque: any opacity value takes the face out of
        // 3D sorting in Chrome, and the modal backdrop stops covering it.
        const alpha = a >= 0.999 ? "" : a.toFixed(3);
        for (const sh of [shadeEls.current[i * 2], shadeEls.current[i * 2 + 1]]) {
          const f = sh?.parentElement;
          if (f && f.style.opacity !== alpha) f.style.opacity = alpha;
        }
        el.style.pointerEvents = (ends < 0.35 || busy) && !isOpen ? "none" : "";

        if (isOpen) {
          const r = `${(cardRadius / (1 + (fit - 1) * q)).toFixed(2)}px`;
          if (el.dataset.r !== r) {
            el.dataset.r = r;
            el.querySelectorAll<HTMLElement>("[data-face]").forEach((f) => (f.style.borderRadius = r));
          }
        }

        // Far side darker: cos(angle) is 1 facing the viewer, −1 facing away.
        const cos = Math.cos((ry * Math.PI) / 180);
        const shade = clamp(shading, 0, 1) * ((1 - cos) / 2) * (1 - 0.6 * h) * (1 - q);
        for (const sh of [shadeEls.current[i * 2], shadeEls.current[i * 2 + 1]]) if (sh) sh.style.opacity = shade.toFixed(3);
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

      for (let i = 0; i < count; i++) {
        const target = i === c.hovered && !busy ? 1 : 0;
        const cur = c.hover[i] ?? 0;
        c.hover[i] = Math.abs(target - cur) < 0.001 ? target : cur + (target - cur) * (1 - Math.exp(-dt * 10));
      }
      root.dataset.hovered = c.hovered >= 0 ? String(c.hovered) : "";
      root.dataset.open = c.target > 0 ? String(c.open) : "";
      root.dataset.progress = po.toFixed(3);
      root.dataset.offset = c.offset.toFixed(3);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const n = images.length ? count : 0;
  const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden]";
  const faceStyle: React.CSSProperties = {
    borderRadius: cardRadius,
    boxShadow: cardBorder ? `inset 0 0 0 1.5px ${borderColor}` : undefined,
  };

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
                if (c.target === 0) open(i);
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
                  <img src={srcOf(item)} alt={back ? "" : altOf(item)} draggable={false} decoding="async" className="pointer-events-none block size-full object-cover" />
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
