"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, TextAreaField, ToggleField } from "@/components/playground/fields";
import { fontGroups, fontSizeCss, useFontLoader } from "@/components/playground/font-options";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { fonts, fontStack, googleFontsHref } from "@/lib/google-fonts";
import { sampleItems } from "@/lib/sample-images";
import {
  TunnelGallery,
  type TunnelGalleryAspect,
  type TunnelGalleryHandle,
  type TunnelGalleryProps,
  type TunnelGalleryWall,
} from "@/registry/norvault/tunnel-gallery/tunnel-gallery";

type Settings = {
  left: boolean;
  right: boolean;
  top: boolean;
  bottom: boolean;
  segments: number;
  gap: number;
  tunnelWidth: number;
  tunnelHeight: number;
  perspective: number;
  fog: number;
  speed: number;
  direction: "forward" | "backward";
  scrollBoost: number;
  hoverLift: number;
  hoverSlowdown: number;
  paused: boolean;
  cardSize: number;
  cardAspect: TunnelGalleryAspect;
  cardRadius: number;
  cardShadow: boolean;
  title: string;
  font: string;
  fontSizePx: number;
  color: string;
  openSize: number;
  openDuration: number;
  backdropColor: string;
  backdropOpacity: number;
  background: string;
};

const defaults: Settings = {
  left: true,
  right: true,
  top: true,
  bottom: true,
  segments: 8,
  gap: 320,
  tunnelWidth: 0.82,
  tunnelHeight: 0.8,
  perspective: 520,
  fog: 0.45,
  speed: 90,
  direction: "forward",
  scrollBoost: 50,
  hoverLift: 24,
  hoverSlowdown: 1,
  paused: false,
  cardSize: 260,
  cardAspect: "landscape",
  cardRadius: 10,
  cardShadow: true,
  title: "Step inside the Vault.",
  font: "Manrope",
  fontSizePx: 48,
  color: "#29282D",
  openSize: 0.8,
  openDuration: 0.7,
  backdropColor: "#FFFFFF",
  backdropOpacity: 0.85,
  background: "inherit",
};

function componentProps(s: Settings): Omit<TunnelGalleryProps, "images"> {
  const { left, right, top, bottom, font, fontSizePx, ...rest } = s;
  const walls = (["left", "right", "top", "bottom"] as TunnelGalleryWall[]).filter((w) => ({ left, right, top, bottom })[w]);
  return { ...rest, walls, fontFamily: fontStack(fonts.find((f) => f.family === font)!), fontSize: fontSizeCss(fontSizePx) };
}

