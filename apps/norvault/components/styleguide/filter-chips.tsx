"use client";

import { useEffect, useState } from "react";
import { Tabs } from "@/registry/norvault/tabs/tabs";

const filters = [
  { value: "all", label: "All" },
  { value: "foundations", label: "Foundations" },
  { value: "components", label: "Base components" },
];

/** Filters the styleguide sections via `data-filter` on #styleguide (CSS does the hiding). */
export function FilterChips() {
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    document.getElementById("styleguide")?.setAttribute("data-filter", filter);
  }, [filter]);

  return <Tabs items={filters} value={filter} onValueChange={setFilter} aria-label="Filter sections" />;
}
