import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pages read the saved data from disk, including when they refresh after the build.
  outputFileTracingIncludes: {
    "/council": ["./data/*/council/*.json"],
    // The front page and Sources fall back to saved ratings too.
    "/": ["./data/*/hygiene/*.json"],
    "/sources": ["./data/*/{hygiene,collisions}/*.json"],
    "/food-hygiene": ["./data/*/hygiene/*.json"],
    "/businesses": ["./data/*/hygiene/*.json"],
    // Keys are globs, so this stands for /businesses/[slug].
    "/businesses/*": ["./data/*/hygiene/*.json"],
    "/roads": ["./data/*/collisions/*.json"],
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
