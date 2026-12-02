const links = [
  { label: "Norvault", href: "https://norvault.septiandwirestu.com", note: "Animated React components" },
  { label: "GitHub", href: "https://github.com/septiandwirestu", note: "@septiandwirestu" },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-12 px-6 py-24">
      <header className="space-y-4">
        <p className="font-mono text-sm text-brand">septiandwirestu.com</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Septian Dwi Restu
        </h1>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">
          Portfolio is under construction. Meanwhile, here is what I&apos;m building.
        </p>
      </header>

      <ul className="divide-y divide-border border-y border-border">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="group flex items-baseline justify-between gap-4 py-4 transition-colors hover:text-brand"
            >
              <span className="font-medium">{l.label}</span>
              <span className="text-sm text-muted-foreground group-hover:text-brand/80">
                {l.note} ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
