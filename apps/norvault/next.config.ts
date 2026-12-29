import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/tokens"],
  async redirects() {
    // Pawtail Cursor moved to its own site.
    const pawtail = "https://pawtailcursor.septiandwirestu.com";
    return [
      { source: "/pawtail-cursor", destination: pawtail, permanent: true },
      // Old download links: send people to the page, which has the current files.
      { source: "/downloads/:file(Pawtail.*)", destination: pawtail, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // shadcn registry JSON — allow tools/sites to fetch it directly.
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600" },
        ],
      },
    ];
  },
};

export default nextConfig;
