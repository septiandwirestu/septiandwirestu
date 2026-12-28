import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import { DownloadButtons } from "@/components/pawtail/download-buttons";

export const metadata: Metadata = {
  title: "Pawtail Cursor",
  description: "A small 3D cat for your desktop. It runs where you point, naps in a corner and hides when you need the screen.",
  icons: { icon: "/pawtail/icon-256.webp" },
};

/*
 * Pawtail UI rules (skill "pawtail-ui"): one blue-violet family on a vertical
 * gradient, thin glass, Plus Jakarta Sans with hierarchy from size not weight
 * (no 700), wrappers with corners (20) and pressables fully round, and the cat
 * as the star.
 */
const font = "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif";

const background = [
  "radial-gradient(34% 42% at 100% 0, rgba(184,212,255,.6), rgba(184,212,255,0) 100%)",
  "radial-gradient(70% 46% at 30% 0, rgba(160,161,248,.44) 0, rgba(160,161,248,0) 100%)",
  "linear-gradient(178deg, #c6c7fc 0%, #cfd0fc 18%, #dbdbfd 36%, #eaeafe 54%, #f8f8ff 76%, #ffffff 100%)",
].join(", ");

const glass: React.CSSProperties = {
  background: "linear-gradient(158deg, rgba(255,255,255,.5) 0%, rgba(255,255,255,.2) 46%, rgba(255,255,255,.32) 100%)",
  WebkitBackdropFilter: "blur(24px) saturate(1.05)",
  backdropFilter: "blur(24px) saturate(1.05)",
  boxShadow:
    "inset 0 1.5px 0 #fff, inset 0 0 0 1px rgba(255,255,255,.72), inset 0 0 30px rgba(255,255,255,.3), 0 26px 50px -30px rgba(62,67,160,.5)",
};

const features = [
  "Runs after your pointer, naps in a corner, or hides",
  "A ball of yarn and a snack to play with",
  "Two languages, sounds you can mute any time",
];

export default function PawtailCursorPage() {
  return (
    <main
      className="relative isolate min-h-[calc(100dvh-4rem)] overflow-hidden"
      style={{ background, color: "#14152a", fontFamily: font, fontSize: 14, lineHeight: "20px" }}
    >
      <section className="mx-auto grid max-w-[1360px] items-center gap-14 px-6 pt-14 pb-20 sm:px-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 lg:pt-20">
        {/* ------------------------------------------------------ copy -- */}
        <div className="max-w-[560px]">
          <span
            className="inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium"
            style={{ background: "rgba(84,89,190,.12)", color: "#3b41d0" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pawtail/icon.webp" alt="" width={20} height={20} className="size-5" />
            Desktop pet for Mac and Windows
          </span>

          <h1 className="mt-6 text-[clamp(2.5rem,5.2vw,3.75rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance">
            A tiny cat that follows your cursor.
          </h1>
          <p className="mt-5 max-w-[500px] text-[17px] leading-[28px] text-pretty" style={{ color: "#565874" }}>
            Pawtail Cursor puts a small 3D cat on your desktop. It runs where you point, naps in a corner when you
            stop, and hides when you need the screen to yourself.
          </p>

          <div className="mt-9 rounded-[20px] p-5 sm:p-6" style={glass}>
            <p className="mb-4 text-[14px] font-medium">Download the trial version</p>
            <DownloadButtons />
            <ul className="mt-5 flex flex-col gap-2.5 border-t pt-5" style={{ borderColor: "rgba(84,89,190,.15)" }}>
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-[14px]" style={{ color: "#565874" }}>
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: "#5c62f4" }} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---------------------------------------------------- mockup -- */}
        <div className="relative">
          {/* the settings window, as in the app mockup */}
          <div
            className="relative overflow-hidden rounded-[22px]"
            style={{
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,.72), 0 50px 90px -40px rgba(62,67,160,.55), 0 18px 36px -24px rgba(62,67,160,.35)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pawtail/app-mockup.webp"
              alt="Pawtail Cursor settings: Genduy the orange tabby on a turntable, with modes, cats, size, outline and shadow settings"
              width={2240}
              height={1520}
              className="block h-auto w-full"
            />
          </div>
          {/* the cat naps on top of the window (characters may leave their frame) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pawtail/cat-sleep.webp"
            alt=""
            aria-hidden
            width={668}
            height={469}
            className="pointer-events-none absolute top-0 right-[9%] w-[20%] max-w-[170px] -translate-y-[82%] select-none"
          />
        </div>
      </section>
    </main>
  );
}
