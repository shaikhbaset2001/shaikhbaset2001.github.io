import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    '/api/setup/apps-script': ['./apps-script/Code.gs'],
  },
};

export default nextConfig;
