"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, ToggleField } from "@/components/playground/fields";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { sampleItems } from "@/lib/sample-images";
import {
  HelixGallery,
  type HelixGalleryAspect,
  type HelixGalleryHandle,
  type HelixGalleryProps,
} from "@/registry/norvault/helix-gallery/helix-gallery";

type Settings = Required<
  Pick<
    HelixGalleryProps,
    | "speed" | "direction" | "scrollDriven" | "scrollStrength" | "draggable" | "hoverPop" | "hoverSlowdown"
    | "entryDuration" | "paused" | "count" | "radius" | "step" | "rise" | "tilt" | "perspective" | "shading"
    | "edgeFade" | "cardSize" | "cardRadius" | "cardBorder" | "borderColor" | "openSize" | "openDuration"
    | "backdropColor" | "backdropOpacity" | "background"
  >
> & { cardAspect: HelixGalleryAspect };

const defaults: Settings = {
  speed: 0.6,
  direction: "up",
  scrollDriven: true,
  scrollStrength: 1,
  draggable: true,
  hoverPop: 30,
  hoverSlowdown: 1,
  entryDuration: 1.4,
  paused: false,
  count: 28,
  radius: 300,
  step: 28,
  rise: 20,
  tilt: -10,
  perspective: 1400,
  shading: 0.5,
  edgeFade: 0.15,
  cardSize: 130,
  cardAspect: "portrait",
  cardRadius: 12,
  cardBorder: true,
  borderColor: "#FFFFFFD9",
  openSize: 0.82,
  openDuration: 0.7,
  backdropColor: "#FFFFFF",
  backdropOpacity: 0.85,
  background: "inherit",
};

