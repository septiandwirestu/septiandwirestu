"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, TextAreaField, ToggleField } from "@/components/playground/fields";
import { fontGroups, fontSizeCss, useFontLoader } from "@/components/playground/font-options";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { fonts, fontStack, googleFontsHref } from "@/lib/google-fonts";
import { sampleItems } from "@/lib/sample-images";
import {
  OrbitGallery,
  type OrbitGalleryAspect,
  type OrbitGalleryHandle,
  type OrbitGalleryProps,
} from "@/registry/norvault/orbit-gallery/orbit-gallery";

/* ------------------------------------------------------------- settings -- */

type Settings = {
  title: string;
  /** comma-separated */
  words: string;
  subtitle: string;
  wordInterval: number;
  scramble: boolean;
  scrambleDuration: number;
  font: string;
  fontSizePx: number;
  color: string;
  background: string;
  dotPattern: boolean;
  dotColor: string;
  dotGap: number;
  speed: number;
  direction: "clockwise" | "counterclockwise";
  hoverScale: number;
  hoverSlowdown: number;
  entryDuration: number;
  entryStagger: number;
  paused: boolean;
  ringWidth: number;
  ringHeight: number;
  ringOffset: number;
  ringOffsetX: number;
  ringRotation: number;
  backScale: number;
  backOpacity: number;
  depthBlur: number;
  count: number;
  cardSize: number;
  cardAspect: OrbitGalleryAspect;
  cardRadius: number;
  showLabels: boolean;
  cardShadow: boolean;
};

const defaults: Settings = {
  title: "Your next {word} is\nwaiting in the Vault.",
  words: "idea, image, story, campaign, poster",
  subtitle: "A quiet place for references worth keeping.",
  wordInterval: 2.6,
  scramble: true,
  scrambleDuration: 0.6,
  font: "Manrope",
  fontSizePx: 56,
  color: "#29282D",
  background: "inherit",
  dotPattern: false,
  dotColor: "#29282D2E",
  dotGap: 20,
  speed: 4,
  direction: "clockwise",
  hoverScale: 1.35,
  hoverSlowdown: 0.9,
  entryDuration: 1.2,
  entryStagger: 0.05,
  paused: false,
  ringWidth: 0.9,
  ringHeight: 0.7,
  ringOffset: 0.02,
  ringOffsetX: 0,
  ringRotation: 0,
  backScale: 0.45,
  backOpacity: 0.35,
  depthBlur: 1,
  count: 18,
  cardSize: 120,
  cardAspect: "mixed",
  cardRadius: 10,
  showLabels: false,
  cardShadow: true,
};

const splitWords = (w: string) =>
  w
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

function componentProps(s: Settings): Omit<OrbitGalleryProps, "images"> {
  const font = fonts.find((f) => f.family === s.font)!;
  const { font: _f, fontSizePx, words, ...rest } = s;
  return { ...rest, words: splitWords(words), fontFamily: fontStack(font), fontSize: fontSizeCss(fontSizePx) };
}

/* ------------------------------------------------------------- snippets -- */

