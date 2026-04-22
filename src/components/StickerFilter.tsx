// SVG-filtre for die-cut sticker-effekt.
//
// Bruker primitiveUnits="objectBoundingBox" slik at radius tolkes som fraksjoner
// av elementets boundingbox. Det gir ensartet outline-tykkelse på tvers av SVG-er
// med forskjellig viewBox (24x24 for simpleicons, 266x101 for wordmarks).
//
// Vi har to varianter:
//   #die-cut      – standard (radius=0.02), for kvadratiske logoer og bilder
//   #die-cut-wide – justert for wide wordmarks (dVIN) der x-radius skaleres ned
//                   slik at horisontal outline blir like tykk som vertikal
//
// Kjede:
//   1. Dilater alfa-kanal → silhuett litt større enn motivet
//   2. Fyll den hvit (selve sticker-papiret)
//   3. Myk skygge under (blur 4% + offset 3% dy)
//   4. Komponer: skygge bak, hvit silhuett, original artwork på topp

function DieCutFilter({
  id,
  radiusX,
  radiusY,
  smooth = false,
}: {
  id: string;
  radiusX: number;
  radiusY: number;
  // smooth=true kjører en pre-blur + re-terskling på SourceAlpha før dilasjon,
  // slik at rastere/GIF-er med hard 1-bit-alpha får jevn anti-aliased kant
  // i stedet for trapp-kanter. Rene SVG-er trenger ikke dette.
  smooth?: boolean;
}) {
  return (
    <filter
      id={id}
      x="-30%"
      y="-30%"
      width="160%"
      height="160%"
      primitiveUnits="objectBoundingBox"
      colorInterpolationFilters="sRGB"
    >
      {smooth && (
        <>
          {/* Jevn ut harde GIF/raster-kanter: blur + stram terskling tilbake
              til solid alpha, slik at morphology etterpå får et rent input. */}
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation="0.004"
            result="blurAlpha"
          />
          <feComponentTransfer in="blurAlpha" result="smoothAlpha">
            <feFuncA type="linear" slope="12" intercept="-4" />
          </feComponentTransfer>
        </>
      )}
      <feMorphology
        in={smooth ? "smoothAlpha" : "SourceAlpha"}
        operator="dilate"
        radius={`${radiusX} ${radiusY}`}
        result="expanded"
      />
      <feFlood floodColor="#ffffff" result="whiteFlood" />
      <feComposite
        in="whiteFlood"
        in2="expanded"
        operator="in"
        result="whiteShape"
      />
      <feGaussianBlur in="expanded" stdDeviation="0.04" result="shadowBlur" />
      <feComponentTransfer in="shadowBlur" result="shadow">
        <feFuncA type="linear" slope="0.5" />
      </feComponentTransfer>
      <feOffset in="shadow" dx="0" dy="0.03" result="shadowOffset" />
      <feMerge>
        <feMergeNode in="shadowOffset" />
        <feMergeNode in="whiteShape" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

export function StickerFilter() {
  return (
    <svg
      aria-hidden
      style={{
        position: "absolute",
        width: 0,
        height: 0,
        pointerEvents: "none",
      }}
    >
      <defs>
        {/* Standard: likt i begge akser — passer kvadratiske elementer */}
        <DieCutFilter id="die-cut" radiusX={0.02} radiusY={0.02} />
        {/* Wide: x-radius redusert for wordmarks der 2% av bredden blir for
            tykt i pikseltermer sammenlignet med 2% av høyden. dVIN har
            aspect ~2.6:1, så 0.012x holder horisontal outline ≈ vertikal. */}
        <DieCutFilter id="die-cut-wide" radiusX={0.012} radiusY={0.03} />
        {/* Thick-varianter for timeline-logoer der klistremerkene står alene
            i seksjonen og tåler/ønsker en mer markant kant enn hero-klyngen. */}
        <DieCutFilter id="die-cut-thick" radiusX={0.035} radiusY={0.035} />
        <DieCutFilter id="die-cut-wide-thick" radiusX={0.02} radiusY={0.05} />
        {/* Smooth-varianter for raster/GIF-logoer (REC, Win95-badge, PC World).
            Pre-blur på alpha gir jevn kant i stedet for pixelerte trappetrinn.
            Radius er satt bevisst bredere enn de ordinære thick-variantene så
            raster-stickerne får mer visuell tyngde mot bakgrunnen. */}
        <DieCutFilter
          id="die-cut-thick-smooth"
          radiusX={0.06}
          radiusY={0.06}
          smooth
        />
        <DieCutFilter
          id="die-cut-wide-thick-smooth"
          radiusX={0.032}
          radiusY={0.085}
          smooth
        />
      </defs>
    </svg>
  );
}
