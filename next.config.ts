import type { NextConfig } from "next";

// Turbopack plukker feil workspace-root pga. en lockfile høyere oppe i
// hjemmekatalogen. Vi låser root til prosjektmappen via process.cwd()
// (Next kjører alltid fra prosjektrot, så dette er trygt).
const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  // Kort URL til Proace-utleiesiden: /p → /proace (308 permanent).
  // Brukes i decal-er slik at vi slipper å skrive hele /proace-pathen.
  async redirects() {
    return [
      {
        source: "/p",
        destination: "/proace",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
