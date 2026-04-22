"use client";

import { useEffect, useRef, useState } from "react";

// Sticker-maker — dev-verktøy for å lage die-cut-stickers.
//
// Last opp en PNG/JPG, juster:
//   - outline-bredde (morfologi-radius x/y i prosent av bildet)
//   - hjørne-rund (0 = følger silhuett, >0 = klipper til rundet rektangel)
//   - padding (ekstra luft rundt kanten)
//   - skygge
// Live-preview via SVG-filter (samme som brukt ellers på sida).
//
// Download-knappen rasteriserer via canvas: dilaterer alpha-kanalen N pixel
// i rent canvas-kode, fyller utvidelsen hvit, og limer originalbildet oppå.
// Det er en "riktig" die-cut — uavhengig av om browseren rendret SVG-filteret.

type Config = {
  radius: number; // px outline dilation
  cornerRadius: number; // px, hvis >0 → klipp til rundet rektangel
  padding: number; // px luft rundt før dilasjon
  shadow: number; // 0-1 skygge-opacity
  shadowBlur: number; // px
  shadowOffset: number; // px Y
};

const DEFAULTS: Config = {
  radius: 8,
  cornerRadius: 0,
  padding: 12,
  shadow: 0.45,
  shadowBlur: 14,
  shadowOffset: 6,
};

export default function StickerMakerPage() {
  const [config, setConfig] = useState<Config>(DEFAULTS);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [srcDims, setSrcDims] = useState<{ w: number; h: number } | null>(null);
  const [filename, setFilename] = useState("sticker");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setSrcUrl(url);
      const img = new Image();
      img.onload = () => setSrcDims({ w: img.naturalWidth, h: img.naturalHeight });
      img.src = url;
      setFilename(file.name.replace(/\.[^.]+$/, ""));
    };
    reader.readAsDataURL(file);
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const item = Array.from(e.clipboardData.items).find((it) =>
      it.type.startsWith("image/")
    );
    if (!item) return;
    const file = item.getAsFile();
    if (file) onFile(file);
  };

  const update = <K extends keyof Config>(key: K, val: Config[K]) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  // Rasteriser til canvas + last ned som PNG
  const download = async () => {
    if (!srcUrl || !srcDims || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = srcUrl;
    await img.decode();

    const pad = config.padding + config.radius + config.shadowBlur;
    const W = srcDims.w + pad * 2;
    const H = srcDims.h + pad * 2;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    // 1) Tegn bildet midlertidig for å få en alpha-maske
    const mask = document.createElement("canvas");
    mask.width = W;
    mask.height = H;
    const mctx = mask.getContext("2d")!;

    if (config.cornerRadius > 0) {
      // Rounded-rect clip mode
      const x = pad;
      const y = pad;
      const w = srcDims.w;
      const h = srcDims.h;
      const r = Math.min(config.cornerRadius, Math.min(w, h) / 2);
      mctx.beginPath();
      mctx.moveTo(x + r, y);
      mctx.arcTo(x + w, y, x + w, y + h, r);
      mctx.arcTo(x + w, y + h, x, y + h, r);
      mctx.arcTo(x, y + h, x, y, r);
      mctx.arcTo(x, y, x + w, y, r);
      mctx.closePath();
      mctx.fillStyle = "white";
      mctx.fill();
    } else {
      mctx.drawImage(img, pad, pad);
    }

    // 2) Dilater alpha N pixel — enkel shifted-draw approach
    const dilated = document.createElement("canvas");
    dilated.width = W;
    dilated.height = H;
    const dctx = dilated.getContext("2d")!;
    const r = Math.max(1, Math.round(config.radius));
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          dctx.drawImage(mask, dx, dy);
        }
      }
    }

    // 3) Erstatt alpha-silhuett med hvit
    dctx.globalCompositeOperation = "source-in";
    dctx.fillStyle = "white";
    dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = "source-over";

    // 4) Tegn skygge + hvit silhuett + original på endelig canvas
    if (config.shadow > 0) {
      ctx.save();
      ctx.shadowColor = `rgba(0, 0, 0, ${config.shadow})`;
      ctx.shadowBlur = config.shadowBlur;
      ctx.shadowOffsetY = config.shadowOffset;
      ctx.drawImage(dilated, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(dilated, 0, 0);
    }

    // 5) Original bilde (eller rundet klipp av bildet)
    if (config.cornerRadius > 0) {
      ctx.save();
      const x = pad;
      const y = pad;
      const w = srcDims.w;
      const h = srcDims.h;
      const rr = Math.min(config.cornerRadius, Math.min(w, h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, pad, pad);
      ctx.restore();
    } else {
      ctx.drawImage(img, pad, pad);
    }

    // 6) Last ned
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}-sticker.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  // Global paste-listener — du kan cmd-v hvor som helst på sida
  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      if (!e.clipboardData) return;
      const item = Array.from(e.clipboardData.items).find((it) =>
        it.type.startsWith("image/")
      );
      if (!item) return;
      const file = item.getAsFile();
      if (file) onFile(file);
    };
    window.addEventListener("paste", handler);
    return () => window.removeEventListener("paste", handler);
  }, []);

  return (
    <div
      onPaste={onPaste}
      className="min-h-screen bg-neutral-950 p-6 pt-24 text-white md:p-12 md:pt-28"
    >
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8">
        <header>
          <h1 className="font-sans text-3xl font-bold md:text-4xl">
            Sticker maker
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Last opp eller lim inn et bilde (PNG med transparent bakgrunn gir
            best resultat). Juster outline og skygge, last ned som PNG.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
          {/* Preview */}
          <div className="relative flex min-h-[400px] items-center justify-center rounded-lg border border-dashed border-white/15 bg-neutral-900/40 p-6">
            {srcUrl && srcDims ? (
              <StickerPreview src={srcUrl} dims={srcDims} config={config} />
            ) : (
              <div className="text-center text-sm text-white/50">
                <p>Dra inn et bilde, klikk for å velge, eller lim inn (⌘V)</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onFile(f);
                  }}
                  className="mt-4 block w-full text-sm text-white/70"
                />
              </div>
            )}
          </div>

          {/* Controls */}
          <aside className="flex flex-col gap-4 rounded-lg border border-white/10 bg-neutral-900/40 p-5 font-mono text-[11px]">
            <Slider
              label="Outline-bredde"
              value={config.radius}
              min={0}
              max={40}
              step={1}
              fmt={(v) => `${v}px`}
              onChange={(v) => update("radius", v)}
            />
            <Slider
              label="Hjørne-rund"
              value={config.cornerRadius}
              min={0}
              max={200}
              step={1}
              fmt={(v) => `${v}px`}
              onChange={(v) => update("cornerRadius", v)}
            />
            <p className="-mt-2 text-[10px] text-white/40">
              0 = følger silhuett. &gt;0 klipper til rundet rektangel.
            </p>
            <Slider
              label="Padding"
              value={config.padding}
              min={0}
              max={60}
              step={1}
              fmt={(v) => `${v}px`}
              onChange={(v) => update("padding", v)}
            />
            <Slider
              label="Skygge"
              value={config.shadow}
              min={0}
              max={1}
              step={0.05}
              fmt={(v) => v.toFixed(2)}
              onChange={(v) => update("shadow", v)}
            />
            <Slider
              label="Skygge-blur"
              value={config.shadowBlur}
              min={0}
              max={40}
              step={1}
              fmt={(v) => `${v}px`}
              onChange={(v) => update("shadowBlur", v)}
            />
            <Slider
              label="Skygge-offset Y"
              value={config.shadowOffset}
              min={0}
              max={30}
              step={1}
              fmt={(v) => `${v}px`}
              onChange={(v) => update("shadowOffset", v)}
            />

            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setConfig(DEFAULTS)}
                className="flex-1 rounded border border-white/20 py-1.5 text-white/70 hover:bg-white/5 hover:text-white"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={download}
                disabled={!srcUrl}
                className="flex-1 rounded border border-amber-300/60 bg-amber-300/10 py-1.5 text-amber-200 hover:bg-amber-300/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Last ned PNG
              </button>
            </div>

            {srcUrl && (
              <button
                type="button"
                onClick={() => {
                  setSrcUrl(null);
                  setSrcDims(null);
                }}
                className="rounded border border-white/15 py-1.5 text-white/50 hover:bg-white/5 hover:text-white/80"
              >
                Bytt bilde
              </button>
            )}
          </aside>
        </div>

        {/* Skjult canvas for rasterisering — ligger utenfor layouten */}
        <canvas ref={canvasRef} className="hidden" aria-hidden />
      </div>
    </div>
  );
}

