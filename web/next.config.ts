import type { NextConfig } from "next"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

const nextConfig: NextConfig = {
  experimental: {
    // Chat replies can exceed the 30s default rewrite proxy timeout.
    proxyTimeout: 120_000,
  },
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiUrl}/api/auth/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${apiUrl}/api/v1/:path*`,
      },
    ]
  },
}

export default nextConfig
