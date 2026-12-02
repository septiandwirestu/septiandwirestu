import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/manrope";
import { Sidebar } from "@/components/site/sidebar";
import { nav } from "@/lib/nav";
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
        <Sidebar nav={nav} />
        <div className="lg:pl-72">{children}</div>
      </body>
    </html>
  );
}
