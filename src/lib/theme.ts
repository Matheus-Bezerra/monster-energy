import type { CSSProperties } from "react";
import { LINES } from "@/data/lines";
import type { Product, Theme } from "@/data/types";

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

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (ch[0] ?? 0) + 0.7152 * (ch[1] ?? 0) + 0.0722 * (ch[2] ?? 0);
}

/**
 * Tema escuro da marca com o acento da lata escolhida. Se o acento da lata for escuro demais
 * para o fundo preto (latas de tema claro), usa a cor da linha (`swatch`).
 */
export function darkThemeFor(base: Theme, product: Product): Theme {
  const accent = product.theme.accent;
  const ratio = (luminance(accent) + 0.05) / (luminance(base.bg) + 0.05);
  return { ...base, accent: ratio >= 4.5 ? accent : LINES[product.line].swatch };
}
