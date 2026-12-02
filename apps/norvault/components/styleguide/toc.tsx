"use client";

import { FluidHoverGroup } from "@/components/fluid-hover";
import { MenuItem } from "@/components/menu-item";
import { useActiveSection } from "@/components/site/use-active-section";

export function Toc({ items }: { items: { id: string; title: string }[] }) {
  const ids = items.map((i) => i.id);
  const active = useActiveSection(ids);
  return (
    <div className="rounded-lg border border-neutral-3 p-3">
      <p className="px-3 pt-1 pb-2 text-label font-medium text-neutral-7">On this page</p>
      <FluidHoverGroup className="flex flex-col">
        {items.map((i) => (
          <MenuItem key={i.id} label={i.title} href={`#${i.id}`} active={active === i.id} />
        ))}
      </FluidHoverGroup>
    </div>
  );
}
