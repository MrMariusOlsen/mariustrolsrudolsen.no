"use client";

import { useId, useRef, useState } from "react";
import type { ComponentType, SVGProps } from "react";
import { motion } from "motion/react";
import type { TimelineSection as Section } from "@/data/timeline";
import { CoffeeStain } from "@/components/CoffeeStain";
import { PhotoWall } from "@/components/PhotoWall";
import { FilmGrain } from "@/components/FilmGrain";
import {
  LogoMicrosoft,
  LogoIntel,
  LogoHP,
  LogoNetscape,
  LogoMIRC,
  LogoRec,
  LogoWin95DesignedFor,
  LogoPCWorldBestITest,
  LogoApple,
  LogoClaude,
  LogoTesla,
  LogoDVin,
} from "@/components/Logos";

type LogoProps = Omit<SVGProps<SVGSVGElement>, "xmlns" | "viewBox"> & {
  height?: number;
  filterId?: string;
};

// Logo-registry for kapittel-spesifikke logoer. Microsoft og Netscape er
// wordmarks (bredt aspect) → bruker "die-cut-wide-thick" for ensartet outline.
// Timeline-logoer er større og har tykkere kant enn hero-klyngen — de står
// alene i seksjonen og tåler mer vekt.
const logoRegistry: Record<
  string,
  { Icon: ComponentType<LogoProps>; height: number; filterId?: string }
> = {
  microsoft: { Icon: LogoMicrosoft, height: 48, filterId: "die-cut-wide-thick" },
  intel: { Icon: LogoIntel, height: 112, filterId: "die-cut-thick" },
  hp: { Icon: LogoHP, height: 112, filterId: "die-cut-thick" },
  netscape: { Icon: LogoNetscape, height: 38, filterId: "die-cut-wide-thick" },
  mirc: { Icon: LogoMIRC, height: 112, filterId: "die-cut-thick" },
  // REC-logoen er ekstra bred (4.67:1) og raster — bruker smooth-varianten så
  // outline-kanten blir jevn uten trappetrinn fra anti-aliased PNG-alpha.
  rec: { Icon: LogoRec, height: 60, filterId: "die-cut-wide-thick-smooth" },
  // Win95 og PC World-merket er GIF-er med 1-bit-alpha — smooth-varianten
  // jevner ut pixelerte kanter før morphology-dilasjonen.
  win95: { Icon: LogoWin95DesignedFor, height: 112, filterId: "die-cut-thick-smooth" },
  "pc-world": { Icon: LogoPCWorldBestITest, height: 112, filterId: "die-cut-thick-smooth" },
  // "Creative work"-stickers distribuert til CV-seksjonene der de passer
  // (Apple → elektronikk-rep, Claude/Tesla/dVIN → FringeNode).
  apple: { Icon: LogoApple, height: 96, filterId: "die-cut-thick" },
  claude: { Icon: LogoClaude, height: 96, filterId: "die-cut-thick" },
  tesla: { Icon: LogoTesla, height: 96, filterId: "die-cut-thick" },
  dvin: { Icon: LogoDVin, height: 74, filterId: "die-cut-wide-thick" },
};

// Én seksjon i tidslinjen. Felles komponent for "past" og "present" — forskjell
// er bare i kontekst (hvilken side av hero den er plassert på).
//
// Kapasiteter (alle valgfrie, seksjonen tilpasser seg):
//   - bgImage:  full-bleed bakgrunn, automatisk mørk overlay for kontrast
//   - audio:    lydfil, rendres som subtil play/pause-knapp i seksjonshjørnet
//   - image:    hovedbilde med placeholder hvis mangler/404
//   - logos:    ekstra sticker-rad (f.eks. Rec + Detalj og Data)
//
// Animasjon: fade + lett y-bevegelse når seksjonen kommer inn i viewport.

