import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000"],
    },
  },
  serverExternalPackages: ["@langchain/langgraph", "@langchain/google-genai", "langchain"],
};

export default nextConfig;
