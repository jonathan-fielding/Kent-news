import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pages read the saved data from disk, including when they refresh after the build.
  // Keys are globs, so each * stands for a [part] of the address.
  outputFileTracingIncludes: {
    // The front pages and Sources fall back to saved ratings too.
    "/": ["./data/*/hygiene/*.json", "./data/articles/*.json"],
    "/news": ["./data/articles/*.json"],
    "/news/*": ["./data/articles/*.json"],
    "/*/news": ["./data/articles/*.json"],
    "/*": ["./data/*/hygiene/*.json", "./data/articles/*.json"],
    "/*/council": ["./data/*/council/*.json"],
    "/*/sources": ["./data/*/collisions/*.json"],
    "/*/businesses/*": ["./data/*/hygiene/*.json"],
    "/*/roads": ["./data/*/collisions/*.json"],
    "/*/crime": ["./data/*/crime/*.json"],
    "/*/flooding": ["./data/*/{rivers,floods}/*.json"],
  },
  // Ashford was the only town at first, so its pages had no town in their addresses.
  redirects: () => [
    { source: "/:section(council|flooding|food-hygiene|businesses|crime|roads|sources)/:rest*", destination: "/ashford/:section/:rest*", permanent: true },
  ],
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
