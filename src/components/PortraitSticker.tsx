"use client";

import { motion } from "motion/react";

// Portrett-sticker — samme die-cut-effekt som merkelogoene, men med rasterbilde
// av Marius i stedet for SVG-logo. Bildet har transparent bakgrunn (fjernet
// med rembg), så alfa-kanalen matcher faktisk silhuett → filteret lager
// hvit die-cut langs profilen, ikke en firkant.
//
// Dobbel størrelse mot tidligere (528 px vs 264 px) og speilvendt horisontalt
// — scaleX(-1) på selve SVG-en slik at bildet + die-cut-outline flippes
// sammen, uten å forstyrre motion.div-ens rotasjons-/hover-animasjon.

const IMG_WIDTH = 852;
const IMG_HEIGHT = 922;

export function PortraitSticker({ height = 528 }: { height?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate: -4 }}
      transition={{
        delay: 0.2,
        duration: 0.6,
        ease: [0.2, 0, 0, 1],
      }}
      whileHover={{ rotate: -1, y: -6 }}
      role="img"
      aria-label="Marius Trolsrud Olsen"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${IMG_WIDTH} ${IMG_HEIGHT}`}
        height={height}
        style={{ overflow: "visible", display: "block", transform: "scaleX(-1)" }}
        aria-hidden
      >
        <g filter="url(#die-cut)">
          <image
            href="/me/marius.png"
            width={IMG_WIDTH}
            height={IMG_HEIGHT}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      </svg>
    </motion.div>
  );
}