function usageCode(s: Settings) {
  const lines = Object.entries(s).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { HelixGallery } from "@/components/helix-gallery";

// Replace with images from your project.
const images = [
  { src: "/images/01.webp", alt: "Product shot" },
  { src: "/images/02.webp", alt: "Campaign" },
  "/images/03.webp",
];

export function Showcase() {
  return (
    <HelixGallery
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

const installPrompt = (s: Settings, url: string) => `Install the existing NoR Vault component "Helix Gallery" (ID: "helix-gallery") using:

npx shadcn@latest add ${url}

Keep its CSS 3D renderer: image cards wound up a spiral that turns like a screw so cards travel along it endlessly (wrapping invisibly through faded ends), driven by auto-motion, page scroll while on screen, and drag with inertia; far-side shading; hover that pushes a card out of the spiral and stops it; and click-to-open where the same card flies into a centred modal on one critically damped spring, with a close button, Escape, backdrop click, and focus moved into and back out of the modal. Front and back faces, so no card is mirrored. Reduced motion stops the auto-motion.

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;

export function HelixGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<HelixGalleryHandle>(null);
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const images = useMemo(() => sampleItems.map(({ src, label }) => ({ src, alt: label })), []);

  return (
    <PlaygroundLayout
      title="Helix Gallery"
      fileName="helix-gallery.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      prompt={prompt}
      properties={properties}
      textToggle={false}
      renderPreview={({ height }) => <HelixGallery ref={gallery} images={images} height={height} {...live} />}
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
            <SliderField label="Speed" value={s.speed} min={0} max={4} step={0.05} unit="cards/s" onChange={set("speed")} />
            <SelectField
              label="Direction"
              value={s.direction}
              options={[
                { value: "up", label: "Up" },
                { value: "down", label: "Down" },
              ]}
              onChange={set("direction")}
            />
            <ToggleField label="Scroll drives spiral" checked={s.scrollDriven} onChange={set("scrollDriven")} />
            <SliderField label="Scroll strength" value={s.scrollStrength} min={0} max={4} step={0.1} onChange={set("scrollStrength")} />
            <ToggleField label="Drag to turn" checked={s.draggable} onChange={set("draggable")} />
            <SliderField label="Hover pop" value={s.hoverPop} min={0} max={120} unit="px" onChange={set("hoverPop")} />
            <SliderField label="Hover slowdown" value={s.hoverSlowdown} min={0} max={1} step={0.05} onChange={set("hoverSlowdown")} />
            <SliderField label="Entry duration" value={s.entryDuration} min={0} max={4} step={0.1} unit="s" onChange={set("entryDuration")} />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Spiral">
            <SliderField label="Card count" value={s.count} min={8} max={60} onChange={set("count")} />
            <SliderField label="Radius" value={s.radius} min={80} max={600} unit="px" onChange={set("radius")} />
            <SliderField label="Turn per card" value={s.step} min={6} max={60} unit="°" onChange={set("step")} />
            <SliderField label="Rise per card" value={s.rise} min={0} max={60} unit="px" onChange={set("rise")} />
            <SliderField label="Camera tilt" value={s.tilt} min={-40} max={40} unit="°" onChange={set("tilt")} />
            <SliderField label="Perspective" value={s.perspective} min={500} max={4000} step={50} unit="px" onChange={set("perspective")} />
            <SliderField label="Shading" value={s.shading} min={0} max={1} step={0.05} onChange={set("shading")} />
            <SliderField label="Edge fade" value={s.edgeFade} min={0} max={0.5} step={0.01} onChange={set("edgeFade")} />
          </FieldGroup>

          <FieldGroup title="Cards">
            <SliderField label="Card size" value={s.cardSize} min={60} max={320} unit="px" onChange={set("cardSize")} />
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
            <ToggleField label="Card border" checked={s.cardBorder} onChange={set("cardBorder")} />
            <ColorField label="Border color" value={s.borderColor} onChange={set("borderColor")} />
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
  { name: "images", type: "readonly (string | { src; alt? })[]", def: "Required", description: "Card images. The list repeats when count is larger." },
  { name: "count", type: "number", def: "28", description: "Cards on the spiral." },
  { name: "cardSize", type: "number", def: "130", description: "Card width in px at full size. Everything scales down so the spiral fits the container." },
  { name: "cardAspect", type: '"portrait" | "square" | "landscape"', def: '"portrait"', description: "Card shape; images are cropped to fit." },
  { name: "cardRadius", type: "number", def: "12", description: "Corner radius in px; stays the same on screen when a card opens." },
  { name: "radius", type: "number", def: "300", description: "Spiral radius, px at the same scale as cardSize." },
  { name: "step", type: "number", def: "28", description: "Degrees between neighbouring cards around the axis." },
  { name: "rise", type: "number", def: "20", description: "Height between neighbouring cards, px at the same scale as cardSize." },
  { name: "tilt", type: "number", def: "-10", description: "Camera tilt in degrees. Negative looks down from above." },
  { name: "perspective", type: "number", def: "1400", description: "CSS perspective, px at the same scale as cardSize. Lower is more dramatic." },
  { name: "speed", type: "number", def: "0.6", description: "Cards per second travelling along the spiral. 0 holds still." },
  { name: "direction", type: '"up" | "down"', def: '"up"', description: "Which way cards travel." },
  { name: "scrollDriven", type: "boolean", def: "true", description: "Page scroll moves the spiral while it is on screen." },
  { name: "scrollStrength", type: "number", def: "1", description: "How far one scroll step moves it." },
  { name: "draggable", type: "boolean", def: "true", description: "Drag or swipe sideways to turn the spiral, with inertia. A drag never opens a card." },
  { name: "hoverPop", type: "number", def: "30", description: "px the hovered card moves out of the spiral." },
  { name: "hoverSlowdown", type: "number", def: "1", description: "How much the spiral slows while a card is hovered, 0–1 (1 stops it)." },
  { name: "shading", type: "number", def: "0.5", description: "Darkening of cards on the far side, 0–1." },
  { name: "edgeFade", type: "number", def: "0.15", description: "Share of the spiral, at each end, over which cards fade in and out (0–0.5)." },
  { name: "cardBorder", type: "boolean", def: "true", description: "Thin border around each card." },
  { name: "borderColor", type: "string", def: '"rgb(255 255 255 / 0.85)"', description: "Border color (alpha supported)." },
  { name: "openSize", type: "number", def: "0.82", description: "Height of the opened card as a fraction of the container height (also kept within 88% of the width)." },
  { name: "openDuration", type: "number", def: "0.7", description: "Roughly how long opening and closing take, in seconds." },
  { name: "backdropColor", type: "string", def: '"#FFFFFF"', description: "Color of the layer behind an opened card." },
  { name: "backdropOpacity", type: "number", def: "0.85", description: "Backdrop opacity, 0–1. Clicking it closes the card." },
  { name: "entryDuration", type: "number", def: "1.4", description: "Seconds for the spiral to unwind into place. 0 skips it." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Height in px or any CSS length, such as 100svh." },
  { name: "paused", type: "boolean", def: "false", description: "Stop the auto-motion (scroll and drag still work). Reduced motion always does." },
  { name: "onOpenChange", type: "(index: number | null) => void", def: "—", description: "Called with the opened card's index, or null when it closes." },
  { name: "ref", type: "Ref<HelixGalleryHandle>", def: "—", description: "replay() restarts the entrance; open(index) and close() control the modal." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
