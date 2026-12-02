"use client";

import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import {
  ColorField,
  FieldGroup,
  OriginField,
  SelectField,
  SliderField,
  TextAreaField,
  ToggleField,
} from "@/components/playground/fields";
import { useScrollReveal } from "@/components/playground/use-scroll-reveal";
import { sampleImages } from "@/lib/sample-images";
import { fonts, fontStack, googleFontsHref, loadGoogleFont } from "@/lib/google-fonts";
import { cn } from "@/lib/utils";
import {
  DepthGallery,
  type DepthGalleryHandle,
  type DepthGalleryOrigin,
  type DepthGalleryProps,
} from "@/registry/norvault/depth-gallery/depth-gallery";

/* ------------------------------------------------------------- settings -- */

type Settings = {
  title: string;
  textAlign: "left" | "center" | "right";
  font: string;
  /** Heading size at a 1200px-wide container; scales down with the container. */
  fontSizePx: number;
  color: string;
  background: string;
  speed: number;
  entryBurst: number;
  entryDuration: number;
  entryDelay: number;
  scrollBoost: number;
  rotationSpeed: number;
  rotationDirection: "clockwise" | "counterclockwise";
  spread: number;
  clearance: number;
  depth: number;
  count: number;
  imageSize: number;
  imageRadius: number;
  imageOrigin: DepthGalleryOrigin;
  paused: boolean;
};

const defaults: Settings = {
  title: "Open the\nvault.",
  textAlign: "center",
  font: "Manrope",
  fontSizePx: 80,
  color: "#29282D",
  background: "inherit",
  speed: 5,
  entryBurst: 70,
  entryDuration: 2.8,
  entryDelay: 0,
  scrollBoost: 50,
  rotationSpeed: 11,
  rotationDirection: "counterclockwise",
  spread: 12,
  clearance: 0.1,
  depth: 96,
  count: 36,
  imageSize: 3.8,
  imageRadius: 12,
  imageOrigin: "center",
  paused: false,
};

type MotionKeys = "speed" | "entryBurst" | "entryDuration" | "scrollBoost" | "rotationSpeed" | "paused";
const presets: Record<"depth" | "calm" | "static", Pick<Settings, MotionKeys>> = {
  depth: { speed: 5, entryBurst: 70, entryDuration: 2.8, scrollBoost: 50, rotationSpeed: 11, paused: false },
  calm: { speed: 2, entryBurst: 24, entryDuration: 4, scrollBoost: 20, rotationSpeed: 4, paused: false },
  static: { speed: 5, entryBurst: 70, entryDuration: 0, scrollBoost: 0, rotationSpeed: 0, paused: true },
};
const presetLabels = { depth: "Depth", calm: "Calm", static: "Static" } as const;

function currentPreset(s: Settings) {
  return (Object.keys(presets) as (keyof typeof presets)[]).find((k) =>
    (Object.keys(presets[k]) as MotionKeys[]).every((m) => presets[k][m] === s[m]),
  );
}

const fontGroups = (["Sans serif", "Serif", "Grotesk", "Mono"] as const).map((category) => ({
  label: category,
  options: fonts
    .filter((f) => f.category === category)
    .map((f) => ({ value: f.family, label: f.family, style: { fontFamily: fontStack(f) } })),
}));

const fontSizeCss = (px: number) => `clamp(${Math.round(px * 0.4)}px, ${(px / 12).toFixed(2)}cqw, ${px}px)`;

function componentProps(s: Settings): Omit<DepthGalleryProps, "images"> {
  const font = fonts.find((f) => f.family === s.font)!;
  const { font: _f, fontSizePx, ...rest } = s;
  return { ...rest, fontFamily: fontStack(font), fontSize: fontSizeCss(fontSizePx) };
}

/* ------------------------------------------------------------- snippets -- */

