"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, ToggleField } from "@/components/playground/fields";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { sampleItems } from "@/lib/sample-images";
import {
  SpindleGallery,
  type SpindleGalleryAspect,
  type SpindleGalleryHandle,
  type SpindleGalleryProps,
} from "@/registry/norvault/spindle-gallery/spindle-gallery";

/* ------------------------------------------------------------- settings -- */

type Settings = {
  speed: number;
  direction: "clockwise" | "counterclockwise";
  draggable: boolean;
  hoverLift: number;
  hoverTurn: number;
  hoverSlowdown: number;
  entryDuration: number;
  paused: boolean;
  count: number;
  cardSize: number;
  cardAspect: SpindleGalleryAspect;
  cardRadius: number;
  gap: number;
  tilt: number;
  perspective: number;
  shading: number;
  cardBorder: boolean;
  borderColor: string;
  openSize: number;
  openDuration: number;
  backdropColor: string;
  backdropOpacity: number;
  background: string;
};

const defaults: Settings = {
  speed: 10,
  direction: "clockwise",
  draggable: true,
  hoverLift: 16,
  hoverTurn: 0.35,
  hoverSlowdown: 1,
  entryDuration: 1.2,
  paused: false,
  count: 12,
  cardSize: 280,
  cardAspect: "portrait",
  cardRadius: 16,
  gap: 48,
  tilt: -16,
  perspective: 1400,
  shading: 0.35,
  cardBorder: true,
  borderColor: "#FFFFFFD9",
  openSize: 0.82,
  openDuration: 0.7,
  backdropColor: "#FFFFFF",
  backdropOpacity: 0.85,
  background: "inherit",
};

const componentProps = (s: Settings): Omit<SpindleGalleryProps, "images"> => ({ ...s });

/* ------------------------------------------------------------- snippets -- */

