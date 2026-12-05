import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // The Docker image sets NEXT_OUTPUT=standalone (apps/web/Dockerfile).
  // Unset locally, so `next dev` and `next start` behave as before.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  transpilePackages: ["@workspace/ui"],
}

export default nextConfig
