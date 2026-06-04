import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "jade-ready-catshark-142.mypinata.cloud", // Unblocks the default gateway
        pathname: "/ipfs/**",
      },
      // {
      //   protocol: "https",
      //   hostname: "ipfs.io", // Unblocks the default gateway
      // },
      // {
      //   protocol: "https",
      //   hostname: "gateway.pinata.cloud", // Unblocks Pinata's gateway (faster!)
      // },
    ],
  },
};

export default nextConfig;
