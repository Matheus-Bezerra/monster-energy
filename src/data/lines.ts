import type { Line, LineId, Theme } from "./types";

/**
 * Quatro universos · HANDOFF §5 e §6.
 * Paletas definidas para o conceito (versão única do redesign).
 * Frases: decisão de Matheus em 10/12/2026 manter os textos da v1.
 */
export const LINE_ORDER: readonly LineId[] = ["energy", "ultra", "juice", "dragon"];

export const LINES: Record<LineId, Line> = {
  energy: {
    id: "energy",
    name: "Monster Energy",
    path: "monster-energy",
    mood: "Do sabor original, intenso e suave, às versões com menos calorias e zero açúcar.",
    moodSource: "resumo das páginas oficiais",
    theme: { bg: "#060806", bg2: "#173a0b", fg: "#eef3ea", accent: "#8BEA1F", on: "#060806" },
    swatch: "#8BEA1F",
    motif: { kind: "slashes" },
  },
  ultra: {
    id: "ultra",
    name: "Monster Ultra",
    path: "monster-ultra",
    mood: "Todas sem açúcar, em sabores cítrico, uva, melancia, pêssego, manga e morango.",
    moodSource: "resumo das páginas oficiais",
    theme: { bg: "#dde2e6", bg2: "#ffffff", fg: "#0b0d11", accent: "#0b0d11", on: "#ffffff" },
    swatch: "#cfd5db",
    motif: { kind: "rings" },
  },
  juice: {
    id: "juice",
    name: "Juice Monster",
    path: "juice-monster",
    mood: "Mix de frutas com o blend energético Monster: manga, laranja, maracujá, goiaba e papaya.",
    moodSource: "resumo das páginas oficiais",
    theme: { bg: "#1c0630", bg2: "#ff3d7f", fg: "#fff6ec", accent: "#ffc21a", on: "#1c0630" },
    swatch: "#ffc21a",
    motif: { kind: "blobs", colors: ["#ff3d7f", "#19c3d9", "#ffc21a"] },
  },
  dragon: {
    id: "dragon",
    name: "Dragon Tea",
    path: "dragon-tea",
    mood: "Chá gelado e sem gás, com referência às antigas tradições chinesas do chá.",
    moodSource: "resumo das páginas oficiais",
    theme: { bg: "#06170f", bg2: "#1d5236", fg: "#f3efe2", accent: "#e6d36a", on: "#06170f" },
    swatch: "#e6d36a",
    // 茶 = "chá"; referência às tradições do chá citadas nas páginas oficiais.
    motif: { kind: "glyph", glyph: "茶", colors: ["#e6d36a"] },
  },
};

/** Tema-base da experiência (Original Green). */
export const BASE_THEME: Theme = LINES.energy.theme;

/** Verde da transição (manifesto) · HANDOFF §6. */
export const SIGNAL_THEME: Theme = {
  bg: "#8BEA1F",
  bg2: "#8BEA1F",
  fg: "#050605",
  accent: "#050605",
  on: "#8BEA1F",
};

export const lineByPath = (path: string): Line | undefined =>
  LINE_ORDER.map((id) => LINES[id]).find((l) => l.path === path);

/** Termos da faixa entre as Linhas e os Favoritos: os nomes reais das linhas. */
export const LINE_MARQUEE: readonly string[] = LINE_ORDER.map((id) => LINES[id].name);
