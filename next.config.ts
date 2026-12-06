import type { NextConfig } from "next";

// The public site is a static export: `npm run build` writes plain HTML/CSS/JS
// to `out/`, which Cloudflare Pages (free plan) serves directly.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
