import type { ReactNode } from "react";
import { Hero } from "@/components/Hero";
import { InterestsSection } from "@/components/InterestsSection";
import { TimelineSection } from "@/components/TimelineSection";
import { VideoBg } from "@/components/VideoBg";
import { ScrollToHero } from "@/components/ScrollToHero";
import { timeline, type TimelineSection as Section } from "@/data/timeline";

// Forsiden — enkel vertikal flyt med tydelige seksjoner:
//   1. #timeline-past    → CV-historie (eldst øverst)
//   2. #hero             → 100vh, horisontal scroll inne:
//                          slide 1 = navn + portrett + video-bg
//                          slide 2..N = prosjekt-kort (bg-surface, zigzag)
//   3. #interests        → logo-scatter med video-bg (~110vh)
//   4. footer
//
// Hver seksjon står alene — ingen sticky som krysser seksjonsgrenser,
// ingen negative margins. Hero inneholder horisontal scroll internt;
// det blokkerer ikke dokumentets vertikale scroll (overflow-y: hidden
// i horisontal-container, men body scroll fortsetter normalt).
// Video-bakgrunnen i hero og interests er separate instanser som deler
// samme fil (cachet etter første last) → visuell kontinuitet uten
// komplisert scroll-logikk.

function renderPastSections(sections: Section[]): ReactNode[] {
  const elements: ReactNode[] = [];
  let i = 0;
  while (i < sections.length) {
    const section = sections[i];
    const next = sections[i + 1];
    const isRecDetaljPair =
      section.slug === "rec-computers" && next?.slug === "detalj-og-data";

    if (isRecDetaljPair) {
      elements.push(
        <div
          key="rec-dd-group"
          className="relative"
          aria-labelledby="section-rec-computers"
        >
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={section.bgImage}
              alt=""
              className="h-full w-full object-cover"
              style={{ opacity: "var(--hero-img-opacity, 0.85)" }}
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundColor:
                  "rgba(0, 0, 0, var(--hero-bg-darkness, 0.45))",
              }}
            />
            {/* Vignett — radial gradient mørkner kantene */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, transparent var(--hero-vignette-center, 30%), rgba(0, 0, 0, var(--hero-vignette-edge, 0.8)) 100%)",
              }}
            />
          </div>
          <div className="relative z-10">
            <TimelineSection
              section={section}
              number={i + 1}
              reverse={i % 2 === 1}
              hideBg
            />
            <TimelineSection
              section={next}
              number={i + 2}
              reverse={(i + 1) % 2 === 1}
              hideBg
              compact
            />
          </div>
        </div>
      );
      i += 2;
      continue;
    }

    elements.push(
      <TimelineSection
        key={section.slug}
        section={section}
        number={i + 1}
        reverse={i % 2 === 1}
      />
    );
    i += 1;
  }
  return elements;
}

export default function Home() {
  return (
    <>
      <ScrollToHero />

      <main id="timeline-past">{renderPastSections(timeline.past)}</main>

      {/* Hero + Interests deler én video-bakgrunn som "følger med" nedover.
          Sticky h-screen pinnes til viewport-topp mens wrapperen er i
          viewport, og slipper naturlig når vi er forbi interests.
          Innholdet overlapper via marginTop: -100vh. */}
      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden"
        >
          <VideoBg />
        </div>
        <div className="relative z-10" style={{ marginTop: "-100vh" }}>
          <Hero />
          <InterestsSection />
        </div>
      </div>

      <footer className="border-border-subtle mt-12 border-t px-6 py-12 md:px-12 md:py-16 lg:px-20">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <div className="text-muted font-mono text-[11px] uppercase tracking-widest">
            Marius Trolsrud Olsen · Oslo
          </div>
          <nav
            aria-label="Sosiale lenker"
            className="text-subtle flex items-center gap-5 font-mono text-[11px] uppercase tracking-widest"
          >
            <a href="/proace" className="hover:text-emphasis transition">
              Proace til leie
            </a>
            <span aria-hidden className="text-muted">
              ·
            </span>
            <a
              href="mailto:post@mariustrolsrudolsen.no"
              className="hover:text-emphasis transition"
            >
              post@mariustrolsrudolsen.no
            </a>
            <span aria-hidden className="text-muted">
              ·
            </span>
            <a
              href="https://www.linkedin.com/in/mariustrolsrudolsen/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emphasis transition"
            >
              LinkedIn
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
