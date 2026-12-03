import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Isolate preview checks from a running personal development server.
  distDir: process.env.ORNEK_TEST_BUILD === "1" ? ".next-preview" : ".next",
};
export default nextConfig;
