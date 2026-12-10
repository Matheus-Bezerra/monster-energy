import { LINES } from "./lines";
import { PRODUCT_IMAGES } from "./product-images.generated";
import type { Product, Theme } from "./types";

/**
 * Catálogo Brasil · 17 produtos (monsterenergy.com/pt-br/products, 10/12/2026).
 *
 * - Nomes: catálogo oficial.
 * - `officialSlug`: INFERIDO, exceto Original Green e Dragon Ice Tea Limão (HANDOFF §3).
 *   TODO: validar com `pnpm links:check`.
 * - `theme` e `can`: hipóteses da v1. TODO: revisar a partir das latas reais (Fase 2).
 * - `description` / `facts`: só o que foi conferido na página oficial.
 *   TODO: importar descrição e dados dos 14 produtos sem texto (nunca inventar).
 * - `image`: preenchido por scripts/download-images.mjs.
 */

const T = (bg: string, bg2: string, fg: string, accent: string, on: string): Theme => ({
  bg,
  bg2,
  fg,
  accent,
  on,
});

const CATALOG: Product[] = [
  {
    id: "original-green",
    line: "energy",
    short: "Original Green",
    full: "Monster Energy Original Green",
    officialSlug: "monster-energy-original",
    can: { body: "#0b0c0b", ink: "#8BEA1F" },
    theme: LINES.energy.theme,
    description: "Segundo a página oficial, um sabor que é intenso e suave ao mesmo tempo.",
    facts: [
      { label: "Calorias", value: "170 kcal" },
      { label: "Cafeína", value: "156 mg" },
      { label: "Açúcares totais", value: "40 g" },
      { label: "Volume", value: "473 ml" },
    ],
    // TODO: confirmar a porção de referência dos valores.
    factsNote:
      "Valores exibidos na página oficial (consulta em 10/12/2026). Confirmar a porção de referência antes de publicar.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-10",
  },
  {
    id: "zero-sugar",
    line: "energy",
    short: "Zero Sugar",
    full: "Monster Energy Zero Sugar",
    officialSlug: "monster-energy-zero-sugar",
    can: { body: "#0b0c0e", ink: "#5BB8FF" },
    theme: T("#04080d", "#0f2d48", "#eef5fb", "#5BB8FF", "#04080d"),
  },
  {
    id: "absolutely-zero",
    line: "energy",
    short: "Absolutely Zero",
    full: "Monster Energy Absolutely Zero",
    officialSlug: "monster-energy-absolutely-zero",
    can: { body: "#1b1e22", ink: "#D7E0E8" },
    theme: T("#0a0b0d", "#2d353f", "#f1f4f7", "#D7E0E8", "#0a0b0d"),
  },
  {
    id: "269ml",
    line: "energy",
    short: "269ML",
    full: "Monster Energy 269ML",
    officialSlug: "monster-energy-269ml",
    small: true,
    // TODO: confirmar sabor e arte da lata menor.
    can: { body: "#0b0c0b", ink: "#8BEA1F" },
    theme: LINES.energy.theme,
  },
  {
    id: "ultra-white",
    line: "ultra",
    short: "Ultra White",
    full: "Monster Energy Ultra White",
    officialSlug: "monster-energy-zero-ultra",
    can: { body: "#f3f4f5", ink: "#8d97a1" },
    theme: T("#e9ecef", "#ffffff", "#0b0d11", "#0b0d11", "#ffffff"),
  },
  {
    id: "ultra-violet",
    line: "ultra",
    short: "Ultra Violet",
    full: "Monster Energy Ultra Violet",
    officialSlug: "monster-energy-ultra-violet",
    can: { body: "#6a32d8", ink: "#f1eaff" },
    theme: T("#12052a", "#5221b8", "#f6f1ff", "#b896ff", "#12052a"),
  },
  {
    id: "ultra-watermelon",
    line: "ultra",
    short: "Ultra Watermelon",
    full: "Monster Energy Ultra Watermelon",
    officialSlug: "monster-energy-ultra-watermelon",
    can: { body: "#ff5f7e", ink: "#ffffff" },
    theme: T("#26060f", "#c3264a", "#fff1f4", "#ff9aae", "#26060f"),
  },
  {
    id: "ultra-peachy-keen",
    line: "ultra",
    short: "Ultra Peachy Keen",
    full: "Monster Energy Ultra Peachy Keen",
    officialSlug: "monster-energy-ultra-peachy-keen",
    can: { body: "#ffc4a6", ink: "#ffffff" },
    theme: T("#ffe8dc", "#ffb38c", "#2b1206", "#c9521c", "#ffffff"),
  },
  {
    id: "fiesta-mango",
    line: "ultra",
    short: "Fiesta Mango",
    full: "Fiesta Mango",
    officialSlug: "monster-ultra-fiesta",
    can: { body: "#ffcf4a", ink: "#ffffff" },
    theme: T("#241600", "#d98500", "#fff7e6", "#ffd23d", "#241600"),
  },
  {
    id: "strawberry-dreams",
    line: "ultra",
    short: "Strawberry Dreams",
    full: "Strawberry Dreams",
    officialSlug: "monster-ultra-strawberry-dreams",
    can: { body: "#f6c3de", ink: "#ffffff" },
    theme: T("#2a0a22", "#a8327f", "#ffeef8", "#ff9ccf", "#2a0a22"),
  },
  {
    id: "pacific-punch",
    line: "juice",
    short: "Pacific Punch",
    full: "Monster Energy Juice Pacific Punch",
    officialSlug: "monster-energy-juice-pacific-punch",
    can: { body: "#2340c4", ink: "#ff7a2e", ink2: "#ff3d7f" },
    theme: T("#080d2c", "#2a40d0", "#ffffff", "#ff7a2e", "#080d2c"),
  },
  {
    id: "mango-loco",
    line: "juice",
    short: "Mango Loco",
    full: "Monster Energy Juice Mango Loco",
    officialSlug: "monster-energy-juice-mango-loco",
    can: { body: "#14a5c2", ink: "#ffb000", ink2: "#ff4f8b" },
    theme: T("#03191f", "#0f8aa3", "#f2fdff", "#ffb000", "#03191f"),
  },
  {
    id: "khaotic",
    line: "juice",
    short: "Khaotic",
    full: "Monster Energy Juice Khaotic",
    officialSlug: "monster-energy-juice-khaotic",
    can: { body: "#ff8a00", ink: "#2a1400", ink2: "#ffd000" },
    theme: T("#241000", "#ff6a00", "#fff4e6", "#ffd000", "#241000"),
  },
  {
    id: "pipeline-punch",
    line: "juice",
    short: "Pipeline Punch",
    full: "Monster Energy Juice Pipeline Punch",
    officialSlug: "monster-energy-juice-pipeline-punch",
    can: { body: "#ff6fa8", ink: "#2a0016", ink2: "#ffd1e4" },
    theme: T("#2a0718", "#d93f7a", "#fff0f6", "#ffd1e4", "#2a0718"),
  },
  {
    id: "rio-punch",
    line: "juice",
    short: "Rio Punch",
    full: "Monster Energy Juice Rio Punch",
    officialSlug: "monster-energy-juice-rio-punch",
    can: { body: "#ffd400", ink: "#0a6b40", ink2: "#00a86b" },
    theme: T("#05200f", "#0e7a43", "#fffbe6", "#ffd400", "#05200f"),
    // TODO: confirmar se o produto segue ativo.
    warning: "Página oficial do produto retornou erro na consulta; cores e status a confirmar.",
  },
  {
    id: "ice-tea-limao",
    line: "dragon",
    short: "Ice Tea Limão",
    full: "Monster Energy Dragon Ice Tea Limão",
    officialSlug: "monster-energy-dragon-ice-tea-limão",
    can: { body: "#0e2b20", ink: "#e9f25a" },
    theme: T("#05140e", "#1f5236", "#f3efe2", "#e9f25a", "#05140e"),
    description:
      "Segundo a página oficial: bebida energética no estilo chá gelado, sem gás, com um toque sutil de limão e inspiração nas antigas tradições chinesas do chá.",
    facts: [
      { label: "Calorias", value: "33 kcal" },
      { label: "Cafeína", value: "137 mg" },
      { label: "Açúcares totais", value: "6 g" },
      { label: "Volume", value: "473 ml" },
    ],
    // TODO: reconfirmar valores e porção (lidos de cópia em cache de out/2026).
    factsNote:
      "Valores exibidos na página oficial (cópia de out/2026). Reconfirmar valores e porção de referência antes de publicar.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-10",
  },
  {
    id: "ice-tea-pessego",
    line: "dragon",
    short: "Ice Tea Pêssego",
    full: "Monster Energy Dragon Ice Tea Pêssego",
    officialSlug: "monster-energy-dragon-ice-tea-pêssego",
    can: { body: "#2a120b", ink: "#ffab7a" },
    theme: T("#180905", "#7a3a22", "#fff1e8", "#ffb38a", "#180905"),
    description:
      "Segundo a página oficial: chá gelado energético, leve e sem gás, com sabor sutil de pêssego e inspiração nas antigas tradições chinesas do chá.",
    facts: [
      { label: "Calorias", value: "33 kcal" },
      { label: "Cafeína", value: "137 mg" },
      { label: "Açúcares totais", value: "6 g" },
      { label: "Volume", value: null },
    ],
    // TODO: reconfirmar valores; volume não informado na página.
    factsNote:
      "Valores exibidos na página oficial (cópia de out/2026). Volume não informado na página. Reconfirmar antes de publicar.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-10",
  },
];

/** Catálogo com `image` preenchido a partir das fotos oficiais baixadas/importadas. */
export const PRODUCTS: readonly Product[] = CATALOG.map((p) => {
  const image = PRODUCT_IMAGES[p.id];
  return image ? { ...p, image } : p;
});
