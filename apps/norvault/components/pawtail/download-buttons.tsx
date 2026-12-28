"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { pawtailDownloads, type PawtailDownload } from "@/lib/pawtail";

/** The visitor's platform, to lead with the right download. */
function detect(): PawtailDownload["id"] {
  if (typeof navigator === "undefined") return "mac";
  const ua = navigator.userAgent;
  if (/Mac/i.test(ua)) return "mac";
  if (/Win/i.test(ua)) return /WOW64|Win64|x64|amd64/i.test(ua) ? "win-x64" : "win-x86";
  return "mac";
}

/*
 * Pawtail UI: buttons are fully round. The one for the visitor's platform is
 * the primary (accent gradient); the others use the secondary style.
 */
export function DownloadButtons() {
  const [primary, setPrimary] = useState<PawtailDownload["id"]>("mac");
  useEffect(() => setPrimary(detect()), []);

  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      {pawtailDownloads.map((d) => {
        const lead = d.id === primary;
        const ready = Boolean(d.href);
        const style = lead
          ? {
              background: "linear-gradient(100deg, #4c52ea, #686ef7)",
              color: "#fff",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,.28), 0 14px 28px -16px rgba(76,82,234,.8)",
            }
          : { background: "rgba(220,221,252,.8)", color: "#3b41d0" };
        const content = (
          <>
            <Icon name={d.icon} size={18} className="shrink-0" />
            <span className="flex flex-col items-start leading-tight">
              <span className="text-[14px] font-medium">{d.label}</span>
              <span className="text-[12px] font-medium opacity-75">{ready ? d.detail : "Coming soon"}</span>
            </span>
          </>
        );
        const cls =
          "inline-flex h-14 min-w-0 items-center justify-center gap-2 rounded-full px-4 whitespace-nowrap transition-[transform,filter] duration-300 ease-fluid-out outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#5c62f4]";
        return ready ? (
          <a key={d.id} href={d.href} download className={`${cls} hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0`} style={style}>
            {content}
          </a>
        ) : (
          <span key={d.id} role="link" aria-disabled="true" title="Download link coming soon" className={`${cls} cursor-not-allowed opacity-80`} style={style}>
            {content}
          </span>
        );
      })}
    </div>
  );
}
