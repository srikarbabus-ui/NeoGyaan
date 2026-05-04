/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Headers for service worker scope + iOS PWA-friendly caching.
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