function usageCode(s: Settings) {
  const lines = Object.entries(componentProps(s)).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { TunnelGallery } from "@/components/tunnel-gallery";

// Replace with images from your project.
const images = [
  { src: "/images/01.webp", alt: "Product shot" },
  { src: "/images/02.webp", alt: "Campaign" },
  "/images/03.webp",
];

export function Showcase() {
  return (
    <TunnelGallery
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

const installPrompt = (s: Settings, url: string) => `Install the existing NoR Vault component "Tunnel Gallery" (ID: "tunnel-gallery") using:

npx shadcn@latest add ${url}

Keep its CSS 3D renderer: the camera glides forward through a tunnel whose walls, ceiling and floor are lined with images in endlessly looping segments (fading in from the far end and out past the camera), page scroll adds speed, hover lifts a card off its wall and stops travel, and click flies the card to the centre as a modal on one critically damped spring with a close button, Escape, backdrop click and focus handling. Optional headline at the far end. Reduced motion stops travel.

Load the heading font from Google Fonts: ${googleFontsHref(fonts.find((f) => f.family === s.font)!)}

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;

export function TunnelGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<TunnelGalleryHandle>(null);
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  useFontLoader(s.font);
  const props = useMemo(() => componentProps(live), [live]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const images = useMemo(() => sampleItems.map(({ src, label }) => ({ src, alt: label })), []);

  return (
    <PlaygroundLayout
      title="Tunnel Gallery"
      fileName="tunnel-gallery.tsx"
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
        <TunnelGallery ref={gallery} images={images} height={height} showText={showText} {...props} />
      )}
      onReplay={() => {
        gallery.current?.close();
        gallery.current?.replay();
      }}
      onReset={() => {
        setS(defaults);
        gallery.current?.close();
        gallery.current?.replay();
      }}
      controls={
        <>
          <FieldGroup title="Motion">
            <SliderField label="Speed" value={s.speed} min={0} max={600} step={5} unit="px/s" onChange={set("speed")} />
            <SelectField
              label="Direction"
              value={s.direction}
              options={[
                { value: "forward", label: "Forward" },
                { value: "backward", label: "Backward" },
              ]}
              onChange={set("direction")}
            />
            <SliderField label="Scroll boost" value={s.scrollBoost} min={0} max={150} onChange={set("scrollBoost")} />
            <SliderField label="Hover lift" value={s.hoverLift} min={0} max={100} unit="px" onChange={set("hoverLift")} />
            <SliderField label="Hover slowdown" value={s.hoverSlowdown} min={0} max={1} step={0.05} onChange={set("hoverSlowdown")} />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Tunnel">
            <ToggleField label="Left wall" checked={s.left} onChange={set("left")} />
            <ToggleField label="Right wall" checked={s.right} onChange={set("right")} />
            <ToggleField label="Ceiling" checked={s.top} onChange={set("top")} />
            <ToggleField label="Floor" checked={s.bottom} onChange={set("bottom")} />
            <SliderField label="Segments" value={s.segments} min={3} max={20} onChange={set("segments")} />
            <SliderField label="Segment gap" value={s.gap} min={120} max={800} step={10} unit="px" onChange={set("gap")} />
            <SliderField label="Tunnel width" value={s.tunnelWidth} min={0.3} max={1.5} step={0.01} onChange={set("tunnelWidth")} />
            <SliderField label="Tunnel height" value={s.tunnelHeight} min={0.3} max={1.5} step={0.01} onChange={set("tunnelHeight")} />
            <SliderField label="Perspective" value={s.perspective} min={250} max={1600} step={10} unit="px" onChange={set("perspective")} />
            <SliderField label="Fog" value={s.fog} min={0.05} max={0.9} step={0.01} onChange={set("fog")} />
          </FieldGroup>

          <FieldGroup title="Cards">
            <SliderField label="Card size" value={s.cardSize} min={100} max={500} unit="px" onChange={set("cardSize")} />
            <SelectField
              label="Aspect ratio"
              value={s.cardAspect}
              options={[
                { value: "landscape", label: "Landscape 4:3" },
                { value: "square", label: "Square 1:1" },
                { value: "portrait", label: "Portrait 3:4" },
              ]}
              onChange={set("cardAspect")}
            />
            <SliderField label="Card radius" value={s.cardRadius} min={0} max={40} unit="px" onChange={set("cardRadius")} />
            <ToggleField label="Card shadow" checked={s.cardShadow} onChange={set("cardShadow")} />
          </FieldGroup>

          <FieldGroup title="Headline">
            <TextAreaField label="Title" value={s.title} onChange={(v) => setS((prev) => ({ ...prev, title: v }))} />
            <SelectField label="Font family" value={s.font} groups={fontGroups} onChange={set("font")} />
            <SliderField label="Font size" value={s.fontSizePx} min={20} max={120} unit="px" onChange={set("fontSizePx")} />
            <ColorField label="Text color" value={s.color} onChange={set("color")} />
          </FieldGroup>

          <FieldGroup title="Modal">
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
  { name: "images", type: "readonly (string | { src; alt? })[]", def: "Required", description: "Card images. Repeats when there are more slots than images." },
  { name: "walls", type: '("left" | "right" | "top" | "bottom")[]', def: "all four", description: "Which surfaces carry images." },
  { name: "segments", type: "number", def: "8", description: "Image segments along the tunnel; each has one card per wall." },
  { name: "gap", type: "number", def: "320", description: "Distance between segments, px at the same scale as cardSize." },
  { name: "tunnelWidth", type: "number", def: "0.82", description: "Tunnel width as a fraction of the container width." },
  { name: "tunnelHeight", type: "number", def: "0.8", description: "Tunnel height as a fraction of the container height." },
  { name: "perspective", type: "number", def: "520", description: "CSS perspective at the same scale as cardSize. Lower is a wider lens." },
  { name: "fog", type: "number", def: "0.45", description: "Share of the tunnel over which far cards fade in, 0–1." },
  { name: "cardSize", type: "number", def: "260", description: "Card width in px at full size (it runs along the tunnel on the walls). Scales with the container." },
  { name: "cardAspect", type: '"landscape" | "square" | "portrait"', def: '"landscape"', description: "Card shape; images are cropped to fit." },
  { name: "cardRadius", type: "number", def: "10", description: "Corner radius in px; stays the same on screen when a card opens." },
  { name: "cardShadow", type: "boolean", def: "true", description: "Soft shadow under each card." },
  { name: "speed", type: "number", def: "90", description: "Travel speed in px per second (scaled with the container). 0 holds still." },
  { name: "direction", type: '"forward" | "backward"', def: '"forward"', description: "Travel direction." },
  { name: "scrollBoost", type: "number", def: "50", description: "Extra speed from page scroll while the tunnel is on screen; decays after." },
  { name: "hoverLift", type: "number", def: "24", description: "px the hovered card lifts off its wall." },
  { name: "hoverSlowdown", type: "number", def: "1", description: "How much travel slows while a card is hovered, 0–1 (1 stops it)." },
  { name: "title", type: "string", def: '"Step inside the Vault."', description: "Headline at the far end. Empty hides it." },
  { name: "showText", type: "boolean", def: "true", description: "Show or hide the headline." },
  { name: "fontFamily", type: "string", def: "inherit", description: "Heading font stack. Load the font in your project." },
  { name: "fontSize", type: "string", def: '"clamp(1.75rem, 4cqw, 3rem)"', description: "Heading size. Container units (cqw) scale with the component." },
  { name: "color", type: "string", def: '"#29282D"', description: "Headline color." },
  { name: "openSize", type: "number", def: "0.8", description: "Height of the opened card as a fraction of the container height (also kept within 86% of the width)." },
  { name: "openDuration", type: "number", def: "0.7", description: "Roughly how long opening and closing take, in seconds." },
  { name: "backdropColor", type: "string", def: '"#FFFFFF"', description: "Color of the layer behind an opened card." },
  { name: "backdropOpacity", type: "number", def: "0.85", description: "Backdrop opacity, 0–1. Clicking it closes the card." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Height in px or any CSS length, such as 100svh." },
  { name: "paused", type: "boolean", def: "false", description: "Stop travel. Reduced-motion preferences always do." },
  { name: "onOpenChange", type: "(index: number | null) => void", def: "—", description: "Called with the opened card's index, or null when it closes." },
  { name: "ref", type: "Ref<TunnelGalleryHandle>", def: "—", description: "replay() restarts from the start; open(index) and close() control the modal." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
