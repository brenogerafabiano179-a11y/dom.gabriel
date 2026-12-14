import type { NextConfig } from "next";

const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
};

export default nextConfig;
