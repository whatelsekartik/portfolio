import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Arena preview loads this dev server from its own origin; Next blocks
  // cross-origin dev resources (fonts, chunks, HMR) unless that origin is allowed.
  allowedDevOrigins: ["3000-ijuibkr9jd5uddbt2kdbh.e2b.app"],
};

export default nextConfig;
