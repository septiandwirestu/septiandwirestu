// Copies the generated token theme (@repo/tokens/norvault-theme.json) into the
// `norvault-theme` item of registry.json, so the registry never drifts from
// packages/tokens. Runs before `shadcn build`.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const registryPath = join(here, "..", "registry.json");
const require = createRequire(import.meta.url);

const theme = JSON.parse(readFileSync(require.resolve("@repo/tokens/norvault-theme.json"), "utf8"));
const registry = JSON.parse(readFileSync(registryPath, "utf8"));

const item = registry.items.find((i) => i.name === "norvault-theme");
if (!item) throw new Error("registry.json has no `norvault-theme` item");

item.cssVars = theme;

const next = JSON.stringify(registry, null, 2) + "\n";
if (next !== readFileSync(registryPath, "utf8")) {
  writeFileSync(registryPath, next);
  console.log("registry.json: norvault-theme synced from @repo/tokens");
}
