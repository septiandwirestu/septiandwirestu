import { motion as motionTokens, neutral, semantic, shadow, surface, type } from "@repo/tokens/norvault";
import { Icon, type IconName } from "@/components/icon";
import { coverage, resolved } from "@/lib/icons/generated";
import { Panel, Section, SubHeading, Tag } from "./section";
import { Swatch } from "./swatch";
import { FluidDemo } from "./fluid-demo";

/* -------------------------------------------------------------------------- */
/* Colors                                                                      */
/* -------------------------------------------------------------------------- */

export function Colors() {
  const derivedCount = Object.values(neutral).filter((s) => s.derived).length;
  return (
    <Section
      id="colors"
      group="foundations"
      eyebrow="Foundations"
      title="Colors"
      description="Black & white, light mode only. Neutral carries the whole UI; semantic colors are reserved for status. Click any swatch to copy its hex."
    >
      <SubHeading aside={derivedCount ? `${derivedCount} values derived until Figma publishes them` : undefined}>
        Neutral
      </SubHeading>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 xl:grid-cols-6">
        {Object.entries(neutral).map(([k, s]) => (
          <Swatch key={k} name={s.name} value={s.value} derived={s.derived} />
        ))}
      </div>

      <SubHeading>Surface</SubHeading>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 xl:grid-cols-6">
        {Object.entries(surface).map(([k, s]) => (
          <Swatch key={k} name={s.name} value={s.value} />
        ))}
      </div>

      <SubHeading aside="6 = main">Semantic</SubHeading>
      <div className="space-y-5">
        {Object.entries(semantic).map(([group, steps]) => (
          <div key={group} className="grid grid-cols-[88px_1fr] items-start gap-4">
            <p className="pt-2.5 text-body-sm font-semibold capitalize text-neutral-10">{group}</p>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {Object.entries(steps).map(([k, s]) => (
                <Swatch key={k} name={s.name} value={s.value} compact />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/* Typography                                                                  */
/* -------------------------------------------------------------------------- */

const weightName: Record<number, string> = {
  300: "Light",
  400: "Regular",
  500: "Medium",
  600: "Semibold",
  700: "Bold",
  800: "Extrabold",
};

const groups: { title: string; keys: string[]; sample: string; weight: number }[] = [
  { title: "Display", keys: ["display-1", "display-2", "display-3", "display-4", "display-5", "display-6"], sample: "The zealous explorer", weight: 500 },
  { title: "Title", keys: ["title-1", "title-2", "title-3", "title-4", "title-5", "title-6", "title-7"], sample: "The zealous explorer quickly hiked", weight: 600 },
  { title: "Subtitle & body", keys: ["subtitle-1", "subtitle-2", "body-lg", "body", "body-sm", "label", "badge", "badge-sm"], sample: "The zealous explorer quickly hiked through the dense, emerald jungle, navigating past formidable cliffs.", weight: 400 },
  { title: "Button & link", keys: ["button", "button-sm", "button-xs", "link", "link-sm", "link-xs"], sample: "Unlock the vault", weight: 600 },
];

export function Typography() {
  return (
    <Section
      id="typography"
      group="foundations"
      eyebrow="Foundations"
      title="Typography"
      description={
        <>
          Manrope throughout. Every style is a Tailwind utility — <code className="font-mono text-body-sm">text-display-1</code>{" "}
          sets size and line height together; pick the weight with <code className="font-mono text-body-sm">font-*</code>.
        </>
      }
    >
      {groups.map((g) => (
        <div key={g.title}>
          <SubHeading>{g.title}</SubHeading>
          <div className="divide-y divide-neutral-3 border-y border-neutral-3">
            {g.keys.map((key) => {
              const t = type[key]!;
              return (
                <div key={key} className="grid gap-x-8 gap-y-2 py-5 md:grid-cols-[180px_1fr]">
                  <div className="space-y-1">
                    <p className="text-body-sm font-semibold text-neutral-10">{t.name}</p>
                    <p className="font-mono text-label text-neutral-7">
                      text-{key} · {t.size}/{t.lineHeight}
                      {t.tracking ? ` · +${t.tracking * 100}%` : ""}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {t.weights.map((w) => (
                        <Tag key={w}>{weightName[w]}</Tag>
                      ))}
                    </div>
                  </div>
                  <p
                    className="min-w-0 truncate text-neutral-10"
                    style={{
                      fontSize: `${t.size / 16}rem`,
                      lineHeight: `${t.lineHeight / 16}rem`,
                      letterSpacing: t.tracking ? `${t.tracking}em` : undefined,
                      fontWeight: t.weights.includes(g.weight) ? g.weight : t.weights[0],
                    }}
                  >
                    {g.sample}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/* Icons                                                                       */
/* -------------------------------------------------------------------------- */

const iconExamples: IconName[] = [
  "ph:arrow-right",
  "ph:caret-down",
  "ph:magnifying-glass",
  "ph:planet",
  "ph:gear",
  "ph:house",
  "ph:copy",
  "ph:heart",
  "ph:bell",
  "ph:trash",
  "ph:x",
  "ph:github-logo",
];

export function Icons() {
  return (
    <Section
      id="icons"
      group="foundations"
      eyebrow="Foundations"
      title="Icons"
      description={
        <>
          Figma uses <strong className="font-semibold text-neutral-10">Phosphor</strong>; production renders{" "}
          <strong className="font-semibold text-neutral-10">Solar Outline</strong>. Write the Phosphor name from the design —{" "}
          <code className="font-mono text-body-sm">{'<Icon name="ph:arrow-right" />'}</code> — and it is converted at build time.
          Icons without a Solar equivalent render the warning icon.
        </>
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        <Tag>{coverage.mapped} of {coverage.total} Phosphor icons mapped</Tag>
        <Tag>Mapping: lib/icons/overrides.json</Tag>
      </div>

      <div className="overflow-hidden rounded-lg border border-neutral-3">
        <table className="w-full text-left text-body-sm">
          <thead className="bg-surface-medium text-label text-neutral-7">
            <tr>
              <th className="px-4 py-2.5 font-medium">Figma (Phosphor)</th>
              <th className="px-4 py-2.5 font-medium">Production (Solar Outline)</th>
              <th className="px-4 py-2.5 text-right font-medium">Rendered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-3">
            {iconExamples.map((name) => {
              const ph = name.slice(3);
              const solar = resolved[ph];
              return (
                <tr key={name}>
                  <td className="px-4 py-2.5 font-mono text-label text-neutral-9">{ph}</td>
                  <td className="px-4 py-2.5 font-mono text-label">
                    {solar ? (
                      <span className="text-neutral-9">solar:{solar}-outline</span>
                    ) : (
                      <span className="text-error-7">no match → warning icon</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <Icon name={name} size={24} className={solar ? "ml-auto text-neutral-10" : "ml-auto text-warning-8"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <SubHeading>Sizes</SubHeading>
      <Panel className="flex flex-wrap items-end gap-10">
        {[24, 20, 18, 16].map((s) => (
          <div key={s} className="flex flex-col items-center gap-3">
            <Icon name="ph:planet" size={s} className="text-neutral-10" />
            <span className="font-mono text-label text-neutral-7">{s}px</span>
          </div>
        ))}
      </Panel>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/* Motion                                                                      */
/* -------------------------------------------------------------------------- */

export function Motion() {
  return (
    <Section
      id="motion"
      group="foundations"
      eyebrow="Foundations"
      title="Motion & elevation"
      description="Fluid, quick, never bouncy. Hover highlights glide between items instead of blinking on and off — move your pointer across the row below."
    >
      <Panel className="flex justify-center">
        <FluidDemo />
      </Panel>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {Object.entries(motionTokens.ease).map(([k, v]) => (
          <Token key={k} name={`ease-fluid-${k}`} value={v} />
        ))}
        {Object.entries(motionTokens.duration).map(([k, v]) => (
          <Token key={k} name={`duration · ${k}`} value={v} />
        ))}
        {Object.entries(shadow).map(([k, v]) => (
          <div key={k} className="rounded-lg border border-neutral-3 p-4">
            <div className="mb-4 h-12 rounded-md bg-neutral-0" style={{ boxShadow: v }} />
            <p className="text-body-sm font-semibold text-neutral-10">shadow-{k}</p>
            <p className="font-mono text-badge text-neutral-7">Fill buttons on hover</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Token({ name, value }: { name: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-3 p-4">
      <p className="text-body-sm font-semibold text-neutral-10">{name}</p>
      <p className="mt-1 font-mono text-label text-neutral-7">{value}</p>
    </div>
  );
}
