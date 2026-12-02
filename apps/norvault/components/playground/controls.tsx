"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/* Small, dense controls for component playgrounds (right-hand panel). */

export function ControlGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-neutral-3 px-4 py-4 last:border-b-0">
      <h3 className="mb-3 text-label font-semibold tracking-wide text-neutral-7 uppercase">{title}</h3>
      <div className="space-y-3.5">{children}</div>
    </section>
  );
}

function Row({ label, value, htmlFor, children }: { label: string; value?: React.ReactNode; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-label font-medium text-neutral-9">
          {label}
        </label>
        {value != null && <span className="font-mono text-badge text-neutral-7 tabular-nums">{value}</span>}
      </div>
      {children}
    </div>
  );
}

export function SliderControl({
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
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <Row label={label} value={`${value}${unit ?? ""}`} htmlFor={id}>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="nv-range block h-4 w-full cursor-pointer appearance-none bg-transparent"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
      />
    </Row>
  );
}

export type SelectOption = { value: string; label: string };
export type SelectGroup = { label: string; options: SelectOption[] };

export function SelectControl({
  label,
  value,
  options,
  groups,
  onChange,
}: {
  label: string;
  value: string;
  options?: SelectOption[];
  groups?: SelectGroup[];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <Row label={label} htmlFor={id}>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full cursor-pointer appearance-none rounded-md border border-neutral-3 bg-neutral-0 pr-8 pl-3 text-body-sm text-neutral-10 outline-none focus-visible:border-neutral-10"
        >
          {options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
          {groups?.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-7">
          <path d="m19 9-7 6-7-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </Row>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <Row label={label}>
      <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-neutral-1 p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-7 rounded-full px-2 text-label transition-colors duration-300 ease-fluid-out",
              value === o.value
                ? "bg-neutral-0 font-medium text-neutral-10 shadow-[0_1px_2px_0_rgb(0_0_0/0.12)]"
                : "text-neutral-10/58 hover:text-neutral-10",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </Row>
  );
}

export function ToggleControl({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-label font-medium text-neutral-9">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors duration-200 ease-fluid-out",
          checked ? "bg-neutral-10" : "bg-neutral-3",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-4 rounded-full bg-neutral-0 shadow-sm transition-transform duration-200 ease-fluid-out",
            checked && "translate-x-4",
          )}
        />
      </button>
    </div>
  );
}

export function ColorControl({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <Row label={label} htmlFor={id}>
      <div className="flex h-9 items-center gap-2 rounded-md border border-neutral-3 bg-neutral-0 pr-3 pl-1.5">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} picker`}
          className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
        />
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent font-mono text-label text-neutral-10 uppercase outline-none"
        />
      </div>
    </Row>
  );
}

export function TextControl({
  label,
  value,
  onChange,
  multiline,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  mono?: boolean;
}) {
  const id = useId();
  const cls = cn(
    "w-full rounded-md border border-neutral-3 bg-neutral-0 px-3 text-body-sm text-neutral-10 outline-none focus-visible:border-neutral-10",
    mono && "font-mono text-label",
  );
  return (
    <Row label={label} htmlFor={id}>
      {multiline ? (
        <textarea id={id} rows={2} value={value} onChange={(e) => onChange(e.target.value)} className={cn(cls, "resize-none py-2")} />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(cls, "h-9")} />
      )}
    </Row>
  );
}

const ORIGIN_GRID = [
  "top-left", "top", "top-right",
  "left", "center", "right",
  "bottom-left", "bottom", "bottom-right",
] as const;

export function OriginControl<T extends (typeof ORIGIN_GRID)[number]>({
  label,
  value,
  onChange,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <Row label={label} value={value}>
      <div role="radiogroup" aria-label={label} className="grid w-24 grid-cols-3 gap-1 rounded-md border border-neutral-3 p-1">
        {ORIGIN_GRID.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            aria-label={o}
            onClick={() => onChange(o as T)}
            className="flex aspect-square items-center justify-center rounded-sm hover:bg-black/5"
          >
            <span className={cn("size-1.5 rounded-full", value === o ? "size-2.5 bg-neutral-10" : "bg-neutral-4")} />
          </button>
        ))}
      </div>
    </Row>
  );
}
