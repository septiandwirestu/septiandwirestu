"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Popover } from "@/components/playground/popover";
import { cn } from "@/lib/utils";

/*
 * Playground fields (after reactdrops.dev): every control is a 40px box with
 * its label inside. Sliders are the box itself — drag anywhere on it, the
 * fill shows the value, and the number on the right is editable.
 */

const box =
  "relative flex h-10 w-full items-center gap-2 overflow-hidden rounded-lg border border-neutral-3 bg-neutral-0 px-3 text-body-sm outline-none transition-colors focus-visible:border-neutral-10";

export function FieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 px-4 pt-5 pb-2">
      <h3 className="pb-1 text-body-sm font-semibold text-neutral-10">{title}</h3>
      {children}
    </section>
  );
}

/* ---------------------------------------------------------------- slider -- */

const decimals = (step: number) => (String(step).split(".")[1] ?? "").length;

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const [local, setLocal] = useState(value);
  const [text, setText] = useState(String(value));
  const [editing, setEditing] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // follow external changes (presets, reset)
  useEffect(() => {
    if (!dragging.current) setLocal(value);
    if (!editing) setText(String(value));
  }, [value, editing]);

  const snap = useCallback(
    (v: number) => {
      const clamped = Math.min(max, Math.max(min, v));
      return Number((Math.round((clamped - min) / step) * step + min).toFixed(decimals(step)));
    },
    [min, max, step],
  );

  const commit = (v: number) => {
    const s = snap(v);
    setLocal(s);
    setText(String(s));
    onChange(s);
  };

  const fromPointer = (clientX: number) => {
    const r = boxRef.current!.getBoundingClientRect();
    return min + ((clientX - r.left) / r.width) * (max - min);
  };

  const pct = ((local - min) / (max - min)) * 100;

  return (
    <div
      ref={boxRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={local}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).tagName === "INPUT") return;
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        commit(fromPointer(e.clientX));
      }}
      onPointerMove={(e) => dragging.current && commit(fromPointer(e.clientX))}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === "INPUT") return;
        const big = (max - min) / 10;
        const map: Record<string, number> = {
          ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big,
        };
        if (e.key in map) {
          e.preventDefault();
          commit(local + map[e.key]!);
        } else if (e.key === "Home") commit(min);
        else if (e.key === "End") commit(max);
      }}
      className={cn(box, "cursor-ew-resize touch-none select-none")}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 border-r border-neutral-3 bg-neutral-1"
        style={{ width: `${pct}%` }}
      />
      <span className="relative flex-1 truncate text-neutral-7">{label}</span>
      <span className="relative flex items-baseline gap-0.5">
        <input
          aria-label={`${label} value`}
          inputMode="decimal"
          value={text}
          onFocus={(e) => {
            setEditing(true);
            e.target.select();
          }}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            setEditing(false);
            const n = Number(text);
            if (Number.isFinite(n)) commit(n);
            else setText(String(local));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            if (e.key === "Escape") {
              setText(String(local));
              (e.target as HTMLInputElement).blur();
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              // step by the field's own increment (integer or decimal); Shift = ×10
              e.preventDefault();
              const base = Number.isFinite(Number(text)) ? Number(text) : local;
              const delta = step * (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
              commit(base + delta);
            }
          }}
          className="w-14 cursor-text rounded bg-transparent text-right text-neutral-10 tabular-nums outline-none focus:bg-neutral-0 focus:ring-1 focus:ring-neutral-4"
        />
        {unit && <span className="text-label text-neutral-7">{unit}</span>}
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- select -- */

export type Option<T extends string> = { value: T; label: string; style?: React.CSSProperties };
export type OptionGroup<T extends string> = { label: string; options: Option<T>[] };

