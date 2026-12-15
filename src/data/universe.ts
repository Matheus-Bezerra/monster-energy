import { OFFICIAL } from "./links";
import type { UniverseCategory, UniverseItem } from "./types";

/**
 * Universo Monster · manchetes do site oficial BR (10/12/2026) e espaços reservados.
 * Manchetes e fotos das 3 notícias: página monsterenergy.com/pt-br/news (14/12/2026), links apontam
 * para cada matéria. Atletas e música seguem como espaço reservado (direito de imagem a verificar).
 * Música usa ilustração própria (sem conteúdo oficial); atletas e eventos ficam como espaço reservado por decisão do conceito.
 */
export const UNIVERSE_TABS: readonly { id: "all" | UniverseCategory; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "surf", label: "Surf" },
  { id: "radical", label: "Skate · BMX · Moto X" },
  { id: "video", label: "Vídeos" },
  { id: "atletas", label: "Atletas" },
  { id: "musica", label: "Música" },
];

export const UNIVERSE_ITEMS: readonly UniverseItem[] = [
  {
    id: "vivo-rio-pro",
    category: "surf",
    big: true,
    kind: "headline",
    kicker: "Manchete do site oficial · Surf",
    title: "Yago Dora · Vivo Rio Pro 2026",
    href: "https://www.monsterenergy.com/news/surf/yago-dora-vence-o-vivo-rio-pro-2026",
    image: { src: "/img/universe/vivo-rio-pro.webp", width: 768, height: 512 },
  },
  {
    id: "fiji-pro",
    category: "surf",
    kind: "headline",
    kicker: "Manchete do site oficial · Surf",
    title: "Gabriel Medina · Fiji Pro 2026",
    href: "https://www.monsterenergy.com/news/surf/gabriel-medina-termina-em-segundo-lugar-no-fiji-pro",
    image: { src: "/img/universe/fiji-pro.webp", width: 768, height: 512 },
  },
  {
    id: "x-games",
    category: "radical",
    kind: "headline",
    kicker: "Manchete do site oficial · Skate, BMX, Moto X",
    title: "Atletas Monster nos X Games New Orleans 2026",
    href: "https://www.monsterenergy.com/news/skateboard/atletas-da-monster-energy-conquistam-medalhas-de-ouro-e-fazem-historia-nos-esportes-de-acao-nos-x-games-new-orleans-2026",
    image: { src: "/img/universe/x-games.webp", width: 768, height: 512 },
  },
  {
    id: "videos",
    category: "video",
    kind: "placeholder",
    kicker: "Espaço reservado · Vídeos",
    title: "Vídeos populares do canal oficial",
    href: OFFICIAL.home,
  },
  {
    id: "atletas",
    category: "atletas",
    kind: "placeholder",
    kicker: "Espaço reservado · Atletas",
    title: "Perfis da seção Atletas do site oficial",
    href: OFFICIAL.home,
    image: { src: "/img/universe/atletas.webp", width: 960, height: 540 },
  },
  {
    id: "musica",
    category: "musica",
    kind: "placeholder",
    kicker: "Espaço reservado · Música",
    title: "Música: sem conteúdo no site brasileiro consultado",
    href: OFFICIAL.home,
    image: { src: "/img/universe/musica.svg", width: 960, height: 540 },
  },
];

/* ---- Versão compacta (teste A/B da F12): derivada da mesma lista, sem duplicar conteúdo. ---- */

export const UNIVERSE_HEADLINES: readonly UniverseItem[] = UNIVERSE_ITEMS.filter(
  (it) => it.kind === "headline",
);

/** Espaços reservados que não são o vídeo (o vídeo tem bloco próprio). */
export const UNIVERSE_RESERVED: readonly UniverseItem[] = UNIVERSE_ITEMS.filter(
  (it) => it.kind === "placeholder" && it.category !== "video",
);

/** Termos da faixa inclinada: as categorias reais do Universo. */
export const UNIVERSE_MARQUEE: readonly string[] = UNIVERSE_TABS.filter((t) => t.id !== "all").map(
  (t) => t.label,
);

/**
 * Vídeo oficial incorporado (YouTube sem cookies, só carrega no clique; nada é baixado).
 * Vídeo escolhido por Matheus (14/12/2026) no canal global youtube.com/@MonsterEnergy:
 * "WORLD DRIFT DAY | Lost Traction. Found Purpose." (5:44). Com `videoId` null o bloco
 * volta a ser espaço reservado. Não adivinhar o ID.
 */
export const UNIVERSE_VIDEO: {
  videoId: string | null;
  title: string;
  /** Capa: miniatura oficial do vídeo no YouTube (origem em CREDITS.md). */
  poster: { src: string; width: number; height: number };
} = {
  videoId: "tTSuZx7s-q8",
  title: "WORLD DRIFT DAY | Lost Traction. Found Purpose.",
  poster: { src: "/img/universe/world-drift-day.webp", width: 1280, height: 720 },
};
