import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pages read the saved data from disk, including when they refresh after the build.
  outputFileTracingIncludes: {
    "/council": ["./data/*/council/*.json"],
    "/food-hygiene": ["./data/*/hygiene/*.json"],
    "/crime": ["./data/*/crime/*.json"],
    "/flooding": ["./data/*/{rivers,floods}/*.json"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
