/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['lh3.googleusercontent.com', 'res.cloudinary.com'],
  },
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  async rewrites() {
    return [
      {
        source: '/nakliye',
        destination: '/nakliye/index.html',
      },
      {
        source: '/nakliye/',
        destination: '/nakliye/index.html',
      },
    ];
  },
}

module.exports = nextConfig
