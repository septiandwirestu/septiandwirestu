"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, TextAreaField, ToggleField } from "@/components/playground/fields";
import { fontGroups, fontSizeCss, useFontLoader } from "@/components/playground/font-options";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { fonts, fontStack, googleFontsHref } from "@/lib/google-fonts";
import { sampleItems } from "@/lib/sample-images";
import {
  ColumnsGallery,
  type ColumnsGalleryAspect,
  type ColumnsGalleryHandle,
  type ColumnsGalleryProps,
} from "@/registry/norvault/columns-gallery/columns-gallery";

type Settings = {
  speed: number;
  direction: "alternate" | "up" | "down";
  scrollBoost: number;
  hoverSlowdown: number;
  paused: boolean;
  tilt: number;
  turn: number;
  zoom: number;
  perspective: number;
  columnGap: number;
  rowGap: number;
  cardSize: number;
  cardAspect: ColumnsGalleryAspect;
  cardRadius: number;
  cardShadow: boolean;
  edgeFade: boolean;
  fadeSize: number;
  fadeColor: string;
  title: string;
  subtitle: string;
  font: string;
  fontSizePx: number;
  color: string;
  openOnClick: boolean;
  openSize: number;
  openDuration: number;
  backdropColor: string;
  backdropOpacity: number;
  background: string;
};

const defaults: Settings = {
  speed: 28,
  direction: "alternate",
  scrollBoost: 50,
  hoverSlowdown: 1,
  paused: false,
  tilt: 38,
  turn: -24,
  zoom: 1,
  perspective: 1800,
  columnGap: 18,
  rowGap: 18,
  cardSize: 180,
  cardAspect: "portrait",
  cardRadius: 12,
  cardShadow: true,
  edgeFade: true,
  fadeSize: 0.35,
  fadeColor: "#FFFFFF",
  title: "Every reference,\nkept in the Vault.",
  subtitle: "",
  font: "Manrope",
  fontSizePx: 56,
  color: "#29282D",
  openOnClick: true,
  openSize: 0.82,
  openDuration: 0.7,
  backdropColor: "#FFFFFF",
  backdropOpacity: 0.85,
  background: "inherit",
};

function componentProps(s: Settings): Omit<ColumnsGalleryProps, "images"> {
  const { font, fontSizePx, ...rest } = s;
  return { ...rest, fontFamily: fontStack(fonts.find((f) => f.family === font)!), fontSize: fontSizeCss(fontSizePx) };
}

