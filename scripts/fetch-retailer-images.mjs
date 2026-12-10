#!/usr/bin/env node
/**
 * Packshots das latas a partir do catálogo público de lojas brasileiras (VTEX).
 * Decisão de Matheus (10/12/2026): o site oficial bloqueia o download (Cloudflare 403),
 * então usar os packshots publicados por lojas. Origem de cada arquivo vai para CREDITS.md.
 *
 * Uso: node scripts/fetch-retailer-images.mjs <pasta-de-saída-vazia>
 *      node scripts/download-images.mjs --from-dir <pasta>   (processa e registra)
 *
 * Regras: um pedido por vez (~1 s), User-Agent do projeto, sem contornar bloqueio
 * (403/429 = desiste daquela loja), só baixa a URL que o catálogo referencia,
 * ignora multipacks/kits. Grava <pasta>/sources.json com loja, página e URL.
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const UA = "monster-concept-portfolio/1.0 (image fetch for an independent study project)";
const DELAY = 1100;
const STORES = [
  "www.drogal.com.br",
  "www.drogariaspacheco.com.br",
  "www.drogariasaopaulo.com.br",
  "www.paguemenos.com.br",
  "mercado.carrefour.com.br",
];

/** Regras de correspondência por produto (nome normalizado, sem acento). */
const MATCH = {
  "original-green": {
    re: /\b(original|green|tradicional)\b/,
    not: /zero|ultra|juice|absolutely|269|mango|punch/,
  },
  "zero-sugar": { re: /zero (acucar|sugar)/, not: /ultra|absolutely/ },
  "absolutely-zero": { re: /absolutely zero/ },
  "269ml": { re: /269 ?ml/, vol: false },
  "ultra-white": {
    re: /ultra white|zero ultra/,
    not: /violet|watermelon|peachy|fiesta|strawberry|mango|paradise|gold|blue/,
  },
  "ultra-violet": { re: /ultra violet/ },
  "ultra-watermelon": { re: /watermelon/ },
  "ultra-peachy-keen": { re: /peachy keen/ },
  "fiesta-mango": { re: /fiesta/ },
  "strawberry-dreams": { re: /strawberry dreams/ },
  "pacific-punch": { re: /pacific punch/ },
  "mango-loco": { re: /mango loco/ },
  khaotic: { re: /khaotic/ },
  "pipeline-punch": { re: /pipeline punch/ },
  "rio-punch": { re: /rio punch/ },
  "ice-tea-limao": { re: /(dragon|ice tea|tea).*(limao|lemon)/, vol: false },
  "ice-tea-pessego": { re: /(dragon|ice tea|tea).*(pessego|peach)/, vol: false },
};
const MULTI =
  /\bpack\b|\bkit\b|fardo|caixa|c\/ ?\d|\d+ ?(un|und|unid|unidades)\b|leve \d|\d+ ?x ?\d/;

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const outDir = process.argv[2];
if (!outDir) {
  console.error("Uso: node scripts/fetch-retailer-images.mjs <pasta-de-saída-vazia>");
  process.exit(1);
}
await mkdir(outDir, { recursive: true });
if ((await readdir(outDir)).length) {
  console.error("A pasta de saída precisa estar vazia.");
  process.exit(1);
}

const productsSrc = await readFile(path.join(ROOT, "src/data/products.ts"), "utf8");
const ids = [...productsSrc.matchAll(/id:\s*"([^"]+)",\s*line:/g)].map((m) => m[1]);

const found = {};
let first = true;
for (const store of STORES) {
  const missing = ids.filter((id) => !found[id]);
  if (!missing.length) break;
  const products = [];
  let blocked = false;
  for (const from of [0, 50]) {
    if (!first) await sleep(DELAY);
    first = false;
    const url = `https://${store}/api/catalog_system/pub/products/search?ft=monster&_from=${from}&_to=${from + 49}`;
    let res;
    try {
      res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    } catch (e) {
      console.log(`– ${store}: erro de rede (${e.message})`);
      break;
    }
    if (res.status === 403 || res.status === 429) {
      console.log(`✖ ${store}: ${res.status}, loja bloqueou. Pulando sem contornar.`);
      blocked = true;
      break;
    }
    if (res.status !== 200 && res.status !== 206) {
      console.log(`– ${store}: ${res.status}`);
      break;
    }
    const list = await res.json().catch(() => []);
    if (!Array.isArray(list) || list.length === 0) break;
    products.push(...list);
    if (list.length < 50) break;
  }
  if (blocked) continue;

  for (const id of missing) {
    const rule = MATCH[id];
    if (!rule) continue;
    const hit = products.find((p) => {
      const n = norm(p.productName ?? "");
      if (!/monster/.test(n) || MULTI.test(n)) return false;
      if (rule.vol !== false && !/473/.test(n)) return false;
      if (rule.not?.test(n)) return false;
      return rule.re.test(n);
    });
    const img = hit?.items?.[0]?.images?.[0];
    if (!hit || !img?.imageUrl) continue;
    found[id] = {
      store,
      name: hit.productName,
      page: hit.link ?? `https://${store}/${hit.linkText}/p`,
      imageUrl: img.imageUrl,
    };
  }
  console.log(
    `· ${store}: ${products.length} itens no catálogo; total encontrado ${Object.keys(found).length}/${ids.length}`,
  );
}

const sources = {};
for (const [id, f] of Object.entries(found)) {
  await sleep(DELAY);
  const res = await fetch(f.imageUrl, { headers: { "User-Agent": UA, Accept: "image/*" } });
  if (res.status !== 200) {
    console.log(`– ${id}: imagem respondeu ${res.status}`);
    continue;
  }
  const type = res.headers.get("content-type") ?? "";
  if (!/^image\/(png|jpe?g|webp|avif)/.test(type)) {
    console.log(`– ${id}: tipo inesperado (${type}), ignorado`);
    continue;
  }
  const ext = /png/.test(type)
    ? "png"
    : /webp/.test(type)
      ? "webp"
      : /avif/.test(type)
        ? "avif"
        : "jpg";
  await writeFile(path.join(outDir, `${id}.${ext}`), Buffer.from(await res.arrayBuffer()));
  sources[id] = {
    source: `packshot da loja ${f.store} (“${f.name}”)`,
    page: f.page,
    imageUrl: f.imageUrl,
  };
  console.log(`✓ ${id} ← ${f.store} · ${f.name}`);
}
await writeFile(path.join(outDir, "sources.json"), JSON.stringify(sources, null, 2) + "\n");

const none = ids.filter((id) => !sources[id]);
console.log(
  `\n${Object.keys(sources).length}/${ids.length} baixados. Sem imagem: ${none.join(", ") || "nenhum"}`,
);
