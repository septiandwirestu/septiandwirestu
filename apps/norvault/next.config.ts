import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/tokens"],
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
