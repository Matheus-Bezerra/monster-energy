#!/usr/bin/env node
/**
 * Fotos oficiais das latas · Monster Energy Brasil (experiência conceitual)
 *
 * Modo download (padrão):
 *   node scripts/download-images.mjs [--only id1,id2]
 *   Para cada produto, abre a página oficial (/pt-br/energy-drinks/{linha}/{slug}/),
 *   localiza a imagem principal da lata no HTML (og:image só como alternativa) e
 *   baixa o arquivo referenciado. Um pedido por vez, ~1 s de intervalo.
 *   - Página != 200: produto fica "sem imagem" (não tenta variações de slug).
 *   - 403 / 429 / captcha: PARA tudo e avisa. Não contorna bloqueio.
 *
 * Modo importação (arquivos enviados manualmente):
 *   node scripts/download-images.mjs --from-dir <pasta> [--source "<origem>"]
 *   Procura <pasta>/{id}.{png,webp,jpg,jpeg,avif} e processa igual ao download.
 *
 * Em ambos os modos: salva public/img/products/{id}.{ext} (original, sem alteração),
 * gera {id}-{640,960,1440}.{webp,avif} (sem ampliar; só redimensiona e comprime),
 * registra em public/img/CREDITS.md e grava src/data/product-images.generated.ts.
 * Também informa se a imagem tem transparência (alfa) ou fundo sólido.
 */
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public/img/products");
const CREDITS = path.join(ROOT, "public/img/CREDITS.md");
const GENERATED = path.join(ROOT, "src/data/product-images.generated.ts");
const REPORT = path.join(ROOT, "public/img/products/report.json");
const BASE = "https://www.monsterenergy.com/pt-br/energy-drinks/";
const UA = "monster-concept-portfolio/1.0 (image fetch for an independent study project)";
const WIDTHS = [640, 960, 1440];
const DELAY_MS = 1100;

const args = process.argv.slice(2);
const argVal = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const fromDir = argVal("--from-dir");
const manualSource = argVal("--source") ?? "arquivo enviado por Matheus";
const only = argVal("--only")?.split(",");
const removeBg = args.includes("--remove-white-bg");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);

/* ---------- produtos (lidos do TS sem compilar) ---------- */
async function loadProducts() {
  const src = await readFile(path.join(ROOT, "src/data/products.ts"), "utf8");
  const lines = await readFile(path.join(ROOT, "src/data/lines.ts"), "utf8");
  const linePath = {};
  for (const m of lines.matchAll(
    /(\w+):\s*\{\s*id:\s*"(\w+)",\s*name:\s*"([^"]+)",\s*path:\s*"([^"]+)"/g,
  ))
    linePath[m[2]] = m[4];
  const products = [];
  const re =
    /id:\s*"([^"]+)",\s*line:\s*"(\w+)",\s*short:\s*"([^"]+)",\s*full:\s*"([^"]+)",\s*officialSlug:\s*"([^"]+)"/g;
  for (const m of src.matchAll(re)) {
    const [, id, line, short, full, slug] = m;
    products.push({ id, line, short, full, slug, linePath: linePath[line] });
  }
  if (products.length === 0) throw new Error("Nenhum produto lido de src/data/products.ts");
  return only ? products.filter((p) => only.includes(p.id)) : products;
}

/* ---------- HTML ---------- */
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return m ? (m[2] ?? m[3]).replace(/&amp;/g, "&") : undefined;
};

function largestFromSrcset(srcset) {
  if (!srcset) return undefined;
  const items = srcset
    .split(",")
    .map((s) => s.trim().split(/\s+/))
    .map(([url, d]) => ({ url, w: d ? parseFloat(d) : 1 }))
    .filter((x) => x.url);
  items.sort((a, b) => b.w - a.w);
  return items[0]?.url;
}