export function SelectField<T extends string>({
  label,
  value,
  options,
  groups,
  onChange,
}: {
  label: string;
  value: T;
  options?: Option<T>[];
  groups?: OptionGroup<T>[];
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const all = groups ? groups.flatMap((g) => g.options) : options ?? [];
  const current = all.find((o) => o.value === value);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (open) setActive(Math.max(0, all.findIndex((o) => o.value === value)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const choose = (v: T) => {
    onChange(v);
    setOpen(false);
    anchor.current?.focus();
  };

  const renderOption = (o: Option<T>) => {
    const i = all.indexOf(o);
    const selected = o.value === value;
    return (
      <li
        key={o.value}
        role="option"
        aria-selected={selected}
        onPointerEnter={() => setActive(i)}
        onClick={() => choose(o.value)}
        className={cn(
          "flex h-9 cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-body-sm text-neutral-10",
          i === active && "bg-neutral-1",
        )}
        style={o.style}
      >
        <span className="truncate">{o.label}</span>
        {selected && (
          <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden>
            <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </li>
    );
  };

  return (
    <>
      <button
        ref={anchor}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
            return;
          }
          if (!open) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(all.length - 1, a + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          } else if (e.key === "Enter") {
            e.preventDefault();
            const o = all[active];
            if (o) choose(o.value);
          }
        }}
        className={cn(box, "cursor-pointer text-left hover:border-neutral-4", open && "border-neutral-10")}
      >
        <span className="shrink-0 text-neutral-7">{label}</span>
        <span className="min-w-0 flex-1 truncate text-right text-neutral-10" style={current?.style}>
          {current?.label}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={cn("size-4 shrink-0 text-neutral-7 transition-transform duration-200", open && "rotate-180")}
        >
          <path d="m6 9.5 6 5.5 6-5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} className="max-h-80 overflow-y-auto p-1">
        <ul id={listId} role="listbox" aria-label={label}>
          {groups
            ? groups.map((g) => (
                <li key={g.label} role="presentation">
                  <p className="px-3 pt-2 pb-1 text-badge font-semibold tracking-wide text-neutral-7 uppercase">{g.label}</p>
                  <ul role="group" aria-label={g.label}>
                    {g.options.map(renderOption)}
                  </ul>
                </li>
              ))
            : all.map(renderOption)}
        </ul>
      </Popover>
    </>
  );
}

/* ---------------------------------------------------------------- toggle -- */

export function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn(box, "cursor-pointer")}>
      <span className="flex-1 text-left text-neutral-7">{label}</span>
      <span className={cn("relative h-5 w-9 rounded-full transition-colors duration-200", checked ? "bg-neutral-10" : "bg-neutral-3")}>
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-4 rounded-full bg-neutral-0 shadow-sm transition-transform duration-200 ease-fluid-out",
            checked && "translate-x-4",
          )}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ text -- */

export function TextAreaField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="rounded-lg border border-neutral-3 bg-neutral-0 px-3 pt-2 pb-1 transition-colors focus-within:border-neutral-10">
      <label htmlFor={id} className="block text-label text-neutral-7">
        {label}
      </label>
      <textarea
        id={id}
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none bg-transparent text-body-sm text-neutral-10 outline-none"
      />
    </div>
  );
}

/* ----------------------------------------------------------------- color -- */

type HSVA = { h: number; s: number; v: number; a: number };

function hexToHsva(hex: string): HSVA | null {
  const m = hex.trim().replace("#", "");
  if (![3, 4, 6, 8].includes(m.length) || /[^0-9a-f]/i.test(m)) return null;
  const full = m.length <= 4 ? [...m].map((c) => c + c).join("") : m;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max, a };
}

