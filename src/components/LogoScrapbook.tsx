"use client";

import type { ComponentType, SVGProps } from "react";
import { motion } from "motion/react";
import {
  LogoClaude,
  LogoTesla,
  LogoApple,
  LogoDVin,
  LogoFringeNode,
  LogoSolbakken,
} from "@/components/Logos";

// "My interests"-scrapbook: merkelogoer + personlige markører (FringeNode,
// Solbakken 14) som die-cut vinyl-stickers. Hver entry kan ha sin egen
// filterId — dVIN bruker "die-cut-wide" som gir smalere x-outline siden
// wordmark-en er bred.

type LogoProps = Omit<SVGProps<SVGSVGElement>, "xmlns" | "viewBox"> & {
  height?: number;
  filterId?: string;
};

type Logo = {
  name: string;
  rot: number;
  Icon: ComponentType<LogoProps>;
  height: number;
  filterId?: string;
};

const logos: Logo[] = [
  { name: "Claude", rot: -6, Icon: LogoClaude, height: 88 },
  { name: "Tesla", rot: 4, Icon: LogoTesla, height: 88 },
  { name: "Apple", rot: -3, Icon: LogoApple, height: 88 },
  { name: "FringeNode", rot: 5, Icon: LogoFringeNode, height: 88 },
  {
    name: "dVIN",
    rot: 7,
    Icon: LogoDVin,
    height: 68,
    filterId: "die-cut-wide", // smalere horisontal outline
  },
  { name: "Solbakken 14", rot: -5, Icon: LogoSolbakken, height: 110 },
];

export function LogoScrapbook() {
  return (
    <div className="flex max-w-[560px] flex-wrap items-center gap-10 pl-2 md:gap-12">
      {logos.map((logo, i) => (
        <motion.div
          key={logo.name}
          initial={{ opacity: 0, y: 16, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: logo.rot }}
          transition={{
            delay: 0.3 + i * 0.08,
            duration: 0.5,
            ease: [0.2, 0, 0, 1],
          }}
          whileHover={{ rotate: logo.rot * 0.3, y: -4 }}
          aria-label={`My interest: ${logo.name}`}
          role="img"
        >
          <logo.Icon height={logo.height} filterId={logo.filterId} />
        </motion.div>
      ))}
    </div>
  );
}
