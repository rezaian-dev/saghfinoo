import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Do not generate AGENTS.md in the project root.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // TEMPORARY: forwards /api (except /api/auth, served by Next) to Express until its routes move to Route Handlers.
  async rewrites() {
    return [{ source: "/api/:path((?!auth/).*)", destination: "http://localhost:3001/api/:path*" }];
  },
};

export default nextConfig;
