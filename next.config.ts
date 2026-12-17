import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Same-origin app: frontend + API routes deploy together on Vercel.
  // No CORS headers needed (the old localhost:3004 header was removed).
};

export default nextConfig;
