import type { NextConfig } from "next";

// The public site is a static export: `npm run build` writes plain HTML/CSS/JS
// to `out/`, which Cloudflare Pages (free plan) serves directly.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Let phones/laptops on the same Wi-Fi open the dev server (e.g. http://192.168.0.194:3000).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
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
