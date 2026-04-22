import type { Metadata } from "next";
import { ProaceSticker } from "@/components/ProaceSticker";

const GETAROUND_URL =
  "https://no.getaround.com/bilutleie/langhus/toyota-proace-varebil-1869520";

export const metadata: Metadata = {
  title: "Toyota Proace til leie — Langhus",
  description:
    "Elektrisk varebil til leie. 6,1 m³ lasterom, ca 280 km reell rekkevidde, hengerfeste + takstativ. Hentes på Langhus.",
  openGraph: {
    title: "Toyota Proace til leie — Langhus",
    description:
      "Elektrisk varebil til leie. 6,1 m³ lasterom, ca 280 km reell rekkevidde, hengerfeste + takstativ. Hentes på Langhus.",
    type: "website",
    locale: "nb_NO",
  },
};

const facts: { label: string; value: string }[] = [
  { label: "Rekkevidde (reelt)", value: "~280 km" },
  { label: "Lasterom", value: "6,1 m³" },
  { label: "Seter", value: "3" },
  { label: "Girkasse", value: "Automat" },
];

const weights: { label: string; value: string; note?: string }[] = [
  { label: "Tillatt totalvekt", value: "3 100 kg" },
  { label: "Nyttelast", value: "1 000 kg", note: "inkluderer tak + kulvekt" },
  { label: "Tilhenger (bremset)", value: "1 000 kg", note: "hengerens totalvekt" },
  { label: "Takstativ", value: "100 kg" },
];

const equipment = [
  "Hengerfeste",
  "Takstativ",
  "Vinterdekk",
  "Ryggekamera",
  "GPS",
  "Tempomat",
  "Bluetooth",
  "Klimaanlegg",
];

// Galleri-bilder. "wide" = landscape-bilde som spenner 2 kolonner på desktop
// for at grid-et skal balansere mellom portrett-tiles og landscape-tiles.
const gallery: { src: string; alt: string; wide?: boolean }[] = [
  {
    src: "/cars/proace/gallery/exterior-side.jpg",
    alt: "Toyota Proace — eksteriør fra siden med takstativ",
  },
  {
    src: "/cars/proace/gallery/exterior-rear.jpg",
    alt: "Toyota Proace — bakfra med Electric-logo",
  },
  {
    src: "/cars/proace/gallery/dashboard.jpg",
    alt: "Ratt og instrumentpanel",
    wide: true,
  },
  {
    src: "/cars/proace/gallery/cargo-front.jpg",
    alt: "Lasterom sett fra siden",
  },
  {
    src: "/cars/proace/gallery/cargo-side.jpg",
    alt: "Lasterom med hjulbue og skyvedør",
  },
  {
    src: "/cars/proace/gallery/cargo-back.jpg",
    alt: "Lasterom fra bakdørene",
  },
  {
    src: "/cars/proace/gallery/cargo-sliding.jpg",
    alt: "Lasterom gjennom skyvedør",
  },
];

