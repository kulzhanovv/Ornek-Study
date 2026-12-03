import type { NextConfig } from "next";
import { studySiteOrigin } from "./src/lib/published-site";

const pages = process.env.ORNEK_GITHUB_PAGES === "1";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg"],
  ...(!pages ? {
    async headers() {
      return [{
        source: "/account",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors " + (studySiteOrigin || "'none'") },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      }];
    },
  } : {}),
  ...(pages ? { output: "export", trailingSlash: true, basePath: process.env.NEXT_PUBLIC_ORNEK_BASE_PATH || "" } : {}),
  // Isolate preview checks from a running personal development server.
  distDir: process.env.ORNEK_TEST_BUILD === "1" ? ".next-preview" : ".next",
};
export default nextConfig;
