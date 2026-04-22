"use client";

import { motion } from "motion/react";

// Fotovegg — scrapbook-lignende collage av bilder med polaroid-estetikk.
// Hvert bilde er wrappet i en hvit card med ekstra padding nederst (polaroid-
// kanten), svak skygge, og en subtil rotasjon for variasjon. Hover hever og
// retter litt opp — samme interaksjonsmønster som scrapbook-stickerne.
//
// Brukes f.eks. under hjemmestudio-seksjonen for å vise gamle studio-bilder.

// Per-item variasjon — dempet rotasjon og liten forskyvning. Sekundært
// innhold under hovedteksten, skal antyde scrapbook uten å stjele fokus.
const variations = [
  { rot: -7, tx: 10, ty: -4, scale: 0.9 },
  { rot: 9, tx: -12, ty: 8, scale: 0.82 },
  { rot: -5, tx: 14, ty: 3, scale: 0.92 },
  { rot: 10, tx: -6, ty: -8, scale: 0.85 },
  { rot: -9, tx: 4, ty: 10, scale: 0.88 },
  { rot: 6, tx: -14, ty: -3, scale: 0.84 },
  { rot: -4, tx: 8, ty: 6, scale: 0.87 },
  { rot: 8, tx: -8, ty: -6, scale: 0.83 },
];

export type PhotoWallVariant = "polaroid" | "subtle";

export function PhotoWall({
  photos,
  variant = "polaroid",
  className = "",
}: {
  photos: { src: string; alt: string }[];
  variant?: PhotoWallVariant;
  className?: string;
}) {
  const isSubtle = variant === "subtle";
  // Subtle-variant: ingen hvit ramme, tynn border, lavere opasitet, mindre
  // skygge — bildene føles som bakgrunnselementer i stedet for scrapbook-
  // polaroider.
  const figureClass = isSubtle
    ? "relative border border-white/15 shadow-[0_3px_8px_rgba(0,0,0,0.3)] opacity-75"
    : "relative bg-white p-1 shadow-[0_6px_14px_rgba(0,0,0,0.35)] md:p-1.5";
  const hoverOpacity = isSubtle ? 1 : undefined;

  return (
    <div className={`grid grid-cols-3 gap-0 ${className}`}>
      {photos.map((photo, i) => {
        const v = variations[i % variations.length];
        return (
          <motion.figure
            key={photo.src}
            initial={{ opacity: 0, y: 30, rotate: 0, scale: 0.9 }}
            whileInView={{
              opacity: isSubtle ? 0.75 : 1,
              y: v.ty,
              x: v.tx,
              rotate: v.rot,
              scale: v.scale,
            }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{
              delay: i * 0.07,
              duration: 0.6,
              ease: [0.2, 0, 0, 1],
            }}
            whileHover={{
              rotate: v.rot * 0.25,
              y: v.ty - 10,
              scale: v.scale * 1.15,
              opacity: hoverOpacity,
              zIndex: 20,
            }}
            className={figureClass}
            style={{ zIndex: i + 1 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.alt}
              className="block h-auto w-full"
              loading="lazy"
            />
          </motion.figure>
        );
      })}
    </div>
  );
}
