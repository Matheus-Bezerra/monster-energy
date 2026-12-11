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
  | "dragon-tea"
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
  { id: "dragon-tea", label: "Dragon Tea", nav: "linhas", built: true, slice: "F9" },
  { id: "favoritos", label: "Favoritos", nav: null, built: true, slice: "F10" },
  // Até a F11 o catálogo na home segue no id `produtos` (ProductGrid).
  { id: "todas", label: "Todas as latas", nav: "produtos", built: false, slice: "F11" },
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

/** Momento Dragon Tea (F9): extensão do pin no desktop (% da altura). No celular a cena não é fixada. */
export const DRAGON_TEA = {
  pinDesktop: 80,
  /** Onde a animação começa (a seção ainda entrando): % da altura da tela abaixo do topo. */
  startDesktop: 55,
  /** Duração (s) de uma volta do selo. */
  sealTurn: 36,
} as const;

/** Explorador de linhas (F7, desktop): extensão do pin (% da altura) e duração da troca (s). */
export const LINES_EXPLORER = {
  /** Rolagem do pin (% da altura): ~60 % por linha, com snap. */
  pinDesktop: 180,
  swap: 0.9,
  /** Rotação final da lata ao pousar (graus). Compartilhada com o CanStage. */
  tilt: -6,
} as const;