function usageCode(s: Settings) {
  const lines = Object.entries(componentProps(s)).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { SpindleGallery } from "@/components/spindle-gallery";

// Replace with images from your project.
const images = [
  { src: "/images/01.webp", alt: "Product shot" },
  { src: "/images/02.webp", alt: "Campaign" },
  "/images/03.webp",
];

export function Showcase() {
  return (
    <SpindleGallery
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

function installPrompt(s: Settings, registryUrl: string) {
  return `Install the existing NoR Vault component "Spindle Gallery" (ID: "spindle-gallery") using:

npx shadcn@latest add ${registryUrl}

Keep its CSS 3D renderer: upright image cards fanned around one vertical axis like a rolodex, a slow auto-rotation with drag-to-spin and inertia, shading for cards turned away, a fan-out entrance, hover that lifts the card and turns it towards the viewer, and click-to-open where the same card flies out of the ring into a centred modal (one critically damped spring for open and close) with a close button, Escape and backdrop click to close, and focus moved into and back out of the modal. Front and back faces, so no card is mirrored. Reduced motion stops the rotation.

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;
}

/* ---------------------------------------------------------- playground ---- */

export function SpindleGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<SpindleGalleryHandle>(null);

  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));

  const props = useMemo(() => componentProps(live), [live]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);

  return (
    <PlaygroundLayout
      title="Spindle Gallery"
      fileName="spindle-gallery.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      prompt={prompt}
      properties={properties}
      textToggle={false}
      renderPreview={({ height }) => (
        <SpindleGallery
          ref={gallery}
          images={sampleItems.map(({ src, label }) => ({ src, alt: label }))}
          height={height}
          {...props}
        />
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
            <SliderField label="Rotation speed" value={s.speed} min={0} max={60} step={0.5} unit="°/s" onChange={set("speed")} />
            <SelectField
              label="Direction"
              value={s.direction}
              options={[
                { value: "clockwise", label: "Clockwise" },
                { value: "counterclockwise", label: "Counterclockwise" },
              ]}
              onChange={set("direction")}
            />
            <ToggleField label="Drag to spin" checked={s.draggable} onChange={set("draggable")} />
            <SliderField label="Hover lift" value={s.hoverLift} min={0} max={60} unit="px" onChange={set("hoverLift")} />
            <SliderField label="Hover turn" value={s.hoverTurn} min={0} max={1} step={0.05} onChange={set("hoverTurn")} />
            <SliderField label="Hover slowdown" value={s.hoverSlowdown} min={0} max={1} step={0.05} onChange={set("hoverSlowdown")} />
            <SliderField label="Entry duration" value={s.entryDuration} min={0} max={4} step={0.1} unit="s" onChange={set("entryDuration")} />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Ring">
            <SliderField label="Card count" value={s.count} min={3} max={24} onChange={set("count")} />
            <SliderField label="Axis gap" value={s.gap} min={0} max={200} unit="px" onChange={set("gap")} />
            <SliderField label="Camera tilt" value={s.tilt} min={-40} max={40} unit="°" onChange={set("tilt")} />
            <SliderField label="Perspective" value={s.perspective} min={500} max={4000} step={50} unit="px" onChange={set("perspective")} />
            <SliderField label="Shading" value={s.shading} min={0} max={1} step={0.05} onChange={set("shading")} />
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

/* ----------------------------------------------------------- properties -- */

const properties: PropertyRow[] = [
  { name: "images", type: "readonly (string | { src; alt? })[]", def: "Required", description: "Card images. The list repeats when count is larger." },
  { name: "count", type: "number", def: "12", description: "Number of cards around the axis, evenly spaced." },
  { name: "cardSize", type: "number", def: "280", description: "Card width in px at full size. Scaled down with the container so cards stay within half its height and the ring spans about 75% of its width." },
  { name: "cardAspect", type: '"portrait" | "square" | "landscape"', def: '"portrait"', description: "Card shape; images are cropped to fit." },
  { name: "cardRadius", type: "number", def: "16", description: "Corner radius in px." },
  { name: "gap", type: "number", def: "48", description: "Distance from the axis to each card's inner edge, px at the same scale as cardSize." },
  { name: "tilt", type: "number", def: "-16", description: "Camera tilt in degrees. Negative looks down from above." },
  { name: "perspective", type: "number", def: "1400", description: "CSS perspective in px at the same scale as cardSize. Lower is more dramatic." },
  { name: "speed", type: "number", def: "10", description: "Auto-rotation in degrees per second. 0 holds still." },
  { name: "direction", type: '"clockwise" | "counterclockwise"', def: '"clockwise"', description: "Rotation direction." },
  { name: "draggable", type: "boolean", def: "true", description: "Drag or swipe sideways to spin the ring, with inertia. Vertical scrolling still works on touch." },
  { name: "hoverLift", type: "number", def: "16", description: "px the hovered card rises." },
  { name: "hoverTurn", type: "number", def: "0.35", description: "How far the hovered card turns towards the viewer, 0–1." },
  { name: "hoverSlowdown", type: "number", def: "1", description: "How much the ring slows while a card is hovered, 0–1 (1 stops it)." },
  { name: "shading", type: "number", def: "0.35", description: "Darkening of cards turned away from the viewer or at the back, 0–1." },
  { name: "cardBorder", type: "boolean", def: "true", description: "Thin border around each card." },
  { name: "borderColor", type: "string", def: '"rgb(255 255 255 / 0.85)"', description: "Border color (alpha supported)." },
  { name: "openSize", type: "number", def: "0.82", description: "Height of the opened card as a fraction of the container height (also kept within 88% of the width). The corner radius stays the same on screen." },
  { name: "openDuration", type: "number", def: "0.7", description: "Roughly how long opening and closing take, in seconds. One spring drives both, so they can interrupt each other." },
  { name: "backdropColor", type: "string", def: '"#FFFFFF"', description: "Color of the backdrop behind the opened card." },
  { name: "backdropOpacity", type: "number", def: "0.85", description: "Backdrop opacity, 0–1. Clicking the backdrop closes the card." },
  { name: "entryDuration", type: "number", def: "1.2", description: "Seconds for the cards to fan out from a closed stack. 0 skips it." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Height in px or any CSS length, such as 100svh." },
  { name: "paused", type: "boolean", def: "false", description: "Stop the auto-rotation. Reduced-motion preferences always do." },
  { name: "onOpenChange", type: "(index: number | null) => void", def: "—", description: "Called with the opened card's index, or null when it closes." },
  { name: "ref", type: "Ref<SpindleGalleryHandle>", def: "—", description: "replay() restarts the entrance; open(index) and close() control the modal." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
