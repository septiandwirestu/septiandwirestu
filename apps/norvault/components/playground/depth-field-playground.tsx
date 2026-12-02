"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import {
  ColorControl,
  ControlGroup,
  OriginControl,
  SegmentedControl,
  SelectControl,
  SliderControl,
  TextControl,
  ToggleControl,
} from "@/components/playground/controls";
import { demoImages } from "@/lib/depth-field-images";
import { fonts, fontStack, googleFontsHref, loadGoogleFont } from "@/lib/google-fonts";
import { cn } from "@/lib/utils";
import {
  DepthField,
  type DepthFieldHandle,
  type DepthFieldOrigin,
  type DepthFieldProps,
} from "@/registry/norvault/depth-field/depth-field";


type Settings = {
  title: string;
  subtitle: string;
  textAlign: "left" | "center" | "right";
  font: string;
  fontSize: string;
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
  imageOrigin: DepthFieldOrigin;
  paused: boolean;
};

const defaults: Settings = {
  title: "Follow your\ncuriosity.",
  subtitle: "",
  textAlign: "center",
  font: "Manrope",
  fontSize: "clamp(2rem, 5.5cqw, 5rem)",
  color: "#29282D",
  background: "#FFFFFF",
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
  imageRadius: 0,
  imageOrigin: "center",
  paused: false,
};

const devices = [
  { value: "desktop", label: "Desktop", icon: "ph:desktop", width: "100%" },
  { value: "tablet", label: "Tablet", icon: "ph:device-tablet", width: "768px" },
  { value: "mobile", label: "Mobile", icon: "ph:device-mobile", width: "390px" },
] as const;

const fontGroups = ["Sans serif", "Serif", "Grotesk", "Mono"].map((category) => ({
  label: category,
  options: fonts.filter((f) => f.category === category).map((f) => ({ value: f.family, label: f.family })),
}));

function componentProps(s: Settings): Omit<DepthFieldProps, "images"> {
  const font = fonts.find((f) => f.family === s.font)!;
  const { font: _f, ...rest } = s;
  return { ...rest, fontFamily: fontStack(font) };
}

function usageCode(s: Settings) {
  const props = componentProps(s);
  const lines = Object.entries(props)
    .filter(([k, v]) => !(k === "subtitle" && v === ""))
    .map(([k, v]) => `  ${k}={${JSON.stringify(v)}}`);
  return `import { DepthField } from "@/components/depth-field";

// Replace with images from your project.
const images = [
  "/images/01.webp",
  "/images/02.webp",
  "/images/03.webp",
];

export function Hero() {
  return (
    <DepthField
      images={images}
${lines.map((l) => "    " + l).join("\n")}
      height="100svh"
    />
  );
}`;
}

function promptText(s: Settings) {
  const font = fonts.find((f) => f.family === s.font)!;
  return `Build a React + Tailwind hero component called DepthField.

Behaviour: images stream out of a vanishing point toward the viewer and orbit slowly around a centred headline. Model each image as a plane at (angle, radius, z) in a cylinder in front of the camera; the camera moves forward, planes are projected with scale = focal / z, so they grow and drift outward as they approach, then recycle at the far end with a new angle, radius and image. Images fade in from the far end. The field starts empty and fills with an entrance pulse (accelerate for the first quarter, ease back over the rest). Scrolling adds a forward impulse that fades out. Rotation shares the same speed multiplier. Images fade out before their edge enters a keep-out radius around the text ("clearance"). Respect prefers-reduced-motion with a static composition. Expose replay() via ref. No buttons in the hero.

Heading font: ${font.family} from Google Fonts (${googleFontsHref(font)}).

Use these settings:
${JSON.stringify(componentProps(s), null, 2)}`;
}