function usageCode(s: Settings) {
  const lines = Object.entries(componentProps(s)).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { OrbitGallery } from "@/components/orbit-gallery";

// Replace with images from your project. Labels are optional.
const images = [
  { src: "/images/01.webp", label: "Product shot" },
  { src: "/images/02.webp", label: "Campaign" },
  "/images/03.webp",
];

export function Hero() {
  return (
    <OrbitGallery
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

function installPrompt(s: Settings, registryUrl: string) {
  const font = fonts.find((f) => f.family === s.font)!;
  return `Install the existing NoR Vault component "Orbit Gallery" (ID: "orbit-gallery") using:

npx shadcn@latest add ${registryUrl}

Keep its DOM renderer: image cards placed on an elliptical ring around the headline (front/bottom cards large and sharp, back/top cards smaller, faded and slightly blurred), a slow continuous orbit, depth stacking whose swaps crossfade through a ghost copy (no sudden reorders), per-frame hover hit-testing that slows the ring and enlarges the hovered card without any link, a staggered entrance, the "{word}" placeholder that cycles through words with a scramble-decode effect, the optional dot-grid background, and reduced-motion support.

Load the heading font from Google Fonts: ${googleFontsHref(font)}

Replace the demo image paths with project assets and integrate this configuration:

${usageCode(s)}`;
}

/* ---------------------------------------------------------- playground ---- */

export function OrbitGalleryPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const gallery = useRef<OrbitGalleryHandle>(null);

  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  const setText = (k: "title" | "words" | "subtitle") => (v: string) => setS((prev) => ({ ...prev, [k]: v }));

  useFontLoader(s.font);

  const props = useMemo(() => componentProps(live), [live]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);

  return (
    <PlaygroundLayout
      title="Orbit Gallery"
      fileName="orbit-gallery.tsx"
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
        <OrbitGallery ref={gallery} images={sampleItems} showText={showText} height={height} {...props} />
      )}
      onReplay={() => gallery.current?.replay()}
      onReset={() => {
        setS(defaults);
        gallery.current?.replay();
      }}
      controls={
        <>
          <FieldGroup title="Motion">
            <SliderField label="Orbit speed" value={s.speed} min={0} max={40} step={0.5} unit="°/s" onChange={set("speed")} />
            <SelectField
              label="Direction"
              value={s.direction}
              options={[
                { value: "clockwise", label: "Clockwise" },
                { value: "counterclockwise", label: "Counterclockwise" },
              ]}
              onChange={set("direction")}
            />
            <SliderField label="Hover scale" value={s.hoverScale} min={1} max={2} step={0.05} unit="×" onChange={set("hoverScale")} />
            <SliderField label="Hover slowdown" value={s.hoverSlowdown} min={0} max={1} step={0.05} onChange={set("hoverSlowdown")} />
            <SliderField label="Entry duration" value={s.entryDuration} min={0} max={4} step={0.1} unit="s" onChange={set("entryDuration")} />
            <SliderField label="Entry stagger" value={s.entryStagger} min={0} max={0.3} step={0.01} unit="s" onChange={set("entryStagger")} />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Ring">
            <SliderField label="Ring width" value={s.ringWidth} min={0.2} max={1.5} step={0.01} onChange={set("ringWidth")} />
            <SliderField label="Ring height" value={s.ringHeight} min={0.1} max={1.5} step={0.01} onChange={set("ringHeight")} />
            <SliderField label="Ring rotation" value={s.ringRotation} min={-90} max={90} unit="°" onChange={set("ringRotation")} />
            <SliderField label="Vertical offset" value={s.ringOffset} min={-0.5} max={0.5} step={0.01} onChange={set("ringOffset")} />
            <SliderField label="Horizontal offset" value={s.ringOffsetX} min={-0.5} max={0.5} step={0.01} onChange={set("ringOffsetX")} />
            <SliderField label="Back scale" value={s.backScale} min={0.1} max={1} step={0.05} onChange={set("backScale")} />
            <SliderField label="Back opacity" value={s.backOpacity} min={0} max={1} step={0.05} onChange={set("backOpacity")} />
            <SliderField label="Depth blur" value={s.depthBlur} min={0} max={6} step={0.1} unit="px" onChange={set("depthBlur")} />
          </FieldGroup>

          <FieldGroup title="Cards">
            <SliderField label="Card count" value={s.count} min={4} max={40} onChange={set("count")} />
            <SliderField label="Card size" value={s.cardSize} min={48} max={240} unit="px" onChange={set("cardSize")} />
            <SelectField
              label="Aspect ratio"
              value={s.cardAspect}
              options={[
                { value: "mixed", label: "Mixed" },
                { value: "natural", label: "Natural" },
                { value: "portrait", label: "Portrait 3:4" },
                { value: "square", label: "Square 1:1" },
                { value: "landscape", label: "Landscape 4:3" },
              ]}
              onChange={set("cardAspect")}
            />
            <SliderField label="Card radius" value={s.cardRadius} min={0} max={32} unit="px" onChange={set("cardRadius")} />
            <ToggleField label="Card shadow" checked={s.cardShadow} onChange={set("cardShadow")} />
            <ToggleField label="Labels" checked={s.showLabels} onChange={set("showLabels")} />
          </FieldGroup>

          <FieldGroup title="Headline">
            <TextAreaField label="Title ({word} cycles)" value={s.title} onChange={setText("title")} />
            <TextAreaField label="Words (comma-separated)" value={s.words} onChange={setText("words")} />
            <TextAreaField label="Subtitle" value={s.subtitle} onChange={setText("subtitle")} />
            <SliderField label="Word interval" value={s.wordInterval} min={0.8} max={8} step={0.1} unit="s" onChange={set("wordInterval")} />
            <ToggleField label="Scramble effect" checked={s.scramble} onChange={set("scramble")} />
            <SliderField label="Scramble duration" value={s.scrambleDuration} min={0.1} max={2} step={0.05} unit="s" onChange={set("scrambleDuration")} />
            <SelectField label="Font family" value={s.font} groups={fontGroups} onChange={set("font")} />
            <SliderField label="Font size" value={s.fontSizePx} min={24} max={120} unit="px" onChange={set("fontSizePx")} />
            <ColorField label="Text color" value={s.color} onChange={set("color")} />
          </FieldGroup>

          <FieldGroup title="Background">
            <ColorField label="Background" value={s.background} onChange={set("background")} />
            <ToggleField label="Dot pattern" checked={s.dotPattern} onChange={set("dotPattern")} />
            <ColorField label="Dot color" value={s.dotColor} onChange={set("dotColor")} />
            <SliderField label="Dot spacing" value={s.dotGap} min={8} max={48} unit="px" onChange={set("dotGap")} />
          </FieldGroup>
        </>
      }
    />
  );
}

