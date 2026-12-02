import { ShinyText } from "@/registry/norvault/shiny-text/shiny-text";
import { SplitText } from "@/registry/norvault/split-text/split-text";
import { SpotlightCard } from "@/registry/norvault/spotlight-card/spotlight-card";

/** Live demo for each registry component, keyed by registry item name. */
export const previews: Record<string, React.ReactNode> = {
  "shiny-text": <ShinyText className="text-3xl font-semibold tracking-tight">Unlock the vault</ShinyText>,
  "split-text": (
    <SplitText
      as="h3"
      text="Components that move with intent."
      className="text-center text-3xl font-semibold tracking-tight"
    />
  ),
  "spotlight-card": (
    <SpotlightCard className="w-full max-w-sm">
      <p className="font-medium">Spotlight Card</p>
      <p className="mt-1 text-sm text-muted-foreground">Move your pointer over this card.</p>
    </SpotlightCard>
  ),
};
