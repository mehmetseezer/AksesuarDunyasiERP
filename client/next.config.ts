import type { NextConfig } from "next";

const nextConfig: any = {
  output: 'standalone',
  allowedDevOrigins: ['192.168.1.111', '192.168.1.4', 'localhost:3000'],
};

export default nextConfig;
