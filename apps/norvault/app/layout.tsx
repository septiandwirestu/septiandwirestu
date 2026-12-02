import type { Metadata } from "next";
import Link from "next/link";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { siteUrl } from "@/lib/registry";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Norvault", template: "%s — Norvault" },
  description: "Animated React components you copy into your project with the shadcn CLI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh font-sans">
        <header className="border-b">
          <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
            <Link href="/" className="font-semibold tracking-tight">
              Norvault
            </Link>
            <a
              href="https://septiandwirestu.com"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              by Septian Dwi Restu
            </a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
