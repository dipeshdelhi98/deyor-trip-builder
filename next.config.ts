import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer", "yoga-layout"],
  agentRules: false,
};

export default nextConfig;