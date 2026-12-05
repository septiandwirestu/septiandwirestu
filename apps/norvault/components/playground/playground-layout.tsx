"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useScrollReveal } from "@/components/playground/use-scroll-reveal";
import { cn } from "@/lib/utils";

/*
 * Shared frame for component playgrounds: Preview / Code / Prompt tabs, device
 * widths, fullscreen, and sticky right-hand controls. Each playground supplies
 * the preview, the controls and the generated snippets.
 */

export type PropertyRow = { name: string; type: string; def: string; description: string };

/* ---------------------------------------------------------------- tabs ---- */

export function UnderlineTabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" className="flex gap-6">
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cn(
            "relative pb-2.5 text-body font-medium transition-colors duration-300",
            value === it.value
              ? "text-neutral-10 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-neutral-10"
              : "text-neutral-6 hover:text-neutral-10",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-label font-medium text-neutral-9 transition-colors hover:bg-black/5"
    >
      <Icon name={done ? "ph:check" : "ph:copy"} size={16} /> {done ? "Copied" : label}
    </button>
  );
}

export function CodeBlock({ title, code }: { title?: React.ReactNode; code: string }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-neutral-1">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-3/70 px-3 py-2">
        <div className="min-w-0">{title}</div>
        <CopyButton text={code} />
      </div>
      <pre className="max-h-[32rem] overflow-auto p-5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-neutral-9">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------- devices ---- */

type Device = "desktop" | "tablet" | "mobile";
const devices: { value: Device; label: string; icon: IconName; width: number | null }[] = [
  { value: "desktop", label: "Desktop", icon: "ph:desktop", width: null },
  { value: "tablet", label: "Tablet", icon: "ph:device-tablet", width: 768 },
  { value: "mobile", label: "Mobile", icon: "ph:device-mobile", width: 390 },
];

/** Widths below this count as mobile. */
const TABLET_MIN = 768;

const managers = [
  { value: "pnpm", label: "pnpm", cmd: (u: string) => `pnpm dlx shadcn@latest add ${u}` },
  { value: "npm", label: "npm", cmd: (u: string) => `npx shadcn@latest add ${u}` },
  { value: "yarn", label: "yarn", cmd: (u: string) => `yarn dlx shadcn@latest add ${u}` },
  { value: "bun", label: "bun", cmd: (u: string) => `bunx --bun shadcn@latest add ${u}` },
] as const;

const overlayButton =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-1/90 px-3 text-label text-neutral-10 backdrop-blur transition-colors hover:bg-neutral-2";

/* -------------------------------------------------------------- layout ---- */

export function PlaygroundLayout({
  title,
  fileName,
  source,
  registryUrl,
  usage,
  usageNote,
  prompt,
  properties,
  previewHeight = 600,
  renderPreview,
  onReplay,
  onReset,
  controls,
  textToggle = true,
}: {
  /** Component title, e.g. "Depth Gallery". */
  title: string;
  /** e.g. "depth-gallery.tsx" */
  fileName: string;
  source: string;
  registryUrl: string;
  usage: string;
  usageNote?: React.ReactNode;
  prompt: string;
  properties: PropertyRow[];
  previewHeight?: number;
  renderPreview: (o: { height: number | string; showText: boolean }) => React.ReactNode;
  onReplay: () => void;
  onReset: () => void;
  controls: React.ReactNode;
  /** Show the "Text overlay" toggle (for components with a headline). */
  textToggle?: boolean;
}) {
  const [tab, setTab] = useState<"preview" | "code" | "prompt">("preview");
  const [installTab, setInstallTab] = useState<"command" | "manual">("command");
  const [manager, setManager] = useState<(typeof managers)[number]["value"]>("pnpm");
  const [showText, setShowText] = useState(true);
  const [device, setDevice] = useState<Device>("desktop");
  const [widths, setWidths] = useState({ tablet: 768, mobile: 390 });
  const [widthText, setWidthText] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const aside = useRef<HTMLElement>(null);
  useScrollReveal(aside);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const deviceWidth = device === "desktop" ? null : widths[device];
  const defaultWidth = devices.find((d) => d.value === device)?.width ?? null;
  useEffect(() => setWidthText(deviceWidth ? String(deviceWidth) : ""), [deviceWidth]);
  const commitWidth = (value: string | number = widthText) => {
    if (device === "desktop") return;
    const n = Math.round(Number(value));
    const next = Number.isFinite(n) && n > 0 ? Math.min(1920, Math.max(280, n)) : widths[device];
    // A width below the tablet breakpoint is a phone, and vice versa.
    const target: Exclude<Device, "desktop"> = next < TABLET_MIN ? "mobile" : "tablet";
    setWidths((w) => ({
      ...w,
      [target]: next,
      // the device we left keeps its default
      ...(target !== device ? { [device]: devices.find((d) => d.value === device)!.width! } : {}),
    }));
    setDevice(target);
    setWidthText(String(next));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* ---------------------------------------------------------- left -- */}
      {/* Sticks at the same offset as the controls, so scrolling the page never
          slides the tabs/preview under the navbar while the controls stay put.
          (Taller content, e.g. the Code tab, still scrolls normally.) */}
      <div className="min-w-0 lg:sticky lg:top-[88px] lg:self-start">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-neutral-3">
          <UnderlineTabs
            items={[
              { value: "preview", label: "Preview" },
              { value: "code", label: "Code" },
              { value: "prompt", label: "Prompt" },
            ]}
            value={tab}
            onChange={setTab}
          />
          <div className="flex items-center gap-2 pb-2">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(prompt);
                setPromptCopied(true);
                setTimeout(() => setPromptCopied(false), 1500);
              }}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-neutral-1 px-3.5 text-body-sm font-medium text-neutral-10 transition-colors hover:bg-neutral-2"
            >
              <Icon name={promptCopied ? "ph:check" : "ph:copy"} size={18} />
              {promptCopied ? "Copied" : "Copy prompt"}
            </button>
            <div role="radiogroup" aria-label="Preview width" className="flex h-9 items-center gap-0.5 rounded-full bg-neutral-1 p-1">
              {devices.map((d) => {
                const w = d.value === "desktop" ? null : widths[d.value];
                return (
                  <button
                    key={d.value}
                    type="button"
                    role="radio"
                    aria-checked={device === d.value}
                    aria-label={w ? `${d.label} · ${w}px` : `${d.label} · Full width`}
                    onClick={() => {
                      setDevice(d.value);
                      setTab("preview");
                    }}
                    className={cn(
                      "group/dev relative inline-flex h-7 w-9 items-center justify-center rounded-full transition-colors duration-300 ease-fluid-out",
                      device === d.value
                        ? "bg-neutral-0 text-neutral-10 shadow-[0_1px_2px_0_rgb(0_0_0/0.12)]"
                        : "text-neutral-10/58 hover:text-neutral-10",
                    )}
                  >
                    <Icon name={d.icon} size={18} />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 translate-y-1 rounded-md bg-neutral-10 px-2 py-1 text-label whitespace-nowrap text-neutral-0 opacity-0 transition-[opacity,translate] duration-150 group-hover/dev:translate-y-0 group-hover/dev:opacity-100 group-focus-visible/dev:translate-y-0 group-focus-visible/dev:opacity-100"
                    >
                      {d.label} · {w ? `${w}px` : "Full width"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div hidden={tab !== "preview"}>
          <div className="relative flex justify-center overflow-hidden rounded-xl border border-neutral-3 bg-neutral-1">
            {deviceWidth && !fullscreen && (
              <div className="absolute top-3 left-3 z-[3001] flex h-8 items-center gap-1 rounded-full border border-neutral-3 bg-neutral-0 pr-1 pl-3 text-label text-neutral-9 shadow-[0_1px_2px_0_rgb(0_0_0/0.08)]">
                <input
                  aria-label="Preview width in pixels"
                  inputMode="numeric"
                  value={widthText}
                  onChange={(e) => setWidthText(e.target.value.replace(/[^0-9]/g, ""))}
                  onBlur={() => commitWidth()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                      e.preventDefault();
                      const delta = (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
                      commitWidth((Number(widthText) || deviceWidth || 0) + delta);
                    }
                  }}
                  className="w-11 bg-transparent text-right font-medium text-neutral-10 tabular-nums outline-none"
                />
                <span className="text-neutral-7">px</span>
                <button
                  type="button"
                  aria-label={`Reset width to ${defaultWidth}px`}
                  title={`Reset to ${defaultWidth}px`}
                  disabled={deviceWidth === defaultWidth}
                  onClick={() => device !== "desktop" && setWidths((w) => ({ ...w, [device]: defaultWidth! }))}
                  className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full text-neutral-7 transition-colors hover:bg-black/5 hover:text-neutral-10 disabled:opacity-30"
                >
                  <Icon name="ph:arrow-clockwise" size={14} />
                </button>
              </div>
            )}
            <div
              ref={frame}
              className="relative w-full overflow-hidden bg-neutral-0 transition-[max-width] duration-500 ease-fluid-out"
              style={{ maxWidth: fullscreen || !deviceWidth ? "none" : `${deviceWidth}px` }}
            >
              {renderPreview({
                height: fullscreen
                  ? "100vh"
                  : // Never taller than the room beside the sticky controls (88px top,
                    // 61px tabs row, 2px border, 24px bottom gap), so the column never
                    // scrolls under the navbar on short screens.
                    `min(${previewHeight}px, max(360px, calc(100dvh - 175px)))`,
                showText,
              })}
              <div className="absolute top-3 right-3 z-[3000] flex gap-2">
                {textToggle && (
                  <button type="button" onClick={() => setShowText((v) => !v)} aria-pressed={showText} className={overlayButton}>
                    Text overlay <span className="font-semibold">{showText ? "On" : "Off"}</span>
                  </button>
                )}
                <button type="button" onClick={onReplay} className={overlayButton}>
                  <Icon name="ph:arrow-clockwise" size={16} /> Replay
                </button>
                <button
                  type="button"
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                  onClick={() => (fullscreen ? document.exitFullscreen() : frame.current?.requestFullscreen())}
                  className={cn(overlayButton, "size-8 justify-center px-0")}
                >
                  <Icon name={fullscreen ? "ph:arrows-in" : "ph:arrows-out"} size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Code */}
        {tab === "code" && (
          <div className="space-y-12 pt-2">
            <section className="space-y-5">
              <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">Installation</h2>
              <div className="border-b border-neutral-3">
                <UnderlineTabs
                  items={[
                    { value: "command", label: "Command" },
                    { value: "manual", label: "Manual" },
                  ]}
                  value={installTab}
                  onChange={setInstallTab}
                />
              </div>
              {installTab === "command" ? (
                <CodeBlock
                  title={
                    <div className="flex items-center gap-1">
                      <span className="mr-1 inline-flex size-7 items-center justify-center rounded-md bg-neutral-10 text-neutral-0">
                        <Icon name="ph:terminal" size={16} />
                      </span>
                      {managers.map((m) => (
                        <button
                          key={m.value}
                          type="button"
                          aria-pressed={manager === m.value}
                          onClick={() => setManager(m.value)}
                          className={cn(
                            "h-7 rounded-md px-2.5 text-body-sm transition-colors",
                            manager === m.value ? "bg-neutral-3/70 text-neutral-10" : "text-neutral-7 hover:text-neutral-10",
                          )}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  }
                  code={managers.find((m) => m.value === manager)!.cmd(registryUrl)}
                />
              ) : (
                <div className="space-y-5">
                  <p className="text-body-sm text-neutral-8">
                    1. Install the packages behind <code className="font-mono">cn</code>:
                  </p>
                  <CodeBlock code="npm install clsx tailwind-merge" />
                  <p className="text-body-sm text-neutral-8">
                    2. Copy the source into <code className="font-mono">components/{fileName}</code>. It imports{" "}
                    <code className="font-mono">cn</code> from <code className="font-mono">@/lib/utils</code>.
                  </p>
                  <CodeBlock title={<span className="px-2 font-mono text-label text-neutral-7">{fileName}</span>} code={source} />
                </div>
              )}
            </section>
            <section className="space-y-5">
              <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">Usage</h2>
              <CodeBlock
                title={
                  <span className="inline-flex h-8 items-center rounded-lg border border-neutral-3 bg-neutral-0 px-3 text-body-sm text-neutral-10">
                    Usage
                  </span>
                }
                code={usage}
              />
              {usageNote && <p className="text-label text-neutral-7">{usageNote}</p>}
            </section>
            <Properties rows={properties} />
          </div>
        )}

        {/* Prompt */}
        {tab === "prompt" && (
          <section className="space-y-4 pt-2">
            <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">Install {title}</h2>
            <p className="max-w-2xl text-body text-neutral-8">
              Use this prompt to make an AI download and install the existing component through its official registry
              command, with your current settings.
            </p>
            <CodeBlock code={prompt} />
          </section>
        )}
      </div>

      {/* --------------------------------------------------------- right -- */}
      {/* Sticky, full-height controls. No overscroll containment, so the page keeps
          scrolling once the panel reaches its top or bottom.
          The outer box owns the border, radius and clipping; the inner one only
          scrolls. Firefox doesn't clip a scroll container's own scrollbar (or
          backdrop-filtered children) to its border radius, which squared the
          right-hand corners. The 2px of border is taken off the inner height so
          the panel still ends where it did. */}
      <div className="overflow-hidden rounded-xl border border-neutral-3 bg-neutral-0 [clip-path:inset(0_round_var(--radius-xl))] lg:sticky lg:top-[88px] lg:self-start">
        <aside
          ref={aside}
          aria-label="Controls"
          className="nv-scroll max-h-[calc(80dvh-2px)] overflow-y-auto lg:h-[calc(100dvh-114px)] lg:max-h-none"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-3 bg-neutral-0 px-4 py-3">
            <p className="text-body-sm font-semibold text-neutral-10">Controls</p>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-label font-medium text-neutral-7 transition-colors hover:bg-black/5 hover:text-neutral-10"
            >
              <Icon name="ph:arrow-clockwise" size={14} /> Reset
            </button>
          </div>
          {controls}
          <div className="h-4" />
        </aside>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- properties -- */

function Properties({ rows }: { rows: PropertyRow[] }) {
  return (
    <section className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">Properties</h2>
        <p className="text-body-sm text-neutral-7">{rows.length} properties</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-neutral-3">
        <table className="w-full min-w-[720px] text-left text-body-sm">
          <thead className="text-neutral-7">
            <tr className="border-b border-neutral-3">
              <th className="px-5 py-3.5 font-medium">Property</th>
              <th className="px-5 py-3.5 font-medium">Type</th>
              <th className="px-5 py-3.5 font-medium">Default</th>
              <th className="px-5 py-3.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-3">
            {rows.map((p) => (
              <tr key={p.name} className="align-top">
                <td className="px-5 py-4 font-mono text-[13px] whitespace-nowrap text-neutral-10">{p.name}</td>
                <td className="px-5 py-4 font-mono text-[13px] text-neutral-9">{p.type}</td>
                <td className="px-5 py-4 font-mono text-[13px] text-neutral-9">{p.def}</td>
                <td className="px-5 py-4 text-pretty text-neutral-8">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
