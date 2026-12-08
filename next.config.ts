import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* standard stable Next.js configuration */
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
