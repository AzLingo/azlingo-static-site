import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allow serving exported static assets from /public
  images: {
    // All images are locally stored in /public — no remote loaders needed.
    unoptimized: false,
  },
};

export default nextConfig;
