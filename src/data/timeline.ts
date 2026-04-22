// Timeline = livshistorie + CV (fortid, over hero) og pågående prosjekter
// (nåtid, under hero). Bruker én datastruktur for begge sider av hero for å
// gjøre det enkelt å omorganisere eller flytte seksjoner mellom fortid/nåtid.
//
// "past" rendres i DOM over hero, i stigende kronologisk rekkefølge (eldst
// øverst på siden). Når bruker scroller opp fra hero, møter de først FringeNode
// (som bro), så eldre prosjekter lenger opp.
//
// "present" rendres under hero, i prioritert rekkefølge — viktigste/mest
// synlige prosjekter først.
//
// Felt:
//   slug        — unikt id, brukes til filnavn og ankere
//   era         — "past" eller "present"
//   title       — seksjonstittel (overskrift)
//   period      — når dette foregikk/foregår (stempel i toppen av seksjonen)
//   body        — brødtekst, faktabasert, 3-6 linjer. Marker "TODO:" der vi
//                 trenger mer input fra deg.
//   image       — /media/<slug>.jpg (bilde eller video). Tomme seksjoner viser
//                 placeholder-ramme til bildet er lastet opp.
//   imageAlt    — alt-tekst for skjermleser
//   bgImage     — full-bleed bakgrunnsbilde, lagt bak teksten med overlay
//   audio       — lydfil som spilles av (med play-knapp) når seksjonen er i view
//   logos       — slugs for ekstra logoer å vise (Rec, Detalj og Data osv.)

export type TimelineSection = {
  slug: string;
  era: "past" | "present";
  title: string;
  period: string;
  body: string;
  image?: string;
  imageAlt?: string;
  bgImage?: string;
  audio?: string;
  logos?: string[];
  // "attest" = mindre + tiltet + kaffekopp-flekk (historisk dokument-estetikk)
  imageDecor?: "attest";
  // Valgfri utgående lenke (f.eks. prosjektets egen nettside). Rendres som
  // liten pill-knapp under brødteksten, åpner i ny fane med rel=noopener.
  link?: { href: string; label: string };
  // Stor, tiltet sticker som erstatter bilde-slotten. Brukes når bgImage er
  // hero-bildet og man vil ha logoen som "merkelapp" oppå. Bakgrunnen
  // beholdes (ikke transparentert) — kantene rundes via clipPath og
  // die-cut-filteret gir en hvit vignett rundt det rundete rektangelet.
  // src = sti til PNG/JPG (med sin egen bakgrunn, typisk hvit).
  // radius = avrunding i viewBox-enheter.
  stickerLogo?: {
    src: string;
    alt: string;
    w: number;
    h: number;
    height?: number; // rendret høyde i px, default 420
    rotate?: number; // grader, default -7
    radius?: number; // hjørne-radius i viewBox-enheter, default 30
  };
  // Ekstra mindre sticker plassert over hero-bildet, komplementær til
  // stickerLogo. Brukes f.eks. for en wordmark-variant ved siden av et
  // hovedmerke. Plasseres absolutt nederst-høyre i bilde-slotten.
  stickerLogoSecondary?: {
    src: string;
    alt: string;
    w: number;
    h: number;
    height?: number; // default 110
    rotate?: number; // default 5
    radius?: number; // default 35
  };
  // Hvordan image skaleres i sin slot.
  //   "cover"   = fyller (standard), kan beskjære
  //   "contain" = viser hele bildet (nyttig for cutout-PNG på fargebg)
  //   "sticker" = contain + die-cut hvit outline rundt silhuetten
  imageFit?: "cover" | "contain" | "sticker";
  // Fotovegg — scrapbook-collage under seksjonsteksten.
  photoWall?: { src: string; alt: string }[];
  // "polaroid" = hvit ramme + tydelig skygge (standard).
  // "subtle"   = tynn kant, lav opasitet — bilder føles som bakgrunn.
  photoWallVariant?: "polaroid" | "subtle";
};