export function DepthFieldPlayground() {
  const [s, setS] = useState<Settings>(defaults);
  const [showText, setShowText] = useState(true);
  const [device, setDevice] = useState<(typeof devices)[number]["value"]>("desktop");
  const [copied, setCopied] = useState<"prompt" | "code" | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [images, setImages] = useState<string[]>(demoImages);
  const field = useRef<DepthFieldHandle>(null);
  const frame = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => setS((prev) => ({ ...prev, [k]: v }));

  useEffect(() => {
    const f = fonts.find((x) => x.family === s.font);
    if (f) loadGoogleFont(f);
  }, [s.font]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const props = useMemo(() => componentProps(s), [s]);
  const code = useMemo(() => usageCode(s), [s]);

  const copy = async (what: "prompt" | "code") => {
    await navigator.clipboard.writeText(what === "prompt" ? promptText(s) : code);
    setCopied(what);
    setTimeout(() => setCopied(null), 1500);
  };

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    setImages(Array.from(files).map((f) => URL.createObjectURL(f)));
    field.current?.replay();
  };

  const width = devices.find((d) => d.value === device)!.width;

  return (
    <div className="space-y-4">
      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-label text-neutral-7">Preview</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => copy("prompt")}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-neutral-1 px-3.5 text-body-sm font-medium text-neutral-10 transition-colors hover:bg-neutral-2"
          >
            <Icon name={copied === "prompt" ? "ph:check" : "ph:copy"} size={18} />
            {copied === "prompt" ? "Copied" : "Copy prompt"}
          </button>
          <div role="radiogroup" aria-label="Preview width" className="flex h-9 items-center gap-0.5 rounded-full bg-neutral-1 p-1">
            {devices.map((d) => (
              <button
                key={d.value}
                type="button"
                role="radio"
                aria-checked={device === d.value}
                aria-label={d.label}
                title={d.label}
                onClick={() => setDevice(d.value)}
                className={cn(
                  "inline-flex h-7 w-9 items-center justify-center rounded-full transition-colors duration-300 ease-fluid-out",
                  device === d.value
                    ? "bg-neutral-0 text-neutral-10 shadow-[0_1px_2px_0_rgb(0_0_0/0.12)]"
                    : "text-neutral-10/58 hover:text-neutral-10",
                )}
              >
                <Icon name={d.icon} size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Preview */}
        <div className="flex justify-center overflow-hidden rounded-xl border border-neutral-3 bg-neutral-1">
          <div
            ref={frame}
            className="relative w-full transition-[max-width] duration-500 ease-fluid-out"
            style={{ maxWidth: fullscreen ? "none" : width }}
          >
            <DepthField
              ref={field}
              images={images}
              showText={showText}
              height={fullscreen ? "100vh" : 600}
              {...props}
            />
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

        {/* Controls */}
        <aside
          aria-label="Controls"
          className="rounded-xl border border-neutral-3 bg-neutral-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
        >
          <div className="flex items-center justify-between border-b border-neutral-3 px-4 py-3">
            <p className="text-body-sm font-semibold text-neutral-10">Controls</p>
            <button
              type="button"
              onClick={() => {
                setS(defaults);
                setImages(demoImages);
                field.current?.replay();
              }}
              className="text-label font-medium text-neutral-7 hover:text-neutral-10"
            >
              Reset
            </button>
          </div>

          <ControlGroup title="Motion">
            <OriginControl label="Image origin" value={s.imageOrigin} onChange={set("imageOrigin")} />
            <SliderControl label="Drift speed" value={s.speed} min={0} max={30} step={0.5} onChange={set("speed")} />
            <SliderControl label="Entry speed" value={s.entryBurst} min={0} max={200} onChange={set("entryBurst")} />
            <SliderControl label="Entry duration" value={s.entryDuration} min={0} max={8} step={0.1} unit="s" onChange={set("entryDuration")} />
            <SliderControl label="Entry delay" value={s.entryDelay} min={0} max={5} step={0.1} unit="s" onChange={set("entryDelay")} />
            <SliderControl label="Scroll acceleration" value={s.scrollBoost} min={0} max={150} onChange={set("scrollBoost")} />
            <SliderControl label="Rotation speed" value={s.rotationSpeed} min={0} max={90} unit="°/s" onChange={set("rotationSpeed")} />
            <SegmentedControl
              label="Rotation direction"
              value={s.rotationDirection}
              options={[
                { value: "counterclockwise", label: "Counter" },
                { value: "clockwise", label: "Clockwise" },
              ]}
              onChange={set("rotationDirection")}
            />
            <ToggleControl label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </ControlGroup>

          <ControlGroup title="Field">
            <SliderControl label="Text clearance" value={s.clearance} min={0} max={0.9} step={0.05} onChange={set("clearance")} />
            <SliderControl label="Spread" value={s.spread} min={2} max={30} step={0.5} onChange={set("spread")} />
            <SliderControl label="Depth" value={s.depth} min={20} max={200} onChange={set("depth")} />
            <SliderControl label="Image count" value={s.count} min={4} max={80} onChange={set("count")} />
            <SliderControl label="Image size" value={s.imageSize} min={1} max={10} step={0.1} onChange={set("imageSize")} />
            <SliderControl label="Image radius" value={s.imageRadius} min={0} max={32} unit="px" onChange={set("imageRadius")} />
          </ControlGroup>

          <ControlGroup title="Appearance">
            <SelectControl label="Font family" value={s.font} groups={fontGroups} onChange={set("font")} />
            <TextControl label="Font size (CSS)" value={s.fontSize} onChange={set("fontSize")} mono />
            <SegmentedControl
              label="Text alignment"
              value={s.textAlign}
              options={[
                { value: "left", label: "Left" },
                { value: "center", label: "Center" },
                { value: "right", label: "Right" },
              ]}
              onChange={set("textAlign")}
            />
            <ColorControl label="Background" value={s.background} onChange={set("background")} />
            <ColorControl label="Text color" value={s.color} onChange={set("color")} />
          </ControlGroup>

          <ControlGroup title="Content">
            <TextControl label="Title" value={s.title} onChange={set("title")} multiline />
            <TextControl label="Subtitle" value={s.subtitle} onChange={set("subtitle")} />
            <div className="space-y-1.5">
              <p className="text-label font-medium text-neutral-9">Images</p>
              <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-neutral-4 text-label font-medium text-neutral-9 hover:border-neutral-10">
                <Icon name="ph:upload-simple" size={16} /> Use your own images
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
              </label>
              <p className="text-badge text-neutral-7">{images.length} images · stays in your browser</p>
            </div>
          </ControlGroup>
        </aside>
      </div>

      <div className="space-y-2 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-subtitle-2 font-semibold text-neutral-10">Usage</h2>
          <button
            type="button"
            onClick={() => copy("code")}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-label font-medium text-neutral-8 hover:bg-black/5"
          >
            <Icon name={copied === "code" ? "ph:check" : "ph:copy"} size={16} /> {copied === "code" ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="max-h-[28rem] overflow-auto rounded-lg border border-neutral-3 bg-neutral-0 p-4 font-mono text-[13px] leading-relaxed text-neutral-9">
          <code>{code}</code>
        </pre>
        <p className="text-label text-neutral-7">
          Load the heading font in your project — {s.font}:{" "}
          <span className="font-mono">{googleFontsHref(fonts.find((f) => f.family === s.font)!)}</span>
        </p>
      </div>
    </div>
  );
}
