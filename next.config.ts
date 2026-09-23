import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dcurormjmbbdxddcvlzd.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        // Avatar Google (untuk user yang login via Google OAuth)
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
