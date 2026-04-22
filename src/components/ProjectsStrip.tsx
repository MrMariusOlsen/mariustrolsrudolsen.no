"use client";

import { ProjectCard } from "@/components/ProjectCard";
import { timeline } from "@/data/timeline";

// Prosjekter — horisontal scroll-strip, alltid én viewport høy.
// Kortene er kompakte (55vw brede med maks 480 px innhold), og annenhver
// kort er toppjustert eller bunn-justert → zigzag-tempo når man scroller
// sideveis.
//
// bg-surface gjør strip-en opak så den ikke deler video-bg med hero over.

export function ProjectsStrip() {
  const projects = timeline.present;
  const base = timeline.past.length;

  return (
    <section
      id="projects"
      aria-label="Pågående prosjekter"
      className="bg-surface relative w-full shrink-0 overflow-hidden"
      style={{ height: "100vh" }}
    >
      <div className="absolute left-6 top-20 z-10 font-mono text-[11px] uppercase tracking-[0.25em] text-white/50 md:left-12 lg:left-20">
        Pågående prosjekter — scroll horisontalt →
      </div>

      <div className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {projects.map((section, i) => {
          const alignTop = i % 2 === 0;
          return (
            <div
              key={section.slug}
              className={`relative flex h-full shrink-0 snap-start px-6 md:px-10 ${
                alignTop
                  ? "items-start pt-32 md:pt-36"
                  : "items-end pb-16 md:pb-20"
              }`}
              style={{ width: "55vw" }}
            >
              <div className="mx-auto w-full max-w-[480px]">
                <ProjectCard section={section} number={base + i + 1} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
