"use client";

import { useEffect } from "react";

// Sørger for at siden åpner med hero-seksjonen sentrert i viewporten.
// Siden har fortid over hero og nåtid under, så brukerstart = midten av sida.
// instant (ikke smooth) for at det ikke skal se ut som en scroll-animasjon
// på første lasting.

export function ScrollToHero() {
  useEffect(() => {
    // Kjør bare hvis siden ikke allerede har en scroll-posisjon (f.eks. fra
    // en hash-lenke eller tilbake-knapp).
    if (window.location.hash) return;
    if (window.scrollY > 0) return;

    const hero = document.getElementById("hero");
    if (!hero) return;

    // Hero er høyere enn ett viewport (220vh) fordi logoer fyller nedover
    // etter navn/portrett. Vi skal lande med TOPPEN av hero i viewport-topp,
    // ikke sentrere hele seksjonen — ellers havner brukeren midt i scatter-
    // området og viewport 1 (navn+portrett) synes ikke før man scroller opp.
    const rect = hero.getBoundingClientRect();
    const target = rect.top + window.scrollY;
    window.scrollTo({ top: Math.max(0, target), behavior: "instant" });
  }, []);

  return null;
}
