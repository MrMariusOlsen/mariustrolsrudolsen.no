"use client";

import { FilmGrain } from "@/components/FilmGrain";

// Video-bakgrunn + mørke overlay + filmkorn. Absolutt-posisjonert innenfor
// nærmeste positioned ancestor (vanligvis en seksjon med `relative`).
// Reusable helper — brukes separat i Hero og InterestsSection.

export function VideoBg() {
  return (
    <>
      <video
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden
      >
        <source src="/video/klovn.webm" type="video/webm" />
        <source src="/video/klovn.mp4" type="video/mp4" />
      </video>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/85 via-black/60 to-black/90" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.85)_100%)]" />
      <FilmGrain />
    </>
  );
}
