import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permitir cualquier URL de imagen (externas o locales) almacenada en la base de datos
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  // Permitir túneles externos (ngrok, localtunnel, cloudflare) en desarrollo
  allowedDevOrigins: [
    "*.ngrok-free.dev",
    "*.ngrok.io",
    "*.ngrok.app",
    "*.loca.lt",
    "*.trycloudflare.com",
    "localhost:3000",
    "127.0.0.1:3000",
  ],
};

export default nextConfig;
