import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import { Icon, type IconName } from "@/components/icon";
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

/** Same as the app's About window. */
const features: { icon: IconName; title: string; text: string }[] = [
  { icon: "ph:cursor", title: "Follows your pointer", text: "Runs wherever the pointer goes, then sleeps when you stop." },
  { icon: "ph:tennis-ball", title: "Plays with you", text: "Give it yarn and snacks, or pick it up." },
  { icon: "ph:cat", title: "4 characters", text: "Genduy, Pink, Kuro, and Mochi, in the size you like." },
  { icon: "ph:moon", title: "Corner and Hidden modes", text: "Sleeps in a corner, or hides while you focus." },
  { icon: "ph:sun-dim", title: "Quick menu", text: "Press and hold the cat for yarn, snacks, corner, and more." },
  { icon: "ph:keyboard", title: "Steps aside while you type", text: "Leaves the field you are filling in, then comes back." },
  { icon: "ph:speaker-high", title: "Cat sounds", text: "Meows, purrs, and more, each with its own volume." },
  { icon: "ph:drop", title: "Click marker", text: "A dot or a paw print, in 6 colours." },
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

          <h1 className="max-w-[560px] text-[clamp(1.875rem,2.85vw,2.5rem)] leading-[1.15] font-medium tracking-[-0.035em] text-pretty">
            Your pet, keeping you company on every screen.
          </h1>
          <p className="mt-5 max-w-[520px] text-[17px] leading-[28px] text-pretty" style={{ color: "#565874" }}>
            Pawtail Cursor puts a little 3D cat on your desktop. It follows your pointer, plays when you take a
            break, and naps when you stop. Pick one of four cats today, or have one made that looks like your own.
          </p>

          <div className="mt-9 rounded-[20px] p-5 sm:p-6" style={glass}>
            <p className="mb-4 text-[14px] font-medium">Download the trial version</p>
            <DownloadButtons />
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
              alt="Pawtail Cursor settings: Genduy the orange tabby on a turntable, the four cats (Genduy, Pink, Kuro and Mochi), modes, size, outline and shadow settings"
              width={2240}
              height={1520}
              className="block h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- features -- */}
      <section className="mx-auto max-w-[1360px] px-6 pb-24 sm:px-10">
        <div className="rounded-[20px] p-6 sm:p-8" style={glass}>
          <div className="flex items-center gap-4">
            <span
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-[16px]"
              style={{ background: "linear-gradient(135deg, #8c91ff, #5c62f4)", boxShadow: "0 14px 28px -16px rgba(76,82,234,.8)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pawtail/icon.webp" alt="" width={40} height={40} className="size-10" />
            </span>
            <div>
              <h2 className="text-[20px] leading-[28px] font-medium tracking-[-0.03em]">Pawtail Cursor</h2>
              <p className="text-[14px]" style={{ color: "#565874" }}>
                A 3D cat keeps your cursor company.
              </p>
            </div>
          </div>
          <ul className="mt-6 grid gap-x-10 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((f) => (
              <li key={f.title} className="flex gap-3.5 border-t py-5" style={{ borderColor: "rgba(84,89,190,.15)" }}>
                <Icon name={f.icon} size={22} className="mt-px shrink-0" style={{ color: "#555cee" }} />
                <div>
                  <h3 className="text-[15px] leading-[22px] font-medium">{f.title}</h3>
                  <p className="mt-1 text-[14px] leading-[20px] text-pretty" style={{ color: "#565874" }}>
                    {f.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
