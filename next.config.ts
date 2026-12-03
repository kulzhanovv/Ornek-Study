import type { NextConfig } from "next";

const pages = process.env.ORNEK_GITHUB_PAGES === "1";

const nextConfig: NextConfig = {
  ...(pages ? { output: "export", trailingSlash: true } : {}),
  distDir: process.env.ORNEK_TEST_BUILD === "1" ? ".next-preview" : ".next",
};
export default nextConfig;
