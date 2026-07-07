/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: 'https://groweasy-backend.loca.lt/api',
  },
};
module.exports = nextConfig;