function usageCode(s: Settings) {
  const lines = Object.entries(componentProps(s)).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { ColumnsGallery } from "@/components/columns-gallery";

// Replace with images from your project.
const images = [
  { src: "/images/01.webp", alt: "Product shot" },
  { src: "/images/02.webp", alt: "Campaign" },
  "/images/03.webp",
];

export function Hero() {
  return (
    <ColumnsGallery
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

const installPrompt = (s: Settings, url: string) => `Install the existing NoR Vault component "Columns Gallery" (ID: "columns-gallery") using:

npx shadcn@latest add ${url}

Keep its renderer: one flat plane of image columns under a perspective (rotateX tilt, rotateZ turn, zoom), sized from the frame diagonal so columns loop out of view; columns drift endlessly in alternating directions, a hovered column holds still, page scroll pushes them along; clicking a card hides it and flies a copy from the same place on the plane to a flat, centred modal (rotateX · rotateZ · scale · translate eased on one critically damped spring) with a 2D backdrop, close button, Escape and focus handling; optional headline over a radial edge fade. Reduced motion stops the drift.

Load the heading font from Google Fonts: ${googleFontsHref(fonts.find((f) => f.family === s.font)!)}

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;

export function ColumnsGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<ColumnsGalleryHandle>(null);
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  const setText = (k: "title" | "subtitle") => (v: string) => setS((prev) => ({ ...prev, [k]: v }));
  useFontLoader(s.font);
  const props = useMemo(() => componentProps(live), [live]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const images = useMemo(() => sampleItems.map(({ src, label }) => ({ src, alt: label })), []);

  return (
    <PlaygroundLayout
      title="Columns Gallery"
      fileName="columns-gallery.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      usageNote={
        <>
          Heading font ({live.font}): <span className="font-mono">{googleFontsHref(fonts.find((f) => f.family === live.font)!)}</span>
        </>
      }
      prompt={prompt}
      properties={properties}
      renderPreview={({ height, showText }) => (
        <ColumnsGallery ref={gallery} images={images} height={height} showText={showText} {...props} />
      )}
      onReplay={() => gallery.current?.close()}
      onReset={() => {
        setS(defaults);
        gallery.current?.close();
      }}
      controls={
        <>
          <FieldGroup title="Motion">
            <SliderField label="Speed" value={s.speed} min={0} max={200} unit="px/s" onChange={set("speed")} />
            <SelectField
              label="Direction"
              value={s.direction}
              options={[
                { value: "alternate", label: "Alternate" },
                { value: "up", label: "All up" },
                { value: "down", label: "All down" },
              ]}
              onChange={set("direction")}
            />
            <SliderField label="Scroll boost" value={s.scrollBoost} min={0} max={150} onChange={set("scrollBoost")} />
            <SliderField label="Hover slowdown" value={s.hoverSlowdown} min={0} max={1} step={0.05} onChange={set("hoverSlowdown")} />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Plane">
            <SliderField label="Tilt" value={s.tilt} min={0} max={70} unit="°" onChange={set("tilt")} />
            <SliderField label="Turn" value={s.turn} min={-90} max={90} unit="°" onChange={set("turn")} />
            <SliderField label="Zoom" value={s.zoom} min={0.4} max={2} step={0.05} unit="×" onChange={set("zoom")} />
            <SliderField label="Perspective" value={s.perspective} min={500} max={4000} step={50} unit="px" onChange={set("perspective")} />
            <SliderField label="Column gap" value={s.columnGap} min={0} max={80} unit="px" onChange={set("columnGap")} />
            <SliderField label="Row gap" value={s.rowGap} min={0} max={80} unit="px" onChange={set("rowGap")} />
          </FieldGroup>

          <FieldGroup title="Cards">
            <SliderField label="Card size" value={s.cardSize} min={80} max={360} unit="px" onChange={set("cardSize")} />
            <SelectField
              label="Aspect ratio"
              value={s.cardAspect}
              options={[
                { value: "portrait", label: "Portrait 3:4" },
                { value: "square", label: "Square 1:1" },
                { value: "landscape", label: "Landscape 4:3" },
              ]}
              onChange={set("cardAspect")}
            />
            <SliderField label="Card radius" value={s.cardRadius} min={0} max={40} unit="px" onChange={set("cardRadius")} />
            <ToggleField label="Card shadow" checked={s.cardShadow} onChange={set("cardShadow")} />
          </FieldGroup>

          <FieldGroup title="Edge fade">
            <ToggleField label="Edge fade" checked={s.edgeFade} onChange={set("edgeFade")} />
            <SliderField label="Fade size" value={s.fadeSize} min={0} max={1} step={0.05} onChange={set("fadeSize")} />
            <ColorField label="Fade color" value={s.fadeColor} onChange={set("fadeColor")} />
          </FieldGroup>

          <FieldGroup title="Headline">
            <TextAreaField label="Title" value={s.title} onChange={setText("title")} />
            <TextAreaField label="Subtitle" value={s.subtitle} onChange={setText("subtitle")} />
            <SelectField label="Font family" value={s.font} groups={fontGroups} onChange={set("font")} />
            <SliderField label="Font size" value={s.fontSizePx} min={20} max={120} unit="px" onChange={set("fontSizePx")} />
            <ColorField label="Text color" value={s.color} onChange={set("color")} />
          </FieldGroup>

          <FieldGroup title="Modal">
            <ToggleField label="Open on click" checked={s.openOnClick} onChange={set("openOnClick")} />
            <SliderField label="Open size" value={s.openSize} min={0.4} max={1} step={0.01} onChange={set("openSize")} />
            <SliderField label="Open duration" value={s.openDuration} min={0.2} max={2} step={0.05} unit="s" onChange={set("openDuration")} />
            <ColorField label="Backdrop color" value={s.backdropColor} onChange={set("backdropColor")} />
            <SliderField label="Backdrop opacity" value={s.backdropOpacity} min={0} max={1} step={0.05} onChange={set("backdropOpacity")} />
          </FieldGroup>

          <FieldGroup title="Background">
            <ColorField label="Background" value={s.background} onChange={set("background")} />
          </FieldGroup>
        </>
      }
    />
  );
}

const properties: PropertyRow[] = [
  { name: "images", type: "readonly (string | { src; alt? })[]", def: "Required", description: "Card images, repeated across the plane." },
  { name: "cardSize", type: "number", def: "180", description: "Card width in px at full size; scales with the container." },
  { name: "cardAspect", type: '"portrait" | "square" | "landscape"', def: '"portrait"', description: "Card shape; images are cropped to fit." },
  { name: "cardRadius", type: "number", def: "12", description: "Corner radius in px; stays the same on screen when a card opens." },
  { name: "cardShadow", type: "boolean", def: "true", description: "Soft shadow under each card." },
  { name: "columnGap", type: "number", def: "18", description: "Gap between columns, px at the same scale as cardSize." },
  { name: "rowGap", type: "number", def: "18", description: "Gap between cards in a column, px at the same scale as cardSize." },
  { name: "tilt", type: "number", def: "38", description: "How far the plane leans back, degrees." },
  { name: "turn", type: "number", def: "-24", description: "Plane rotation in the frame, degrees." },
  { name: "zoom", type: "number", def: "1", description: "Plane zoom. The plane grows with it so it always covers the frame." },
  { name: "perspective", type: "number", def: "1800", description: "CSS perspective, px at the same scale as cardSize." },
  { name: "speed", type: "number", def: "28", description: "Drift in px per second (scaled with the container). 0 holds still." },
  { name: "direction", type: '"alternate" | "up" | "down"', def: '"alternate"', description: "Alternate swaps direction column by column; up / down move all together." },
  { name: "scrollBoost", type: "number", def: "50", description: "How hard page scroll pushes the columns while on screen; 0 is off." },
  { name: "hoverSlowdown", type: "number", def: "1", description: "How much a hovered column slows, 0–1 (1 holds it)." },
  { name: "edgeFade", type: "boolean", def: "true", description: "Fade the plane's edges into a color." },
  { name: "fadeColor", type: "string", def: "background, or white", description: "Color the edges fade into." },
  { name: "fadeSize", type: "number", def: "0.35", description: "How far in from the edges the fade reaches, 0–1." },
  { name: "title", type: "string", def: '"Every reference,\\nkept in the Vault."', description: "Headline over the plane; line breaks are kept. Empty hides it." },
  { name: "subtitle", type: "string", def: '""', description: "Line under the headline." },
  { name: "showText", type: "boolean", def: "true", description: "Show or hide the headline." },
  { name: "fontFamily", type: "string", def: "inherit", description: "Heading font stack. Load the font in your project." },
  { name: "fontSize", type: "string", def: '"clamp(1.75rem, 4.4cqw, 3.5rem)"', description: "Heading size. Container units (cqw) scale with the component." },
  { name: "color", type: "string", def: '"#29282D"', description: "Headline color." },
  { name: "openOnClick", type: "boolean", def: "true", description: "Click a card (or Enter) to open it as a modal." },
  { name: "openSize", type: "number", def: "0.82", description: "Height of the opened card as a fraction of the container height (also kept within 86% of the width)." },
  { name: "openDuration", type: "number", def: "0.7", description: "Roughly how long opening and closing take, in seconds." },
  { name: "backdropColor", type: "string", def: '"#FFFFFF"', description: "Color of the layer behind an opened card." },
  { name: "backdropOpacity", type: "number", def: "0.85", description: "Backdrop opacity, 0–1. Clicking it closes the card." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Height in px or any CSS length, such as 100svh." },
  { name: "paused", type: "boolean", def: "false", description: "Stop the drift (scroll still pushes). Reduced motion always stops it." },
  { name: "onOpenChange", type: "(index: number | null) => void", def: "—", description: "Called with the opened card's index, or null when it closes." },
  { name: "ref", type: "Ref<ColumnsGalleryHandle>", def: "—", description: "open(index) and close() control the modal." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
