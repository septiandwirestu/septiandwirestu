/**
 * Pawtail Cursor downloads. Put each trial build's URL in `href`; a download
 * without one shows as "Coming soon" and can't be clicked.
 */
export type PawtailDownload = {
  id: "mac" | "windows";
  label: string;
  /** Small line under the label. */
  detail: string;
  icon: "brand:apple" | "brand:windows";
  href?: string;
};

export const pawtailDownloads: PawtailDownload[] = [
  { id: "mac", label: "Mac", detail: "macOS 13+", icon: "brand:apple", href: "/downloads/Pawtail-Cursor-Mac.dmg" },
  // One zip with the installer (64-bit and 32-bit) and the install guide.
  { id: "windows", label: "Windows", detail: "Windows 10 & 11", icon: "brand:windows", href: "/downloads/Pawtail-Cursor-Windows.zip" },
];
