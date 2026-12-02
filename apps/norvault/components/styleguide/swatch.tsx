"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function Swatch({
  name,
  value,
  derived,
  compact,
}: {
  name: string;
  value: string;
  derived?: boolean;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={copy}
        title={`${name} · ${value}`}
        className="group/swatch flex min-w-0 flex-col gap-1.5 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-neutral-10"
      >
        <span
          className="block h-10 rounded-md border border-black/5 transition-transform duration-150 ease-fluid-out group-hover/swatch:scale-[1.04]"
          style={{ background: value }}
        />
        <span className="truncate font-mono text-badge text-neutral-7">{copied ? "Copied" : value}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="group/swatch flex min-w-0 flex-col text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-neutral-10"
    >
      <span
        className={cn(
          "relative block h-20 rounded-lg border border-black/5 transition-transform duration-150 ease-fluid-out group-hover/swatch:scale-[1.02]",
        )}
        style={{ background: value }}
      >
        {derived && (
          <span className="absolute top-2 left-2 rounded-full bg-neutral-0/85 px-1.5 text-badge-sm font-medium text-neutral-8">
            derived
          </span>
        )}
      </span>
      <span className="mt-2 truncate text-body-sm font-semibold text-neutral-10">{name}</span>
      <span className="font-mono text-label text-neutral-7">{copied ? "Copied!" : value}</span>
    </button>
  );
}
