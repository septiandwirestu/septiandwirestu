import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/manrope";
import { Shell } from "@/components/site/shell";
import { siteUrl } from "@/lib/registry";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "NoR Vault — Styleguide", template: "%s — NoR Vault" },
  description: "Foundations and components behind NoR Vault, distributed as a shadcn registry.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistMono.variable}>
      <body className="min-h-dvh">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
