"use client";

import { useEffect, useState } from "react";
import { FluidHighlight, FluidHoverGroup, FluidSelection, useFluidHover } from "@/components/fluid-hover";
import { cn } from "@/lib/utils";

const filters = [
  { value: "all", label: "All" },
  { value: "foundations", label: "Foundations" },
  { value: "components", label: "Components" },
] as const;

type Filter = (typeof filters)[number]["value"];

/** Filters the styleguide sections via `data-filter` on #styleguide (CSS does the hiding). */
export function FilterChips() {
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    document.getElementById("styleguide")?.setAttribute("data-filter", filter);
  }, [filter]);

  return (
    <FluidHoverGroup role="tablist" aria-label="Filter sections" className="inline-flex gap-1 rounded-full border border-neutral-3 bg-neutral-0 p-1">
      {filters.map((f) => (
        <Chip key={f.value} value={f.value} active={filter === f.value} onSelect={() => setFilter(f.value)}>
          {f.label}
        </Chip>
      ))}
    </FluidHoverGroup>
  );
}

function Chip({
  value,
  active,
  onSelect,
  children,
}: {
  value: string;
  active: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  const { hovered, bind } = useFluidHover(value);
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      {...bind}
      className={cn(
        "relative isolate h-8 rounded-full px-3.5 text-body-sm font-medium transition-colors duration-150",
        active ? "text-neutral-0" : "text-neutral-9",
      )}
    >
      {active && <FluidSelection />}
      <FluidHighlight show={hovered && !active} />
      {children}
    </button>
  );
}
