import { FAVORITE_IDS } from "@/data/favorites";
import { HERO_LINEUP } from "@/data/hero-lineup";
import { LINES, LINE_ORDER, lineByPath } from "@/data/lines";
import { officialProductUrl } from "@/data/links";
import { PRODUCTS } from "@/data/products";
import type { LineId, Product } from "@/data/types";

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export const getProduct = (id: string): Product | undefined => BY_ID.get(id);

export const isFavorite = (p: Product): boolean => FAVORITE_IDS.includes(p.id);

export const favorites = (): Product[] =>
  FAVORITE_IDS.map((id) => BY_ID.get(id)).filter((p): p is Product => Boolean(p));

/** Há ao menos um dado conferido para exibir (Raio-X, F6). */
export const hasFacts = (p: Product): boolean => Boolean(p.facts?.some((f) => f.value));

/**
 * Lata-guia do Raio-X: a escolhida na hero se tiver dados conferidos; senão a
 * Original Green (regra de Matheus, 10/12/2026).
 */
export function xrayProductFor(id: string): Product {
  const chosen = BY_ID.get(id);
  return chosen && hasFacts(chosen) ? chosen : BY_ID.get("original-green")!;
}

/** Latas do seletor da hero, na ordem de HERO_LINEUP. */
export const heroLineup = (): Product[] =>
  HERO_LINEUP.map((id) => BY_ID.get(id)).filter((p): p is Product => Boolean(p));

export const productsOfLine = (line: LineId): Product[] => PRODUCTS.filter((p) => p.line === line);

export const lineCount = (line: LineId): number => productsOfLine(line).length;

/** Rota interna: /produtos/{linha}/{id}. */
export const productHref = (p: Product): string => `/produtos/${LINES[p.line].path}/${p.id}`;

/** Página oficial (slug inferido, ver src/data/links.ts). */
export const productOfficialUrl = (p: Product): string =>
  officialProductUrl(LINES[p.line].path, p.officialSlug);

export function productFromParams(linePath: string, slug: string): Product | undefined {
  const line = lineByPath(linePath);
  const p = BY_ID.get(slug);
  return line && p && p.line === line.id ? p : undefined;
}

export function neighbor(id: string, dir: 1 | -1): Product {
  const i = PRODUCTS.findIndex((p) => p.id === id);
  const n = PRODUCTS.length;
  return PRODUCTS[(((i + dir) % n) + n) % n]!;
}

/** id do título no painel (único por produto: o Next mantém rotas ocultas no DOM). */
export const sheetTitleId = (id: string): string => `sheet-title-${id}`;

/** Produto a partir de um caminho /produtos/{linha}/{id}. */
export function productFromPath(path: string): Product | undefined {
  const [, root, linha, slug] = path.split("/");
  return root === "produtos" && linha && slug ? productFromParams(linha, slug) : undefined;
}

export const allProductParams = () =>
  PRODUCTS.map((p) => ({ linha: LINES[p.line].path, slug: p.id }));

export { LINE_ORDER };
