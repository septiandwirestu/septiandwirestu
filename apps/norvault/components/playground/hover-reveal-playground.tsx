"use client";

import { startTransition, useDeferredValue, useMemo, useRef, useState } from "react";
import { ColorField, FieldGroup, SelectField, SliderField, TextAreaField, ToggleField } from "@/components/playground/fields";
import { fontGroups, useFontLoader } from "@/components/playground/font-options";
import { PlaygroundLayout, type PropertyRow } from "@/components/playground/playground-layout";
import { fonts, fontStack, googleFontsHref } from "@/lib/google-fonts";
import { sampleProducts } from "@/lib/sample-images";
import {
  HoverReveal,
  type HoverRevealHandle,
  type HoverRevealMorph,
  type HoverRevealProps,
  type HoverRevealQuality,
  type HoverRevealShape,
} from "@/registry/norvault/hover-reveal/hover-reveal";

/* ------------------------------------------------------------- settings -- */

type Ease = "sine.inOut" | "power2.inOut" | "expo.inOut" | "none";
type Target = "next" | "previous" | "0" | "1" | "2";

type Settings = {
  autoplay: boolean;
  hold: number;
  morphDuration: number;
  ease: Ease;
  morph: HoverRevealMorph;
  floatAmplitude: number;
  floatSpeed: number;
  pauseOnHover: boolean;
  paused: boolean;
  shape: HoverRevealShape;
  size: number;
  fade: number;
  swirl: number;
  softness: number;
  cellSize: number;
  target: Target;
  touchReveal: boolean;
  quality: HoverRevealQuality;
  imageCount: number;
  imageScale: number;
  imageOffset: number;
  glow: boolean;
  glow1: string;
  glow2: string;
  glow3: string;
  background: string;
  title: string;
  subtitle: string;
  tagline: string;
  primaryLabel: string;
  secondaryLabel: string;
  titleBehind: boolean;
  font: string;
  color: string;
};

const defaults: Settings = {
  autoplay: true,
  hold: 3,
  morphDuration: 2,
  ease: "sine.inOut",
  morph: "dissolve",
  floatAmplitude: 13,
  floatSpeed: 1,
  pauseOnHover: true,
  paused: false,
  shape: "fluid",
  size: 60,
  fade: 3,
  swirl: 24,
  softness: 0.4,
  cellSize: 28,
  target: "next",
  touchReveal: true,
  quality: "medium",
  imageCount: 3,
  imageScale: 1,
  imageOffset: 0,
  glow: true,
  glow1: "#CDD2D6",
  glow2: "#CBCFC8",
  glow3: "#D3CECA",
  background: "#F5F5F5",
  title: "LUMINA",
  subtitle: "ESPRIT",
  tagline: "Walk on\nanything",
  primaryLabel: "Shop Now",
  secondaryLabel: "Explore More",
  titleBehind: true,
  font: "Space Grotesk",
  color: "#29282D",
};

const shapeOptions: { value: HoverRevealShape; label: string }[] = [
  { value: "fluid", label: "Fluid ink" },
  { value: "gooey", label: "Gooey blob" },
  { value: "circle", label: "Circle lens" },
  { value: "shatter", label: "Shatter" },
  { value: "pixel", label: "Pixel grid" },
  { value: "halftone", label: "Halftone" },
  { value: "brush", label: "Brush stroke" },
  { value: "ripple", label: "Ripple" },
];
const CELL_SHAPES = new Set<HoverRevealShape>(["shatter", "pixel", "halftone", "ripple"]);

function componentProps(s: Settings): Omit<HoverRevealProps, "images"> {
  const font = fonts.find((f) => f.family === s.font)!;
  const { font: _f, glow1, glow2, glow3, imageCount: _c, target, ...rest } = s;
  return {
    ...rest,
    target: target === "next" || target === "previous" ? target : Number(target),
    glowColors: [glow1, glow2, glow3].slice(0, s.imageCount),
    fontFamily: fontStack(font),
  };
}

/* ------------------------------------------------------------- snippets -- */

