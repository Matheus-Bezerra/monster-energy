/**
 * Latas do seletor da hero (F4a–F4c) · uma por linha, na ordem de LINE_ORDER.
 * Decisão de Matheus (10/12/2026). A primeira é o produto inicial.
 * Fora de propósito: Rio Punch, Ice Tea Pêssego (foto só a partir de 11/12/2026).
 * Só a Original Green tem versão em alta; as outras usam o packshot oficial (decisão de Matheus, 15/12/2026: suficiente para o conceito).
 */
export const HERO_LINEUP: readonly string[] = [
  "original-green",
  "ultra-watermelon",
  "mango-loco",
  "ice-tea-limao",
];

export const HERO_DEFAULT_ID: string = HERO_LINEUP[0]!;
