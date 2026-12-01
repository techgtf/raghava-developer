import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allows AI agents to prepare Next.js issue reports in AGENTS.md
  // experimental: {
  //   agentFeedback: true,
  // },
  // Enables 'use cache' directives and Partial Prerendering (PPR)
  // cacheComponents: true,
  // Prefetches lightweight static app shells for <Link> navigation
  // partialPrefetching: true,
  output: "standalone",
  images: {
    qualities: [85, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.raghava.websitedesigningcompany.co.in",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api.raghava.world",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "raghavadevelopers.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "raghava.world",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "linqbyraghava.world",
        pathname: "/**",
      },
    ],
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
