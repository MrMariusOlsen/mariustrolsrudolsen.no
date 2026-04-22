// Subtil filmkorn-overlay. Et inline SVG med feTurbulence genererer støy
// som ligger over hele hero-seksjonen med lav opasitet og mix-blend-mode
// overlay — gir en filmisk tekstur uten å dekke innholdet.
//
// Rendres som fixed background-image via data-URL i stedet for en absolutt
// posisjonert SVG, slik at kornet ikke fanger pekerhendelser og ikke
// legger til DOM-noder i innholdsflyten.

export function FilmGrain() {
  // SVG turbulence-noise, inline som data-URL så den kan settes som
  // background-image. numOctaves=2 gir fin-kornet støy, baseFrequency
  // styrer hvor tett kornet er.
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>
    <filter id='n'>
      <feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/>
      <feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/>
    </filter>
    <rect width='100%' height='100%' filter='url(#n)'/>
  </svg>`;

  const dataUrl = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[2] mix-blend-overlay"
      style={{
        backgroundImage: dataUrl,
        backgroundSize: "220px 220px",
        opacity: "var(--hero-grain-opacity, 0.18)",
      }}
    />
  );
}
