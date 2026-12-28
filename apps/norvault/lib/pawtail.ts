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
  { id: "mac", label: "Mac", detail: "macOS 13+", icon: "brand:apple", href: "/downloads/Pawtail-Cursor-Mac-Trial.zip" },
  // One zip with both the x64 and x86 installers and the install guide.
  { id: "windows", label: "Windows", detail: "Windows 10 & 11", icon: "brand:windows", href: "/downloads/Pawtail-Cursor-Windows-Trial.zip" },
];
