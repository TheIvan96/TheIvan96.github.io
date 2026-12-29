import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: cacheComponents and partialPrefetching are not supported with it.
  output: "export",
  trailingSlash: true,
  // GitHub Pages project sites are served from /<repo>; CI sets this for the deploy build.
  basePath: process.env.BASE_PATH || undefined,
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
