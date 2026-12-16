import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  typescript: {
    tsconfigPath: "tsconfig.next.json",
  },
  // The storefront repo already documents the catalog workflow in README.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
