import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { Icon } from "@/components/icon";
import { MenuItem } from "@/components/menu-item";
import { previews } from "@/components/previews";
import { installCommands } from "@/lib/registry";
import { animatedComponents } from "@/lib/nav";
import { components } from "@/lib/registry";
import { Button, type ButtonProps } from "@/registry/norvault/button/button";
import { PillTabs } from "@/registry/norvault/pill-tabs/pill-tabs";
import { Tabs } from "@/registry/norvault/tabs/tabs";
import { Code, Panel, Section, SubHeading, Tag } from "./section";
import { FluidDemo } from "./fluid-demo";

const left = <Icon name="ph:planet" />;
const right = <Icon name="ph:arrow-right" />;

const sizeRows: { size: NonNullable<ButtonProps["size"]>; label: string; height: number }[] = [
  { size: "display", label: "Display", height: 56 },
  { size: "lg", label: "Large", height: 48 },
  { size: "md", label: "Medium", height: 36 },
  { size: "sm", label: "Small", height: 32 },
  { size: "xs", label: "Extra Small", height: 24 },
];

const states = [
  { label: "Default", props: {} },
  { label: "Hover", props: { forceState: "hover" as const } },
  { label: "Press", props: { forceState: "press" as const } },
  { label: "Disabled", props: { disabled: true } },
];

const variants = ["fill", "outline", "ghost"] as const;