/** Só devolve URLs que a página referencia. Nunca monta URL de imagem. */
function findProductImage(html, product, pageUrl) {
  const words = product.short
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const slugBits = product.slug
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split("-")
    .filter((w) => w.length > 2 && !["monster", "energy"].includes(w));

  const candidates = [];
  for (const m of html.matchAll(/<(img|source)\b[^>]*>/gi)) {
    const tag = m[0];
    const url =
      largestFromSrcset(attr(tag, "srcset") ?? attr(tag, "data-srcset")) ??
      attr(tag, "data-src") ??
      attr(tag, "src");
    if (!url || url.startsWith("data:")) continue;
    const hay = `${url} ${attr(tag, "alt") ?? ""} ${attr(tag, "class") ?? ""}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
    if (/logo|icon|sprite|flag|social|footer|header/.test(hay)) continue;
    let score = 0;
    for (const w of words) if (hay.includes(w)) score += 2;
    for (const w of slugBits) if (hay.includes(w)) score += 1;
    if (/product|can|lata|packshot|hero/.test(hay)) score += 1;
    if (score > 0) candidates.push({ url, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  if (candidates[0]) return { url: new URL(candidates[0].url, pageUrl).href, via: "img" };

  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]*>/i);
  const ogUrl = og ? attr(og[0], "content") : undefined;
  if (ogUrl) return { url: new URL(ogUrl, pageUrl).href, via: "og:image" };
  return null;
}

const isBlocked = (status, body) =>
  status === 403 ||
  status === 429 ||
  /cf-challenge|captcha|attention required|you have been blocked/i.test(body ?? "");

class BlockedError extends Error {}

async function get(url, as = "text") {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: as === "text" ? "text/html" : "image/*" },
    redirect: "follow",
  });
  if (as === "text") {
    const body = await res.text();
    if (isBlocked(res.status, body)) throw new BlockedError(`${res.status} em ${url}`);
    return { status: res.status, body };
  }
  if (res.status === 403 || res.status === 429) throw new BlockedError(`${res.status} em ${url}`);
  const type = res.headers.get("content-type") ?? "";
  const buf = Buffer.from(await res.arrayBuffer());
  return { status: res.status, buf, type };
}

/* ---------- processamento ---------- */
/**
 * --remove-white-bg (decisão de Matheus, 10/12/2026: fotos com fundo branco sólido).
 * Torna transparente só o branco CONECTADO às bordas da imagem (área externa à lata),
 * com borda suavizada. Não recolore nem altera o rótulo.
 */
async function removeWhiteBackground(buf, { tol = 18, feather = 1.2 } = {}) {
  const img = sharp(buf).removeAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const bg = new Uint8Array(W * H); // 1 = fundo
  const isWhite = (i) => {
    const o = i * C;
    return 255 - data[o] <= tol && 255 - data[o + 1] <= tol && 255 - data[o + 2] <= tol;
  };
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i] || !isWhite(i)) continue;
    bg[i] = 1;
    const x = i % W,
      y = (i / W) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1) stack.push(i + W);
  }
  const alpha = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) alpha[i] = bg[i] ? 0 : 255;
  const mask = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } })
    .blur(feather)
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (mask.info.channels !== 1 || mask.data.length !== W * H) throw new Error("máscara inválida");
  // Erode levemente o halo claro: alfa < 255 só na borda.
  return sharp(data, { raw: { width: W, height: H, channels: C } })
    .joinChannel(mask.data, { raw: { width: W, height: H, channels: 1 } })
    .png()
    .toBuffer();
}

const extFromType = (type, url) => {
  if (/png/.test(type)) return "png";
  if (/webp/.test(type)) return "webp";
  if (/avif/.test(type)) return "avif";
  if (/jpe?g/.test(type)) return "jpg";
  const m = url.split("?")[0].match(/\.(png|webp|avif|jpe?g)$/i);
  return m ? m[1].toLowerCase().replace("jpeg", "jpg") : "png";
};

async function processImage(product, buf, ext) {
  await mkdir(OUT_DIR, { recursive: true });
  const original = path.join(OUT_DIR, `${product.id}.${ext}`);
  await writeFile(original, buf);
  const meta = await sharp(buf).metadata();
  const stats = await sharp(buf).stats();
  const alpha = Boolean(meta.hasAlpha) && !stats.isOpaque;
  // Tratamento além de redimensionar/comprimir: recorte da margem uniforme
  // em volta da lata (cor do canto superior esquerdo). O arquivo original fica intacto.
  const trimmed = await sharp(buf).trim({ threshold: 12 }).toBuffer();
  const source = removeBg && !alpha ? await removeWhiteBackground(trimmed) : trimmed;
  const { data: cropped, info } = await sharp(source).toBuffer({ resolveWithObject: true });
  const widths = WIDTHS.filter((w) => w <= info.width);
  if (widths.length === 0) widths.push(info.width);
  for (const w of widths) {
    const pipeline = () => sharp(cropped).resize({ width: w, withoutEnlargement: true });
    await pipeline()
      .webp({ quality: 82, alphaQuality: 90 })
      .toFile(path.join(OUT_DIR, `${product.id}-${w}.webp`));
    await pipeline()
      .avif({ quality: 55 })
      .toFile(path.join(OUT_DIR, `${product.id}-${w}.avif`));
  }
  return {
    treatment: removeBg && !alpha ? "recorte + fundo branco removido" : "recorte",
    width: info.width,
    height: info.height,
    originalWidth: meta.width,
    originalHeight: meta.height,
    alpha,
    widths,
    file: `${product.id}.${ext}`,
  };
}

/* ---------- saída ---------- */
async function writeOutputs(results) {
  const prev = existsSync(REPORT) ? JSON.parse(await readFile(REPORT, "utf8")) : {};
  const all = { ...prev, ...Object.fromEntries(results.map((r) => [r.id, r])) };
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(REPORT, JSON.stringify(all, null, 2) + "\n");

  const ok = Object.values(all).filter((r) => r.status === "ok");
  const entries = ok
    .map((r) => {
      const max = Math.max(...r.widths);
      const h = Math.round((r.height * max) / r.width);
      return `  "${r.id}": {\n    src: "/img/products/${r.id}-${max}.webp",\n    width: ${max},\n    height: ${h},\n    alt: ${JSON.stringify(`Lata de ${r.full}`)},\n    widths: [${r.widths.join(", ")}],\n    alpha: ${r.alpha || /removido/.test(r.treatment ?? "")},\n  },`;
    })
    .join("\n");
  await writeFile(
    GENERATED,
    `// Gerado por scripts/download-images.mjs. Não editar à mão.\nimport type { GeneratedImage } from "./types";\n\nexport const PRODUCT_IMAGES: Record<string, GeneratedImage> = {\n${entries}\n};\n`,
  );

  const rows = Object.values(all)
    .map(
      (r) =>
        `| ${r.full} | ${r.page ?? "—"} | ${[r.source, r.imageUrl].filter(Boolean).join(" · ") || "—"} | ${r.date ?? "—"} | ${r.status === "ok" ? `${r.originalWidth ?? r.width}×${r.originalHeight ?? r.height} (recorte ${r.width}×${r.height})${r.alpha ? " · transparente" : " · fundo sólido"}${r.treatment ? ` · ${r.treatment}` : ""}` : r.status} |`,
    )
    .join("\n");
  const credits = `# Créditos e origem das imagens

Projeto conceitual independente para estudo e portfólio. Não possui vínculo ou aprovação da Monster Energy.
As fotos das latas pertencem aos respectivos titulares. Uso provisório no protótipo de portfólio:
**permissão de uso ainda a verificar antes de qualquer publicação** (site em \`noindex\`).
Tratamento: recorte da margem, redimensionamento e compressão. Nas fotos marcadas \"fundo branco removido\",\no branco externo à lata virou transparente (decisão de Matheus, 10/12/2026). Rótulos não foram alterados.\nO arquivo original de cada foto fica intacto em public/img/products/{id}.{ext}.

## Latas

| Produto | Página | Imagem (URL ou origem) | Data | Dimensões / status |
|---|---|---|---|---|
${rows}
`;
  const existing = existsSync(CREDITS) ? await readFile(CREDITS, "utf8") : "";
  // Preserva as seções manuais (imagens por IA e outros materiais).
  const cuts = ["\n## Imagens geradas por IA", "\n## Outros materiais"]
    .map((h) => existing.indexOf(h))
    .filter((i) => i >= 0);
  const tail = cuts.length
    ? existing.slice(Math.min(...cuts))
    : "\n## Outros materiais\n\n(nenhum)\n";
  await writeFile(CREDITS, credits + tail);
}