// Fortid (over hero). Rekkefølgen under = rekkefølgen i DOM top→bottom,
// som også er stigende kronologisk (eldst øverst).
const past: TimelineSection[] = [
  {
    slug: "vaktmann",
    era: "past",
    title: "Båtvakt på marina",
    period: "Tenårene",
    body: `Jeg tok på meg noen jobber for båteiere om å ta deres turnus som båtvakt på marinaen. Det ble fort penger, og det var godt betalt. Så godt betalt ble det at marinaen på ekstraordinært møte valgte å endre vedtektene slik at jeg ikke kunne gjøre det lenger.`,
    bgImage: "/media/vaktmann.jpg",
    stickerLogo: {
      src: "/logos/satre-batforening.png",
      alt: "Sætre Båtforening — stiftet 1962",
      w: 210,
      h: 203,
      height: 280,
      rotate: -6,
      radius: 24,
    },
    imageAlt: "Sætre Båtforening — luftfoto av marinaen",
  },
  {
    slug: "rec-computers",
    era: "past",
    title: "Rec Computers",
    period: "Sent 90-tall",
    body: `Bygde PC-er på det som på den tiden var ett av verdens mest avanserte samlebånd for bygging av elektronikk. En tid da datamaskiner besto av enkeltkomponenter: ram-moduler, cpu-er, lydkort, grafikkort og nettverkskort.`,
    bgImage: "/bg/rec-verksted-vinter.png",
    image: "/media/rec-computers.jpg",
    imageAlt: "Rec Computers-verksted",
    logos: ["rec", "hp", "mirc", "win95"],
  },
  {
    slug: "detalj-og-data",
    era: "past",
    title: "Detalj@data",
    period: "1997 – 2001",
    body: `Teknisk service- og PC-produkter. Oppgradering, modifisering og reparasjon av stasjonære og bærbare datamaskiner. Installasjon og tilrettelegging av Microsoft-operativsystemer. Administrasjon av kontorstøttesystemet Microsoft Office.`,
    image: "/media/rec-computers-attest.png",
    imageAlt: "Attest fra Detalj@data datert 23. januar 2003",
    logos: ["microsoft", "intel", "netscape", "pc-world"],
    imageDecor: "attest",
  },
  {
    slug: "hjemmestudio",
    era: "past",
    title: "Hjemmestudio",
    period: "Tenårene",
    body: `Vi bygde oss et eget lite hjemmestudio og lagde musikk. Vi brukte utallige timer på å lære opptak, miksing og produksjon. Her ble det spilt inn hiphop, punk og rock.`,
    bgImage: "/media/hjemmestudio.jpg",
    stickerLogo: {
      src: "/logos/sokkelesten-studio.png",
      alt: "Sokkelesten Studio",
      w: 535,
      h: 167,
      height: 130,
      rotate: -5,
      radius: 22,
    },
    imageAlt: "Hjemmestudio med mikser, CRT-monitorer og headset",
    audio: "/audio/hjemmestudio.mp3", // MANGLER — se spørsmål
    photoWall: [
      { src: "/media/studio/1.jpg", alt: "Studio-bilde 1" },
      { src: "/media/studio/2.jpg", alt: "Studio-bilde 2" },
      { src: "/media/studio/3.jpg", alt: "Studio-bilde 3" },
      { src: "/media/studio/4.jpg", alt: "Studio-bilde 4" },
      { src: "/media/studio/5.jpg", alt: "Studio-bilde 5" },
      { src: "/media/studio/6.jpg", alt: "Studio-bilde 6" },
    ],
  },
  {
    slug: "fix-it",
    era: "past",
    title: "Reparasjon av elektronikk",
    period: "Sent 2000-tall",
    body: `Da smarttelefoner var nye og skjermene skjøre, begynte jeg å reparere dem for folk rundt meg. Rykte gikk, og det ble en liten forretning. Lærte å kjøpe deler, prise en tjeneste og håndtere kunder.`,
    bgImage: "/media/electronics-hero.jpg",
    imageAlt: "Flat-lay av elektronikk-prosjekt: Arduino, ledninger, loddekort og Making Things Talk-boken",
    logos: ["apple"],
    photoWall: [
      { src: "/media/electronics/1.jpg", alt: "Verkstedbord med gammel gitarforsterker, tang og verktøy" },
      { src: "/media/electronics/2.jpg", alt: "Reparasjonsbord med multimeter, fjernkontroller og elektronikk-deler" },
    ],
    photoWallVariant: "subtle",
  },
  {
    slug: "peakleather",
    era: "past",
    title: "Peik Leather",
    period: "Tidlig 2010-tall",
    body: `Håndlagde skinnbelter i premiumlær — hver detalj gjennomtenkt for å vare. Startet etter en frustrerende jakt på et skikkelig belte: fant bare dårlig kvalitet eller overprisede dressbelter. Dro til skinnhandler, undersøkte markedet og etablerte Peik Leather. Lær fra utvalgte leverandører som patinerer seg vakkert over tid.`,
    bgImage: "/media/peakleather.jpg",
    stickerLogo: {
      src: "/logos/peik-leather.png",
      alt: "Peik Leather-logo (P-monogram)",
      w: 399,
      h: 581,
      height: 420,
      rotate: -7,
      radius: 32,
    },
    stickerLogoSecondary: {
      src: "/logos/peik-leather-wordmark.png",
      alt: "Peik Leather — Made by humans, crafted to last",
      w: 1702,
      h: 460,
      height: 130,
      rotate: 4,
      radius: 40,
    },
    imageAlt: "Peik Leather — stabel med håndlagde skinnbelter",
    link: { href: "https://peikleather.com/", label: "peikleather.com ↗" },
  },
  {
    slug: "bi-ledelse",
    era: "past",
    title: "Bachelor of Management",
    period: "Slutten av 20-årene",
    body: `Bygge opp en god forståelse av organisasjoner og selskapsbygging, prosjektledelse, økonomi og endringsledelse samt HRM.`,
    image: "/media/bi.jpg",
    imageAlt: "BI Handelshøyskolen — logo på bygningsfasade",
  },
  {
    slug: "fringenode-founding",
    era: "past",
    title: "FringeNode",
    period: "2025",
    body: `Etablerte FringeNode AS i 2025 med et ønske om å bygge et selskap spesialisert på disruptive technology og innovasjon. At tech, AI og smartkontrakter hører til fremtiden er helt klart, men hvordan det henger sammen var foreløpig ikke så tydelig. Fokus på å bygge og investere i systemer som gjør ting mer effektive, samt å finne og kunne tilby broen mellom disse teknologiene, er formålet.`,
    image: "/media/fringenode.jpg",
    imageAlt: "FringeNode-konsept: humanoid ved arbeidsbord med smartkontrakter, AI og satellittutstyr",
    logos: ["claude", "tesla", "dvin"],
  },
];

