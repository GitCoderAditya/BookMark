import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Disable static optimization to avoid NextAuth build issues
  output: undefined,
  experimental: {
    optimizePackageImports: ['next-auth'],
  },
};

export default nextConfig;