export default function ProacePage() {
  return (
    <>
      {/* Full-bleed lys bakgrunn som overstyrer body sin dark surface + rutenett
          kun for denne siden. fixed + -z-10 holder den bak alt innhold men
          foran body-bakgrunnen. */}
      <div aria-hidden className="fixed inset-0 -z-10 bg-neutral-100" />

      <main className="px-6 pt-24 pb-16 md:px-12 md:pt-28 lg:px-20">
        {/* Hero */}
        <section className="flex min-h-[calc(100vh-6rem)] items-center">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col-reverse items-center gap-14 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
            <div className="flex w-full max-w-[560px] flex-col">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-500">
                Til leie · Langhus
              </p>

              <h1 className="mt-6 font-sans font-bold tracking-tighter text-neutral-900 text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.95]">
                Toyota <span className="block">Proace</span>
              </h1>

              <p className="mt-8 max-w-[44ch] text-[15px] leading-relaxed text-neutral-700 md:text-base">
                Elektrisk varebil til leie i Langhus. 6,1 m³ lasterom, ca 280 km
                reell rekkevidde. Hengerfeste, takstativ, automat, vinterdekk.
              </p>

              <div className="mt-10">
                <a
                  href={GETAROUND_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-full border border-neutral-900 bg-neutral-900 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-50 transition hover:bg-neutral-800"
                >
                  Reserver på GetAround
                  <span aria-hidden>→</span>
                </a>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-center lg:ml-auto">
              <ProaceSticker />
            </div>
          </div>
        </section>

        {/* Fakta — 4 raske tall */}
        <section aria-labelledby="facts" className="mx-auto mt-24 w-full max-w-[1200px]">
          <h2 id="facts" className="sr-only">
            Fakta
          </h2>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-neutral-300 bg-neutral-300 md:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-2 bg-neutral-100 p-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-neutral-500">
                  {f.label}
                </span>
                <span className="font-sans text-2xl font-semibold text-neutral-900 md:text-3xl">
                  {f.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Vekt og last */}
        <section
          aria-labelledby="vekt"
          className="mx-auto mt-20 grid w-full max-w-[1200px] gap-12 md:mt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-500">
              Vekt og last
            </p>
            <h2
              id="vekt"
              className="mt-4 font-sans text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl"
            >
              Hva kan den bære og dra?
            </h2>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-neutral-700">
              Proace er godkjent for solid last både i bilen og på henger. Men
              nyttelasten er felles — alt du legger på taket og kulvekten fra
              hengeren teller inn i den ene potten på 1 000 kg.
            </p>
          </div>

          <dl className="divide-y divide-neutral-300 border-y border-neutral-300">
            {weights.map((w) => (
              <div
                key={w.label}
                className="flex items-baseline justify-between gap-6 py-4"
              >
                <dt className="flex flex-col">
                  <span className="font-sans text-[15px] text-neutral-900">
                    {w.label}
                  </span>
                  {w.note && (
                    <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                      {w.note}
                    </span>
                  )}
                </dt>
                <dd className="font-mono text-xl font-semibold tabular-nums text-neutral-900 md:text-2xl">
                  {w.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Slik regner du det */}
        <section
          aria-labelledby="regn"
          className="mx-auto mt-20 w-full max-w-[1200px] md:mt-24"
        >
          <div className="rounded-lg border border-neutral-300 bg-neutral-50 p-8 md:p-10">
            <h2
              id="regn"
              className="font-sans text-xl font-semibold text-neutral-900 md:text-2xl"
            >
              Slik regner du det
            </h2>
            <ul className="mt-5 flex flex-col gap-3 text-[15px] leading-relaxed text-neutral-700">
              <li>
                <strong className="text-neutral-900">Nyttelast = alt du legger på.</strong>{" "}
                Last i varerommet + passasjerer + ting på takstativ + kulvekt fra
                henger (~70–80 kg). Alt summeres mot 1 000 kg.
              </li>
              <li>
                <strong className="text-neutral-900">
                  Tilhengervekt = hengerens totalvekt.
                </strong>{" "}
                En liten varetilhenger veier 200–300 kg tom, så du kan typisk
                laste 700–800 kg oppå før du treffer 1 000 kg-grensen.
              </li>
              <li>
                <strong className="text-neutral-900">Eksempel:</strong> takstativ
                med 100 kg, én passasjer (80 kg), tilkoblet henger (75 kg
                kulvekt) = 255 kg brukt før varerommet. Gjenstår 745 kg å laste
                inne i bilen.
              </li>
            </ul>
          </div>
        </section>

        {/* Utstyr */}
        <section
          aria-labelledby="utstyr"
          className="mx-auto mt-20 w-full max-w-[1200px] md:mt-24"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-500">
            Utstyr
          </p>
          <h2 id="utstyr" className="sr-only">
            Utstyr
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {equipment.map((item) => (
              <li
                key={item}
                className="rounded-full border border-neutral-300 bg-white px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-700"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Galleri — 3-kolonne grid, landscape-bildet spenner 2 kolonner.
            Portretter bruker aspect-[3/4], landscape aspect-[4/3] for å
            holde naturlig komposisjon. hover-tilt og zoom-effekt for et
            taktilt uttrykk uten at det stjeler fokus. */}
        <section
          aria-labelledby="galleri"
          className="mx-auto mt-20 w-full max-w-[1200px] md:mt-24"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-500">
            Galleri
          </p>
          <h2
            id="galleri"
            className="mt-4 font-sans text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl"
          >
            Bilder av bilen
          </h2>

          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {gallery.map((img) => (
              <figure
                key={img.src}
                className={`group relative overflow-hidden rounded-lg border border-neutral-300 bg-neutral-200 ${
                  img.wide
                    ? "col-span-2 aspect-[4/3]"
                    : "aspect-[3/4]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </figure>
            ))}
          </div>
        </section>

        {/* CTA nederst */}
        <section className="mx-auto mt-24 w-full max-w-[1200px] border-t border-neutral-300 py-16 text-center md:mt-32">
          <h2 className="font-sans text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl">
            Klar for å booke?
          </h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-[15px] leading-relaxed text-neutral-700">
            Booking, nøkkelhenting og forsikring går via GetAround. Hentes på
            Langhus.
          </p>
          <div className="mt-8">
            <a
              href={GETAROUND_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-full border border-neutral-900 bg-neutral-900 px-7 py-4 font-mono text-[11px] uppercase tracking-[0.25em] text-neutral-50 transition hover:bg-neutral-800"
            >
              Reserver på GetAround
              <span aria-hidden>→</span>
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
