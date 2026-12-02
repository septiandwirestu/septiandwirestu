import { CopyCommand } from "@/components/copy-command";
import { Icon } from "@/components/icon";
import { ButtonSection, Library, MenuItemSection } from "@/components/styleguide/components";
import { FilterChips } from "@/components/styleguide/filter-chips";
import { Colors, Icons, Motion, Typography } from "@/components/styleguide/foundations";
import { Code, Section } from "@/components/styleguide/section";
import { Toc } from "@/components/styleguide/toc";
import { siteUrl } from "@/lib/registry";
import { Button } from "@/registry/norvault/button/button";

const toc = [
  { id: "introduction", title: "Introduction" },
  { id: "colors", title: "Colors" },
  { id: "typography", title: "Typography" },
  { id: "icons", title: "Icons" },
  { id: "motion", title: "Motion" },
  { id: "button", title: "Button" },
  { id: "menu-item", title: "Menu Item" },
  { id: "library", title: "Library" },
];

export default function Home() {
  return (
    <div className="mx-auto flex max-w-[1240px] gap-10 px-5 sm:px-8 xl:px-12">
      <main id="styleguide" data-filter="all" className="min-w-0 flex-1 pt-10 pb-24 lg:pt-14">
        <header className="pb-12">
          <p className="mb-3 text-label font-medium text-neutral-7">NoR Vault Library</p>
          <h1 className="text-title-4 font-semibold tracking-tight text-balance text-neutral-10 sm:text-title-2">
            Styleguide
          </h1>
          <p className="mt-3 max-w-2xl text-body-lg text-pretty text-neutral-8">
            The foundations and components behind NoR Vault — straight from Figma, black &amp; white, ready to copy into
            your project.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <FilterChips />
            <p className="text-label text-neutral-7">4 foundations · 5 components</p>
          </div>
        </header>

        <Section
          id="introduction"
          group="intro"
          eyebrow="Getting started"
          title="Introduction"
          description="Every NoR Vault component is distributed as a shadcn registry item: the CLI copies the source into your project and installs its dependencies, so you own every line."
        >
          <div className="space-y-4">
            <p className="text-body-sm text-neutral-8">
              Add the namespace once to <code className="font-mono">components.json</code>:
            </p>
            <Code>{JSON.stringify({ registries: { "@norvault": `${siteUrl}/r/{name}.json` } }, null, 2)}</Code>
            <p className="text-body-sm text-neutral-8">Then install anything by name — and the theme, to match this page:</p>
            <CopyCommand command="npx shadcn@latest add @norvault/button" />
            <CopyCommand command="npx shadcn@latest add @norvault/norvault-theme" />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" href="#button" rightIcon={<Icon name="ph:arrow-right" />}>
              Browse components
            </Button>
            <Button
              size="lg"
              variant="outline"
              href="https://github.com/septiandwirestu/septiandwirestu"
              leftIcon={<Icon name="ph:github-logo" />}
            >
              Source
            </Button>
          </div>
        </Section>

        <Colors />
        <Typography />
        <Icons />
        <Motion />
        <ButtonSection />
        <MenuItemSection />
        <Library />
      </main>

      <aside className="hidden w-56 shrink-0 xl:block">
        <div className="sticky top-10">
          <Toc items={toc} />
        </div>
      </aside>
    </div>
  );
}
