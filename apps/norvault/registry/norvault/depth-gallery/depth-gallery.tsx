"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";

/*
 * Depth Gallery — a hero where images stream out of a vanishing point toward the
 * viewer, orbiting slowly around the headline.
 *
 * Model: every image is a plane at (angle, radius, z) in a cylinder in front
 * of the camera. The camera moves forward (z decreases); planes are projected
 * with scale = focal / z, so they grow and drift outward as they approach.
 * When a plane passes the camera it is recycled at the far end with a fresh
 * angle, radius and image.
 *
 *   speed           forward drift (depth units / s)
 *   entryBurst      peak speed of the entrance pulse (field starts empty)
 *   scrollBoost     forward impulse while the page scrolls, fades out after
 *   rotationSpeed   orbit speed (deg / s), scaled by the same speed multiplier
 *   spread          radial spread of the cylinder (larger = images wider out);
 *                   applied live, so a change moves every image at once
 *   depthBlur       blur (px) of the farthest images, easing to sharp up close
 *   clearance       keep-out radius around the text, 0–1 of the half viewport;
 *                   images fade out before their edge reaches it
 */

export type DepthGalleryOrigin =
  | "top-left" | "top" | "top-right"
  | "left" | "center" | "right"
  | "bottom-left" | "bottom" | "bottom-right";

export type DepthGalleryHandle = { replay: () => void };

export type DepthGalleryProps = {
  images: readonly string[];
  title?: string;
  subtitle?: string;
  showText?: boolean;
  textAlign?: "left" | "center" | "right";
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;
  speed?: number;
  entryBurst?: number;
  /** s */
  entryDuration?: number;
  /** s */
  entryDelay?: number;
  scrollBoost?: number;
  /** deg / s */
  rotationSpeed?: number;
  rotationDirection?: "clockwise" | "counterclockwise";
  spread?: number;
  /** 0–1: how close images may come to the text (0 = anywhere). */
  clearance?: number;
  depth?: number;
  count?: number;
  imageSize?: number;
  /** px, on the base image box (scales with the image). Default 12. */
  imageRadius?: number;
  imageOrigin?: DepthGalleryOrigin;
  /** px of blur at the far end of the field; 0 keeps every image sharp. */
  depthBlur?: number;
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<DepthGalleryHandle>;
};

const ORIGINS: Record<DepthGalleryOrigin, [number, number]> = {
  "top-left": [0.12, 0.12], top: [0.5, 0.12], "top-right": [0.88, 0.12],
  left: [0.12, 0.5], center: [0.5, 0.5], right: [0.88, 0.5],
  "bottom-left": [0.12, 0.88], bottom: [0.5, 0.88], "bottom-right": [0.88, 0.88],
};

/** Projection: scale = depth * FOCAL_RATIO / z (1 at a quarter of the depth). */
const FOCAL_RATIO = 0.25;
const NEAR = 0.5;
/** World units across the shorter side of the viewport. */
const UNITS = 24;

/** radius is a 0–1 fraction of `spread`, so spread changes apply to every plane at once. */
type Plane = { angle: number; radius: number; z: number; image: number };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/** 0 → 1 over the first quarter (accelerating), then eases back to 0. */
function entryPulse(t: number, duration: number) {
  if (duration <= 0 || t <= 0 || t >= duration) return 0;
  const p = t / duration;
  if (p < 0.25) return smooth(p / 0.25);
  return 1 - smooth((p - 0.25) / 0.75);
}

