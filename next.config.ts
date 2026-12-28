import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Do not generate AGENTS.md in the project root.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
