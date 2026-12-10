/**
 * Links oficiais · site brasileiro da Monster Energy.
 * O padrão de página de produto é INFERIDO (HANDOFF §3): só Original Green e
 * Dragon Ice Tea Limão foram confirmados. Validar com
 * `node scripts/check-official-links.mjs` antes de publicar.
 */
export const OFFICIAL = {
  home: "https://www.monsterenergy.com/pt-br/",
  products: "https://www.monsterenergy.com/pt-br/products/",
  /** Canais reais ficam no site oficial (decisão: "Oficial ↗" no lugar de "Contato"). */
  contact: "https://www.monsterenergy.com/pt-br/",
} as const;

export function officialProductUrl(linePath: string, officialSlug: string): string {
  return `${OFFICIAL.home}energy-drinks/${linePath}/${encodeURI(officialSlug)}/`;
}

/** Atributos para todo link externo. */
export const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;
