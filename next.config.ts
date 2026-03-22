import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    domains: ['www.figma.com', 's3-alpha.figma.com'],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
}

export default nextConfig
