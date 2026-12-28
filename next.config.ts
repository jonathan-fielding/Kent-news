import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Pages read the saved data from disk, including when they refresh after the build.
  // Keys are globs, so each * stands for a [part] of the address.
  outputFileTracingIncludes: {
    // Town and county pages read the same files, and the front pages and Sources fall back to saved ratings too.
    "/": ["./data/*/hygiene/*.json", "./data/articles/*.json"],
    "/*": ["./data/*/hygiene/*.json", "./data/articles/*.json", "./data/*/collisions/*.json"],
    "/news/*": ["./data/articles/*.json", "./data/*/planning/**/*.json"],
    "{/*,}/planning": ["./data/*/planning/*.json", "./data/articles/*.json"],
    "/*/news": ["./data/articles/*.json"],
    "{/*,}/council": ["./data/*/council/*.json", "./data/articles/*.json"],
    "{/*,}/sources": ["./data/*/collisions/*.json", "./data/*/hygiene/*.json"],
    "/*/businesses/*": ["./data/*/hygiene/*.json"],
    "{/*,}/roads": ["./data/*/collisions/*.json", "./data/articles/*.json"],
    "{/*,}/crime": ["./data/*/crime/*.json", "./data/articles/*.json"],
    "{/*,}/flooding": ["./data/*/{rivers,floods}/*.json", "./data/articles/*.json"],
  },
  // Ashford was the only town at first, so its pages had no town in their addresses. Those addresses now belong to the
  // whole county, so only the ones below them still go to Ashford.
  redirects: () => [
    { source: "/:section(council|flooding|food-hygiene|businesses|crime|roads|sources)/:rest+", destination: "/ashford/:section/:rest+", permanent: true },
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
