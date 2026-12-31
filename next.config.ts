import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Do not generate AGENTS.md in the project root.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Import only the icons and primitives each page uses (official tree-shaking option for large icon and UI packages).
    optimizePackageImports: ["lucide-react"],
    // Client router cache: static pages are reused for 30s before a navigation refetches them (fresh edits show quickly).
    staleTimes: { static: 30 },
  },
};

export default nextConfig;
