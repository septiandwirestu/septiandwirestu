import { cn } from "@/lib/utils";

export function Section({
  id,
  group,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  group: "intro" | "foundations" | "components";
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} data-group={group} className="scroll-mt-20 border-t border-neutral-3 py-16 first:border-t-0">
      <header className="mb-8 max-w-2xl">
        {eyebrow && <p className="mb-2 text-label font-medium text-neutral-7">{eyebrow}</p>}
        <h2 className="text-title-6 font-semibold tracking-tight text-neutral-10">{title}</h2>
        {description && <div className="mt-2 text-body text-pretty text-neutral-8">{description}</div>}
      </header>
      {children}
    </section>
  );
}

export function SubHeading({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mt-10 mb-4 flex items-baseline justify-between gap-4 first:mt-0">
      <h3 className="text-subtitle-2 font-semibold text-neutral-10">{children}</h3>
      {aside && <div className="text-label text-neutral-7">{aside}</div>}
    </div>
  );
}

/** Preview surface, like the canvas around Figma components. */
export function Panel({
  tone = "light",
  className,
  children,
}: {
  tone?: "light" | "white" | "dark";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-6 sm:p-8",
        tone === "light" ? "border-neutral-3 bg-neutral-1" : tone === "white" ? "border-neutral-3 bg-neutral-0" : "border-neutral-10 bg-neutral-10",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-neutral-3 bg-neutral-0 p-4 font-mono text-[13px] leading-relaxed text-neutral-9">
      <code>{children}</code>
    </pre>
  );
}

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full border border-neutral-3 bg-neutral-0 px-2 text-badge font-medium text-neutral-8",
        className,
      )}
    >
      {children}
    </span>
  );
}
