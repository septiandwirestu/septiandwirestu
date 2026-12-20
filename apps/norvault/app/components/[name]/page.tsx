import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { CopyCommand } from "@/components/copy-command";
import { DepthGalleryPlayground } from "@/components/playground/depth-gallery-playground";
import { HoverRevealPlayground } from "@/components/playground/hover-reveal-playground";
import { OrbitGalleryPlayground } from "@/components/playground/orbit-gallery-playground";
import { SpindleGalleryPlayground } from "@/components/playground/spindle-gallery-playground";
import { ColumnsGalleryPlayground } from "@/components/playground/columns-gallery-playground";
import { StackGalleryPlayground } from "@/components/playground/stack-gallery-playground";
import { CoverflowGalleryPlayground } from "@/components/playground/coverflow-gallery-playground";
import { TunnelGalleryPlayground } from "@/components/playground/tunnel-gallery-playground";
import { HelixGalleryPlayground } from "@/components/playground/helix-gallery-playground";
import { previews } from "@/components/previews";
import { categories } from "@/lib/nav";
import { components, getComponent, installCommands } from "@/lib/registry";

type Props = { params: Promise<{ name: string }> };

/** Components with a full playground (tabs, preview and right-hand controls). */
const playgrounds: Record<string, (p: { source: string; registryUrl: string }) => React.ReactNode> = {
  "depth-gallery": (p) => <DepthGalleryPlayground {...p} />,
  "orbit-gallery": (p) => <OrbitGalleryPlayground {...p} />,
  "spindle-gallery": (p) => <SpindleGalleryPlayground {...p} />,
  "columns-gallery": (p) => <ColumnsGalleryPlayground {...p} />,
  "stack-gallery": (p) => <StackGalleryPlayground {...p} />,
  "coverflow-gallery": (p) => <CoverflowGalleryPlayground {...p} />,
  "tunnel-gallery": (p) => <TunnelGalleryPlayground {...p} />,
  "helix-gallery": (p) => <HelixGalleryPlayground {...p} />,
  "hover-reveal": (p) => <HoverRevealPlayground {...p} />,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return components.map((item) => ({ name: item.name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getComponent((await params).name);
  return item ? { title: item.title, description: item.description } : {};
}

export default async function ComponentPage({ params }: Props) {
  const item = getComponent((await params).name);
  if (!item) notFound();

  const { url, namespace } = installCommands(item.name);
  const category =
    categories.find((c) => (item.categories as string[] | undefined)?.includes(c.key))?.title ?? "Base components";
  const source = await Promise.all(
    (item.files ?? []).map(async (file) => ({
      path: file.path,
      // Scoped to registry/ so the server bundle doesn't trace the whole project.
      code: await readFile(
        join(process.cwd(), "registry", file.path.replace(/^registry\//, "")),
        "utf8",
      ),
    })),
  );

  const renderPlayground = playgrounds[item.name];
  const playground = renderPlayground?.({
    source: source[0]?.code ?? "",
    registryUrl: url.replace("npx shadcn@latest add ", ""),
  });

  return (
    <main className={`mx-auto px-5 pt-10 sm:px-8 lg:pt-14 ${playground ? "max-w-[1400px] pb-6" : "max-w-3xl pb-24"}`}>
      <p className="mb-3 text-label font-medium text-neutral-7">{category}</p>
      <h1 className="text-title-4 font-semibold tracking-tight text-neutral-10">{item.title}</h1>
      <p className="mt-2 text-body-lg text-neutral-8">{item.description}</p>

      {playground ? (
        <div className="mt-10">{playground}</div>
      ) : (
        <div className="mt-10 flex min-h-72 items-center justify-center rounded-lg border border-neutral-3 bg-neutral-1 p-8">
          {previews[item.name]}
        </div>
      )}

      {!playground && (
      <section className="mt-12 space-y-3">
        <h2 className="text-subtitle-2 font-semibold text-neutral-10">Install</h2>
        <CopyCommand command={url} />
        <p className="text-body-sm text-neutral-8">
          Or, with the <code className="font-mono">@norvault</code> namespace configured:
        </p>
        <CopyCommand command={namespace} />
      </section>
      )}

      {!playground && source.map((file) => (
        <section key={file.path} className="mt-12 space-y-3">
          <h2 className="text-subtitle-2 font-semibold text-neutral-10">Source</h2>
          <pre className="max-h-[32rem] overflow-auto rounded-lg border border-neutral-3 bg-neutral-0 p-4 font-mono text-[13px] leading-relaxed text-neutral-9">
            <code>{file.code}</code>
          </pre>
        </section>
      ))}
    </main>
  );
}
