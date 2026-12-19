import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@festisync/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