function StateMatrix({ color }: { color: "black" | "white" }) {
  const dark = color === "white";
  return (
    <Panel tone={dark ? "dark" : "light"} className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-separate border-spacing-y-4">
        <thead>
          <tr className={dark ? "text-neutral-5" : "text-neutral-7"}>
            <th className="w-24 text-left text-label font-medium" />
            {variants.map((v) => (
              <th key={v} className="text-left text-label font-medium capitalize">
                {v}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {states.map((s) => (
            <tr key={s.label}>
              <td className={`text-label font-medium ${dark ? "text-neutral-5" : "text-neutral-7"}`}>{s.label}</td>
              {variants.map((v) => (
                <td key={v}>
                  <Button color={color} variant={v} size="md" leftIcon={left} rightIcon={right} {...s.props}>
                    Button Label
                  </Button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

export function ButtonSection() {
  const { url, namespace } = installCommands("button");
  return (
    <Section
      id="button"
      group="components"
      eyebrow="Components"
      title="Button"
      description="Two colors — Black for light surfaces, White for dark ones — in Fill, Outline and Ghost. States darken through a black overlay, exactly like the Figma component."
    >
      <SubHeading aside="height · padding · icon · text">Sizes</SubHeading>
      <Panel className="space-y-5">
        {sizeRows.map((r) => (
          <div key={r.size} className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="w-36 shrink-0">
              <p className="text-body-sm font-semibold text-neutral-10">{r.label}</p>
              <p className="font-mono text-label text-neutral-7">
                size=&quot;{r.size}&quot; · {r.height}px
              </p>
            </div>
            <Button size={r.size} leftIcon={left} rightIcon={right}>
              Button Label
            </Button>
            <Button size={r.size} variant="outline" leftIcon={left} rightIcon={right}>
              Button Label
            </Button>
          </div>
        ))}
      </Panel>

      <SubHeading aside="on light surfaces">Black</SubHeading>
      <StateMatrix color="black" />

      <SubHeading aside="on dark surfaces">White</SubHeading>
      <StateMatrix color="white" />

      <SubHeading>Install</SubHeading>
      <div className="space-y-2">
        <CopyCommand command={url} />
        <CopyCommand command={namespace} />
      </div>
      <div className="mt-4">
        <Code>{`import { Button } from "@/components/button";

<Button size="lg" variant="fill" rightIcon={<ArrowIcon />}>
  Unlock the vault
</Button>

<Button color="white" variant="outline" href="/docs">Read the docs</Button>`}</Code>
      </div>
    </Section>
  );
}

export function MenuItemSection() {
  return (
    <Section
      id="menu-item"
      group="components"
      eyebrow="Components"
      title="Menu Item"
      description="32px pill for navigation. On hover the label ticks up and the highlight glides between items; the active item is set in Semibold. It powers the sidebar of this page."
    >
      <Panel className="grid gap-6 sm:grid-cols-4">
        {[
          { label: "Default", props: {} },
          { label: "Hover", props: { forceHover: true } },
          { label: "Active", props: { active: true } },
          { label: "Active hover", props: { active: true, forceHover: true } },
        ].map((s) => (
          <div key={s.label} className="space-y-2">
            <p className="text-label font-medium text-neutral-7">{s.label}</p>
            <MenuItem label="Menu Item" value={s.label} trailing={<Icon name="ph:caret-down" size={16} />} {...s.props} />
          </div>
        ))}
      </Panel>
      <SubHeading>Live</SubHeading>
      <Panel className="flex justify-center">
        <FluidDemo />
      </Panel>
    </Section>
  );
}

const catalog = [
  { value: "all", label: "All" },
  { value: "logo", label: "Logo" },
  { value: "background", label: "Background" },
  { value: "text", label: "Text" },
  { value: "hero", label: "Hero" },
  { value: "gallery", label: "Gallery" },
  { value: "button", label: "Button" },
  { value: "cursor", label: "Cursor" },
];

const tabsUsage = (name: string, tag: string) => `import { ${tag} } from "@/components/${name}";

<${tag}
  items={[
    { value: "all", label: "All" },
    { value: "text", label: "Text" },
    { value: "hero", label: "Hero" },
  ]}
  defaultValue="all"
  onValueChange={(value) => console.log(value)}
/>`;

function Install({ name, tag }: { name: string; tag: string }) {
  const { url, namespace } = installCommands(name);
  return (
    <>
      <SubHeading>Install</SubHeading>
      <div className="space-y-2">
        <CopyCommand command={url} />
        <CopyCommand command={namespace} />
      </div>
      <div className="mt-4">
        <Code>{tabsUsage(name, tag)}</Code>
      </div>
    </>
  );
}

export function TabsSection() {
  return (
    <Section
      id="tabs"
      group="components"
      eyebrow="Components"
      title="Tabs"
      description="A white pill glides along a soft gray track. Inactive labels sit at 58% and come to full strength on hover or when selected. Arrow keys, Home and End move the selection. It filters the sections at the top of this page."
    >
      <Panel tone="white" className="flex justify-center">
        <Tabs items={catalog} defaultValue="gallery" aria-label="Catalog filter" />
      </Panel>
      <Install name="tabs" tag="Tabs" />
    </Section>
  );
}

export function PillTabsSection() {
  return (
    <Section
      id="pill-tabs"
      group="components"
      eyebrow="Components"
      title="Pill Tabs"
      description="A solid black pill marks the selection while a faint highlight glides between tabs on hover — the fluid hover from the Motion foundation."
    >
      <Panel className="flex justify-center">
        <PillTabs items={catalog.slice(0, 5)} defaultValue="all" aria-label="Catalog filter" />
      </Panel>
      <Install name="pill-tabs" tag="PillTabs" />
    </Section>
  );
}

export function Library() {
  const items = components.filter((c) => animatedComponents.some((a) => a.href === `/components/${c.name}`));
  return (
    <Section
      id="library"
      group="components"
      eyebrow="Components"
      title="Library"
      description="Animated components, installable with the shadcn CLI. Each page has a live preview, the source and the install command."
    >
      <p className="mb-4 text-label text-neutral-7">{items.length} components found</p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.name}
            href={`/components/${item.name}`}
            className="group overflow-hidden rounded-lg border border-neutral-3 bg-neutral-0 transition-shadow duration-240 ease-fluid-out hover:shadow-elevation-4"
          >
            <div className="relative flex h-44 items-center justify-center overflow-hidden bg-neutral-1 p-6">
              {previews[item.name]}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-neutral-3 px-4 py-3">
              <div>
                <p className="text-body-sm font-semibold text-neutral-10">{item.title}</p>
                <p className="text-label text-neutral-7">{item.description}</p>
              </div>
              <Icon
                name="ph:arrow-right"
                size={18}
                className="text-neutral-7 transition-transform duration-240 ease-fluid-out group-hover:translate-x-0.5 group-hover:text-neutral-10"
              />
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <Tag>Free</Tag>
        <Tag>Copy &amp; own the source</Tag>
      </div>
    </Section>
  );
}
