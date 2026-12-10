/**
 * Latas do seletor da hero (F4a–F4c) · uma por linha, na ordem de LINE_ORDER.
 * Decisão de Matheus (10/12/2026). A primeira é o produto inicial.
 * Fora de propósito: Rio Punch (status a confirmar), Ice Tea Pêssego e 269ML (sem foto).
 * TODO: latas em alta (≥ 1400 px de altura) de Ultra Watermelon, Mango Loco e Ice Tea Limão.
 */
export const HERO_LINEUP: readonly string[] = [
  "original-green",
  "ultra-watermelon",
  "mango-loco",
  "ice-tea-limao",
];

export const HERO_DEFAULT_ID: string = HERO_LINEUP[0]!;
