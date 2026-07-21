import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isGitHubPages ? "/ai-flow-workflow-center" : "",
  assetPrefix: isGitHubPages ? "/ai-flow-workflow-center/" : "",
  images: { unoptimized: true },
};

export default nextConfig;
