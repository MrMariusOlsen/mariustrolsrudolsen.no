"use client";

import { motion } from "motion/react";

const IMG_WIDTH = 769;
const IMG_HEIGHT = 1022;
const ASPECT = IMG_HEIGHT / IMG_WIDTH;

export function ProaceSticker({ width = 420 }: { width?: number }) {
  const height = Math.round(width * ASPECT);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate: -4 }}
      transition={{ delay: 0.2, duration: 0.6, ease: [0.2, 0, 0, 1] }}
      whileHover={{ rotate: -1, y: -6 }}
      className="sticker-cut overflow-hidden"
      style={{ width, height }}
      role="img"
      aria-label="Toyota Proace sett forfra"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/cars/proace/front.png"
        alt=""
        width={IMG_WIDTH}
        height={IMG_HEIGHT}
        className="h-full w-full object-cover"
      />
    </motion.div>
  );
}
