import registry from "@/registry.json";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://norvault.septiandwirestu.com";

export type RegistryItem = (typeof registry.items)[number];

export const components = registry.items.filter(
  (item) => item.type === "registry:component",
);

export function getComponent(name: string) {
  return components.find((item) => item.name === name);
}

export function installCommands(name: string) {
  return {
    url: `npx shadcn@latest add ${siteUrl}/r/${name}.json`,
    namespace: `npx shadcn@latest add @norvault/${name}`,
  };
}
