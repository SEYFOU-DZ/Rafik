import type { NextConfig } from "next";

const rawApi = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const backendApiBase = rawApi.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  experimental: {},
  async rewrites() {
    return [
      {
        source: "/backend-api/:path*",
        destination: `${backendApiBase}/:path*`,
      },
    ];
  },
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
    };
    return config;
  },
};

export default nextConfig;
