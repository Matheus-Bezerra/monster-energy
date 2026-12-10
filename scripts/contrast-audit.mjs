#!/usr/bin/env node
/**
 * Auditoria de contraste WCAG 2.x dos temas (4 linhas + 17 produtos).
 * Uso: node scripts/contrast-audit.mjs [--json]
 *
 * Pares auditados (como aparecem na interface):
 *  - fg / bg ............. texto corrido (AA 4.5)
 *  - fg@70% / bg ......... rótulos mono pequenos com opacidade (AA 4.5)
 *  - accent / bg ......... eyebrow, rótulos e links no acento (AA 4.5, texto pequeno)
 *  - on / accent ......... texto do botão primário (AA 4.5)
 *  - fg / bg2 ............ texto sobre o brilho (AA 4.5) - pior caso do gradiente
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const hex = (h) => {
  const s = h.replace("#", "");
  const f = s.length === 3 ? [...s].map((c) => c + c).join("") : s;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
};
const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const mix = (fg, bg, a) => fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));

const linesSrc = await readFile(path.join(ROOT, "src/data/lines.ts"), "utf8");
const prodSrc = await readFile(path.join(ROOT, "src/data/products.ts"), "utf8");

const themeRe =
  /bg:\s*"(#[0-9a-fA-F]+)",\s*bg2:\s*"(#[0-9a-fA-F]+)",\s*fg:\s*"(#[0-9a-fA-F]+)",\s*accent:\s*"(#[0-9a-fA-F]+)",\s*on:\s*"(#[0-9a-fA-F]+)"/;
const T = (m) => ({ bg: m[1], bg2: m[2], fg: m[3], accent: m[4], on: m[5] });

const lineThemes = {};
for (const m of linesSrc.matchAll(/(\w+):\s*\{\s*id:\s*"\w+",[\s\S]*?theme:\s*\{([^}]+)\}/g)) {
  const t = m[2].match(themeRe);
  if (t) lineThemes[m[1]] = T(t);
}

const rows = Object.entries(lineThemes).map(([id, t]) => ({ id: `linha:${id}`, t }));
for (const m of prodSrc.matchAll(/id:\s*"([^"]+)",\s*line:\s*"(\w+)",[\s\S]*?theme:\s*([^\n]+)/g)) {
  const [, id, line, expr] = m;
  const inline = expr.match(/T\("(#\w+)",\s*"(#\w+)",\s*"(#\w+)",\s*"(#\w+)",\s*"(#\w+)"\)/);
  const t = inline ? T(inline) : lineThemes[line];
  rows.push({ id, t });
}

const PAIRS = [
  ["fg/bg", (t) => ratio(hex(t.fg), hex(t.bg))],
  ["fg70/bg", (t) => ratio(mix(hex(t.fg), hex(t.bg), 0.7), hex(t.bg))],
  ["accent/bg", (t) => ratio(hex(t.accent), hex(t.bg))],
  ["on/accent", (t) => ratio(hex(t.on), hex(t.accent))],
  ["fg/bg2", (t) => ratio(hex(t.fg), hex(t.bg2))],
];

const out = rows.map(({ id, t }) => ({
  id,
  ...Object.fromEntries(PAIRS.map(([k, f]) => [k, Math.round(f(t) * 100) / 100])),
}));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(out, null, 2));
} else {
  const head = ["tema".padEnd(26), ...PAIRS.map(([k]) => k.padStart(10))].join("");
  console.log(head);
  let fails = 0;
  for (const r of out) {
    const cells = PAIRS.map(([k]) => {
      const v = r[k];
      const flag = v < 4.5 ? (v < 3 ? "✖" : "!") : " ";
      if (v < 4.5) fails++;
      return `${v.toFixed(2)}${flag}`.padStart(10);
    });
    console.log([r.id.padEnd(26), ...cells].join(""));
  }
  console.log(
    `\n${fails} pares abaixo de 4.5 (! = entre 3 e 4.5, aceitável só p/ texto grande; ✖ < 3)`,
  );
}
