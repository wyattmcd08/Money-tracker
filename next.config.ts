import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // On GitHub Pages the app lives at /<repo-name>/, so set basePath in CI.
  basePath: process.env.GITHUB_ACTIONS ? "/Money-tracker" : "",
  images: { unoptimized: true },
};

export default nextConfig;
