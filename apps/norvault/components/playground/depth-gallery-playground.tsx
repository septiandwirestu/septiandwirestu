"use client";

import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  ColorField,
  FieldGroup,
  OriginField,
  SelectField,
  SliderField,
  TextAreaField,
  ToggleField,
} from "@/components/playground/fields";
import { fontGroups, fontSizeCss, useFontLoader } from "@/components/playground/font-options";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { sampleImages } from "@/lib/sample-images";
import { fonts, fontStack, googleFontsHref } from "@/lib/google-fonts";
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
  depthBlur: number;
  paused: boolean;
};

const defaults: Settings = {
  title: "Your next idea is\nwaiting in the Vault.",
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
  depthBlur: 0,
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

/* ---------------------------------------------------------- playground ---- */

export function DepthGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const field = useRef<DepthGalleryHandle>(null);

  // Slider drags stay responsive: the preview re-renders as a transition.
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));

  useFontLoader(s.font);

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

  const props = useMemo(() => componentProps(live), [live]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const preset = currentPreset(s);

  return (
    <PlaygroundLayout
      title="Depth Gallery"
      fileName="depth-gallery.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      usageNote={
        <>
          Heading font ({live.font}):{" "}
          <span className="font-mono">{googleFontsHref(fonts.find((f) => f.family === live.font)!)}</span>
        </>
      }
      prompt={prompt}
      properties={properties}
      renderPreview={({ height, showText }) => (
        <DepthGallery ref={field} images={sampleImages} showText={showText} height={height} {...props} />
      )}
      onReplay={() => field.current?.replay()}
      onReset={() => {
        setS(defaults);
        field.current?.replay();
      }}
      controls={
        <>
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
            <SliderField label="Depth blur" value={s.depthBlur} min={0} max={12} step={0.5} unit="px" onChange={set("depthBlur")} />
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
        </>
      }
    />
  );
}

/* ----------------------------------------------------------- properties -- */

const properties: PropertyRow[] = [
  { name: "images", type: "readonly string[]", def: "Required", description: "Image sources, repeated through the field in random order. An empty list leaves a text-only hero." },
  { name: "title", type: "string", def: '"Your next idea is\\nwaiting in the Vault."', description: "Headline. Line breaks (\\n) are kept." },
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
  { name: "spread", type: "number", def: "12", description: "Radial spread of the image cylinder. Larger values push images further out; changes apply to every image at once." },
  { name: "clearance", type: "number", def: "0.1", description: "Keep-out zone around the headline, 0–1 of half the shorter side. Images fade out before their edge enters it." },
  { name: "depth", type: "number", def: "96", description: "Distance across which images approach and fade in. Also sets the perspective strength." },
  { name: "count", type: "number", def: "36", description: "Number of image planes. Images repeat when there are fewer sources." },
  { name: "imageSize", type: "number", def: "3.8", description: "Base width of each image, in field units (1/24 of the shorter side)." },
  { name: "imageRadius", type: "number", def: "12", description: "Corner radius in px on the base image; scales with it." },
  { name: "imageOrigin", type: "DepthGalleryOrigin", def: '"center"', description: "Vanishing point: center, edge midpoints or corners." },
  { name: "depthBlur", type: "number", def: "0", description: "Blur in px of the farthest images, easing to sharp as they reach full size. 0 keeps every image sharp." },
  { name: "paused", type: "boolean", def: "false", description: "Freeze the field. Reduced-motion preferences always show a static composition." },
  { name: "ref", type: "Ref<DepthGalleryHandle>", def: "—", description: "replay() restarts the entrance while the headline stays visible." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
