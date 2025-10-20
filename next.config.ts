import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configure workspace root for Vercel compatibility
  outputFileTracingRoot: '/Users/mac/Documents/AI Project/vton-GLM',

  turbopack: process.env.NODE_ENV === 'development' ? {
    // Only enable turbopack root in development
  } : undefined,

  // Environment variables that should be available on the client side
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },

  // Image domains (add your external image domains here)
  images: {
    domains: [
      'yarrqckhcwbretpmuktx.supabase.co', // Supabase storage
      'api.pixelcut.ai', // Pixelcut API
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'yarrqckhcwbretpmuktx.supabase.co',
        port: '',
        pathname: '/storage/v1/object/**',
      },
    ],
  },

  // Enable React strict mode
  reactStrictMode: true,

  // Handle trailing slashes
  trailingSlash: false,

  // Disable TypeScript checking during build for deployment
  typescript: {
    // !! WARN !!
    // This feature is experimental and may introduce breaking changes.
    // You can disable this check in development if you want.
    ignoreBuildErrors: true,
  },

  // Disable ESLint checking during build for deployment
  eslint: {
    // !! WARN !!
    // This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;