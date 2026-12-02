import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { previews } from "@/components/previews";
import { components, siteUrl } from "@/lib/registry";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <section className="max-w-2xl space-y-5">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Animated components, <span className="text-brand">yours to own.</span>
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          Norvault is a set of React + Tailwind components distributed as a shadcn registry. The
          CLI copies the source into your project, so you can edit every line.
        </p>
        <div className="space-y-2 pt-2">
          <p className="text-sm text-muted-foreground">
            Optional: add the namespace once to your <code className="font-mono">components.json</code>
          </p>
          <pre className="overflow-x-auto rounded-lg border bg-card p-4 font-mono text-sm">
            {JSON.stringify({ registries: { "@norvault": `${siteUrl}/r/{name}.json` } }, null, 2)}
          </pre>
        </div>
      </section>

      <section className="mt-20 grid gap-6 sm:grid-cols-2">
        {components.map((item) => (
          <Link
            key={item.name}
            href={`/components/${item.name}`}
            className="group overflow-hidden rounded-xl border transition-colors hover:border-brand/50"
          >
            <div className="flex h-48 items-center justify-center bg-card p-6">
              {previews[item.name]}
            </div>
            <div className="border-t p-4">
              <p className="font-medium group-hover:text-brand">{item.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            </div>
          </Link>
        ))}
      </section>

      <section className="mt-20 max-w-2xl space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Theme</h2>
        <p className="text-muted-foreground">
          Components use standard shadcn color variables. To match the Norvault look, install the
          theme too:
        </p>
        <CopyCommand command={`npx shadcn@latest add ${siteUrl}/r/norvault-theme.json`} />
      </section>
    </main>
  );
}