function usageCode(s: Settings) {
  const lines = Object.entries(componentProps(s)).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { DepthGallery } from "@/components/depth-gallery";

// Replace with images from your project.
const images = ["/images/01.webp", "/images/02.webp", "/images/03.webp"];

export function Hero() {
  return (
    <DepthGallery
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

function installPrompt(s: Settings, registryUrl: string) {
  const font = fonts.find((f) => f.family === s.font)!;
  return `Install the existing NoR Vault component "Depth Gallery" (ID: "depth-gallery") using:

npx shadcn@latest add ${registryUrl}

Keep its DOM renderer: transform/opacity-only animation writes, perspective projection (scale = focal / z), images that start from an empty field and emerge from behind the title with a shared entrance pulse, continuous forward drift with fade-in, circular orbit rotation, scroll impulses that ease out, a text clearance zone the images fade out of, and reduced-motion support.

Load the heading font from Google Fonts: ${googleFontsHref(font)}

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;
}

/* ---------------------------------------------------------------- tabs ---- */

function UnderlineTabs<T extends string>({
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

function CodeBlock({ title, code }: { title?: React.ReactNode; code: string }) {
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

/* ---------------------------------------------------------- playground ---- */

export function DepthGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const [tab, setTab] = useState<"preview" | "code" | "prompt">("preview");
  const [installTab, setInstallTab] = useState<"command" | "manual">("command");
  const [manager, setManager] = useState<(typeof managers)[number]["value"]>("pnpm");
  const [showText, setShowText] = useState(true);
  const [device, setDevice] = useState<Device>("desktop");
  const [widths, setWidths] = useState({ tablet: 768, mobile: 390 });
  const [widthText, setWidthText] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const field = useRef<DepthGalleryHandle>(null);
  const frame = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLElement>(null);
  useScrollReveal(controls);

  // Slider drags stay responsive: the preview re-renders as a transition.
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));

  // Load the chosen font now; the rest when idle, so the dropdown can preview them.
  useEffect(() => {
    const f = fonts.find((x) => x.family === s.font);
    if (f) loadGoogleFont(f);
  }, [s.font]);
  useEffect(() => {
    const id = window.setTimeout(() => fonts.forEach(loadGoogleFont), 1500);
    return () => window.clearTimeout(id);
  }, []);

  // Entrance settings only show during the entrance — replay so a change is visible.
  const entryKey = `${live.entryBurst}|${live.entryDuration}|${live.entryDelay}`;
  const firstEntry = useRef(true);
  useEffect(() => {
    if (firstEntry.current) {
      firstEntry.current = false;
      return;
    }
    const id = window.setTimeout(() => field.current?.replay(), 250);
    return () => window.clearTimeout(id);
  }, [entryKey]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const props = useMemo(() => componentProps(live), [live]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const preset = currentPreset(s);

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
    <>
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
              <div className="absolute top-3 left-3 z-10 flex h-8 items-center gap-1 rounded-full border border-neutral-3 bg-neutral-0 pr-1 pl-3 text-label text-neutral-9 shadow-[0_1px_2px_0_rgb(0_0_0/0.08)]">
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
              <DepthGallery ref={field} images={sampleImages} showText={showText} height={fullscreen ? "100vh" : 600} {...props} />
              <div className="absolute top-3 right-3 z-[3000] flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowText((v) => !v)}
                  aria-pressed={showText}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-1/90 px-3 text-label text-neutral-10 backdrop-blur transition-colors hover:bg-neutral-2"
                >
                  Text overlay <span className="font-semibold">{showText ? "On" : "Off"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => field.current?.replay()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-neutral-1/90 px-3 text-label text-neutral-10 backdrop-blur transition-colors hover:bg-neutral-2"
                >
                  <Icon name="ph:arrow-clockwise" size={16} /> Replay
                </button>
                <button
                  type="button"
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                  onClick={() => (fullscreen ? document.exitFullscreen() : frame.current?.requestFullscreen())}
                  className="inline-flex size-8 items-center justify-center rounded-full bg-neutral-1/90 text-neutral-10 backdrop-blur transition-colors hover:bg-neutral-2"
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
                    2. Copy the source into <code className="font-mono">components/depth-gallery.tsx</code>. It imports{" "}
                    <code className="font-mono">cn</code> from <code className="font-mono">@/lib/utils</code>.
                  </p>
                  <CodeBlock title={<span className="px-2 font-mono text-label text-neutral-7">depth-gallery.tsx</span>} code={source} />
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
                code={code}
              />
              <p className="text-label text-neutral-7">
                Heading font ({live.font}):{" "}
                <span className="font-mono">{googleFontsHref(fonts.find((f) => f.family === live.font)!)}</span>
              </p>
            </section>
            <Properties />
          </div>
        )}

        {/* Prompt */}
        {tab === "prompt" && (
          <section className="space-y-4 pt-2">
            <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">Install Depth Gallery</h2>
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
          scrolling once the panel reaches its top or bottom. */}
      <div className="lg:sticky lg:top-[88px] lg:self-start">
        <aside
          ref={controls}
          aria-label="Controls"
          className="nv-scroll max-h-[80dvh] overflow-y-auto rounded-xl border border-neutral-3 bg-neutral-0 lg:h-[calc(100dvh-112px)] lg:max-h-none"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-3 bg-neutral-0/95 px-4 py-3 backdrop-blur">
            <p className="text-body-sm font-semibold text-neutral-10">Controls</p>
            <button
              type="button"
              onClick={() => {
                setS(defaults);
                field.current?.replay();
              }}
              className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-label font-medium text-neutral-7 transition-colors hover:bg-black/5 hover:text-neutral-10"
            >
              <Icon name="ph:arrow-clockwise" size={14} /> Reset
            </button>
          </div>

          <FieldGroup title="Motion">
            <SelectField
              label="Preset"
              value={preset ?? "custom"}
              options={[
                ...(Object.keys(presets) as (keyof typeof presets)[]).map((k) => ({ value: k, label: presetLabels[k] })),
                ...(preset ? [] : [{ value: "custom" as const, label: "Custom" }]),
              ]}
              onChange={(v) => {
                if (v !== "custom") startTransition(() => setS((prev) => ({ ...prev, ...presets[v] })));
              }}
            />
            <OriginField label="Image origin" value={s.imageOrigin} onChange={set("imageOrigin")} />
            <SliderField label="Drift speed" value={s.speed} min={0} max={30} step={0.5} onChange={set("speed")} />
            <SliderField label="Entry speed" value={s.entryBurst} min={0} max={200} onChange={set("entryBurst")} />
            <SliderField label="Entry duration" value={s.entryDuration} min={0} max={8} step={0.1} unit="s" onChange={set("entryDuration")} />
            <SliderField label="Entry delay" value={s.entryDelay} min={0} max={5} step={0.1} unit="s" onChange={set("entryDelay")} />
            <SliderField label="Scroll acceleration" value={s.scrollBoost} min={0} max={150} onChange={set("scrollBoost")} />
            <SliderField label="Rotation speed" value={s.rotationSpeed} min={0} max={90} unit="°/s" onChange={set("rotationSpeed")} />
            <SelectField
              label="Rotation direction"
              value={s.rotationDirection}
              options={[
                { value: "counterclockwise", label: "Counterclockwise" },
                { value: "clockwise", label: "Clockwise" },
              ]}
              onChange={set("rotationDirection")}
            />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Field">
            <SliderField label="Text clearance" value={s.clearance} min={0} max={0.9} step={0.05} onChange={set("clearance")} />
            <SliderField label="Spread" value={s.spread} min={2} max={30} step={0.5} onChange={set("spread")} />
            <SliderField label="Depth" value={s.depth} min={20} max={200} onChange={set("depth")} />
            <SliderField label="Image count" value={s.count} min={4} max={80} onChange={set("count")} />
            <SliderField label="Image size" value={s.imageSize} min={1} max={10} step={0.1} onChange={set("imageSize")} />
            <SliderField label="Image radius" value={s.imageRadius} min={0} max={32} unit="px" onChange={set("imageRadius")} />
          </FieldGroup>

          <FieldGroup title="Appearance">
            <TextAreaField label="Title" value={s.title} onChange={(v) => setS((prev) => ({ ...prev, title: v }))} />
            <SelectField label="Font family" value={s.font} groups={fontGroups} onChange={set("font")} />
            <SliderField label="Font size" value={s.fontSizePx} min={24} max={160} unit="px" onChange={set("fontSizePx")} />
            <SelectField
              label="Text alignment"
              value={s.textAlign}
              options={[
                { value: "left", label: "Left" },
                { value: "center", label: "Center" },
                { value: "right", label: "Right" },
              ]}
              onChange={set("textAlign")}
            />
            <ColorField label="Background" value={s.background} onChange={set("background")} />
            <ColorField label="Text color" value={s.color} onChange={set("color")} />
          </FieldGroup>
          <div className="h-4" />
        </aside>
      </div>
    </div>
    </>
  );
}

/* ----------------------------------------------------------- properties -- */

const properties: { name: string; type: string; def: string; description: string }[] = [
  { name: "images", type: "readonly string[]", def: "Required", description: "Image sources, repeated through the field in random order. An empty list leaves a text-only hero." },
  { name: "title", type: "string", def: '"Open the\\nvault."', description: "Headline. Line breaks (\\n) are kept." },
  { name: "showText", type: "boolean", def: "true", description: "Show or hide the headline without stopping the image field." },
  { name: "textAlign", type: '"left" | "center" | "right"', def: '"center"', description: "Horizontal alignment of the headline." },
  { name: "fontFamily", type: "string", def: "inherit", description: "Heading font stack. Load the font in your project (e.g. from Google Fonts)." },
  { name: "fontSize", type: "string", def: '"clamp(2rem, 5.5cqw, 5rem)"', description: "Heading size. Container units (cqw) scale with the hero, not the viewport." },
  { name: "color", type: "string", def: '"#29282D"', description: "Text color." },
  { name: "background", type: "string", def: '"inherit"', description: "Background behind the field. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Section height in px or any CSS length, such as 100svh." },
  { name: "speed", type: "number", def: "5", description: "Continuous forward drift through the field, in depth units per second." },
  { name: "entryBurst", type: "number", def: "70", description: "Peak forward speed of the entrance pulse. Rotation shares the same multiplier; both ease back to normal." },
  { name: "entryDuration", type: "number", def: "2.8", description: "Length of the entrance pulse in seconds. The first quarter accelerates, the rest eases back into drift. 0 skips the entrance." },
  { name: "entryDelay", type: "number", def: "0", description: "Seconds before the entrance starts; the headline is visible meanwhile." },
  { name: "scrollBoost", type: "number", def: "50", description: "Strength of the forward impulse while the page scrolls. Fades out after scrolling stops." },
  { name: "rotationSpeed", type: "number", def: "11", description: "Orbit speed in degrees per second." },
  { name: "rotationDirection", type: '"clockwise" | "counterclockwise"', def: '"counterclockwise"', description: "Orbit direction." },
  { name: "spread", type: "number", def: "12", description: "Radial spread of the image cylinder. Larger values push images further out." },
  { name: "clearance", type: "number", def: "0.1", description: "Keep-out zone around the headline, 0–1 of half the shorter side. Images fade out before their edge enters it." },
  { name: "depth", type: "number", def: "96", description: "Distance across which images approach and fade in. Also sets the perspective strength." },
  { name: "count", type: "number", def: "36", description: "Number of image planes. Images repeat when there are fewer sources." },
  { name: "imageSize", type: "number", def: "3.8", description: "Base width of each image, in field units (1/24 of the shorter side)." },
  { name: "imageRadius", type: "number", def: "12", description: "Corner radius in px on the base image; scales with it." },
  { name: "imageOrigin", type: "DepthGalleryOrigin", def: '"center"', description: "Vanishing point: center, edge midpoints or corners." },
  { name: "paused", type: "boolean", def: "false", description: "Freeze the field. Reduced-motion preferences always show a static composition." },
  { name: "ref", type: "Ref<DepthGalleryHandle>", def: "—", description: "replay() restarts the entrance while the headline stays visible." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];

function Properties() {
  return (
    <section className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">Properties</h2>
        <p className="text-body-sm text-neutral-7">{properties.length} properties</p>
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
            {properties.map((p) => (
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