// Live preview via SVG-filter — matcher die-cut-estetikken på resten av
// sida. Den endelige PNG-en genereres via canvas (se download-funksjonen),
// som er uavhengig av browserens SVG-filter-støtte.
function StickerPreview({
  src,
  dims,
  config,
}: {
  src: string;
  dims: { w: number; h: number };
  config: Config;
}) {
  const pad = config.padding + config.radius;
  const W = dims.w + pad * 2;
  const H = dims.h + pad * 2;
  const rx = config.radius / Math.max(W, H);
  const filterId = "sm-die-cut";
  const clipId = "sm-clip";

  return (
    <div
      style={{
        filter: `drop-shadow(0 ${config.shadowOffset}px ${config.shadowBlur}px rgba(0, 0, 0, ${config.shadow}))`,
        maxWidth: "min(100%, 600px)",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        <defs>
          <filter
            id={filterId}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
            primitiveUnits="objectBoundingBox"
          >
            <feMorphology
              in="SourceAlpha"
              operator="dilate"
              radius={`${rx} ${rx}`}
              result="expanded"
            />
            <feFlood floodColor="#ffffff" result="whiteFlood" />
            <feComposite
              in="whiteFlood"
              in2="expanded"
              operator="in"
              result="whiteShape"
            />
            <feMerge>
              <feMergeNode in="whiteShape" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {config.cornerRadius > 0 && (
            <clipPath id={clipId}>
              <rect
                x={pad}
                y={pad}
                width={dims.w}
                height={dims.h}
                rx={config.cornerRadius}
                ry={config.cornerRadius}
              />
            </clipPath>
          )}
        </defs>
        <g
          filter={`url(#${filterId})`}
          clipPath={config.cornerRadius > 0 ? `url(#${clipId})` : undefined}
        >
          <image
            href={src}
            x={pad}
            y={pad}
            width={dims.w}
            height={dims.h}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      </svg>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  fmt,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  fmt: (v: number) => string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex justify-between">
        <span className="text-white/70">{label}</span>
        <span className="tabular-nums text-white">{fmt(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-amber-300"
      />
    </label>
  );
}
