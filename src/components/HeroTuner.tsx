"use client";

import { useEffect, useState } from "react";
import {
  LAYOUT_EDITOR_EVENT,
  clearOffsets,
  exportOffsetsCode,
  getLayoutEditorEnabled,
  setLayoutEditorEnabled,
} from "@/hooks/useLayoutEditor";

// Dev-verktøy: live-justering av hero-seksjonenes visuelle lag.
// Skriver CSS-custom-properties på <html>, som TimelineSection og FilmGrain
// leser via var(--name, fallback). Verdiene persistes i localStorage så
// innstillingene overlever reload. "Copy"-knappen legger riktige tall på
// utklippstavlen så du enkelt kan hardkode dem i CSS/kode når du er fornøyd.
//
// Mountes kun i development — se layout.tsx.

type TuningValues = {
  imgOpacity: number;
  bgDarkness: number;
  vignetteCenter: number; // prosent, hvor stor "åpen" sone i midten
  vignetteEdge: number; // 0–1, hvor mørk ytterkanten er
  fadeSize: number; // px, høyden på topp/bunn-fade
  fadeDarkness: number; // 0–1, hvor mørk topp/bunn-faden er
  grainOpacity: number; // 0–1, filmkorn-intensitet
};

const DEFAULTS: TuningValues = {
  imgOpacity: 0.85,
  bgDarkness: 0.45,
  vignetteCenter: 30,
  vignetteEdge: 0.8,
  fadeSize: 128,
  fadeDarkness: 0.7,
  grainOpacity: 0.18,
};

const STORAGE_KEY = "hero-tuner-v1";

function apply(v: TuningValues) {
  const r = document.documentElement.style;
  r.setProperty("--hero-img-opacity", v.imgOpacity.toString());
  r.setProperty("--hero-bg-darkness", v.bgDarkness.toString());
  r.setProperty("--hero-vignette-center", `${v.vignetteCenter}%`);
  r.setProperty("--hero-vignette-edge", v.vignetteEdge.toString());
  r.setProperty("--hero-fade-size", `${v.fadeSize}px`);
  r.setProperty("--hero-fade-darkness", v.fadeDarkness.toString());
  r.setProperty("--hero-grain-opacity", v.grainOpacity.toString());
}