/* ---------- main ---------- */
async function main() {
  const products = await loadProducts();
  const results = [];

  if (fromDir) {
    const files = await readdir(fromDir);
    // Origem por arquivo (opcional): <pasta>/sources.json { id: { source, page, imageUrl } }
    const sources = files.includes("sources.json")
      ? JSON.parse(await readFile(path.join(fromDir, "sources.json"), "utf8"))
      : {};
    for (const p of products) {
      const f = files.find((x) => new RegExp(`^${p.id}\\.(png|webp|jpe?g|avif)$`, "i").test(x));
      // Sem arquivo: mantém o que já estiver registrado para o produto.
      if (!f) continue;
      const origin = sources[p.id] ?? {};
      const buf = await readFile(path.join(fromDir, f));
      const ext = f.split(".").pop().toLowerCase().replace("jpeg", "jpg");
      const info = await processImage(p, buf, ext);
      results.push({
        id: p.id,
        full: p.full,
        status: "ok",
        source: origin.source ?? manualSource,
        page: origin.page,
        imageUrl: origin.imageUrl,
        date: today,
        ...info,
      });
      console.log(
        `✓ ${p.id} (${info.width}×${info.height}, ${info.alpha ? "transparente" : "fundo sólido"})`,
      );
    }
    await writeOutputs(results);
    return;
  }

  for (const [i, p] of products.entries()) {
    if (i > 0) await sleep(DELAY_MS);
    const page = `${BASE}${p.linePath}/${encodeURI(p.slug)}/`;
    try {
      const { status, body } = await get(page);
      if (status !== 200) {
        results.push({ id: p.id, full: p.full, page, status: `página respondeu ${status}` });
        console.log(`– ${p.id}: página ${status}`);
        continue;
      }
      const found = findProductImage(body, p, page);
      if (!found) {
        results.push({ id: p.id, full: p.full, page, status: "imagem não encontrada no HTML" });
        console.log(`– ${p.id}: imagem não encontrada`);
        continue;
      }
      await sleep(DELAY_MS);
      const img = await get(found.url, "buffer");
      if (img.status !== 200) {
        results.push({
          id: p.id,
          full: p.full,
          page,
          imageUrl: found.url,
          status: `imagem respondeu ${img.status}`,
        });
        continue;
      }
      const info = await processImage(p, img.buf, extFromType(img.type, found.url));
      results.push({
        id: p.id,
        full: p.full,
        page,
        imageUrl: found.url,
        via: found.via,
        status: "ok",
        date: today,
        ...info,
      });
      console.log(
        `✓ ${p.id} via ${found.via} (${info.width}×${info.height}, ${info.alpha ? "transparente" : "fundo sólido"})`,
      );
    } catch (e) {
      if (e instanceof BlockedError) {
        console.error(`\n✖ Bloqueado pelo site (${e.message}). Parando sem contornar.`);
        console.error(
          "  Envie os arquivos manualmente e rode: node scripts/download-images.mjs --from-dir <pasta>",
        );
        results.push({ id: p.id, full: p.full, page, status: "bloqueado (403/429/captcha)" });
        await writeOutputs(results);
        process.exit(2);
      }
      results.push({ id: p.id, full: p.full, page, status: `erro: ${e.message}` });
    }
  }
  await writeOutputs(results);
}

await main();
