"use client";

import { FluidHoverGroup } from "@/components/fluid-hover";
import { MenuItem } from "@/components/menu-item";

const items = ["Overview", "Components", "Foundations", "Changelog", "About"];

export function FluidDemo() {
  return (
    <FluidHoverGroup className="flex flex-wrap justify-center gap-1">
      {items.map((label, i) => (
        <MenuItem key={label} label={label} value={label} active={i === 0} />
      ))}
    </FluidHoverGroup>
  );
}