export function HeroTuner() {
  const [values, setValues] = useState<TuningValues>(DEFAULTS);
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [dragMode, setDragMode] = useState(false);
  const [posCopied, setPosCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = { ...DEFAULTS, ...JSON.parse(saved) } as TuningValues;
        setValues(parsed);
        apply(parsed);
      } else {
        apply(DEFAULTS);
      }
    } catch {
      apply(DEFAULTS);
    }
    // Sync drag-modus med lagret state
    const syncDragMode = () => setDragMode(getLayoutEditorEnabled());
    syncDragMode();
    window.addEventListener(LAYOUT_EDITOR_EVENT, syncDragMode);
    return () => window.removeEventListener(LAYOUT_EDITOR_EVENT, syncDragMode);
  }, []);

  const update = (key: keyof TuningValues, val: number) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val };
      apply(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const reset = () => {
    setValues(DEFAULTS);
    apply(DEFAULTS);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULTS));
    } catch {}
  };

  const copy = async () => {
    const code = [
      "/* Hero tuner values — lim inn i globals.css under :root { ... } */",
      `--hero-img-opacity: ${values.imgOpacity};`,
      `--hero-bg-darkness: ${values.bgDarkness};`,
      `--hero-vignette-center: ${values.vignetteCenter}%;`,
      `--hero-vignette-edge: ${values.vignetteEdge};`,
      `--hero-fade-size: ${values.fadeSize}px;`,
      `--hero-fade-darkness: ${values.fadeDarkness};`,
      `--hero-grain-opacity: ${values.grainOpacity};`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-[100] rounded-full border border-white/20 bg-black/80 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-white/85 backdrop-blur-md hover:bg-black/95"
        title="Åpne Hero tuner"
      >
        Hero tuner
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-72 flex-col gap-3 rounded-lg border border-white/15 bg-black/90 p-4 font-mono text-[11px] text-white/85 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="font-bold uppercase tracking-widest">Hero tuner</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-white/50 hover:text-white"
          aria-label="Lukk"
        >
          ×
        </button>
      </div>

      <Slider
        label="Bg-bilde opasitet"
        value={values.imgOpacity}
        min={0}
        max={1}
        step={0.01}
        fmt={(v) => v.toFixed(2)}
        onChange={(v) => update("imgOpacity", v)}
      />
      <Slider
        label="Mørkt overlegg"
        value={values.bgDarkness}
        min={0}
        max={1}
        step={0.01}
        fmt={(v) => v.toFixed(2)}
        onChange={(v) => update("bgDarkness", v)}
      />
      <Slider
        label="Vignett, åpen midt (%)"
        value={values.vignetteCenter}
        min={0}
        max={80}
        step={1}
        fmt={(v) => `${v}%`}
        onChange={(v) => update("vignetteCenter", v)}
      />
      <Slider
        label="Vignett, ytterkant"
        value={values.vignetteEdge}
        min={0}
        max={1}
        step={0.01}
        fmt={(v) => v.toFixed(2)}
        onChange={(v) => update("vignetteEdge", v)}
      />
      <Slider
        label="Topp/bunn-fade (px)"
        value={values.fadeSize}
        min={0}
        max={300}
        step={4}
        fmt={(v) => `${v}px`}
        onChange={(v) => update("fadeSize", v)}
      />
      <Slider
        label="Fade mørke"
        value={values.fadeDarkness}
        min={0}
        max={1}
        step={0.01}
        fmt={(v) => v.toFixed(2)}
        onChange={(v) => update("fadeDarkness", v)}
      />
      <Slider
        label="Filmkorn"
        value={values.grainOpacity}
        min={0}
        max={0.5}
        step={0.01}
        fmt={(v) => v.toFixed(2)}
        onChange={(v) => update("grainOpacity", v)}
      />

      <div className="mt-1 flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="flex-1 rounded border border-white/20 py-1.5 text-white/70 hover:bg-white/5 hover:text-white"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={copy}
          className="flex-1 rounded border border-white/20 py-1.5 text-white/70 hover:bg-white/5 hover:text-white"
        >
          {copied ? "Kopiert!" : "Copy CSS"}
        </button>
      </div>

      <div className="mt-2 flex flex-col gap-2 border-t border-white/15 pt-3">
        <div className="flex items-center justify-between">
          <span className="uppercase tracking-widest text-white/70">
            Flytt bildene
          </span>
          <button
            type="button"
            onClick={() => setLayoutEditorEnabled(!dragMode)}
            className={`rounded-full border px-3 py-0.5 text-[10px] uppercase tracking-widest transition ${
              dragMode
                ? "border-amber-300 bg-amber-300/20 text-amber-200"
                : "border-white/20 text-white/70 hover:bg-white/5 hover:text-white"
            }`}
            aria-pressed={dragMode}
          >
            {dragMode ? "På" : "Av"}
          </button>
        </div>
        {dragMode && (
          <p className="text-[10px] leading-tight text-white/50">
            Dra hvilket som helst element med stiplet omriss for å flytte det.
            Posisjonene lagres lokalt.
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              clearOffsets();
            }}
            className="flex-1 rounded border border-white/20 py-1.5 text-white/70 hover:bg-white/5 hover:text-white"
          >
            Nullstill
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(exportOffsetsCode());
                setPosCopied(true);
                setTimeout(() => setPosCopied(false), 1500);
              } catch {}
            }}
            className="flex-1 rounded border border-white/20 py-1.5 text-white/70 hover:bg-white/5 hover:text-white"
          >
            {posCopied ? "Kopiert!" : "Copy pos"}
          </button>
        </div>
      </div>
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
        className="w-full accent-white"
      />
    </label>
  );
}
