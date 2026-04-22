"use client";

import { useId } from "react";

// Kaffekopp-flekk — inline SVG med organisk feel.
// Bruker feTurbulence + feDisplacementMap for å deformere sirkelen naturlig,
// ingen perfekte matematiske kurver.
//
// ID-en kommer fra Reacts useId() som er stabil mellom server og klient
// (unngår hydration-mismatch). Seed kan overstyres via prop; defaulter til
// et fast tall slik at rendering er deterministisk uten client/server-drift.

export function CoffeeStain({
  size = 100,
  rotate = 18,
  seed = 3,
  className = "",
}: {
  size?: number;
  rotate?: number;
  seed?: number;
  className?: string;
}) {
  // useId gir en stabil, unik identifier på tvers av SSR og hydration.
  // Vi renser den til et SVG-id-trygt format (fjerner ":").
  const rawId = useId();
  const id = `coffee-rough-${rawId.replace(/:/g, "")}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      className={className}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <defs>
        {/* Turbulens-basert forskyvning — gjør glatte kurver organiske */}
        <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06"
            numOctaves="2"
            seed={seed}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      <g filter={`url(#${id})`}>
        {/* Hovedring — tettere på venstre side (hvor koppen satt i ro), fader til høyre */}
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke="#5a341a"
          strokeWidth="6"
          strokeDasharray="140 18 8 40 60 15"
          strokeDashoffset="10"
          opacity="0.55"
        />
        {/* Sekundær ring — litt utenfor, tynnere — den ytre kant-linjen av kaffen */}
        <circle
          cx="50"
          cy="50"
          r="37"
          fill="none"
          stroke="#4a2a15"
          strokeWidth="2"
          strokeDasharray="80 25 20 40 30 60"
          opacity="0.4"
        />
        {/* Pølete — hvor koppen kantret og ga mer kaffe på én side */}
        <path
          d="M 20 45 Q 18 52 22 58 Q 26 62 32 60"
          fill="#6b3f1f"
          opacity="0.35"
        />
        {/* Liten drip nederst-venstre */}
        <circle cx="22" cy="68" r="2" fill="#5a341a" opacity="0.5" />
        <circle cx="18" cy="72" r="1.2" fill="#5a341a" opacity="0.4" />
        {/* Svak indre tåke — hint om hvor koppens bunn rørte papiret */}
        <circle cx="50" cy="50" r="30" fill="#8b5a2b" opacity="0.06" />
      </g>
    </svg>
  );
}
