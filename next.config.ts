import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    const rawUrl = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL;
    console.log({ rawUrl });

    if (!rawUrl) return [];

    const baseUrl = rawUrl.replace(/\/+$/, '');

    console.log({ baseUrl });

    return [
      {
        source: '/api/:path*',
        destination: `${baseUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
