import { Icon } from "@/components/icon";
import { sampleImages, sampleItems, sampleProducts } from "@/lib/sample-images";
import { Button } from "@/registry/norvault/button/button";
import { DepthGallery } from "@/registry/norvault/depth-gallery/depth-gallery";
import { HoverReveal } from "@/registry/norvault/hover-reveal/hover-reveal";
import { OrbitGallery } from "@/registry/norvault/orbit-gallery/orbit-gallery";
import { SpindleGallery } from "@/registry/norvault/spindle-gallery/spindle-gallery";
import { ColumnsGallery } from "@/registry/norvault/columns-gallery/columns-gallery";
import { StackGallery } from "@/registry/norvault/stack-gallery/stack-gallery";
import { CoverflowGallery } from "@/registry/norvault/coverflow-gallery/coverflow-gallery";
import { TunnelGallery } from "@/registry/norvault/tunnel-gallery/tunnel-gallery";
import { HelixGallery } from "@/registry/norvault/helix-gallery/helix-gallery";
import { PillTabs } from "@/registry/norvault/pill-tabs/pill-tabs";
import { Tabs } from "@/registry/norvault/tabs/tabs";
import { ShinyText } from "@/registry/norvault/shiny-text/shiny-text";
import { SplitText } from "@/registry/norvault/split-text/split-text";
import { SpotlightCard } from "@/registry/norvault/spotlight-card/spotlight-card";

const demoTabs = ["All", "Text", "Hero", "Gallery", "Button"].map((v) => ({ value: v.toLowerCase(), label: v }));

/** Live demo for each registry component, keyed by registry item name. */
export const previews: Record<string, React.ReactNode> = {
  button: (
    <Button size="lg" rightIcon={<Icon name="ph:arrow-right" />}>
      Unlock the vault
    </Button>
  ),
  tabs: <Tabs items={demoTabs} aria-label="Demo" />,
  "pill-tabs": <PillTabs items={demoTabs} aria-label="Demo" />,
  "depth-gallery": (
    <DepthGallery
      images={sampleImages}
      title="Depth Gallery"
      fontSize="1.5rem"
      height="100%"
      count={20}
      imageSize={4.5}
      clearance={0.3}
      background="transparent"
      className="absolute inset-0"
    />
  ),
  "helix-gallery": (
    <HelixGallery images={sampleImages} height="100%" background="transparent" className="absolute inset-0" />
  ),
  "tunnel-gallery": (
    <TunnelGallery images={sampleImages} height="100%" background="transparent" className="absolute inset-0" />
  ),
  "coverflow-gallery": (
    <CoverflowGallery images={sampleImages} height="100%" background="transparent" className="absolute inset-0" />
  ),
  "stack-gallery": (
    <StackGallery images={sampleImages} height="100%" background="transparent" className="absolute inset-0" />
  ),
  "columns-gallery": (
    <ColumnsGallery images={sampleImages} height="100%" background="transparent" className="absolute inset-0" />
  ),
  "spindle-gallery": (
    <SpindleGallery images={sampleImages} count={10} cardSize={150} height="100%" background="transparent" className="absolute inset-0" />
  ),
  "orbit-gallery": (
    <OrbitGallery
      images={sampleItems}
      title="Orbit {word}"
      words={["Gallery", "Vault"]}
      subtitle=""
      fontSize="1.5rem"
      height="100%"
      count={12}
      cardSize={70}
      showLabels={false}
      background="transparent"
      className="absolute inset-0"
    />
  ),
  "hover-reveal": <HoverReveal images={sampleProducts} height="100%" className="absolute inset-0" />,
  "shiny-text": <ShinyText className="text-title-6 font-semibold tracking-tight">Unlock the vault</ShinyText>,
  "split-text": (
    <SplitText
      as="h3"
      text="Components that move with intent."
      className="text-center text-title-6 font-semibold tracking-tight text-neutral-10"
    />
  ),
  "spotlight-card": (
    <SpotlightCard className="w-full max-w-xs">
      <p className="text-body-sm font-semibold">Spotlight Card</p>
      <p className="mt-1 text-label text-neutral-7">Move your pointer over this card.</p>
    </SpotlightCard>
  ),
};
