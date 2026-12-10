import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
  // Detect stale tabs/assets after a deployment and force a clean navigation
  // instead of letting an old Server Action ID hit the new server.
  deploymentId:
    process.env.VERCEL_GIT_COMMIT_SHA ??
    process.env.VERCEL_DEPLOYMENT_ID ??
    "local",
};

export default nextConfig;
