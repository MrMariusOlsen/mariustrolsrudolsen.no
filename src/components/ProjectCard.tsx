"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { TimelineSection as Section } from "@/data/timeline";

// Kompakt prosjekt-kort for horisontal scroll ved siden av hero.
// Mindre og tettere enn <TimelineSection> — tenk vertikalt polaroid-kort
// med bilde øverst og tekst + period-stempel under. Skal lesbart på ~480px
// bredde og får naturlig plass i en 55vw slide.
//
// bg-surface-raised gir kortet en subtil forhøyning mot den mørkere
// slide-bakgrunnen. Ikke shadow-tung, for å unngå sticker-aktig tyngde
// (stickerne er reservert for heroens logo-klynge og portrett).

// Wrapper som legger #die-cut-filteret rundt et cutout-bilde → hvit outline
// som følger silhuetten. Leser bildets intrinsiske dims for å sette riktig
// viewBox, slik at filter-radius (objectBoundingBox-fraksjon) gir samme
// outline-bredde uansett bildestørrelse.
function DieCutImage({ src, alt }: { src: string; alt: string }) {
  const [d, setD] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setD({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = src;
  }, [src]);
  if (!d) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${d.w} ${d.h}`}
      className="absolute inset-0 h-full w-full p-4"
      preserveAspectRatio="xMidYMid meet"
      style={{ overflow: "visible" }}
      role="img"
      aria-label={alt}
    >
      <g filter="url(#die-cut)">
        <image
          href={src}
          width={d.w}
          height={d.h}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
  );
}

export function ProjectCard({
  section,
  number,
}: {
  section: Section;
  number: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
      className="bg-surface-raised border-border-subtle w-full overflow-hidden rounded-xl border shadow-2xl"
    >
      {/* Bilde-slot — aspect 4:3 gir kompakt "polaroid-landscape"-feel.
          Placeholder vises hvis image mangler. */}
      <div className="bg-surface relative aspect-[4/3] overflow-hidden">
        <div className="border-border-subtle absolute inset-0 flex flex-col items-center justify-center gap-2">
          <span className="text-muted font-mono text-[10px] uppercase tracking-widest">
            Bilde · {section.slug}
          </span>
          <span className="text-muted text-xs">{section.period}</span>
        </div>
        {section.image && section.imageFit === "sticker" ? (
          <DieCutImage src={section.image} alt={section.imageAlt ?? ""} />
        ) : section.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={section.image}
            alt={section.imageAlt ?? ""}
            className={`absolute inset-0 h-full w-full ${
              section.imageFit === "contain" ? "object-contain p-4" : "object-cover"
            }`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : null}
      </div>

      {/* Tekst-blokk */}
      <div className="p-6 md:p-7">
        <div className="text-muted mb-2 font-mono text-[10px] uppercase tracking-widest">
          {String(number).padStart(2, "0")} / {section.period}
        </div>
        <h3 className="text-emphasis mb-3 font-sans text-xl font-semibold tracking-tight md:text-2xl">
          {section.title}
        </h3>
        <p className="text-default line-clamp-4 whitespace-pre-line text-[13px] leading-relaxed md:text-sm">
          {section.body}
        </p>
        {section.link && (
          <a
            href={section.link.href}
            {...(section.link.href.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="border-border text-subtle hover:text-emphasis hover:border-border-focus mt-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest transition"
          >
            {section.link.label}
          </a>
        )}
      </div>
    </motion.article>
  );
}
