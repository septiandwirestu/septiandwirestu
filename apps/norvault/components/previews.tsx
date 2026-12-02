import { Icon } from "@/components/icon";
import { Button } from "@/registry/norvault/button/button";
import { ShinyText } from "@/registry/norvault/shiny-text/shiny-text";
import { SplitText } from "@/registry/norvault/split-text/split-text";
import { SpotlightCard } from "@/registry/norvault/spotlight-card/spotlight-card";

/** Live demo for each registry component, keyed by registry item name. */
export const previews: Record<string, React.ReactNode> = {
  button: (
    <Button size="lg" rightIcon={<Icon name="ph:arrow-right" />}>
      Unlock the vault
    </Button>
  ),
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
