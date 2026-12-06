"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, ToggleField } from "@/components/playground/fields";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { sampleItems } from "@/lib/sample-images";
import {
  CoverflowGallery,
  type CoverflowGalleryAspect,
  type CoverflowGalleryHandle,
  type CoverflowGalleryProps,
} from "@/registry/norvault/coverflow-gallery/coverflow-gallery";

type Settings = Required<
  Pick<
    CoverflowGalleryProps,
    | "loop" | "autoplay" | "duration" | "draggable" | "angle" | "centerGap" | "spacing" | "depth" | "visible"
    | "perspective" | "shading" | "cardSize" | "cardRadius" | "reflection" | "showCaption" | "openOnClick"
    | "openSize" | "backdropColor" | "backdropOpacity" | "color" | "background"
  >
> & { cardAspect: CoverflowGalleryAspect };

const defaults: Settings = {
  loop: true,
  autoplay: 0,
  duration: 0.5,
  draggable: true,
  angle: 55,
  centerGap: 0.62,
  spacing: 0.16,
  depth: 220,
  visible: 4,
  perspective: 1200,
  shading: 0.35,
  cardSize: 280,
  cardAspect: "portrait",
  cardRadius: 14,
  reflection: false,
  showCaption: true,
  openOnClick: true,
  openSize: 0.82,
  backdropColor: "#FFFFFF",
  backdropOpacity: 0.85,
  color: "#29282D",
  background: "inherit",
};

