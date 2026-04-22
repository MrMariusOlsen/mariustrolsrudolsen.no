"use client";

import { motion } from "motion/react";

// Creative Work — seksjonen under hero. Stickerne er flyttet ut til
// CV-seksjonene der de hører hjemme (Apple → elektronikk-rep,
// Claude/Tesla/dVIN → FringeNode). Seksjonen står foreløpig igjen som
// en ren label-/overgangssone mellom hero og prosjekter. Video-bakgrunn
// kommer fortsatt fra sticky-wrapperen i page.tsx.

export function InterestsSection() {
  return (
    <section
      id="interests"
      aria-label="Creative Work"
      className="relative w-full shrink-0 overflow-hidden"
      style={{ minHeight: "40vh" }}
    >
      <div className="relative z-10 flex h-full items-center px-6 py-20 md:px-12 md:py-28 lg:px-20">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-[1400px] font-mono text-[11px] uppercase tracking-[0.25em] text-white/60"
        >
          Creative Work
        </motion.p>
      </div>
    </section>
  );
}
