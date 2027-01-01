import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Do not generate AGENTS.md in the project root.
  agentRules: false,
  // Permanent redirects keep links and search rankings after the path renames (realestate → listings, realestates → offices, realators → agents).
  async redirects() {
    return [
      { source: "/realestate/:slug*", destination: "/listings/:slug*", permanent: true },
      { source: "/realestates", destination: "/offices", permanent: true },
      { source: "/realestates/:id", destination: "/offices/:id", permanent: true },
      { source: "/realators", destination: "/agents", permanent: true },
      { source: "/realators/:id", destination: "/agents/:id", permanent: true },
    ];
  },
  experimental: {
    agentUpgrade: false,
    // Import only the icons and primitives each page uses (official tree-shaking option for large icon and UI packages).
    optimizePackageImports: ["lucide-react"],
    // Client router cache: static pages are reused for 30s before a navigation refetches them (fresh edits show quickly).
    staleTimes: { static: 30 },
  },
};

export default nextConfig;
