#!/usr/bin/env node
/**
 * Importação de imagem em alta (arquivo enviado/aprovado por Matheus).
 *
 *   pnpm images:hd <arquivo> --id original-green --alt "Lata de ..." --source "<origem>"
 *
 * Não altera a imagem: só recorta a margem transparente e redimensiona/comprime.
 * Gera public/img/products/{id}-hd-{w}.{webp,avif} (sem ampliar) e grava
 * src/data/hd-images.generated.ts (mescla com o que já existe).
 * Não toca em product-images.generated.ts, report.json nem na tabela de latas
 * do CREDITS.md (o registro da seção de IA é manual).
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public/img/products");
const GENERATED = path.join(ROOT, "src/data/hd-images.generated.ts");
/** Frações da largura final: com a lata de ~591×1440 → 720 / 1080 / 1440 px de altura. */
const STEPS = [0.5, 0.75, 1];

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--"));
const val = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const id = val("--id");
const alt = val("--alt") ?? `Lata de ${id}`;

if (!file || !id) {
  console.error('Uso: pnpm images:hd <arquivo> --id <produto> [--alt "texto"]');
  process.exit(1);
}

const buf = await readFile(path.resolve(file));
const { data: cropped, info } = await sharp(buf)
  .trim({ threshold: 10 })
  .toBuffer({ resolveWithObject: true });

const widths = [...new Set(STEPS.map((s) => Math.round(info.width * s)))];
await mkdir(OUT_DIR, { recursive: true });
for (const w of widths) {
  const pipe = () => sharp(cropped).resize({ width: w, withoutEnlargement: true });
  await pipe()
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(path.join(OUT_DIR, `${id}-hd-${w}.webp`));
  await pipe()
    .avif({ quality: 55 })
    .toFile(path.join(OUT_DIR, `${id}-hd-${w}.avif`));
}

const max = Math.max(...widths);
const entry = {
  src: `/img/products/${id}-hd-${max}.webp`,
  width: max,
  height: Math.round((info.height * max) / info.width),
  alt,
  widths,
  alpha: true,
};

// Mescla com as entradas já registradas (lidas do próprio arquivo gerado).
const prev = {};
if (existsSync(GENERATED)) {
  const text = await readFile(GENERATED, "utf8");
  const json = text.match(/HD_IMAGES: Record<string, GeneratedImage> = (\{[\s\S]*\});/);
  // O arquivo pode ter sido reformatado (chaves sem aspas): avalia o literal em vez de JSON.parse.
  if (json) Object.assign(prev, new Function(`return (${json[1]})`)());
}
const all = { ...prev, [id]: entry };
await writeFile(
  GENERATED,
  `// Gerado por scripts/import-hd.mjs. Não editar à mão.\nimport type { GeneratedImage } from "./types";\n\n/** Versões em alta (hero e cenas grandes); os cards usam PRODUCT_IMAGES. */\nexport const HD_IMAGES: Record<string, GeneratedImage> = ${JSON.stringify(all, null, 2)};\n`,
);
console.log(`✓ ${id}: ${info.width}×${info.height} → ${widths.join(", ")} px de largura`);
