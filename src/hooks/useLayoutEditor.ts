"use client";

import { useEffect, useState } from "react";

// Delt dev-verktøy for å flytte elementer visuelt. HeroTuner toggler modus,
// og komponenter som ønsker å være dragbare kaller useLayoutEditor(id) for
// å få:
//   - enabled   : true når drag-modus er på
//   - offset    : lagret { x, y }-forskyvning (relativt til elementets
//                 naturlige posisjon)
//   - commit    : kall når bruker slutter å dra, lagrer ny offset i
//                 localStorage og varsler andre faner/instanser
//
// Persisteres i localStorage. Broadcast via custom event gjør at flere
// komponenter (tuner + draggables) holdes i synk i samme fane.

const DRAG_MODE_KEY = "layout-editor-enabled";
const OFFSETS_KEY = "layout-editor-offsets";
export const LAYOUT_EDITOR_EVENT = "layout-editor-change";

export type Offset = { x: number; y: number };
export type OffsetMap = Record<string, Offset>;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(DRAG_MODE_KEY) === "1";
}

function readAll(): OffsetMap {
  if (typeof window === "undefined") return {};
  return safeParse<OffsetMap>(localStorage.getItem(OFFSETS_KEY), {});
}

function writeAll(map: OffsetMap) {
  if (typeof window === "undefined") return;
  localStorage.setItem(OFFSETS_KEY, JSON.stringify(map));
  window.dispatchEvent(new Event(LAYOUT_EDITOR_EVENT));
}

export function setLayoutEditorEnabled(v: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DRAG_MODE_KEY, v ? "1" : "0");
  window.dispatchEvent(new Event(LAYOUT_EDITOR_EVENT));
}

export function getLayoutEditorEnabled(): boolean {
  return readEnabled();
}

export function exportOffsetsCode(): string {
  const map = readAll();
  const keys = Object.keys(map).sort();
  if (keys.length === 0) return "// Ingen flytta elementer.";
  const lines = keys.map(
    (k) => `  "${k}": { x: ${map[k].x.toFixed(1)}, y: ${map[k].y.toFixed(1)} },`
  );
  return `const layoutOverrides = {\n${lines.join("\n")}\n};`;
}

export function clearOffsets() {
  writeAll({});
}

export function useLayoutEditor(id: string) {
  const [enabled, setEnabled] = useState(false);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });

  useEffect(() => {
    const sync = () => {
      setEnabled(readEnabled());
      setOffset(readAll()[id] ?? { x: 0, y: 0 });
    };
    sync();
    window.addEventListener(LAYOUT_EDITOR_EVENT, sync);
    // storage-eventet fyrer i ANDRE faner når localStorage endres — bra for
    // multi-fane utvikling, men også billig å lytte på
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LAYOUT_EDITOR_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [id]);

  const commitOffset = (next: Offset) => {
    const all = readAll();
    // Lagre bare hvis faktisk forskjellig fra { 0,0 } — ellers slett så
    // exportedet ikke fylles med tomme entries
    if (Math.abs(next.x) < 0.5 && Math.abs(next.y) < 0.5) {
      delete all[id];
    } else {
      all[id] = next;
    }
    writeAll(all);
  };

  return { enabled, offset, commitOffset };
}
