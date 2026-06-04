import type { NextConfig } from "next";

// const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  // async rewrites() {
  //   return [
  //     {
  //       source: '/:path*',
  //       destination: `${API_BASE_URL}/:path*`,
  //     },
  //   ];
  // },
};

export default nextConfig;











