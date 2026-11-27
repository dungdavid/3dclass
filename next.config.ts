import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Class3D is an authenticated, per-teacher dashboard — nearly every route
  // reads the session and that teacher's own data, so there is no meaningful
  // static shell to prerender. Cache Components would only add Suspense
  // boilerplate for no benefit, so we opt out and stay on plain dynamic
  // rendering (Next.js 16 "caching-without-cache-components" model).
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