function hsvaToHex({ h, s, v, a }: HSVA) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const to = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${to(f(5))}${to(f(3))}${to(f(1))}${a < 1 ? to(a) : ""}`.toUpperCase();
}

const swatches = ["#3B6BE6", "#7C3AED", "#C23B7A", "#E0504A", "#E9803A", "#E3B53B", "#4CA055", "#4DB3CF", "#1A1A1A", "#FFFFFF"];
const keywords = ["inherit", "currentColor", "transparent"];

function useDrag(onMove: (x: number, y: number) => void) {
  return {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      el.setPointerCapture(e.pointerId);
      const r = el.getBoundingClientRect();
      const go = (ev: { clientX: number; clientY: number }) =>
        onMove(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)));
      go(e);
      const move = (ev: PointerEvent) => go(ev);
      const up = () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
    },
  };
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const [hsva, setHsva] = useState<HSVA>(() => hexToHsva(value) ?? { h: 0, s: 0, v: 0, a: 1 });
  const [text, setText] = useState(value);

  useEffect(() => {
    setText(value);
    const parsed = hexToHsva(value);
    if (parsed) setHsva((prev) => (hsvaToHex(prev) === hsvaToHex(parsed) ? prev : parsed));
  }, [value]);

  const update = (next: HSVA) => {
    setHsva(next);
    const hex = hsvaToHex(next);
    setText(hex);
    onChange(hex);
  };

  const sv = useDrag((x, y) => update({ ...hsva, s: x, v: 1 - y }));
  const hue = useDrag((x) => update({ ...hsva, h: x * 360 }));
  const alpha = useDrag((x) => update({ ...hsva, a: Math.round(x * 100) / 100 }));
  const solid = hsvaToHex({ ...hsva, a: 1 });
  const isKeyword = keywords.includes(value);

  const checker =
    "repeating-conic-gradient(var(--neutral-3) 0% 25%, var(--neutral-0) 0% 50%) 50% / 8px 8px";

  return (
    <>
      <button
        ref={anchor}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(box, "cursor-pointer text-left hover:border-neutral-4", open && "border-neutral-10")}
      >
        <span className="flex-1 truncate text-neutral-7">{label}</span>
        <span className="font-mono text-label text-neutral-10 uppercase">{value}</span>
        <span className="relative size-5 shrink-0 overflow-hidden rounded-full border border-black/10" style={{ background: checker }}>
          <span className="absolute inset-0" style={{ background: isKeyword ? "transparent" : value }} />
        </span>
      </button>

      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} match={false} className="w-[320px] p-4">
        <div role="dialog" aria-label={label} className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-body-sm font-semibold text-neutral-10">{label}</p>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="text-neutral-7 hover:text-neutral-10">
              <svg viewBox="0 0 24 24" className="size-4"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>

          <div
            {...sv}
            className="relative h-36 cursor-crosshair touch-none rounded-lg"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsva.h} 100% 50%))` }}
          >
            <span
              className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]"
              style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: solid }}
            />
          </div>

          <div className="grid grid-cols-[56px_1fr] items-center gap-x-3 gap-y-3">
            <span className="text-label text-neutral-7">Hue</span>
            <div
              {...hue}
              className="relative h-3 cursor-pointer touch-none rounded-full"
              style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
            >
              <Thumb x={hsva.h / 360} color={`hsl(${hsva.h} 100% 50%)`} />
            </div>
            <span className="text-label text-neutral-7">Opacity</span>
            <div {...alpha} className="relative h-3 cursor-pointer touch-none rounded-full" style={{ background: checker }}>
              <span className="absolute inset-0 rounded-full" style={{ background: `linear-gradient(to right, transparent, ${solid})` }} />
              <Thumb x={hsva.a} color={solid} />
            </div>
          </div>

          <input
            aria-label={`${label} value`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              const parsed = hexToHsva(e.target.value);
              if (parsed) {
                setHsva(parsed);
                onChange(e.target.value.startsWith("#") ? e.target.value.toUpperCase() : `#${e.target.value.toUpperCase()}`);
              } else if (keywords.includes(e.target.value)) onChange(e.target.value);
            }}
            className="h-9 w-full rounded-md border border-neutral-3 px-3 font-mono text-label text-neutral-10 outline-none focus:border-neutral-10"
          />

          <div className="grid grid-cols-10 gap-1.5">
            {swatches.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => {
                  const p = hexToHsva(c)!;
                  update(p);
                }}
                className={cn(
                  "aspect-square rounded-md border border-black/10 transition-transform hover:scale-110",
                  value.toUpperCase() === c && "ring-2 ring-neutral-10 ring-offset-1",
                )}
                style={{ background: c }}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {keywords.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onChange(k)}
                className={cn(
                  "h-8 truncate rounded-md border px-1 text-label text-neutral-9 transition-colors hover:border-neutral-4",
                  value === k ? "border-neutral-10" : "border-neutral-3",
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      </Popover>
    </>
  );
}

function Thumb({ x, color }: { x: number; color: string }) {
  return (
    <span
      className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35)]"
      style={{ left: `calc(8px + ${x} * (100% - 16px))`, background: color }}
    />
  );
}

/* ---------------------------------------------------------------- origin -- */

const ORIGIN_GRID = [
  "top-left", "top", "top-right",
  "left", "center", "right",
  "bottom-left", "bottom", "bottom-right",
] as const;
export type OriginValue = (typeof ORIGIN_GRID)[number];

export function OriginField<T extends OriginValue>({
  label,
  value,
  onChange,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
}) {
  const name = value.replace("-", " ").replace(/^\w/, (c) => c.toUpperCase());
  return (
    <div className="flex w-full items-center gap-3 rounded-lg border border-neutral-3 bg-neutral-0 py-2 pr-2 pl-3 text-body-sm">
      <div className="flex-1">
        <p className="text-neutral-7">{label}</p>
        <p className="text-neutral-10">{name}</p>
      </div>
      <div role="radiogroup" aria-label={label} className="grid size-[72px] grid-cols-3 rounded-md bg-neutral-1 p-1">
        {ORIGIN_GRID.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            aria-label={o.replace("-", " ")}
            onClick={() => onChange(o as T)}
            className="group/o flex items-center justify-center rounded-sm transition-colors hover:bg-black/5"
          >
            <span
              className={cn(
                "rounded-full transition-all duration-200 ease-fluid-out",
                value === o ? "size-2.5 bg-neutral-10" : "size-1.5 bg-neutral-4 group-hover/o:bg-neutral-7",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
