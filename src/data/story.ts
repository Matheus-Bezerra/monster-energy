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
  { id: "dragon-tea", label: "Dragon Tea", nav: "linhas", built: false, slice: "F9" },
  { id: "favoritos", label: "Favoritos", nav: null, built: true, slice: "F10" },
  // Até a F11 o catálogo na home segue no id `produtos` (ProductGrid).
  { id: "todas", label: "Todas as latas", nav: "produtos", built: false, slice: "F11" },
  { id: "universo", label: "Universo", nav: "universo", built: true, slice: "F12" },
  { id: "fim", label: "Fechamento", nav: null, built: true, slice: "F13" },
] as const;

export const SCENE_IDS = SCENES.map((s) => s.id);

/** Abertura (F3): roda 1× por sessão; `?intro` força. Eventos sincronizam a hero. */
export const INTRO = {
  storageKey: "monster:intro",
  forceParam: "intro",
  /** Atributo em <html> enquanto a abertura está ativa. */
  attr: "data-intro",
  revealEvent: "monster:intro-reveal",
  endEvent: "monster:intro-end",
} as const;

/** Script inline (antes do primeiro paint): liga a abertura só 1× por sessão e sem movimento reduzido. */
export const INTRO_BOOT_SCRIPT = `try{var d=document.documentElement,k=${JSON.stringify(INTRO.storageKey)},f=new URLSearchParams(location.search).has(${JSON.stringify(INTRO.forceParam)});if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&(f||!sessionStorage.getItem(k))){d.setAttribute(${JSON.stringify(INTRO.attr)},"1");sessionStorage.setItem(k,"1")}}catch(e){}`;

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
