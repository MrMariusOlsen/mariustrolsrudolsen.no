// Genererer kutte-klare SVG-decaler for Toyota Proace-utleie.
//
// Outputs til public/decals/proace/:
//   qr.svg        — QR-kode, 150×150 mm (peker til /p)
//   url.svg       — URL-wordmark, 200×30 mm
//   badge.svg     — "LEIEBIL LOKALT · 280 KM · 6,1 M³", 250×40 mm
//   cameo4.svg    — Kombinert kutt-fil for Silhouette Cameo 4:
//                   QR + "LEIEBIL LOKALT" + kort URL i ett design, 150×245 mm
//
// Format: rent svart på transparent, én farge, alle med fysiske mm-enheter.
// Tekst er rendret som <text>-elementer — må konverteres til path i
// Silhouette Studio / kutte-programvaren før kutting (Object → Convert to Path).
//
// Kjør: node scripts/generate-proace-decals.mjs

import QRCode from "qrcode";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import chalk from "chalk";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");
const OUT_DIR = join(ROOT, "public/decals/proace");

// Kort URL (via Next.js redirect /p → /proace). Sparer 5 tegn mot full path.
const SHORT_URL = "mariustrolsrudolsen.no/p";
const QR_TARGET = `https://${SHORT_URL}`;

// --- utils -----------------------------------------------------------------

function ensureDir(path) {
  mkdirSync(path, { recursive: true });
}

function write(name, content) {
  const filepath = join(OUT_DIR, name);
  writeFileSync(filepath, content);
  console.log(chalk.green("✓"), chalk.dim(`public/decals/proace/${name}`));
}

// Genererer QR som en liste av <rect>-er i moduler. Returnerer også antall
// moduler (inkl. margin) så kaller kan plassere den i parent-SVG med riktig
// viewBox.
async function qrModules(text, margin = 2) {
  const svg = await QRCode.toString(text, {
    type: "svg",
    errorCorrectionLevel: "H",
    margin,
    color: { dark: "#000000", light: "#00000000" },
  });
  const viewBoxMatch = svg.match(/viewBox="([^"]+)"/);
  if (!viewBoxMatch) {
    throw new Error("QRCode SVG output mangler viewBox — kan ikke skalere.");
  }
  // viewBox formats as "0 0 N N"
  const [, , w] = viewBoxMatch[1].split(" ").map(Number);
  const pathMatch = svg.match(/<path[^/]+\/>/);
  if (!pathMatch) {
    throw new Error("QRCode SVG output mangler path.");
  }
  return { modules: w, pathElement: pathMatch[0] };
}

// --- QR alone --------------------------------------------------------------

async function generateQrSvg() {
  const { modules, pathElement } = await qrModules(QR_TARGET);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="150mm" viewBox="0 0 ${modules} ${modules}" shape-rendering="crispEdges">${pathElement}</svg>`;
  write("qr.svg", svg);
}

// --- URL wordmark ----------------------------------------------------------

function generateUrlSvg() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200mm" height="30mm" viewBox="0 0 200 30">
  <style>
    .label { font-family: 'JetBrains Mono', 'Courier New', Courier, monospace; font-weight: 700; font-size: 14px; fill: #000000; letter-spacing: 0.3px; }
  </style>
  <text x="100" y="20" text-anchor="middle" class="label">${SHORT_URL}</text>
</svg>
`;
  write("url.svg", svg);
}

// --- Spec-badge ------------------------------------------------------------

function generateBadgeSvg() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250mm" height="40mm" viewBox="0 0 250 40">
  <style>
    .spec { font-family: 'JetBrains Mono', 'SF Mono', 'Menlo', monospace; font-weight: 700; font-size: 14px; fill: #000000; letter-spacing: 2px; }
  </style>
  <text x="125" y="26" text-anchor="middle" class="spec">LEIEBIL LOKALT · 280 KM · 6,1 M³</text>
</svg>
`;
  write("badge.svg", svg);
}

// --- Kombinert Cameo 4 kutt-fil --------------------------------------------

// Én SVG klar til å importeres i Silhouette Studio. Layout (alle mm):
//   QR:              y=0 → y=150   (150×150)
//   [gap]            y=150 → y=170
//   LEIEBIL LOKALT:  y=170 → y=200 (font-size ~22, caps)
//   [gap]            y=200 → y=220
//   URL:             y=220 → y=240 (font-size ~11)
//   [pad]            y=240 → y=245
//
// Total: 150×245 mm — passer fint på Cameo 4 sin 12x12" (305×305 mm) mat.
async function generateCameoSvg() {
  const { modules, pathElement } = await qrModules(QR_TARGET);
  // QR-en er i sitt eget koordinatsystem (0..modules). Vi skalerer den til
  // 150mm via transform=scale(150/modules). translate(0,0) plasserer den
  // i toppen av den felles 150mm-brede kanvassen.
  const scale = 150 / modules;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="245mm" viewBox="0 0 150 245" shape-rendering="crispEdges">
  <style>
    .headline { font-family: 'JetBrains Mono', 'Courier New', Courier, monospace; font-weight: 700; font-size: 18px; letter-spacing: 2.5px; fill: #000000; }
    .url { font-family: 'JetBrains Mono', 'Courier New', Courier, monospace; font-weight: 700; font-size: 11px; letter-spacing: 0.4px; fill: #000000; }
  </style>

  <!-- QR-kode: skalert fra QR-modul-grid til 150mm-kvadrat -->
  <g transform="translate(0,0) scale(${scale})">
    ${pathElement}
  </g>

  <!-- Overskrift: "LEIEBIL LOKALT" sentrert under QR -->
  <text x="75" y="192" text-anchor="middle" class="headline">LEIEBIL LOKALT</text>

  <!-- Kort URL under overskriften -->
  <text x="75" y="230" text-anchor="middle" class="url">${SHORT_URL}</text>
</svg>
`;
  write("cameo4.svg", svg);
}

// --- run -------------------------------------------------------------------

async function main() {
  ensureDir(OUT_DIR);
  console.log(chalk.bold("Genererer decal-er"), chalk.dim(`→ ${QR_TARGET}`));
  await generateQrSvg();
  generateUrlSvg();
  generateBadgeSvg();
  await generateCameoSvg();
  console.log(
    chalk.yellow("⚠"),
    chalk.dim(
      "Import i Silhouette Studio → marker tekst → Object > Convert to Path → send til kutt."
    )
  );
}

main().catch((err) => {
  console.error(chalk.red("✗"), err);
  process.exit(1);
});
