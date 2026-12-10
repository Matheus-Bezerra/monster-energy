import type { CSSProperties } from "react";
import type { Theme } from "@/data/types";

export const THEME_KEYS = ["bg", "bg2", "fg", "accent", "on"] as const;

export type ThemeVars = Record<`--${(typeof THEME_KEYS)[number]}`, string>;

export function themeVars(t: Theme): ThemeVars {
  return { "--bg": t.bg, "--bg2": t.bg2, "--fg": t.fg, "--accent": t.accent, "--on": t.on };
}

/** Para `style={}` de Server Components. */
export function themeStyle(t: Theme): CSSProperties {
  return themeVars(t) as CSSProperties;
}

/** Serializa o tema num atributo `data-atmo` (lido pelo AtmosphereProvider). */
export function encodeTheme(t: Theme): string {
  return THEME_KEYS.map((k) => t[k]).join(",");
}

export function decodeTheme(s: string | undefined | null): Theme | null {
  if (!s) return null;
  const [bg, bg2, fg, accent, on] = s.split(",");
  if (!bg || !bg2 || !fg || !accent || !on) return null;
  return { bg, bg2, fg, accent, on };
}

export function setThemeVars(el: HTMLElement, t: Theme): void {
  for (const [k, v] of Object.entries(themeVars(t))) el.style.setProperty(k, v);
}
