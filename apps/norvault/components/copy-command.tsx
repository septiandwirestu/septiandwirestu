"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex items-center gap-3 rounded-lg border border-neutral-3 bg-neutral-0 py-2 pr-2 pl-4 font-mono text-[13px] text-neutral-9">
      <span className="select-none text-neutral-6">$</span>
      <code className="flex-1 overflow-x-auto whitespace-nowrap">{command}</code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(command);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="relative isolate inline-flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-8 transition-colors hover:bg-black/5 hover:text-neutral-10"
        aria-label={copied ? "Copied" : "Copy command"}
      >
        <Icon name={copied ? "ph:check" : "ph:copy"} size={18} />
      </button>
    </div>
  );
}
