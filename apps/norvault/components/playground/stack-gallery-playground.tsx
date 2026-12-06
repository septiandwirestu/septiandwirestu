"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, ToggleField } from "@/components/playground/fields";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { sampleItems } from "@/lib/sample-images";
import {
  StackGallery,
  type StackGalleryAspect,
  type StackGalleryHandle,
  type StackGalleryProps,
} from "@/registry/norvault/stack-gallery/stack-gallery";

type Settings = Required<
  Pick<
    StackGalleryProps,
    | "visible" | "cardSize" | "cardRadius" | "frame" | "cardShadow" | "spread" | "stackOffset" | "hoverSpread"
    | "throwDirection" | "throwThreshold" | "duration" | "autoplay" | "seed" | "showCaption" | "color" | "background"
  >
> & { cardAspect: StackGalleryAspect };

const defaults: Settings = {
  visible: 6,
  cardSize: 300,
  cardAspect: "portrait",
  cardRadius: 6,
  frame: 8,
  cardShadow: true,
  spread: 8,
  stackOffset: 4,
  hoverSpread: 1.8,
  throwDirection: "alternate",
  throwThreshold: 0.35,
  duration: 0.55,
  autoplay: 0,
  seed: 7,
  showCaption: false,
  color: "#29282D",
  background: "inherit",
};

function usageCode(s: Settings) {
  const lines = Object.entries(s).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { StackGallery } from "@/components/stack-gallery";

// Replace with images from your project.
const images = [
  { src: "/images/01.webp", alt: "Product shot" },
  { src: "/images/02.webp", alt: "Campaign" },
  { src: "/images/03.webp", alt: "Editorial" },
];

export function Showcase() {
  return (
    <StackGallery
      images={images}
${lines.join("\n")}
      height={560}
    />
  );
}`;
}

const installPrompt = (s: Settings, url: string) => `Install the existing NoR Vault component "Stack Gallery" (ID: "stack-gallery") using:

npx shadcn@latest add ${url}

Keep its renderer: a loose pile of framed photos with seeded tilts, each card easing on critically damped springs (x, y, rotation, scale) to the pose of its place in the pile; the top card can be dragged and thrown (distance or flick velocity), clicked, or sent with Space/→, flies off and slides back in at the bottom (it keeps the top z-index until clear of the pile, so the reorder never shows); ← brings the bottom card back on top; hovering fans the pile out; cards deal in on load; optional autoplay and caption.

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;

export function StackGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<StackGalleryHandle>(null);
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);
  const images = useMemo(() => sampleItems.map(({ src, label }) => ({ src, alt: label })), []);

  return (
    <PlaygroundLayout
      title="Stack Gallery"
      fileName="stack-gallery.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      prompt={prompt}
      properties={properties}
      textToggle={false}
      renderPreview={({ height }) => <StackGallery ref={gallery} images={images} height={height} {...live} />}
      onReplay={() => gallery.current?.replay()}
      onReset={() => {
        setS(defaults);
        gallery.current?.replay();
      }}
      controls={
        <>
          <FieldGroup title="Motion">
            <SelectField
              label="Throw direction"
              value={s.throwDirection}
              options={[
                { value: "alternate", label: "Alternate" },
                { value: "right", label: "Right" },
                { value: "left", label: "Left" },
              ]}
              onChange={set("throwDirection")}
            />
            <SliderField label="Throw threshold" value={s.throwThreshold} min={0.1} max={0.9} step={0.05} onChange={set("throwThreshold")} />
            <SliderField label="Settle duration" value={s.duration} min={0.15} max={1.5} step={0.05} unit="s" onChange={set("duration")} />
            <SliderField label="Autoplay" value={s.autoplay} min={0} max={8} step={0.5} unit="s" onChange={set("autoplay")} />
            <SliderField label="Hover spread" value={s.hoverSpread} min={1} max={4} step={0.1} unit="×" onChange={set("hoverSpread")} />
          </FieldGroup>

          <FieldGroup title="Pile">
            <SliderField label="Visible cards" value={s.visible} min={1} max={12} onChange={set("visible")} />
            <SliderField label="Tilt" value={s.spread} min={0} max={30} step={0.5} unit="°" onChange={set("spread")} />
            <SliderField label="Stack offset" value={s.stackOffset} min={0} max={24} step={0.5} unit="px" onChange={set("stackOffset")} />
            <SliderField label="Seed" value={s.seed} min={1} max={99} onChange={set("seed")} />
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
            <SliderField label="Card radius" value={s.cardRadius} min={0} max={32} unit="px" onChange={set("cardRadius")} />
            <SliderField label="Photo frame" value={s.frame} min={0} max={24} unit="px" onChange={set("frame")} />
            <ToggleField label="Card shadow" checked={s.cardShadow} onChange={set("cardShadow")} />
            <ToggleField label="Caption" checked={s.showCaption} onChange={set("showCaption")} />
            <ColorField label="Caption color" value={s.color} onChange={set("color")} />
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
  { name: "images", type: "readonly (string | { src; alt? })[]", def: "Required", description: "Photos in the pile, top first." },
  { name: "visible", type: "number", def: "6", description: "Cards drawn in the pile; the rest wait underneath." },
  { name: "cardSize", type: "number", def: "300", description: "Card width in px at full size; scales down to fit the container." },
  { name: "cardAspect", type: '"portrait" | "square" | "landscape"', def: '"portrait"', description: "Card shape; photos are cropped to fit." },
  { name: "cardRadius", type: "number", def: "6", description: "Corner radius of the photo in px." },
  { name: "frame", type: "number", def: "8", description: "White photo border in px; 0 for none." },
  { name: "cardShadow", type: "boolean", def: "true", description: "Soft shadow under each card." },
  { name: "spread", type: "number", def: "8", description: "Max random tilt of each card, degrees. The top card tilts less." },
  { name: "stackOffset", type: "number", def: "4", description: "px each card sits below the one above it." },
  { name: "hoverSpread", type: "number", def: "1.8", description: "How much hovering fans the pile out (1 = no change)." },
  { name: "throwDirection", type: '"alternate" | "left" | "right"', def: '"alternate"', description: "Direction of clicks, keys and autoplay. A drag throws the way it moves." },
  { name: "throwThreshold", type: "number", def: "0.35", description: "Share of a card width a drag must travel to throw (a quick flick also throws)." },
  { name: "duration", type: "number", def: "0.55", description: "Roughly how long a card takes to settle, in seconds." },
  { name: "autoplay", type: "number", def: "0", description: "Seconds between automatic throws; 0 is off. Pauses while hovered." },
  { name: "seed", type: "number", def: "7", description: "Random seed for the pile's tilts and nudges." },
  { name: "showCaption", type: "boolean", def: "false", description: "Show the top card's alt text under the pile." },
  { name: "color", type: "string", def: '"#29282D"', description: "Caption color." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "600", description: "Height in px or any CSS length." },
  { name: "onChange", type: "(topIndex: number) => void", def: "—", description: "Called when the top card changes." },
  { name: "ref", type: "Ref<StackGalleryHandle>", def: "—", description: "next() throws the top card, prev() brings the bottom one back, replay() deals again." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
