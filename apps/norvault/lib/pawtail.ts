/**
 * Pawtail Cursor downloads. Put each trial build's URL in `href`; a download
 * without one shows as "Coming soon" and can't be clicked.
 */
export type PawtailDownload = {
  id: "mac" | "win-x64" | "win-x86";
  label: string;
  /** Small line under the label. */
  detail: string;
  icon: "brand:apple" | "brand:windows";
  href?: string;
};

export const pawtailDownloads: PawtailDownload[] = [
  { id: "mac", label: "Mac", detail: "macOS 13 or later", icon: "brand:apple", href: "/downloads/Pawtail-Cursor-Mac-Trial.zip" },
  { id: "win-x64", label: "Windows x64", detail: "64-bit", icon: "brand:windows", href: undefined },
  { id: "win-x86", label: "Windows x86", detail: "32-bit", icon: "brand:windows", href: undefined },
];
