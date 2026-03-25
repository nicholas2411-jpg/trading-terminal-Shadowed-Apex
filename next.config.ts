import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avoid picking a parent-folder lockfile as the workspace root when running locally.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
