import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.geojson": {
        loaders: [],
        as: "*.json",
      },
    },
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.geojson$/i,
      type: "json",
    });

    return config;
  },
  async rewrites() {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:7200/api/v1"
    )
      .trim()
      .replace(/\/+$/, "");
    return [
      {
        source: "/api/backend/:path*",
        destination: `${apiBase}/:path*`,
      },
    ];
  },
};

export default nextConfig;