export function DepthGallery(props: DepthGalleryProps) {
  const {
    images,
    title = "Your next idea is\nwaiting in the Vault.",
    subtitle,
    showText = true,
    textAlign = "center",
    fontFamily,
    fontSize = "clamp(2rem, 5.5cqw, 5rem)",
    color = "#29282D",
    background = "inherit",
    height = 600,
    count = 36,
    className,
    style,
    ref,
  } = props;

  const live = useRef(props);
  live.current = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const planeEls = useRef<(HTMLDivElement | null)[]>([]);
  const planes = useRef<Plane[]>([]);
  const clock = useRef({ t: 0, rotation: 0, impulse: 0, w: 0, h: 0 });

  const spawn = (far: boolean, populated = false): Plane => {
    const { depth = 96 } = live.current;
    const n = Math.max(1, live.current.images.length);
    return {
      angle: Math.random() * Math.PI * 2,
      // sqrt → even distribution over the disc instead of crowding the centre
      radius: 0.35 + Math.sqrt(Math.random()) * 0.65,
      // "far": queue behind the field, evenly spaced over one full depth, so the
      // entrance pulse (which travels roughly one depth) leaves it evenly filled.
      z: populated ? NEAR + Math.random() * depth : far ? depth * (0.85 + Math.random()) : depth,
      image: Math.floor(Math.random() * n),
    };
  };

  const reset = (populated: boolean) => {
    planes.current = Array.from({ length: live.current.count ?? 36 }, () => spawn(true, populated));
    clock.current.t = 0;
    clock.current.impulse = 0;
  };

  useImperativeHandle(ref, () => ({ replay: () => reset(false) }), []);

  // Keep the plane list in sync with `count` without restarting the animation.
  useEffect(() => {
    const list = planes.current;
    if (list.length === 0) reset(false);
    else if (list.length < count) list.push(...Array.from({ length: count - list.length }, () => spawn(false, true)));
    else list.length = count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // Size
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      clock.current.w = e!.contentRect.width;
      clock.current.h = e!.contentRect.height;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll impulse
  useEffect(() => {
    const kick = () => {
      const max = live.current.scrollBoost ?? 50;
      clock.current.impulse = Math.min(max, clock.current.impulse + max * 0.12);
    };
    window.addEventListener("wheel", kick, { passive: true });
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("touchmove", kick, { passive: true });
    return () => {
      window.removeEventListener("wheel", kick);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("touchmove", kick);
    };
  }, []);

  // Frame loop
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) reset(true);
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = live.current;
      const c = clock.current;
      const {
        speed = 5, entryBurst = 70, entryDuration = 2.8, entryDelay = 0,
        rotationSpeed = 11, rotationDirection = "counterclockwise",
        depth = 96, imageSize = 3.8, clearance = 0.1, imageOrigin = "center",
        spread = 12, depthBlur = 0,
      } = p;
      const paused = p.paused || reduce;

      if (!paused) c.t += dt;
      const entryT = c.t - entryDelay;
      const waiting = entryDuration > 0 && entryT < 0;
      const v = waiting ? 0 : speed + (entryBurst - speed) * entryPulse(entryT, entryDuration) + c.impulse;
      const mult = speed > 0 ? v / speed : 1;
      c.impulse *= Math.exp(-dt * 2.5);

      if (!paused) {
        c.rotation += (rotationSpeed * (rotationDirection === "clockwise" ? 1 : -1) * mult * dt * Math.PI) / 180;
      }

      const unit = Math.min(c.w, c.h) / UNITS;
      const [ox, oy] = ORIGINS[imageOrigin];
      const vx = ox * c.w;
      const vy = oy * c.h;
      const cx = c.w / 2;
      const cy = c.h / 2;
      const keepOut = clearance * (Math.min(c.w, c.h) / 2);
      const fadeBand = Math.max(24, Math.min(c.w, c.h) * 0.08);
      const base = imageSize * unit;
      const focal = depth * FOCAL_RATIO;

      planes.current.forEach((pl, i) => {
        if (!paused) {
          pl.z -= v * dt;
          if (pl.z < NEAR) Object.assign(pl, spawn(false), { z: pl.z + depth });
        }
        const el = planeEls.current[i];
        if (!el) return;

        const s = focal / pl.z;
        const a = pl.angle + c.rotation;
        const r = pl.radius * spread * unit * s;
        const x = vx + Math.cos(a) * r;
        const y = vy + Math.sin(a) * r;
        const size = base * s;

        // fade in from the far end, fade out inside the text keep-out zone
        let alpha = pl.z > depth ? 0 : clamp01((depth - pl.z) / (depth * 0.3));
        if (keepOut > 0) {
          const edge = Math.hypot(x - cx, y - cy) - size * 0.5;
          alpha *= smooth(clamp01((edge - keepOut) / fadeBand));
        }

        el.style.opacity = alpha.toFixed(3);
        // Far images blur, easing to sharp by the focal plane (scale 1).
        // Quantised to 0.25px so the filter isn't rewritten every frame.
        const blur = depthBlur > 0 ? Math.round(depthBlur * clamp01((pl.z - focal) / (depth - focal)) * 4) / 4 : 0;
        const filter = blur > 0 ? `blur(${blur}px)` : "";
        if (el.style.filter !== filter) el.style.filter = filter;
        el.style.width = `${base}px`;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${s})`;
        // Fine-grained depth order. Every plane moves at the same speed, so this
        // order never changes between neighbours (no flicker from ties); it
        // only changes when a plane is recycled to the far end.
        el.style.zIndex = String(Math.round((depth * 2 - pl.z) * 1000));
        const img = live.current.images[pl.image % Math.max(1, live.current.images.length)];
        if (img && el.dataset.src !== img) {
          el.dataset.src = img;
          (el.firstElementChild as HTMLImageElement).src = img;
        }
      });

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const align =
    textAlign === "left" ? "items-start text-left" : textAlign === "right" ? "items-end text-right" : "items-center text-center";

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate w-full overflow-hidden [container-type:inline-size]", className)}
      style={{ height, background, color, ...style }}
    >
      {/* own stacking context: plane z-indices never reach the headline */}
      <div aria-hidden className="pointer-events-none absolute inset-0 isolate z-0">
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              planeEls.current[i] = el;
            }}
            className="absolute top-0 left-0 origin-center will-change-transform"
            style={{ opacity: 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              draggable={false}
              decoding="async"
              className="block h-auto w-full select-none"
              style={{ borderRadius: props.imageRadius ?? 12 }}
            />
          </div>
        ))}
      </div>

      {showText && (
        <div className={cn("relative z-10 flex h-full flex-col justify-center gap-4 px-[6cqw]", align)}>
          <h1
            className="max-w-[24ch] font-semibold tracking-[-0.04em] whitespace-pre-line"
            style={{ fontFamily, fontSize, lineHeight: 1.02 }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="max-w-[44ch] opacity-70" style={{ fontFamily, fontSize: "clamp(1rem, 1.6cqw, 1.25rem)" }}>
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
