import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { CopyCommand } from "@/components/copy-command";
import { previews } from "@/components/previews";
import { components, getComponent, installCommands } from "@/lib/registry";

type Props = { params: Promise<{ name: string }> };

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

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{item.title}</h1>
      <p className="mt-2 text-muted-foreground">{item.description}</p>

      <div className="mt-10 flex min-h-72 items-center justify-center rounded-xl border bg-card p-8">
        {previews[item.name]}
      </div>

      <section className="mt-12 space-y-3">
        <h2 className="text-lg font-semibold">Install</h2>
        <CopyCommand command={url} />
        <p className="text-sm text-muted-foreground">
          Or, with the <code className="font-mono">@norvault</code> namespace configured:
        </p>
        <CopyCommand command={namespace} />
      </section>

      {source.map((file) => (
        <section key={file.path} className="mt-12 space-y-3">
          <h2 className="text-lg font-semibold">Source</h2>
          <pre className="max-h-[32rem] overflow-auto rounded-lg border bg-card p-4 font-mono text-[13px] leading-relaxed">
            <code>{file.code}</code>
          </pre>
        </section>
      ))}
    </main>
  );
}
