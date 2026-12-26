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
    "/{council,crime,flooding}": ["./data/articles/*.json"],
    "/roads": ["./data/articles/*.json", "./data/*/collisions/*.json"],
    "/food-hygiene": ["./data/articles/*.json", "./data/*/hygiene/*.json"],
    "/news/*": ["./data/articles/*.json"],
    "/*/news": ["./data/articles/*.json"],
    "/*": ["./data/*/hygiene/*.json", "./data/articles/*.json"],
    "/*/council": ["./data/articles/*.json", "./data/*/council/*.json"],
    "/*/sources": ["./data/*/collisions/*.json"],
    "/*/businesses/*": ["./data/*/hygiene/*.json"],
    "/*/roads": ["./data/articles/*.json", "./data/*/collisions/*.json"],
    "/*/crime": ["./data/articles/*.json", "./data/*/crime/*.json"],
    "/*/flooding": ["./data/articles/*.json", "./data/*/{rivers,floods}/*.json"],
  },
  // Ashford was the only town at first, so its pages had no town in their addresses. Section names now lead to
  // the whole county's page, so only the addresses below them still go to Ashford.
  redirects: () => [
    { source: "/:section(businesses|sources)/:rest*", destination: "/ashford/:section/:rest*", permanent: true },
    { source: "/:section(council|flooding|food-hygiene|crime|roads)/:rest+", destination: "/ashford/:section/:rest+", permanent: true },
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
