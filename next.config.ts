import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/experience", destination: "/#listen", permanent: true },
      { source: "/explore", destination: "/#library", permanent: true },
      { source: "/library", destination: "/#library", permanent: true },
      { source: "/albums/:id", destination: "/#library", permanent: true },
      { source: "/about", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
