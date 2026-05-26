/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['fal.media', 'storage.googleapis.com', 'cdn.fal.ai'],
  },
}

module.exports = nextConfig
