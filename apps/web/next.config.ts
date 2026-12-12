import type { NextConfig } from "next"

function getS3RemotePatterns() {
  const endpoint = process.env.S3_ENDPOINT?.trim()
  if (!endpoint) return []

  const url = new URL(
    endpoint.includes("://") ? endpoint : `https://${endpoint}`
  )
  const protocol =
    url.protocol === "http:" ? ("http" as const) : ("https" as const)

  return [
    {
      protocol,
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
    },
  ]
}

function getS3RemotePatterns() {
  const endpoint = process.env.S3_ENDPOINT?.trim()
  if (!endpoint) return []

  const url = new URL(
    endpoint.includes("://") ? endpoint : `https://${endpoint}`,
  )
  const protocol =
    url.protocol === "http:" ? ("http" as const) : ("https" as const)

  return [
    {
      protocol,
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
    },
  ]
}

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // The Docker image sets NEXT_OUTPUT=standalone (apps/web/Dockerfile).
  // Unset locally, so `next dev` and `next start` behave as before.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  transpilePackages: ["@workspace/ui"],
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  images: {
    qualities: [75, 90, 95],
    remotePatterns: [
      ...getS3RemotePatterns(),
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
    ],
  },
}

export default nextConfig
