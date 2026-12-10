import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    const internalApi = process.env.API_INTERNAL_URL;
    if (!internalApi) return [];

    return [
      {
        source: "/api/:path*",
        destination: `${internalApi.replace(/\/$/, "")}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
