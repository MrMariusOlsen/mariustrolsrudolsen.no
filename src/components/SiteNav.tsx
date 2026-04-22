"use client";

import { useEffect, useState } from "react";

// Glassaktig sticky top-nav. Fast posisjon, backdrop-blur, tynn bunnkant.
// Blir noe mer dempet når siden scrolles ned — små visuelle cue om at vi
// ikke lenger er øverst. Navigasjonslenker peker på seksjoner i siden
// (timeline-past, hero, timeline-present).
//
// Bruker fixed (ikke sticky) fordi hero-videoen er full-bleed bak og vi
// vil ha navet *over* alt på samme z-lag uansett hvor man er i dokumentet.

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label="Hovedmeny"
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-white/10 bg-black/40 backdrop-blur-xl"
          : "border-white/5 bg-black/20 backdrop-blur-lg"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 py-3.5 md:px-12 md:py-4 lg:px-20">
        <a
          href="#hero"
          className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/90 transition hover:text-white"
        >
          MTO<span className="text-white/40"> · Oslo</span>
        </a>
        <div className="hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70 md:flex">
          <a href="#timeline-past" className="transition hover:text-white">
            Tidslinje
          </a>
          <a href="#hero" className="transition hover:text-white">
            Nå
          </a>
          <a
            href="mailto:post@mariustrolsrudolsen.no"
            className="rounded-full border border-white/20 px-3.5 py-1.5 text-white/90 transition hover:border-white/50 hover:bg-white/10"
          >
            Kontakt
          </a>
        </div>
      </div>
    </nav>
  );
}