// Nåtid (under hero). Rekkefølge = prioritert — viktigste prosjekter først.
const present: TimelineSection[] = [
  {
    slug: "bilutleie",
    era: "present",
    title: "Leiebil",
    period: "Pågående",
    body: `Leier ut Toyota Proace-varebilen til privatmarkedet. Fleksibel booking, enkel overlevering og full innsikt i turen via egen side.`,
    image: "/cars/proace/front-cutout.png",
    imageAlt: "Toyota Proace-varebil med fjernet bakgrunn",
    imageFit: "sticker",
    link: { href: "/proace", label: "proace-siden →" },
  },
  {
    slug: "solbakken-14",
    era: "present",
    title: "Solbakken 14",
    period: "Bosted",
    body: `Hjemmet og basen. Hvit trehytte i Oslo-marka med utsikt ned mot fjorden.

    TODO: hva du vil si om huset — prosjekter, planer, historie?`,
    image: "/places/solbakken-14.png",
    imageAlt: "Solbakken 14 hus i landskapet",
  },
  {
    slug: "storsand",
    era: "present",
    title: "Storsand — reke- og sjømatmiddag",
    period: "Pågående",
    body: `Arrangerer reke- og sjømatmiddager på Storsand med havutsikt. Frakt til stedet enten med båt eller bil.

    TODO: hva slags middag — privat selskap, åpen event, pakkeløsning? Hvor mange per gang? Hvordan bookes det?`,
    image: "/media/storsand.jpg",
    imageAlt: "Reke- og sjømatmiddag på Storsand",
  },
  {
    slug: "airbnb",
    era: "present",
    title: "AirBnb-leilighet",
    period: "Pågående",
    body: `Leier ut leilighet via AirBnb.

    TODO: hvor, hvor ofte, hva slags gjester.`,
    image: "/media/airbnb.jpg",
    imageAlt: "AirBnb-leilighet",
  },
  {
    slug: "radio-lora-starlink",
    era: "present",
    title: "Radio, LoRa og Starlink",
    period: "Hobbyprosjekt",
    body: `Eksperimenterer med amatørradio, LoRa (long-range, low-power radio) og Starlink. Fordi resiliente kommunikasjonssystemer er interessante, og fordi det er gøy å bygge ting som virker uten mobilnett.

    TODO: hva konkret — hvilke LoRa-noder, radiofrekvenser/lisens, Starlink-oppsett.`,
    image: "/media/radio-lora.jpg",
    imageAlt: "Radio-/LoRa-/Starlink-oppsett",
  },
];

export const timeline = { past, present };