function usageCode(s: Settings) {
  const lines = Object.entries(s).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { CoverflowGallery } from "@/components/coverflow-gallery";

// Replace with images from your project. alt is shown as the caption.
const images = [
  { src: "/images/01.webp", alt: "Product shot" },
  { src: "/images/02.webp", alt: "Campaign" },
  { src: "/images/03.webp", alt: "Editorial" },
];

export function Showcase() {
  return (
    <CoverflowGallery
      images={images}
${lines.join("\n")}
      height={560}
    />
  );
}`;
}

const installPrompt = (s: Settings, url: string) => `Install the existing NoR Vault component "Coverflow Gallery" (ID: "coverflow-gallery") using:

npx shadcn@latest add ${url}

Keep its renderer: one row of flat cards under a single perspective, the centre card facing the viewer and the rest turned and stacked to each side, ordered by z-index from their distance to the centre; a float position on a critically damped spring moved by drag/swipe with momentum, horizontal trackpad wheel (vertical wheel keeps scrolling the page), arrow keys, clicks on side cards and optional autoplay; clicking the centre card opens it as a modal (close button, Escape, backdrop click, focus handling); caption from alt text; optional reflection and looping.

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;

export function CoverflowGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<CoverflowGalleryHandle>(null);
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const images = useMemo(() => sampleItems.map(({ src, label }) => ({ src, alt: label })), []);

  return (
    <PlaygroundLayout
      title="Coverflow Gallery"
      fileName="coverflow-gallery.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      prompt={prompt}
      properties={properties}
      textToggle={false}
      renderPreview={({ height }) => <CoverflowGallery ref={gallery} images={images} height={height} {...live} />}
      onReplay={() => {
        gallery.current?.close();
        gallery.current?.goTo(0);
      }}
      onReset={() => {
        setS(defaults);
        gallery.current?.close();
        gallery.current?.goTo(0);
      }}
      controls={
        <>
          <FieldGroup title="Motion">
            <SliderField label="Step duration" value={s.duration} min={0.15} max={1.5} step={0.05} unit="s" onChange={set("duration")} />
            <SliderField label="Autoplay" value={s.autoplay} min={0} max={8} step={0.5} unit="s" onChange={set("autoplay")} />
            <ToggleField label="Loop" checked={s.loop} onChange={set("loop")} />
            <ToggleField label="Drag to move" checked={s.draggable} onChange={set("draggable")} />
          </FieldGroup>

          <FieldGroup title="Row">
            <SliderField label="Side angle" value={s.angle} min={0} max={85} unit="°" onChange={set("angle")} />
            <SliderField label="Centre gap" value={s.centerGap} min={0.3} max={1.5} step={0.01} onChange={set("centerGap")} />
            <SliderField label="Side spacing" value={s.spacing} min={0.05} max={1} step={0.01} onChange={set("spacing")} />
            <SliderField label="Side depth" value={s.depth} min={0} max={600} step={5} unit="px" onChange={set("depth")} />
            <SliderField label="Visible per side" value={s.visible} min={1} max={9} onChange={set("visible")} />
            <SliderField label="Perspective" value={s.perspective} min={400} max={4000} step={50} unit="px" onChange={set("perspective")} />
            <SliderField label="Shading" value={s.shading} min={0} max={1} step={0.05} onChange={set("shading")} />
          </FieldGroup>

          <FieldGroup title="Cards">
            <SliderField label="Card size" value={s.cardSize} min={120} max={480} unit="px" onChange={set("cardSize")} />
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
            <ToggleField label="Reflection" checked={s.reflection} onChange={set("reflection")} />
            <ToggleField label="Caption" checked={s.showCaption} onChange={set("showCaption")} />
            <ColorField label="Caption color" value={s.color} onChange={set("color")} />
          </FieldGroup>

          <FieldGroup title="Modal">
            <ToggleField label="Open on click" checked={s.openOnClick} onChange={set("openOnClick")} />
            <SliderField label="Open size" value={s.openSize} min={0.4} max={1} step={0.01} onChange={set("openSize")} />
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
  { name: "images", type: "readonly (string | { src; alt? })[]", def: "Required", description: "Card images. alt becomes the caption." },
  { name: "startIndex", type: "number", def: "0", description: "Index shown at the centre first." },
  { name: "loop", type: "boolean", def: "true", description: "Wrap around the ends (clicks and steps take the short way round)." },
  { name: "autoplay", type: "number", def: "0", description: "Seconds between automatic steps; 0 is off. Pauses while hovered, dragged or open." },
  { name: "duration", type: "number", def: "0.5", description: "Roughly how long one step takes, in seconds." },
  { name: "draggable", type: "boolean", def: "true", description: "Drag or swipe to move, with momentum. Horizontal trackpad scrolling and arrow keys always work." },
  { name: "angle", type: "number", def: "55", description: "Degrees the side cards turn away." },
  { name: "centerGap", type: "number", def: "0.62", description: "Space between the centre card and the first side card, in card widths." },
  { name: "spacing", type: "number", def: "0.16", description: "Space between stacked side cards, in card widths." },
  { name: "depth", type: "number", def: "220", description: "How far side cards sit behind the centre card, px at full size." },
  { name: "visible", type: "number", def: "4", description: "Side cards shown on each side." },
  { name: "perspective", type: "number", def: "1200", description: "CSS perspective, px at full size." },
  { name: "shading", type: "number", def: "0.35", description: "Darkening of the side cards, 0–1." },
  { name: "cardSize", type: "number", def: "280", description: "Card width in px at full size; scaled to at most about 30% of the container width and 60% of its height." },
  { name: "cardAspect", type: '"portrait" | "square" | "landscape"', def: '"portrait"', description: "Card shape; images are cropped to fit." },
  { name: "cardRadius", type: "number", def: "14", description: "Corner radius in px; stays the same on screen when a card opens." },
  { name: "reflection", type: "boolean", def: "false", description: "Mirror each card on the floor below it." },
  { name: "showCaption", type: "boolean", def: "true", description: "Show the centre card's alt text under the row." },
  { name: "openOnClick", type: "boolean", def: "true", description: "Clicking the centre card (or Enter) opens it as a modal." },
  { name: "openSize", type: "number", def: "0.82", description: "Height of the opened card as a fraction of the container height (also kept within 88% of the width)." },
  { name: "backdropColor", type: "string", def: '"#FFFFFF"', description: "Color of the layer behind an opened card." },
  { name: "backdropOpacity", type: "number", def: "0.85", description: "Backdrop opacity, 0–1. Clicking it closes the card." },
  { name: "color", type: "string", def: '"#29282D"', description: "Caption color." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Height in px or any CSS length." },
  { name: "onIndexChange", type: "(index: number) => void", def: "—", description: "Called when the centre card changes." },
  { name: "ref", type: "Ref<CoverflowGalleryHandle>", def: "—", description: "next(), prev(), goTo(index), open() and close()." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
