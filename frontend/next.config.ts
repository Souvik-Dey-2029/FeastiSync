import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@festisync/shared', '@festisync/backend'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