function usageCode(s: Settings) {
  const lines = Object.entries(componentProps(s)).map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`);
  return `import { HoverReveal } from "@/components/hover-reveal";

// Cut-out images (transparent PNG/WebP), in cycle order.
const images = ${JSON.stringify(sampleProducts.slice(0, s.imageCount).map((_, i) => `/images/product-0${i + 1}.webp`))};

export function Hero() {
  return (
    <HoverReveal
      images={images}
${lines.join("\n")}
      height="100svh"
    />
  );
}`;
}

function installPrompt(s: Settings, registryUrl: string) {
  const font = fonts.find((f) => f.family === s.font)!;
  return `Install the existing NoR Vault component "Hover Reveal" (ID: "hover-reveal") using:

npx shadcn@latest add ${registryUrl}

It depends on gsap. Keep its WebGL2 renderer: cut-out product images that morph into one another (dissolve / crossfade / liquid) while the object floats, a pointer-painted reveal mask ("${s.shape}") that swaps in another image sharp and undistorted without tinting the background, the title layered behind the object, the desktop and mobile art-directed frames, the DOM fallback without WebGL2, and reduced-motion support.

Load the heading font from Google Fonts: ${googleFontsHref(font)}

Replace the demo image paths with transparent cut-outs from the project and integrate this configuration:

${usageCode(s)}`;
}

/* ---------------------------------------------------------- playground ---- */

export function HoverRevealPlayground({ source, registryUrl }: { source: string; registryUrl: string }) {
  const [s, setS] = useState<Settings>(defaults);
  const live = useDeferredValue(s);
  const hero = useRef<HoverRevealHandle>(null);

  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      startTransition(() => setS((prev) => ({ ...prev, [k]: v })));
  const setText = (k: "title" | "subtitle" | "tagline" | "primaryLabel" | "secondaryLabel") => (v: string) =>
    setS((prev) => ({ ...prev, [k]: v }));

  useFontLoader(s.font);

  const props = useMemo(() => componentProps(live), [live]);
  const images = useMemo(() => sampleProducts.slice(0, live.imageCount), [live.imageCount]);
  const code = useMemo(() => usageCode(live), [live]);
  const prompt = useMemo(() => installPrompt(live, registryUrl), [live, registryUrl]);

  const targetOptions: { value: Target; label: string }[] = [
    { value: "next", label: "Next image" },
    { value: "previous", label: "Previous image" },
    ...Array.from({ length: s.imageCount }, (_, i) => ({ value: String(i) as Target, label: `Image ${i + 1}` })),
  ];

  return (
    <PlaygroundLayout
      title="Hover Reveal"
      fileName="hover-reveal.tsx"
      source={source}
      registryUrl={registryUrl}
      usage={code}
      usageNote={
        <>
          Requires <span className="font-mono">gsap</span> and WebGL2. Heading font ({live.font}):{" "}
          <span className="font-mono">{googleFontsHref(fonts.find((f) => f.family === live.font)!)}</span>
        </>
      }
      prompt={prompt}
      properties={properties}
      renderPreview={({ height, showText }) => (
        <HoverReveal ref={hero} images={images} showText={showText} height={height} {...props} />
      )}
      onReplay={() => hero.current?.replay()}
      onReset={() => {
        setS(defaults);
        hero.current?.replay();
      }}
      controls={
        <>
          <FieldGroup title="Motion">
            <ToggleField label="Autoplay" checked={s.autoplay} onChange={set("autoplay")} />
            <SliderField label="Hold" value={s.hold} min={0} max={10} step={0.1} unit="s" onChange={set("hold")} />
            <SliderField label="Morph duration" value={s.morphDuration} min={0.2} max={5} step={0.1} unit="s" onChange={set("morphDuration")} />
            <SelectField
              label="Morph ease"
              value={s.ease}
              options={[
                { value: "sine.inOut", label: "Sine" },
                { value: "power2.inOut", label: "Power 2" },
                { value: "expo.inOut", label: "Expo" },
                { value: "none", label: "Linear" },
              ]}
              onChange={set("ease")}
            />
            <SelectField
              label="Morph style"
              value={s.morph}
              options={[
                { value: "dissolve", label: "Dissolve" },
                { value: "crossfade", label: "Crossfade" },
                { value: "liquid", label: "Liquid" },
              ]}
              onChange={set("morph")}
            />
            <SliderField label="Float amplitude" value={s.floatAmplitude} min={0} max={40} unit="px" onChange={set("floatAmplitude")} />
            <SliderField label="Float speed" value={s.floatSpeed} min={0.1} max={3} step={0.1} unit="×" onChange={set("floatSpeed")} />
            <ToggleField label="Pause on hover" checked={s.pauseOnHover} onChange={set("pauseOnHover")} />
            <ToggleField label="Pause motion" checked={s.paused} onChange={set("paused")} />
          </FieldGroup>

          <FieldGroup title="Reveal">
            <SelectField label="Shape" value={s.shape} options={shapeOptions} onChange={set("shape")} />
            <SliderField label="Brush size" value={s.size} min={16} max={200} unit="px" onChange={set("size")} />
            <SliderField label="Fade duration" value={s.fade} min={0.3} max={8} step={0.1} unit="s" onChange={set("fade")} />
            {s.shape === "fluid" && <SliderField label="Swirl" value={s.swirl} min={0} max={60} onChange={set("swirl")} />}
            {CELL_SHAPES.has(s.shape) && (
              <SliderField
                label={s.shape === "ripple" ? "Ring spacing" : "Cell size"}
                value={s.cellSize}
                min={6}
                max={80}
                unit="px"
                onChange={set("cellSize")}
              />
            )}
            <SliderField label="Edge softness" value={s.softness} min={0} max={1} step={0.05} onChange={set("softness")} />
            <SelectField label="Reveal target" value={s.target} options={targetOptions} onChange={set("target")} />
            <ToggleField label="Touch reveal" checked={s.touchReveal} onChange={set("touchReveal")} />
            <SelectField
              label="Quality"
              value={s.quality}
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
              ]}
              onChange={set("quality")}
            />
          </FieldGroup>

          <FieldGroup title="Image">
            <SliderField
              label="Image count"
              value={s.imageCount}
              min={2}
              max={sampleProducts.length}
              onChange={(v) => {
                set("imageCount")(v);
                if (Number(s.target) >= v) set("target")("next");
              }}
            />
            <SliderField label="Image scale" value={s.imageScale} min={0.5} max={1.5} step={0.01} unit="×" onChange={set("imageScale")} />
            <SliderField label="Image offset" value={s.imageOffset} min={-200} max={200} unit="px" onChange={set("imageOffset")} />
            <ToggleField label="Glow" checked={s.glow} onChange={set("glow")} />
            <ColorField label="Glow · image 1" value={s.glow1} onChange={set("glow1")} />
            <ColorField label="Glow · image 2" value={s.glow2} onChange={set("glow2")} />
            {s.imageCount > 2 && <ColorField label="Glow · image 3" value={s.glow3} onChange={set("glow3")} />}
            <ColorField label="Background" value={s.background} onChange={set("background")} />
          </FieldGroup>

          <FieldGroup title="Text">
            <TextAreaField label="Title" value={s.title} onChange={setText("title")} />
            <TextAreaField label="Subtitle" value={s.subtitle} onChange={setText("subtitle")} />
            <TextAreaField label="Tagline (2nd line bold)" value={s.tagline} onChange={setText("tagline")} />
            <TextAreaField label="Primary button" value={s.primaryLabel} onChange={setText("primaryLabel")} />
            <TextAreaField label="Secondary button" value={s.secondaryLabel} onChange={setText("secondaryLabel")} />
            <ToggleField label="Title behind image" checked={s.titleBehind} onChange={set("titleBehind")} />
            <SelectField label="Font family" value={s.font} groups={fontGroups} onChange={set("font")} />
            <ColorField label="Text color" value={s.color} onChange={set("color")} />
          </FieldGroup>
        </>
      }
    />
  );
}

/* ----------------------------------------------------------- properties -- */

const properties: PropertyRow[] = [
  { name: "images", type: "readonly string[]", def: "Required", description: "Cut-out images in cycle order. Transparent PNG/WebP lets the title sit behind the object. Each is fitted inside the object box." },
  { name: "title", type: "string", def: '"LUMINA"', description: "Large word. Fills the frame width (capped for short words)." },
  { name: "subtitle", type: "string", def: '"ESPRIT"', description: "Smaller word, right-aligned under the title, always over the object." },
  { name: "tagline", type: "string", def: '"Walk on\\nanything"', description: "Two lines, left-aligned with the title's first letter. The second line is bold." },
  { name: "primaryLabel / primaryHref", type: "string", def: '"Shop Now" / "#"', description: "Filled button. Empty hides it." },
  { name: "secondaryLabel / secondaryHref", type: "string", def: '"Explore More" / "#"', description: "Outline button. Empty hides it." },
  { name: "showText", type: "boolean", def: "true", description: "Show or hide all text and buttons without stopping the motion." },
  { name: "titleBehind", type: "boolean", def: "true", description: "Draw the title behind the object (true) or over it." },
  { name: "fontFamily", type: "string", def: "inherit", description: "Font stack for the title, subtitle and tagline. Load the font in your project." },
  { name: "color", type: "string", def: '"#29282D"', description: "Text color." },
  { name: "background", type: "string", def: '"#F5F5F5"', description: "Background color. Never tinted by the reveal." },
  { name: "height", type: "number | string", def: "600", description: "Section height in px or any CSS length, such as 100svh. The composition scales to fit." },
  { name: "autoplay", type: "boolean", def: "true", description: "Cycle through the images on its own." },
  { name: "hold", type: "number", def: "3", description: "Seconds each image rests before the next morph." },
  { name: "morphDuration", type: "number", def: "2", description: "Seconds per morph." },
  { name: "ease", type: "string", def: '"sine.inOut"', description: "GSAP ease for the morph." },
  { name: "morph", type: '"dissolve" | "crossfade" | "liquid"', def: '"dissolve"', description: "Dissolve spreads a soft noise front out from the object; crossfade blends evenly; liquid adds stronger flow distortion." },
  { name: "floatAmplitude", type: "number", def: "13", description: "Up-and-down float in design px (1440-wide frame). 0 keeps the object still." },
  { name: "floatSpeed", type: "number", def: "1", description: "Float speed multiplier." },
  { name: "pauseOnHover", type: "boolean", def: "true", description: "Hold the cycle while the pointer is over the hero and until the reveal has faded, so the revealed image never swaps mid-reveal." },
  { name: "paused", type: "boolean", def: "false", description: "Stop the cycle and the float. Reduced-motion preferences always do; the reveal still follows the pointer." },
  { name: "shape", type: '"fluid" | "gooey" | "circle" | "shatter" | "pixel" | "halftone" | "brush" | "ripple"', def: '"fluid"', description: "Reveal mask. Fluid is an ink-like simulation; gooey merges blobs with droplets; circle is a lens; shatter opens Voronoi shards; pixel opens square cells; halftone grows a dot screen; brush paints a grainy stroke; ripple sends banded rings out from the pointer (click for a big one)." },
  { name: "size", type: "number", def: "60", description: "Brush radius in design px. Scales with the composition." },
  { name: "fade", type: "number", def: "3", description: "Seconds the reveal takes to fade after the pointer moves on." },
  { name: "swirl", type: "number", def: "24", description: "Curl of the fluid edge (fluid only). 0 gives smooth smears." },
  { name: "softness", type: "number", def: "0.4", description: "Edge softness of the mask, 0 (crisp) to 1 (soft)." },
  { name: "cellSize", type: "number", def: "28", description: "Shard, cell or dot size in design px for shatter, pixel and halftone; ring spacing for ripple." },
  { name: "target", type: '"next" | "previous" | number', def: '"next"', description: "Image the reveal shows, relative to the one on screen, or a fixed index. It switches halfway through each morph." },
  { name: "touchReveal", type: "boolean", def: "true", description: "Let touch drags paint the reveal. Page scroll that starts on the hero is blocked while on." },
  { name: "quality", type: '"low" | "medium" | "high"', def: '"medium"', description: "Resolution of the reveal field and canvas pixel ratio. Low suits older phones." },
  { name: "imageScale", type: "number", def: "1", description: "Scale of the object box around its design position." },
  { name: "imageOffset", type: "number", def: "0", description: "Moves the object box down (+) or up (−), in design px." },
  { name: "glow", type: "boolean", def: "true", description: "Soft blurred glow behind the object." },
  { name: "glowColors", type: "readonly string[]", def: '["#CDD2D6", "#CBCFC8", "#D3CECA"]', description: "Glow color per image (repeats if shorter); it fades along with each morph." },
  { name: "ref", type: "Ref<HoverRevealHandle>", def: "—", description: "replay() restarts the entrance; next() morphs to the next image now." },
  { name: "className / style", type: "string / CSSProperties", def: "—", description: "Additional root styling." },
];
