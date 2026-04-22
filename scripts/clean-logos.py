#!/usr/bin/env python3
"""
Rens logoer fra skannet/fotografert papir, eller fjern ren hvit bakgrunn
fra digitale logoer. Auto-beskjærer transparent plass rundt motivet.

Bruk:
  # Batch-mode (kjører forhåndskonfigurerte oppgaver: Rec + Detalj@data)
  uv run --with pillow --with numpy python scripts/clean-logos.py

  # Enkeltfil-mode
  pnpm clean-logo public/logos/new-logo-original.png
  pnpm clean-logo input.png --strategy luminance --opaque-below 140
  pnpm clean-logo input.png -o output.png --strategy white

  # Uten pnpm (direkte):
  uv run --with pillow --with numpy python scripts/clean-logos.py input.png ...

Strategier:
  white      — fjerner ren hvit bakgrunn (R/G/B alle over threshold).
               Passer digitale logoer på ensfarget hvit.
  luminance  — threshold på lysstyrke, fade i mellom (bevarer myke kanter).
               Passer skannede/fotograferte logoer med papirskygger.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter
import numpy as np

PUBLIC_LOGOS = Path(__file__).resolve().parent.parent / "public" / "logos"


def _autocrop(img: Image.Image, padding: int = 8) -> Image.Image:
    """Beskjær bort transparent plass rundt motivet. Padding gir pusterom."""
    bbox = img.getbbox()
    if not bbox:
        return img
    left = max(0, bbox[0] - padding)
    top = max(0, bbox[1] - padding)
    right = min(img.width, bbox[2] + padding)
    bottom = min(img.height, bbox[3] + padding)
    return img.crop((left, top, right, bottom))


def clean_by_white_mask(
    src: Path,
    dst: Path,
    white_threshold: int = 230,
    autocrop: bool = True,
) -> None:
    """Rent logo på hvit bakgrunn: fjern piksler der R/G/B alle > threshold."""
    img = Image.open(src).convert("RGBA")
    arr = np.array(img)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_white = (r > white_threshold) & (g > white_threshold) & (b > white_threshold)
    arr[is_white, 3] = 0
    result = Image.fromarray(arr)
    if autocrop:
        original_size = result.size
        result = _autocrop(result)
        print(
            f"[{src.name}] → {dst.name} "
            f"(white>{white_threshold} removed, {original_size} → {result.size})"
        )
    else:
        print(f"[{src.name}] → {dst.name} (white>{white_threshold} removed, no crop)")
    result.save(dst)


def clean_by_luminance(
    src: Path,
    dst: Path,
    opaque_below: int = 140,
    transparent_above: int = 195,
    autocrop: bool = True,
) -> None:
    """Fotografert papir-logo: threshold på lysstyrke, fade i mellom."""
    img = Image.open(src).convert("RGBA")
    arr = np.array(img)
    r = arr[:, :, 0].astype(float)
    g = arr[:, :, 1].astype(float)
    b = arr[:, :, 2].astype(float)
    luminance = 0.299 * r + 0.587 * g + 0.114 * b

    alpha = np.where(
        luminance < opaque_below,
        255,
        np.where(
            luminance > transparent_above,
            0,
            (
                (transparent_above - luminance)
                / (transparent_above - opaque_below)
                * 255
            ).astype(np.uint8),
        ),
    )
    arr[:, :, 3] = alpha.astype(np.uint8)
    result = Image.fromarray(arr)
    if autocrop:
        original_size = result.size
        result = _autocrop(result)
        print(
            f"[{src.name}] → {dst.name} "
            f"(opaque<{opaque_below}, transparent>{transparent_above}, "
            f"{original_size} → {result.size})"
        )
    else:
        print(
            f"[{src.name}] → {dst.name} "
            f"(opaque<{opaque_below}, transparent>{transparent_above}, no crop)"
        )
    result.save(dst)


def clean_enhanced(
    src: Path,
    dst: Path,
    contrast: float = 2.0,
    sharpness: float = 1.5,
    opaque_below: int = 100,
    transparent_above: int = 170,
    autocrop: bool = True,
) -> None:
    """Best-effort for fotografert/skannet papir-logo med mye texture.

    Pipeline:
      1. Boost kontrast (dark blir darker, light blir lighter)
      2. Boost sharpness (tydeligere kanter)
      3. Aggressiv luminance-threshold (smal fade-sone = mindre papir-artefakter)

    Produserer mer "plakat-aktig" resultat med renere kanter.
    """
    img = Image.open(src).convert("RGB")
    # 1. Kontrast: 2.0 = dobler kontrast (dark → darker, light → lighter)
    img = ImageEnhance.Contrast(img).enhance(contrast)
    # 2. Sharpness: boost kantene slik at antialiasing-gradienten smalner
    img = ImageEnhance.Sharpness(img).enhance(sharpness)

    img_rgba = img.convert("RGBA")
    arr = np.array(img_rgba)
    r = arr[:, :, 0].astype(float)
    g = arr[:, :, 1].astype(float)
    b = arr[:, :, 2].astype(float)
    luminance = 0.299 * r + 0.587 * g + 0.114 * b

    alpha = np.where(
        luminance < opaque_below,
        255,
        np.where(
            luminance > transparent_above,
            0,
            (
                (transparent_above - luminance)
                / (transparent_above - opaque_below)
                * 255
            ).astype(np.uint8),
        ),
    )
    arr[:, :, 3] = alpha.astype(np.uint8)
    result = Image.fromarray(arr)
    if autocrop:
        original_size = result.size
        result = _autocrop(result)
        print(
            f"[{src.name}] → {dst.name} "
            f"(contrast×{contrast}, sharp×{sharpness}, "
            f"opaque<{opaque_below}, transparent>{transparent_above}, "
            f"{original_size} → {result.size})"
        )
    else:
        print(
            f"[{src.name}] → {dst.name} "
            f"(contrast×{contrast}, sharp×{sharpness}, "
            f"opaque<{opaque_below}, transparent>{transparent_above})"
        )
    result.save(dst)


def clean_gradual(
    src: Path,
    dst: Path,
    gamma: float = 2.2,
    alpha_cutoff: int = 20,
    autocrop: bool = True,
) -> None:
    """Gradvis transparens — smooth fade fra luminance, uten skarpe terskler.

    Hver piksels alpha = (1 - luminance/255) ^ gamma, deretter:
    piksler med alpha < alpha_cutoff → 0 (for å unngå rektangulær die-cut-silhuett
    fra faint papir-tint).

    - Helt mørke piksler (tekst/motiv) → fullt opake
    - Helt lyse piksler → fullt transparente
    - Mellomsonen fader myk — bevarer antialiasing og naturlig "papir-artefakt"-følelse

    gamma=1.0 → lineær fade, mye papir synlig
    gamma=2.0-2.5 → behagelig fade, få artefakter
    gamma=3.0+ → aggressiv, ligner threshold

    alpha_cutoff=20 → piksler svakere enn dette fjernes (unngår rect-silhuett)
    alpha_cutoff=0 → ingen cutoff, helt gradvis
    """
    img = Image.open(src).convert("RGBA")
    arr = np.array(img)
    r = arr[:, :, 0].astype(float)
    g = arr[:, :, 1].astype(float)
    b = arr[:, :, 2].astype(float)
    luminance = 0.299 * r + 0.587 * g + 0.114 * b

    inverted = 1.0 - (luminance / 255.0)
    alpha_normalized = np.power(np.clip(inverted, 0.0, 1.0), gamma)
    alpha = (alpha_normalized * 255).astype(np.uint8)
    # Cutoff: fjern svake alpha-piksler helt
    alpha[alpha < alpha_cutoff] = 0

    arr[:, :, 3] = alpha
    result = Image.fromarray(arr)
    if autocrop:
        original_size = result.size
        result = _autocrop(result)
        print(
            f"[{src.name}] → {dst.name} "
            f"(gradual γ={gamma}, cutoff={alpha_cutoff}, "
            f"{original_size} → {result.size})"
        )
    else:
        print(
            f"[{src.name}] → {dst.name} "
            f"(gradual γ={gamma}, cutoff={alpha_cutoff}, no crop)"
        )
    result.save(dst)


def run_batch() -> None:
    """Forhåndskonfigurerte oppgaver — kjører når scriptet kalles uten args.

    Ingen presets akkurat nå. Legg til nye entries her når du har logoer som
    skal prosesseres samme måte hver gang.
    """
    print(
        "Ingen batch-oppgaver konfigurert. Kjør med fil-argument i stedet:\n"
        "  pnpm clean-logo public/logos/<navn>-original.png [--strategy ...]"
    )


def _default_output_path(input_path: Path) -> Path:
    """Utled smart standard-output: fjern '-original' fra filnavn, eller legg til '-clean'."""
    stem = input_path.stem
    if stem.endswith("-original"):
        new_stem = stem[: -len("-original")]
    else:
        new_stem = f"{stem}-clean"
    return input_path.with_name(f"{new_stem}{input_path.suffix}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Rens logoer ved å fjerne bakgrunn. Uten argumenter kjører batch-oppgavene.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "input",
        nargs="?",
        type=Path,
        help="Input-fil (PNG). Utelat for batch-mode.",
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        help="Output-fil. Default: fjerner '-original' fra filnavn, eller legger til '-clean'.",
    )
    parser.add_argument(
        "--strategy",
        choices=["white", "luminance", "enhanced", "gradual"],
        default="white",
        help="Rensemetode. white=digital, luminance=terskler, "
        "enhanced=kontrast+sharpness+terskler, gradual=smooth alpha fra lysstyrke.",
    )
    parser.add_argument(
        "--gamma",
        type=float,
        default=2.2,
        help="Gradual-strategy: gamma-kurve for alpha-fade (default: 2.2). "
        "1.0=lineær, høyere=raskere fade for papir.",
    )
    parser.add_argument(
        "--alpha-cutoff",
        type=int,
        default=20,
        help="Gradual-strategy: piksler med alpha under denne verdien blir "
        "fullt transparente (default: 20, 0=ingen cutoff).",
    )
    parser.add_argument(
        "--contrast",
        type=float,
        default=2.0,
        help="Enhanced-strategy: kontrast-multiplikator før threshold (default: 2.0).",
    )
    parser.add_argument(
        "--sharpness",
        type=float,
        default=1.5,
        help="Enhanced-strategy: sharpness-multiplikator før threshold (default: 1.5).",
    )
    parser.add_argument(
        "--white-threshold",
        type=int,
        default=230,
        help="White-strategy: piksler med R/G/B > denne → transparent (default: 230).",
    )
    parser.add_argument(
        "--opaque-below",
        type=int,
        default=140,
        help="Luminance-strategy: piksler med lysstyrke < denne → opaque (default: 140).",
    )
    parser.add_argument(
        "--transparent-above",
        type=int,
        default=195,
        help="Luminance-strategy: piksler med lysstyrke > denne → transparent (default: 195).",
    )
    parser.add_argument(
        "--no-crop",
        action="store_true",
        help="Skip auto-beskjæring av transparent plass rundt motivet.",
    )
    args = parser.parse_args()

    if args.input is None:
        print("Kjører batch-oppgaver (Rec + Detalj@data)...")
        run_batch()
        return 0

    input_path = args.input
    if not input_path.exists():
        print(f"Fant ikke fil: {input_path}", file=sys.stderr)
        return 1

    output_path = args.output or _default_output_path(input_path)
    autocrop = not args.no_crop

    if args.strategy == "white":
        clean_by_white_mask(
            input_path,
            output_path,
            white_threshold=args.white_threshold,
            autocrop=autocrop,
        )
    elif args.strategy == "luminance":
        clean_by_luminance(
            input_path,
            output_path,
            opaque_below=args.opaque_below,
            transparent_above=args.transparent_above,
            autocrop=autocrop,
        )
    elif args.strategy == "enhanced":
        clean_enhanced(
            input_path,
            output_path,
            contrast=args.contrast,
            sharpness=args.sharpness,
            opaque_below=args.opaque_below,
            transparent_above=args.transparent_above,
            autocrop=autocrop,
        )
    else:  # gradual
        clean_gradual(
            input_path,
            output_path,
            gamma=args.gamma,
            alpha_cutoff=args.alpha_cutoff,
            autocrop=autocrop,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
