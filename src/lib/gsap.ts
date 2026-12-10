"use client";

import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Theme } from "@/data/types";
import { setThemeVars, themeVars } from "./theme";

// Registro único dos plugins (módulo avaliado uma vez por bundle).
gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

/** Media queries usadas com gsap.matchMedia(). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 761px)",
  mobile: "(max-width: 760px)",
} as const;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduced).matches;
}

/**
 * Interpola as cinco variáveis de tema. Com movimento reduzido (ou dur 0),
 * troca direto.
 */
export function applyTheme(el: HTMLElement | null, t: Theme, dur = 0.8): void {
  if (!el) return;
  gsap.killTweensOf(el, "--bg,--bg2,--fg,--accent,--on");
  if (dur <= 0 || prefersReducedMotion()) {
    setThemeVars(el, t);
    return;
  }
  gsap.to(el, { ...themeVars(t), duration: dur, ease: "power2.out", overwrite: "auto" });
}

export { gsap, Flip, ScrollTrigger, useGSAP };
