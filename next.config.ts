import type { NextConfig } from "next";
import productRedirects from "./src/data/product-redirects.json";

const nextConfig: NextConfig = {
  // Duplicate product pages merged on 15 Nov 2026: old URL -> the page we kept (301).
  async redirects() {
    return Object.entries(productRedirects as Record<string, string>).map(([from, to]) => ({
      source: `/products/${from}`,
      destination: `/products/${to}`,
      permanent: true,
    }));
  },
  experimental: {
    scrollRestoration: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.keplertech.ae',
        pathname: '/wp-content/**',
      },
      {
        protocol: 'https',
        hostname: 'en.canon-cna.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'static.epson.co.ke',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'epson.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