export function TimelineSection({
  section,
  number,
  reverse = false,
  compact = false,
  hideBg = false,
}: {
  section: Section;
  number: number;
  reverse?: boolean;
  // compact reduserer vertikal padding når seksjonen er visuelt gruppert med forrige
  compact?: boolean;
  // hideBg undertrykker individuell bgImage-rendering (brukes når en parent
  // rendrer delt bakgrunn for to grupperte seksjoner)
  hideBg?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Stabile clipPath-IDer for rundete sticker-hjørner (unngår SSR-mismatch).
  const clipBase = useId().replace(/:/g, "");
  const primaryClipId = `clip-primary-${clipBase}`;
  const secondaryClipId = `clip-secondary-${clipBase}`;

  // Har vi faktisk innhold til bilde-slotten? Uten image/sticker/decor går
  // vi i "pure hero"-modus der bgImage er hovedmotivet og teksten sentreres.
  const hasImageSlot =
    !!section.image ||
    !!section.stickerLogo ||
    section.imageDecor === "attest";

  // Hero-modus: seksjonen skal bruke bgImage som filmisk bakgrunn og få
  // større padding, større typografi, filmkorn og subtil zoom-animasjon.
  const heroBg =
    !hideBg && !!section.bgImage && (!!section.stickerLogo || !hasImageSlot);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-15% 0px" }}
      transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
      className={`relative ${
        compact
          ? "pb-20 pt-6 md:pb-32 md:pt-10"
          : heroBg
            ? "min-h-[88vh] py-28 md:min-h-[92vh] md:py-40"
            : "py-20 md:py-32"
      }`}
      aria-labelledby={`section-${section.slug}`}
      id={section.slug}
    >
      {section.bgImage && !hideBg && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {heroBg ? (
            // Filmisk bg: subtil zoom-in på entry, mørkt overlegg, vignett,
            // filmkorn og myke fade-kanter topp/bunn for cinematisk innramming.
            // Alle verdier er bundet til CSS-variabler som HeroTuner kan
            // justere live — defaults via var(…, fallback).
            <>
              {/* Wrapper-opacity binder bg-bildet til CSS-var så motion-
                  animasjonen (scale/opacity fra 0→1) ikke overskriver det. */}
              <div
                className="absolute inset-0"
                style={{ opacity: "var(--hero-img-opacity, 0.85)" }}
              >
                <motion.img
                  src={section.bgImage}
                  alt=""
                  initial={{ scale: 1.12, opacity: 0 }}
                  whileInView={{ scale: 1.0, opacity: 1 }}
                  viewport={{ once: true, margin: "-15% 0px" }}
                  transition={{ duration: 1.6, ease: [0.2, 0, 0, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor:
                    "rgba(0, 0, 0, var(--hero-bg-darkness, 0.45))",
                }}
              />
              {/* Radial vignett */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent var(--hero-vignette-center, 30%), rgba(0, 0, 0, var(--hero-vignette-edge, 0.8)) 100%)",
                }}
              />
              {/* Topp/bunn-fade */}
              <div
                className="absolute inset-x-0 top-0"
                style={{
                  height: "var(--hero-fade-size, 128px)",
                  background:
                    "linear-gradient(to bottom, rgba(0, 0, 0, var(--hero-fade-darkness, 0.7)), transparent)",
                }}
              />
              <div
                className="absolute inset-x-0 bottom-0"
                style={{
                  height: "var(--hero-fade-size, 128px)",
                  background:
                    "linear-gradient(to top, rgba(0, 0, 0, var(--hero-fade-darkness, 0.7)), transparent)",
                }}
              />
              <FilmGrain />
            </>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={section.bgImage}
                alt=""
                className="h-full w-full object-cover opacity-30"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="from-surface via-surface/80 to-surface/60 absolute inset-0 bg-gradient-to-b" />
            </>
          )}
        </div>
      )}

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 md:px-12 lg:px-20">
        <div
          className={
            hasImageSlot
              ? `grid items-center gap-8 md:gap-16 ${
                  reverse
                    ? "md:grid-cols-[1fr_1.1fr]"
                    : "md:grid-cols-[1.1fr_1fr]"
                }`
              : "flex justify-center"
          }
        >
          {/* Bildekolonne — vises kun når vi har et image/sticker/decor.
              I pure hero-modus står tekstkolonnen alene sentrert. */}
          {hasImageSlot && (
          <div
            className={`relative aspect-[4/5] ${
              section.imageDecor === "attest" || section.stickerLogo
                ? "flex items-center justify-center"
                : "bg-surface-raised overflow-hidden rounded-md"
            } ${reverse ? "md:order-2" : ""}`}
          >
            {section.stickerLogo ? (
              // Sticker-modus: logoen beholder sin egen (hvite) bakgrunn,
              // hjørnene rundes via SVG clipPath, og die-cut-filteret gir
              // en hvit vignett rundt det rundete rektangelet. Eventuell
              // sekundær sticker (wordmark o.l.) plasseres absolutt-
              // posisjonert nederst i slotten.
              <div className="relative flex h-full w-full items-center justify-center">
                <motion.div
                  initial={{ opacity: 0, y: 24, rotate: 0 }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    rotate: section.stickerLogo.rotate ?? -7,
                  }}
                  viewport={{ once: true, margin: "-10% 0px" }}
                  transition={{
                    delay: 0.2,
                    duration: 0.7,
                    ease: [0.2, 0, 0, 1],
                  }}
                  whileHover={{
                    rotate: (section.stickerLogo.rotate ?? -7) * 0.3,
                    y: -6,
                  }}
                  role="img"
                  aria-label={section.stickerLogo.alt}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox={`0 0 ${section.stickerLogo.w} ${section.stickerLogo.h}`}
                    height={section.stickerLogo.height ?? 420}
                    style={{ overflow: "visible", display: "block" }}
                    aria-hidden
                  >
                    <defs>
                      <clipPath id={primaryClipId}>
                        <rect
                          x={0}
                          y={0}
                          width={section.stickerLogo.w}
                          height={section.stickerLogo.h}
                          rx={section.stickerLogo.radius ?? 30}
                          ry={section.stickerLogo.radius ?? 30}
                        />
                      </clipPath>
                    </defs>
                    <g
                      filter="url(#die-cut)"
                      clipPath={`url(#${primaryClipId})`}
                    >
                      <image
                        href={section.stickerLogo.src}
                        width={section.stickerLogo.w}
                        height={section.stickerLogo.h}
                        preserveAspectRatio="xMidYMid slice"
                      />
                    </g>
                  </svg>
                </motion.div>

                {section.stickerLogoSecondary && (
                  <motion.div
                    initial={{ opacity: 0, y: 16, rotate: 0 }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      rotate: section.stickerLogoSecondary.rotate ?? 5,
                    }}
                    viewport={{ once: true, margin: "-10% 0px" }}
                    transition={{
                      delay: 0.55,
                      duration: 0.6,
                      ease: [0.2, 0, 0, 1],
                    }}
                    whileHover={{
                      rotate:
                        (section.stickerLogoSecondary.rotate ?? 5) * 0.3,
                      y: -4,
                    }}
                    role="img"
                    aria-label={section.stickerLogoSecondary.alt}
                    className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/3"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox={`0 0 ${section.stickerLogoSecondary.w} ${section.stickerLogoSecondary.h}`}
                      height={section.stickerLogoSecondary.height ?? 110}
                      style={{ overflow: "visible", display: "block" }}
                      aria-hidden
                    >
                      <defs>
                        <clipPath id={secondaryClipId}>
                          <rect
                            x={0}
                            y={0}
                            width={section.stickerLogoSecondary.w}
                            height={section.stickerLogoSecondary.h}
                            rx={section.stickerLogoSecondary.radius ?? 35}
                            ry={section.stickerLogoSecondary.radius ?? 35}
                          />
                        </clipPath>
                      </defs>
                      <g
                        filter="url(#die-cut)"
                        clipPath={`url(#${secondaryClipId})`}
                      >
                        <image
                          href={section.stickerLogoSecondary.src}
                          width={section.stickerLogoSecondary.w}
                          height={section.stickerLogoSecondary.h}
                          preserveAspectRatio="xMidYMid slice"
                        />
                      </g>
                    </svg>
                  </motion.div>
                )}
              </div>
            ) : section.imageDecor === "attest" ? (
              // Attest: mindre, skrå, med kaffekopp-flekk inne på papiret.
              // Papir "ligger på skrivebordet" mot den atmosfæriske bakgrunnen.
              <div
                className="relative"
                style={{
                  width: "78%",
                  transform: "rotate(-6.5deg)",
                  filter:
                    "drop-shadow(0 8px 14px rgba(0,0,0,0.55)) drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
                }}
              >
                {section.image && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={section.image}
                    alt={section.imageAlt ?? ""}
                    className="block h-auto w-full"
                  />
                )}
                {/* Kaffekopp-flekk: plassert inne på papiret, oppe til høyre
                    men et godt stykke inn fra kanten — naturlig sted for
                    kopp-avtrykk. multiply gjør at flekken absorberer papirets
                    farge i stedet for å ligge som et sticker oppå. */}
                <div
                  className="pointer-events-none absolute"
                  style={{
                    top: "14%",
                    right: "18%",
                    width: "22%",
                    mixBlendMode: "multiply",
                  }}
                >
                  <CoffeeStain size={120} rotate={22} />
                </div>
              </div>
            ) : (
              <>
                <div className="border-border-subtle absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 overflow-hidden rounded-md border">
                  <span className="text-muted font-mono text-[10px] uppercase tracking-widest">
                    Bilde · {section.slug}
                  </span>
                  <span className="text-muted text-xs">{section.period}</span>
                </div>
                {section.image && (
                  <div className="relative z-10 h-full w-full overflow-hidden rounded-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={section.image}
                      alt={section.imageAlt ?? ""}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
          )}

          {/* Tekstkolonne. I pure hero-modus (uten bilde-slot) gir vi den
              en max-bredde så den ikke strekker seg over full container. */}
          <div
            className={`${hasImageSlot && reverse ? "md:order-1" : ""} ${
              !hasImageSlot ? "max-w-[640px]" : ""
            }`}
          >
            <div className="text-muted mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
              <span>
                {String(number).padStart(2, "0")} / {section.period}
              </span>
              {section.audio && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="border-border text-subtle hover:text-emphasis hover:border-border-focus flex items-center gap-2 rounded-full border px-3 py-1 normal-case tracking-normal transition"
                  aria-label={isPlaying ? "Pause musikk" : "Spill musikk"}
                >
                  <span aria-hidden>{isPlaying ? "⏸" : "▶"}</span>
                  <span className="text-[10px]">
                    {isPlaying ? "Pause" : "Spill musikk"}
                  </span>
                </button>
              )}
            </div>

            <h2
              id={`section-${section.slug}`}
              className={`text-emphasis mb-6 font-sans font-semibold tracking-tight ${
                heroBg
                  ? "text-4xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] md:text-6xl lg:text-7xl"
                  : "text-3xl md:text-4xl"
              }`}
            >
              {section.title}
            </h2>

            <p
              className={`text-default max-w-[56ch] whitespace-pre-line leading-relaxed ${
                heroBg
                  ? "text-base drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] md:text-lg"
                  : "text-[15px] md:text-base"
              }`}
            >
              {section.body}
            </p>

            {/* Valgfri utgående lenke — rendres som liten pill-knapp */}
            {section.link && (
              <a
                href={section.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="border-border text-subtle hover:text-emphasis hover:border-border-focus mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest transition"
              >
                {section.link.label}
              </a>
            )}

            {/* Skjult audio-element — styres av play-knappen */}
            {section.audio && (
              <audio
                ref={audioRef}
                src={section.audio}
                preload="none"
                onEnded={() => setIsPlaying(false)}
              />
            )}

            {/* Ekstra logoer: samme scrapbook-layout som hero-stickerne —
                flex-wrap, per-item rotasjon med varierte vinkler, og hover-
                vippe. Gir sammenhengende sticker-estetikk gjennom hele sida. */}
            {section.logos && section.logos.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-10 md:gap-12">
                {section.logos.map((logoSlug, i) => {
                  const entry = logoRegistry[logoSlug];
                  if (!entry) return null;
                  // Samme rotasjons-variasjon som hero LogoScrapbook
                  const rotations = [-6, 4, -3, 7, -5, 5];
                  const rot = rotations[i % rotations.length];
                  return (
                    <motion.div
                      key={logoSlug}
                      initial={{ opacity: 0, y: 16, rotate: 0 }}
                      whileInView={{ opacity: 1, y: 0, rotate: rot }}
                      viewport={{ once: true }}
                      transition={{
                        delay: 0.3 + i * 0.08,
                        duration: 0.5,
                        ease: [0.2, 0, 0, 1],
                      }}
                      whileHover={{ rotate: rot * 0.3, y: -4 }}
                      aria-label={logoSlug}
                    >
                      <entry.Icon
                        height={entry.height}
                        filterId={entry.filterId}
                      />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Fotovegg under hovedinnholdet. Mindre og dempet — sekundært
            innhold som utdyper seksjonen uten å stjele fokus. */}
        {section.photoWall && section.photoWall.length > 0 && (
          <div className="mx-auto mt-14 max-w-[560px] md:mt-20">
            <PhotoWall
              photos={section.photoWall}
              variant={section.photoWallVariant ?? "polaroid"}
            />
          </div>
        )}
      </div>
    </motion.section>
  );
}
