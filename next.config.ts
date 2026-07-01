import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The production build (webpack) was OOM-killed on Vercel's 8 GB build
  // container while compiling the three.js / R3F / framer-motion client
  // bundles. This flag trades a little build time for a lower memory ceiling.
  experimental: { webpackMemoryOptimizations: true },
};

export default nextConfig;
