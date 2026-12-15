/**
 * Cenas da home · docs/plano-refatoracao-monster.md §5.
 * Ids estáveis (âncoras `/#id`). `built` = a cena já existe na home;
 * as demais entram quando a fatia correspondente for implementada.
 */
export type SceneId =
  | "inicio"
  | "original"
  | "raio-x"
  | "linhas"
  | "favoritos"
  | "todas"
  | "universo"
  | "fim";

export type Scene = {
  id: SceneId;
  label: string;
  /** Item de navegação (`data-nav`) que fica ativo na cena. */
  nav: "inicio" | "produtos" | "linhas" | "universo" | null;
  built: boolean;
  /** Fatia do plano que implementa a cena. */
  slice: string;
};

export const SCENES: readonly Scene[] = [
  { id: "inicio", label: "Início", nav: "inicio", built: true, slice: "F4" },
  { id: "original", label: "Capítulo Original", nav: "inicio", built: true, slice: "F5" },
  { id: "raio-x", label: "Raio-X", nav: "inicio", built: true, slice: "F6" },
  { id: "linhas", label: "Linhas", nav: "linhas", built: true, slice: "F7" },
  { id: "favoritos", label: "Favoritos", nav: "linhas", built: true, slice: "F10" },
  { id: "todas", label: "Todas as latas", nav: "produtos", built: true, slice: "F11" },
  { id: "universo", label: "Universo", nav: "universo", built: true, slice: "F12" },
  { id: "fim", label: "Fechamento", nav: null, built: true, slice: "F13" },
] as const;

export const SCENE_IDS = SCENES.map((s) => s.id);

/**
 * Entrada da hero: enquanto <html data-hero-pending> existir, os itens da hero ficam ocultos
 * (CSS), para não aparecerem montados antes da animação. A própria entrada remove o atributo
 * depois de posicionar tudo no estado inicial. Sem movimento reduzido apenas.
 */
export const HERO_ENTRY = { attr: "data-hero-pending" } as const;

/** Script inline (antes do primeiro paint) que liga `HERO_ENTRY.attr`. */
export const HERO_ENTRY_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute(${JSON.stringify(HERO_ENTRY.attr)},"")}catch(e){}`;

/** Capítulo Original (F5): extensão do pin, em % da altura da tela. Compartilhada pelo capítulo e pelo CanStage. */
export const CHAPTER = {
  pinDesktop: 170,
  pinMobile: 150,
  /** Rotação final da lata no capítulo (graus). */
  spin: 15,
} as const;

/** Raio-X (F6): extensão do pin, em % da altura da tela. Compartilhada pela cena e pelo CanStage. */
export const XRAY = {
  pinDesktop: 130,
  pinMobile: 110,
} as const;

/** Explorador de linhas (F7, desktop): extensão do pin (% da altura) e duração da troca (s). */
export const LINES_EXPLORER = {
  /** Rolagem do pin (% da altura): ~60 % por linha, com snap. */
  pinDesktop: 180,
  swap: 0.9,
  /** Rotação final da lata ao pousar (graus). Compartilhada com o CanStage. */
  tilt: -6,
} as const;

/**
 * Borda rasgada (F14, P8): pontos do `clip-path: polygon()` do separador `tear`, em % da caixa.
 * Dentes irregulares na borda de cima; o resto da caixa fica preenchido.
 */
export const TEAR = {
  polygon:
    "0% 100%, 0% 55%, 4% 20%, 9% 62%, 14% 8%, 20% 48%, 26% 15%, 31% 70%, 37% 25%, 43% 58%, 49% 5%, 55% 52%, 61% 22%, 67% 66%, 73% 12%, 79% 50%, 85% 18%, 91% 60%, 96% 28%, 100% 45%, 100% 100%",
} as const;