/* ----------------------------------------------------------- properties -- */

const properties: PropertyRow[] = [
  { name: "images", type: "readonly (string | { src; label?; alt? })[]", def: "Required", description: "Card images. Objects add a caption above the card. The list repeats when count is larger." },
  { name: "title", type: "string", def: '"Your next {word} is\\nwaiting in the Vault."', description: "Headline. {word} marks the cycling word; line breaks (\\n) are kept." },
  { name: "words", type: "readonly string[]", def: '["idea", "image", "story", "campaign", "poster"]', description: "Words that replace {word}, in order." },
  { name: "wordInterval", type: "number", def: "2.6", description: "Seconds between word changes." },
  { name: "scramble", type: "boolean", def: "true", description: "Decode each new word through scrambled block glyphs. Off swaps words instantly." },
  { name: "scrambleDuration", type: "number", def: "0.6", description: "Length of the scramble in seconds." },
  { name: "subtitle", type: "string", def: '"A quiet place for references worth keeping."', description: "Line under the headline. Empty hides it." },
  { name: "showText", type: "boolean", def: "true", description: "Show or hide the headline without stopping the ring." },
  { name: "fontFamily", type: "string", def: "inherit", description: "Heading font stack. Load the font in your project (e.g. from Google Fonts)." },
  { name: "fontSize", type: "string", def: '"clamp(2rem, 4.6cqw, 3.5rem)"', description: "Heading size. Container units (cqw) scale with the component." },
  { name: "color", type: "string", def: '"#29282D"', description: "Text and label color." },
  { name: "background", type: "string", def: '"inherit"', description: "Background color. Inherits from the parent by default." },
  { name: "height", type: "number | string", def: "640", description: "Section height in px or any CSS length, such as 100svh." },
  { name: "dotPattern", type: "boolean", def: "false", description: "Dot grid behind the ring." },
  { name: "dotColor", type: "string", def: '"#29282D2E"', description: "Dot color (alpha supported)." },
  { name: "dotGap", type: "number", def: "20", description: "Dot spacing in px." },
  { name: "count", type: "number", def: "18", description: "Number of cards on the ring, evenly spaced." },
  { name: "cardSize", type: "number", def: "120", description: "Card size in px at a 1200px-wide container. Scales with the container (0.55–1.4×)." },
  { name: "cardAspect", type: '"mixed" | "natural" | "portrait" | "square" | "landscape"', def: '"mixed"', description: "Card shape. Mixed alternates ratios; natural follows each image. Images are cropped to fit." },
  { name: "cardRadius", type: "number", def: "10", description: "Corner radius in px; scales with the card." },
  { name: "cardShadow", type: "boolean", def: "true", description: "Soft drop shadow under each card." },
  { name: "showLabels", type: "boolean", def: "false", description: "Show captions above cards on the front half of the ring." },
  { name: "ringWidth", type: "number", def: "0.9", description: "Ring width as a fraction of the container width. On portrait containers it is measured against 0.9 × the height, so the ring runs past the edges." },
  { name: "ringHeight", type: "number", def: "0.7", description: "Ring height as a fraction of the container height. Lower values flatten the tilt." },
  { name: "ringOffset", type: "number", def: "0.02", description: "Vertical shift of the ring centre, as a fraction of the height. Positive moves it down." },
  { name: "ringOffsetX", type: "number", def: "0", description: "Horizontal shift of the ring centre, as a fraction of the width. Positive moves it right." },
  { name: "ringRotation", type: "number", def: "0", description: "Turns the ring around its centre in degrees, for a diagonal ring. The front stays the ring's own lower arc." },
  { name: "backScale", type: "number", def: "0.45", description: "Card scale at the back of the ring; the front is 1." },
  { name: "backOpacity", type: "number", def: "0.35", description: "Card opacity at the back of the ring; the front is 1." },
  { name: "depthBlur", type: "number", def: "1", description: "Blur in px at the back of the ring, easing to sharp at the front." },
  { name: "speed", type: "number", def: "4", description: "Orbit speed in degrees per second." },
  { name: "direction", type: '"clockwise" | "counterclockwise"', def: '"clockwise"', description: "Orbit direction." },
  { name: "hoverScale", type: "number", def: "1.35", description: "Scale of the hovered card. It also comes to the front at full opacity." },
  { name: "hoverSlowdown", type: "number", def: "0.9", description: "How much the ring slows while a card is hovered, 0–1 (1 stops it)." },
  { name: "entryDuration", type: "number", def: "1.2", description: "Seconds each card takes to fade and rise in. 0 skips the entrance." },
  { name: "entryStagger", type: "number", def: "0.05", description: "Delay between cards during the entrance, in seconds." },
  { name: "paused", type: "boolean", def: "false", description: "Freeze the ring and the word cycle. Reduced-motion preferences always do." },
  { name: "ref", type: "Ref<OrbitGalleryHandle>", def: "—", description: "replay() restarts the entrance." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
