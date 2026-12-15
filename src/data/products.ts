import { HD_IMAGES } from "./hd-images.generated";
import { LINES } from "./lines";
import { PRODUCT_IMAGES } from "./product-images.generated";
import type { Product, Theme } from "./types";

/**
 * Catálogo Brasil · 16 produtos (monsterenergy.com/pt-br/products, 10/12/2026; o 269ML foi removido em 11/12/2026 por decisão de Matheus: sem foto oficial).
 *
 * - Nomes: catálogo oficial.
 * - `officialSlug`: INFERIDO, exceto Original Green e Dragon Ice Tea Limão (HANDOFF §3).
 *   Validação dos links: `pnpm links:check` (o site oficial bloqueia o script; Matheus confere à mão).
 * - `theme`: revisado a partir das latas reais e aprovado por Matheus (10/12/2026), exceto
 *   Original Green e Ice Tea Pêssego (foto enviada em 11/12/2026, tema ainda a revisar). `can`: cores da ilustração provisória.
 * - `description` / `facts`: só o que foi conferido na página oficial.
 *   Todos os 16 têm dados (colados por Matheus em 15/12/2026). Nunca inventar o que a página não trouxer.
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
    factsNote:
      "Valores exibidos na página oficial (consulta em 10/12/2026). A página não informa a porção de referência.",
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
    theme: T("#050806", "#1f3a12", "#eef3ea", "#a6f04a", "#050806"),
    description: "Segundo a página oficial, o sabor do Monster original em versão zero açúcar, com menos calorias.",
    facts: [
      { label: "Calorias", value: "14 kcal" },
      { label: "Cafeína", value: "142 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "absolutely-zero",
    line: "energy",
    short: "Absolutely Zero",
    full: "Monster Energy Absolutely Zero",
    officialSlug: "monster-energy-absolutely-zero",
    can: { body: "#1b1e22", ink: "#D7E0E8" },
    theme: T("#03080b", "#0b3a44", "#eef8fa", "#22d8ee", "#03080b"),
    description: "Segundo a página oficial, o mesmo sabor e a mesma energia do original, com menos calorias, sem açúcares e um leve toque cítrico.",
    facts: [
      { label: "Calorias", value: "14 kcal" },
      { label: "Cafeína", value: "142 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "ultra-white",
    line: "ultra",
    short: "Ultra White",
    full: "Monster Energy Ultra White",
    officialSlug: "monster-energy-zero-ultra",
    can: { body: "#f3f4f5", ink: "#8d97a1" },
    theme: T("#e6e7e8", "#ffffff", "#0b0d11", "#0b0d11", "#ffffff"),
    description: "Segundo a página oficial, um sabor cítrico, mais leve e refrescante, sem açúcar.",
    facts: [
      { label: "Calorias", value: "14 kcal" },
      { label: "Cafeína", value: "147 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "ultra-violet",
    line: "ultra",
    short: "Ultra Violet",
    full: "Monster Energy Ultra Violet",
    officialSlug: "monster-energy-ultra-violet",
    can: { body: "#6a32d8", ink: "#f1eaff" },
    theme: T("#120a20", "#4a2c74", "#f4effb", "#b99cf0", "#120a20"),
    description:
      "Segundo a página oficial: sabor de uva cítrica, sem açúcar, doce e picante, inspirado nos anos 70.",
    facts: [
      { label: "Calorias", value: "14 kcal" },
      { label: "Cafeína", value: "147 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "ultra-watermelon",
    line: "ultra",
    short: "Ultra Watermelon",
    full: "Monster Energy Ultra Watermelon",
    officialSlug: "monster-energy-ultra-watermelon",
    can: { body: "#ff5f7e", ink: "#ffffff" },
    theme: T("#22060a", "#9e1a26", "#fff1f1", "#ff7a80", "#22060a"),
    description: "Segundo a página oficial: sabor refrescante de melancia, sem açúcar, com a energia Monster.",
    facts: [
      { label: "Calorias", value: "10 kcal" },
      { label: "Cafeína", value: "147 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto conferido por Matheus em 10/12/2026; volume informado por Matheus em 11/12/2026). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-10",
  },
  {
    id: "ultra-peachy-keen",
    line: "ultra",
    short: "Ultra Peachy Keen",
    full: "Monster Energy Ultra Peachy Keen",
    officialSlug: "monster-energy-ultra-peachy-keen",
    can: { body: "#ffc4a6", ink: "#ffffff" },
    theme: T("#ffe9e2", "#fd937c", "#2b1206", "#9c3416", "#ffffff"),
    description:
      "Segundo a página oficial: sabor de pêssego com o blend secreto da Monster Energy, sem açúcares.",
    facts: [
      { label: "Calorias", value: "10 kcal" },
      { label: "Cafeína", value: "150 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "fiesta-mango",
    line: "ultra",
    short: "Fiesta Mango",
    full: "Fiesta Mango",
    officialSlug: "monster-ultra-fiesta",
    can: { body: "#ffcf4a", ink: "#ffffff" },
    theme: T("#021614", "#03706d", "#eafffd", "#ff9a3c", "#021614"),
    description:
      "Segundo a página oficial: sabor tropical de manga, sem açúcar, com a potência do blend Monster Energy.",
    facts: [
      { label: "Calorias", value: "14 kcal" },
      { label: "Cafeína", value: "144 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "strawberry-dreams",
    line: "ultra",
    short: "Strawberry Dreams",
    full: "Strawberry Dreams",
    officialSlug: "monster-ultra-strawberry-dreams",
    can: { body: "#f6c3de", ink: "#ffffff" },
    theme: T("#241020", "#8a4a72", "#fff0f8", "#f0b0d4", "#241020"),
    description:
      "Segundo a página oficial: sabor de morango, doce com um toque de acidez, sem açúcares.",
    facts: [
      { label: "Calorias", value: "9 kcal" },
      { label: "Cafeína", value: "147 mg" },
      { label: "Açúcares totais", value: "0 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "pacific-punch",
    line: "juice",
    short: "Pacific Punch",
    full: "Monster Energy Juice Pacific Punch",
    officialSlug: "monster-energy-juice-pacific-punch",
    can: { body: "#2340c4", ink: "#ff7a2e", ink2: "#ff3d7f" },
    theme: T("#1e0a08", "#7a1820", "#fbecd6", "#ff4a5e", "#1e0a08"),
    description:
      "Segundo a página oficial: sabor tropical leve e suave, com um mix de frutas inspirado nos ponches clássicos.",
    facts: [
      { label: "Calorias", value: "166 kcal" },
      { label: "Cafeína", value: "147 mg" },
      { label: "Açúcares totais", value: "38 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "mango-loco",
    line: "juice",
    short: "Mango Loco",
    full: "Monster Energy Juice Mango Loco",
    officialSlug: "monster-energy-juice-mango-loco",
    can: { body: "#14a5c2", ink: "#ffb000", ink2: "#ff4f8b" },
    theme: T("#021a26", "#036f9c", "#effaff", "#fcb606", "#021a26"),
    description:
      "Segundo a página oficial: suco de manga e mix de frutas cítricas naturais com Monster Energy, inspirado no Dia de Los Muertos mexicano.",
    facts: [
      { label: "Calorias", value: "237 kcal" },
      { label: "Cafeína", value: "147 mg" },
      { label: "Açúcares totais", value: "57 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto conferido por Matheus em 10/12/2026; volume informado por Matheus em 11/12/2026). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-10",
  },
  {
    id: "khaotic",
    line: "juice",
    short: "Khaotic",
    full: "Monster Energy Juice Khaotic",
    officialSlug: "monster-energy-juice-khaotic",
    can: { body: "#ff8a00", ink: "#2a1400", ink2: "#ffd000" },
    theme: T("#221002", "#9a4a02", "#fff6e6", "#fdc703", "#221002"),
    description:
      "Segundo a página oficial: suco de laranja com energético, com sabor e mix de suco aprimorados em relação ao Juice original de 2005.",
    facts: [
      { label: "Calorias", value: "142 kcal" },
      { label: "Cafeína", value: "156 mg" },
      { label: "Açúcares totais", value: "33 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "pipeline-punch",
    line: "juice",
    short: "Pipeline Punch",
    full: "Monster Energy Juice Pipeline Punch",
    officialSlug: "monster-energy-juice-pipeline-punch",
    can: { body: "#ff6fa8", ink: "#2a0016", ink2: "#ffd1e4" },
    theme: T("#24070c", "#8f2232", "#fff0f2", "#ff8a98", "#24070c"),
    description:
      "Segundo a página oficial: maracujá, laranja e goiaba, inspirado na onda Banzai Pipeline, no Havaí, e combinado com o blend energético Monster.",
    facts: [
      { label: "Calorias", value: "142 kcal" },
      { label: "Cafeína", value: "144 mg" },
      { label: "Açúcares totais", value: "38 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "rio-punch",
    line: "juice",
    short: "Rio Punch",
    full: "Monster Energy Juice Rio Punch",
    officialSlug: "monster-energy-juice-rio-punch",
    can: { body: "#ffd400", ink: "#0a6b40", ink2: "#00a86b" },
    theme: T("#06201a", "#0f6a61", "#fffbe0", "#f7db17", "#06201a"),
    description:
      "Segundo a página oficial: creme de papaya tropical com um toque de especiarias, em um mix de frutas exóticas.",
    facts: [
      { label: "Calorias", value: "142 kcal" },
      { label: "Cafeína", value: "151 mg" },
      { label: "Açúcares totais", value: "33 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
  {
    id: "ice-tea-limao",
    line: "dragon",
    short: "Ice Tea Limão",
    full: "Monster Energy Dragon Ice Tea Limão",
    officialSlug: "monster-energy-dragon-ice-tea-limão",
    can: { body: "#0e2b20", ink: "#e9f25a" },
    theme: T("#0a1a06", "#356b1d", "#f3f7e8", "#8fd65a", "#0a1a06"),
    description:
      "Segundo a página oficial: bebida energética no estilo chá gelado, sem gás, com um toque sutil de limão e inspiração nas antigas tradições chinesas do chá.",
    facts: [
      { label: "Calorias", value: "33 kcal" },
      { label: "Cafeína", value: "137 mg" },
      { label: "Açúcares totais", value: "6 g" },
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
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
      // Volume: 473 ml confirmado por Matheus (11/12/2026) e impresso na lata da foto; a página oficial consultada não o exibia.
      { label: "Volume", value: "473 ml" },
    ],
    factsNote:
      "Valores exibidos na página oficial (texto colado por Matheus em 15/12/2026; volume padrão de 473 ml informado por Matheus). A página não informa a porção de referência.",
    ingredients: "Não exibidos na página oficial consultada.",
    verifiedAt: "2026-12-15",
  },
];

/** Catálogo com `image` preenchido a partir das fotos oficiais baixadas/importadas. */
export const PRODUCTS: readonly Product[] = CATALOG.map((p) => {
  // Sem foto de catálogo, usa a versão importada em alta (ex.: Ice Tea Pêssego, enviada por Matheus).
  const image = PRODUCT_IMAGES[p.id] ?? HD_IMAGES[p.id];
  return image ? { ...p, image } : p;
});
