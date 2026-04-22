"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { PortraitSticker } from "@/components/PortraitSticker";
import { ProjectCard } from "@/components/ProjectCard";
import { timeline } from "@/data/timeline";

// Hero — 100vh seksjon med horisontal scroll på innsiden.
//
// Slide 1 (100vw): navn + portrett med video-bakgrunn (kun på denne sliden)
// Slide 2..N (55vw): prosjekt-kort med bg-surface. Annenhver topp/bunn-
//                    aligned → zigzag-tempo når man scroller sideveis.
//                    bg-surface gjør slidene opake så hero-videoen ikke
//                    lekker gjennom horisontalt.
//
// Interests er en separat seksjon under hero (InterestsSection) — ikke
// inkludert her. Vertikal scroll ut av hero → interests.

export function Hero() {
  const projects = timeline.present;
  const base = timeline.past.length;
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Låser body-scroll når man er forbi slide 1 (prosjekt-slides).
  // Ide: vertikal scroll gir mening kun på slide 1 (opp til CV, ned til
  // interests). På prosjekt-sliden låses body så brukeren ikke "faller ut"
  // av hero uten å scrolle tilbake til slide 1 først. Terskelen = 50 % av
  // viewport-bredden slik at overgangen sentreres i slide 1.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const update = () => {
      const onFirstSlide = scroller.scrollLeft < window.innerWidth * 0.5;
      document.body.style.overflowY = onFirstSlide ? "" : "hidden";
    };

    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.body.style.overflowY = "";
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative h-screen w-full shrink-0 overflow-hidden"
      aria-label="Hero og prosjekter"
    >
      <div
        ref={scrollerRef}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Slide 1: navn + portrett. Video-bg rendres *ikke* lokalt her —
            den kommer fra sticky-wrapperen rundt Hero + InterestsSection i
            page.tsx, slik at videoen følger med ned gjennom begge seksjonene. */}
        <div
          className="relative h-full shrink-0 snap-start overflow-hidden"
          style={{ width: "100vw" }}
        >
          <div className="relative z-10 flex h-full items-center px-6 md:px-12 lg:px-20">
            <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-12 md:gap-16 lg:flex-row lg:items-center lg:gap-20">
              <div className="flex flex-col">
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }}
                  className="font-sans font-bold tracking-tighter text-white text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.9] drop-shadow-[0_2px_18px_rgba(0,0,0,0.5)]"
                >
                  <span className="block">Marius</span>
                  <span className="block">Trolsrud</span>
                  <span className="block">Olsen</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.6 }}
                  className="mt-8 max-w-[40ch] text-[15px] leading-relaxed text-white/80 md:mt-10 md:text-base"
                >
                  Gründer og vibecoder. Bygger systemer, selskaper og produkter
                  med AI — og investerer i det samme. Basert i Oslo.
                </motion.p>
              </div>

              <div className="flex items-center justify-center lg:ml-auto lg:shrink-0">
                <PortraitSticker />
              </div>
            </div>
          </div>

          {/* ↑ Tidslinje (toppen av slide 1) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="absolute left-1/2 top-20 z-20 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-white/60"
            aria-hidden
          >
            <motion.span
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
              ↑
            </motion.span>
            <span>Tidslinje</span>
          </motion.div>

          {/* → Prosjekter (høyre side av slide 1) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="absolute right-6 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 md:right-10"
            aria-hidden
          >
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
              className="text-xl"
            >
              →
            </motion.span>
            <span>Prosjekter</span>
          </motion.div>

          {/* ↓ Creative Work (bunnen av slide 1) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60"
            aria-hidden
          >
            <span>Creative</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
              className="text-xl"
            >
              ↓
            </motion.span>
          </motion.div>
        </div>

        {/* Slides 2..N: prosjekt-kort (55vw, zigzag, bg-surface dekker video).
            Større vertikal forskjell: alignTop klistret nær topp (pt-12),
            alignBottom klistret nær bunn (pb-12). Gir markant zigzag-tempo. */}
        {projects.map((section, i) => {
          const alignTop = i % 2 === 0;
          return (
            <div
              key={section.slug}
              className={`bg-surface relative flex h-full shrink-0 snap-start px-6 md:px-10 ${
                alignTop
                  ? "items-start pt-10 md:pt-14"
                  : "items-end pb-10 md:pb-14"
              }`}
              style={{ width: "55vw" }}
            >
              <div className="mx-auto w-full max-w-[460px]">
                <ProjectCard section={section} number={base + i + 1} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
