"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";

/*
 * Orbit Gallery — image cards circle the headline on a tilted ring. Cards at
 * the front (bottom) of the ring are large and sharp; cards at the back (top)
 * shrink and fade. Hovering a card slows the ring and enlarges the card.
 * One word of the headline cycles with a scramble-decode effect.
 *
 * Model: card i sits at angle θ = rotation + i · 2π / count on an ellipse.
 *   x = cx + cos θ · rx,  y = cy + sin θ · ry,  depth d = (sin θ + 1) / 2
 * then the ellipse is turned by ringRotation around its centre.
 * d = 0 is the back of the ring, 1 the front. Scale, opacity and blur follow d.
 *
 * Stacking follows depth (nearer cards on top). Two overlapping neighbours must
 * swap order where they pass each other at equal depth; done instantly that
 * swap pops. So the paint order uses depth a few degrees behind in travel
 * (LAG), and in between, the card that now belongs on top fades in as a ghost
 * copy above the other one. The ghost is fully opaque exactly when the paint
 * order catches up, so the swap itself is never seen: it reads as a crossfade.
 * The card's shadow hands over to the ghost's at the same rate (--nv-shadow),
 * so there is always exactly one shadow and nothing jumps when the ghost goes.
 * Hover is hit-tested every frame against the moving cards, so a still pointer
 * still catches the card that drifts under it.
 */

export type OrbitGalleryItem = string | { src: string; label?: string; alt?: string };
export type OrbitGalleryAspect = "mixed" | "natural" | "portrait" | "square" | "landscape";
export type OrbitGalleryHandle = { replay: () => void };

export type OrbitGalleryProps = {
  /** Image URLs, or { src, label } objects. Cards repeat the list when count is larger. */
  images: readonly OrbitGalleryItem[];
  /** Headline. "{word}" marks the cycling word; line breaks (\n) are kept. */
  title?: string;
  words?: readonly string[];
  /** s between word changes */
  wordInterval?: number;
  scramble?: boolean;
  /** s */
  scrambleDuration?: number;
  subtitle?: string;
  showText?: boolean;
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  dotPattern?: boolean;
  dotColor?: string;
  /** px */
  dotGap?: number;
  count?: number;
  /** Card size in px at a 1200px-wide container; scales with the container. */
  cardSize?: number;
  cardAspect?: OrbitGalleryAspect;
  /** px */
  cardRadius?: number;
  showLabels?: boolean;
  /** Soft drop shadow under each card. */
  cardShadow?: boolean;
  /** Ring width, 0–1.5 of the container width (of 0.9 × height on portrait containers). */
  ringWidth?: number;
  /** Ring height, 0–1.5 of the container height. */
  ringHeight?: number;
  /** Vertical shift of the ring centre, -0.5–0.5 of the container height. */
  ringOffset?: number;
  /** Turns the ring around its centre, in degrees (e.g. 20 for a diagonal ring). */
  ringRotation?: number;
  /** Scale of cards at the back of the ring (front = 1). */
  backScale?: number;
  /** Opacity of cards at the back of the ring (front = 1). */
  backOpacity?: number;
  /** Blur (px) of cards at the back of the ring. */
  depthBlur?: number;
  /** deg / s */
  speed?: number;
  direction?: "clockwise" | "counterclockwise";
  /** Scale of the hovered card. */
  hoverScale?: number;
  /** 0–1: how much the ring slows while a card is hovered (1 = stops). */
  hoverSlowdown?: number;
  /** s */
  entryDuration?: number;
  /** s between cards */
  entryStagger?: number;
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<OrbitGalleryHandle>;
};

const GLYPHS = "▖▗▘▙▚▛▜▝▞▟▀▄█▌▐░▒▓";
const MIXED = [4 / 3, 3 / 4, 1, 16 / 10, 4 / 5, 5 / 4, 2 / 3, 1];
const ASPECT: Record<Exclude<OrbitGalleryAspect, "mixed" | "natural">, number> = {
  portrait: 3 / 4,
  square: 1,
  landscape: 4 / 3,
};
/** Paint order of the headline: behind the front half of the ring. */
const TEXT_Z = 50_000;
/** How far (rad of travel) the paint order trails depth: the crossfade length. */
const LAG = (8 * Math.PI) / 180;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const srcOf = (it: OrbitGalleryItem) => (typeof it === "string" ? it : it.src);
const labelOf = (it: OrbitGalleryItem) => (typeof it === "string" ? undefined : it.label);

