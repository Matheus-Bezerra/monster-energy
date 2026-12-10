#!/usr/bin/env node
/**
 * Confere os links "Página oficial" dos produtos (slugs INFERIDOS, HANDOFF §3).
 * Uso: node scripts/check-official-links.mjs   (rodado à mão, fora do build)
 * Um pedido por vez (HEAD; GET se o servidor recusar HEAD), ~1 s de intervalo.
 * Lista as URLs que não respondem 200. Em 403/429 o resultado é "bloqueado",
 * que NÃO confirma nem descarta o link (abra no navegador para conferir).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://www.monsterenergy.com/pt-br/energy-drinks/";
const UA = "monster-concept-portfolio/1.0 (link check for an independent study project)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const src = await readFile(path.join(ROOT, "src/data/products.ts"), "utf8");
const linesSrc = await readFile(path.join(ROOT, "src/data/lines.ts"), "utf8");
const linePath = {};
for (const m of linesSrc.matchAll(/id:\s*"(\w+)",\s*name:\s*"[^"]+",\s*path:\s*"([^"]+)"/g))
  linePath[m[1]] = m[2];

const products = [
  ...src.matchAll(/id:\s*"([^"]+)",\s*line:\s*"(\w+)",[\s\S]*?officialSlug:\s*"([^"]+)"/g),
].map(([, id, line, slug]) => ({ id, url: `${BASE}${linePath[line]}/${encodeURI(slug)}/` }));

const bad = [];
for (const [i, p] of products.entries()) {
  if (i > 0) await sleep(1000);
  let status;
  try {
    let res = await fetch(p.url, {
      method: "HEAD",
      redirect: "follow",
      headers: { "User-Agent": UA },
    });
    if (res.status === 405 || res.status === 501) {
      await sleep(1000);
      res = await fetch(p.url, {
        method: "GET",
        redirect: "follow",
        headers: { "User-Agent": UA },
      });
    }
    status = res.status;
  } catch (e) {
    status = `erro: ${e.message}`;
  }
  const tag = status === 200 ? "ok" : status === 403 || status === 429 ? "bloqueado" : "FALHA";
  console.log(`${String(status).padEnd(6)} ${tag.padEnd(9)} ${p.id.padEnd(20)} ${p.url}`);
  if (status !== 200) bad.push({ ...p, status });
}

console.log(`\n${products.length - bad.length}/${products.length} responderam 200.`);
if (bad.length) {
  console.log("Não responderam 200:");
  for (const b of bad) console.log(`  - ${b.id}: ${b.status} · ${b.url}`);
  process.exitCode = 1;
}
