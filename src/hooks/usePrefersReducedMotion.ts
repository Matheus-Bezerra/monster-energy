"use client";

import { useMatchMedia } from "./useMatchMedia";

/** true quando o sistema pede `prefers-reduced-motion: reduce`. */
export function usePrefersReducedMotion(): boolean {
  return useMatchMedia("(prefers-reduced-motion: reduce)", false);
}