export function OrbitGallery(props: OrbitGalleryProps) {
  const {
    images,
    title = "Your next {word} is\nwaiting in the Vault.",
    words = ["idea", "image", "story", "campaign", "poster"],
    subtitle = "A quiet place for references worth keeping.",
    showText = true,
    fontFamily,
    fontSize = "clamp(2rem, 4.6cqw, 3.5rem)",
    color = "#29282D",
    background = "inherit",
    height = 640,
    dotPattern = true,
    dotColor = "#29282D2E",
    dotGap = 20,
    count = 18,
    cardRadius = 10,
    showLabels = true,
    cardShadow = true,
    className,
    style,
    ref,
  } = props;

  const live = useRef(props);
  live.current = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const ghostEls = useRef<(HTMLDivElement | null)[]>([]);
  const wordRef = useRef<HTMLSpanElement>(null);
  const state = useRef({
    t: 0,
    rotation: 0,
    slow: 1,
    w: 0,
    h: 0,
    pointer: null as { x: number; y: number } | null,
    hovered: -1,
    hover: [] as number[],
    aspect: [] as number[],
  });

  useImperativeHandle(ref, () => ({ replay: () => void (state.current.t = 0) }), []);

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

  // Pointer — hit testing happens in the frame loop.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      state.current.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const clear = () => void (state.current.pointer = null);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch") at(e);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === "touch") clear();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", at);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", clear);
    el.addEventListener("pointerleave", clear);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", at);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", clear);
      el.removeEventListener("pointerleave", clear);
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
        count = 18, cardSize = 120, cardAspect = "mixed",
        ringWidth = 0.9, ringHeight = 0.7, ringOffset = 0.02, ringRotation = 0,
        backScale = 0.45, backOpacity = 0.35, depthBlur = 1,
        speed = 4, direction = "clockwise", hoverScale = 1.35, hoverSlowdown = 0.9,
        entryDuration = 1.2, entryStagger = 0.05,
      } = p;
      const paused = p.paused || reduce;
      const items = p.images;

      c.t += dt;
      const hovering = c.hovered >= 0;
      // ease the ring speed toward its target (slow while a card is hovered)
      const targetSlow = hovering ? 1 - clamp(hoverSlowdown, 0, 1) : 1;
      c.slow += (targetSlow - c.slow) * (1 - Math.exp(-dt * 6));
      if (!paused) c.rotation += ((speed * (direction === "clockwise" ? 1 : -1) * c.slow * dt) * Math.PI) / 180;

      const k = clamp(c.w / 1200, 0.55, 1.4);
      const size = cardSize * k;
      const cx = c.w / 2;
      const cy = c.h / 2 + ringOffset * c.h;
      // On portrait containers the ring runs wider than the frame, so the front
      // arc keeps its spacing and the sides drift out of view.
      const rx = (ringWidth * Math.max(c.w, c.h * 0.9)) / 2;
      const ry = (ringHeight * c.h) / 2;
      const rot = (ringRotation * Math.PI) / 180;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const dirSign = direction === "clockwise" ? 1 : -1;

      // Layout pass
      type Card = {
        x: number; y: number; hw: number; hh: number;
        /** depth now, and depth LAG behind in travel (paint order) */
        d: number; dl: number; h: number;
        z: number; zHit: number; alpha: number; transform: string; filter: string; label: string;
      };
      const cards: (Card | undefined)[] = [];
      for (let i = 0; i < count; i++) {
        const el = cardEls.current[i];
        if (!el || items.length === 0) continue;
        const item = items[i % items.length]!;
        const ar =
          cardAspect === "mixed" ? MIXED[i % MIXED.length]!
          : cardAspect === "natural" ? clamp(c.aspect[i] ?? 0.75, 0.5, 2)
          : ASPECT[cardAspect];
        const cw = size * Math.sqrt(ar);
        const ch = size / Math.sqrt(ar);

        const a = c.rotation + (i / count) * Math.PI * 2;
        const d = (Math.sin(a) + 1) / 2;
        const dl = (Math.sin(a - dirSign * LAG) + 1) / 2;
        const h = (c.hover[i] ??= 0);

        const e = entryDuration > 0 ? smooth(clamp((c.t - i * entryStagger) / entryDuration, 0, 1)) : 1;
        const depthScale = backScale + (1 - backScale) * d;
        const s = depthScale * (0.85 + 0.15 * e) * (1 + (hoverScale - 1) * h);
        const ex = Math.cos(a) * rx;
        const ey = Math.sin(a) * ry;
        const x = cx + ex * cosR - ey * sinR;
        const y = cy + ex * sinR + ey * cosR + (1 - e) * 24;
        const alpha = (backOpacity + (1 - backOpacity) * d + (1 - d) * (1 - backOpacity) * h) * e;
        const blur = depthBlur * (1 - d) * (1 - h);
        const boost = h > 0.001 ? 200_000 : 0;

        cards[i] = {
          x, y, hw: (cw * s) / 2, hh: (ch * s) / 2, d, dl, h,
          z: Math.round(dl * 100_000) + boost,
          zHit: Math.round(d * 100_000) + boost,
          alpha,
          transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${s.toFixed(4)})`,
          filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "",
          // Labels only read on the front half of the ring.
          label: smooth(clamp((d - 0.6) / 0.25, 0, 1)).toFixed(3),
        };

        const wpx = `${cw.toFixed(1)}px`;
        const hpx = `${ch.toFixed(1)}px`;
        const src = srcOf(item);
        for (const node of [el, ghostEls.current[i]]) {
          if (!node) continue;
          if (node.style.width !== wpx) node.style.width = wpx;
          if (node.style.height !== hpx) node.style.height = hpx;
          const img = node.lastElementChild as HTMLImageElement;
          if (img.dataset.src !== src) {
            img.dataset.src = src;
            img.src = src;
          }
        }
        const img = el.lastElementChild as HTMLImageElement;
        if (!c.aspect[i] && img.naturalWidth) c.aspect[i] = img.naturalWidth / img.naturalHeight;
      }

      // Crossfade pass: a card that is nearer than an overlapping neighbour but
      // still painted under it (paint order lags) shows a ghost above it, fading
      // in as the pair approaches the point where the paint order swaps.
      for (let i = 0; i < count; i++) {
        const B = cards[i];
        const el = cardEls.current[i];
        if (!B || !el) continue;
        let fade = 1;
        let ghostZ = -1;
        if (B.h <= 0.001) {
          for (let j = 0; j < count; j++) {
            const A = cards[j];
            if (!A || j === i || A.h > 0.001) continue;
            const now = B.d - A.d;
            const painted = B.dl - A.dl;
            if (!(now > 0 && painted < 0)) continue;
            if (Math.abs(A.x - B.x) > A.hw + B.hw || Math.abs(A.y - B.y) > A.hh + B.hh) continue;
            // 0 where depth just swapped, 1 where the paint order swaps
            fade = Math.min(fade, smooth(clamp(now / (now - painted), 0, 1)));
            ghostZ = Math.max(ghostZ, A.z + 1);
          }
        }

        el.style.opacity = B.alpha.toFixed(3);
        // Hand the shadow to the ghost while it fades in: never two shadows.
        const own = ghostZ < 0 ? "1" : (1 - fade).toFixed(3);
        if (el.style.getPropertyValue("--nv-shadow") !== own) el.style.setProperty("--nv-shadow", own);
        el.style.zIndex = String(B.z);
        el.style.transform = B.transform;
        el.style.filter = B.filter;
        const label = el.firstElementChild as HTMLElement | null;
        if (label?.dataset.label !== undefined) label.style.opacity = B.label;

        const ghost = ghostEls.current[i];
        if (ghost) {
          if (ghostZ < 0) {
            if (ghost.style.visibility !== "hidden") ghost.style.visibility = "hidden";
          } else {
            ghost.style.visibility = "visible";
            ghost.style.opacity = (B.alpha * fade).toFixed(3);
            // The ghost is drawn at `fade` opacity, so its shadow is already scaled by it.
            ghost.style.setProperty("--nv-shadow", "1");
            ghost.style.zIndex = String(ghostZ);
            ghost.style.transform = B.transform;
            ghost.style.filter = B.filter;
            const gl = ghost.firstElementChild as HTMLElement | null;
            if (gl?.dataset.label !== undefined) gl.style.opacity = B.label;
          }
        }
      }
      const boxes = cards.map((b) => b && { x: b.x, y: b.y, hw: b.hw, hh: b.hh, z: b.zHit });

      // Hit test: topmost card under the pointer (cards are only hoverable once in).
      let hit = -1;
      if (c.pointer) {
        let best = -1;
        boxes.forEach((b, i) => {
          if (!b || b.z <= best) return;
          if (Math.abs(c.pointer!.x - b.x) <= b.hw && Math.abs(c.pointer!.y - b.y) <= b.hh) {
            best = b.z;
            hit = i;
          }
        });
      }
      c.hovered = hit;
      const rootEl = rootRef.current;
      if (rootEl) rootEl.dataset.hovered = hit >= 0 ? String(hit) : "";
      for (let i = 0; i < count; i++) {
        const target = i === hit ? 1 : 0;
        const cur = c.hover[i] ?? 0;
        // fluid ease-out: fast start, long settle
        c.hover[i] = Math.abs(target - cur) < 0.001 ? target : cur + (target - cur) * (1 - Math.exp(-dt * 10));
        cardEls.current[i]?.toggleAttribute("data-hover", i === hit);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Cycling word with scramble-decode
  const wordList = words.filter((w) => w.trim()).join("|");
  const { wordInterval = 2.6, scramble = true, scrambleDuration = 0.6, paused } = props;
  useEffect(() => {
    const list = wordList ? wordList.split("|") : [];
    const el = wordRef.current;
    if (!el || list.length === 0) return;
    el.textContent = list[0]!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (list.length < 2 || paused || reduce) return;
    let index = 0;
    let raf = 0;
    let timer = 0;

    const decode = (from: string, to: string) => {
      const start = performance.now();
      let lastPaint = 0;
      const step = (now: number) => {
        const p = clamp((now - start) / (scrambleDuration * 1000), 0, 1);
        if (p >= 1) {
          el.textContent = to;
          return;
        }
        if (now - lastPaint > 40) {
          lastPaint = now;
          const len = Math.round(from.length + (to.length - from.length) * p);
          const solved = Math.floor(smooth(p) * to.length);
          let out = to.slice(0, Math.min(solved, len));
          for (let i = out.length; i < len; i++) out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          el.textContent = out;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    timer = window.setInterval(() => {
      const from = list[index]!;
      index = (index + 1) % list.length;
      const to = list[index]!;
      cancelAnimationFrame(raf);
      if (scramble && scrambleDuration > 0) decode(from, to);
      else el.textContent = to;
    }, Math.max(0.5, wordInterval) * 1000);

    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(raf);
    };
  }, [wordList, wordInterval, scramble, scrambleDuration, paused]);

  const [before, after] = title.includes("{word}") ? title.split("{word}", 2) : [title, undefined];
  const firstWord = words.find((w) => w.trim()) ?? "";

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate w-full overflow-hidden [container-type:inline-size]", className)}
      style={{ height, background, color, ...style }}
    >
      {dotPattern && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            zIndex: 0,
            backgroundImage: `radial-gradient(circle at center, ${dotColor} 1px, transparent 1.4px)`,
            backgroundSize: `${dotGap}px ${dotGap}px`,
            backgroundPosition: "center",
          }}
        />
      )}

      {Array.from({ length: images.length ? count : 0 }, (_, i) => {
        const item = images[i % images.length]!;
        const label = labelOf(item);
        // Each card renders twice: the card, and a ghost copy used to crossfade
        // stacking swaps (see the model notes above).
        return [false, true].map((ghost) => (
          <div
            key={`${i}${ghost ? "g" : ""}`}
            ref={(el) => {
              (ghost ? ghostEls : cardEls).current[i] = el;
            }}
            aria-hidden
            data-ghost={ghost ? "" : undefined}
            className="pointer-events-none absolute top-0 left-0 origin-center will-change-transform"
            style={{ opacity: 0, visibility: ghost ? "hidden" : undefined }}
          >
            {showLabels && label ? (
              <span
                data-label=""
                className="absolute bottom-full left-0 mb-1.5 flex items-center gap-1 text-[11px] leading-none font-medium whitespace-nowrap opacity-0"
                style={{ color, fontFamily }}
              >
                <svg viewBox="0 0 16 16" className="size-3 shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.3">
                  <rect x="2" y="3" width="12" height="10" rx="2" />
                  <path d="m2.5 11 3.2-3.2a1 1 0 0 1 1.4 0L11 11.6M9.5 10l1-1a1 1 0 0 1 1.4 0L14 11" />
                </svg>
                <span className="opacity-70">{label}</span>
              </span>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={ghost || typeof item === "string" ? "" : (item.alt ?? "")}
              draggable={false}
              decoding="async"
              className="block size-full object-cover select-none"
              style={{
                borderRadius: cardRadius,
                boxShadow: cardShadow
                  ? "0 1px 2px rgb(0 0 0 / calc(0.08 * var(--nv-shadow, 1))), 0 12px 28px -12px rgb(0 0 0 / calc(0.35 * var(--nv-shadow, 1)))"
                  : undefined,
              }}
            />
          </div>
        ));
      })}

      {showText && (
        <div
          className="pointer-events-none relative flex h-full flex-col items-center justify-center gap-4 px-[6cqw] text-center"
          style={{ zIndex: TEXT_Z }}
        >
          <h1
            aria-label={after !== undefined ? `${before}${words.join(", ")}${after}` : title}
            className="max-w-[24ch] font-semibold tracking-[-0.035em] whitespace-pre-line"
            style={{ fontFamily, fontSize, lineHeight: 1.05 }}
          >
            <span aria-hidden>
              {before}
              {after !== undefined && (
                <>
                  <span ref={wordRef}>{firstWord}</span>
                  {after}
                </>
              )}
            </span>
          </h1>
          {subtitle && (
            <p
              className="max-w-[44ch] whitespace-pre-line opacity-70"
              style={{ fontFamily, fontSize: "clamp(0.9375rem, 1.4cqw, 1.125rem)" }}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
