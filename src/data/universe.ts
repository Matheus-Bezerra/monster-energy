import { OFFICIAL } from "./links";
import type { UniverseCategory, UniverseItem } from "./types";

/**
 * Universo Monster · manchetes do site oficial BR (10/12/2026) e espaços reservados.
 * Fotos e vídeos são placeholders identificados (direito de imagem a verificar).
 * TODO: conteúdo de música (não há no site BR consultado), mídia de atletas e eventos.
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
    href: OFFICIAL.home,
  },
  {
    id: "fiji-pro",
    category: "surf",
    kind: "headline",
    kicker: "Manchete do site oficial · Surf",
    title: "Gabriel Medina · Fiji Pro 2026",
    href: OFFICIAL.home,
  },
  {
    id: "x-games",
    category: "radical",
    kind: "headline",
    kicker: "Manchete do site oficial · Skate, BMX, Moto X",
    title: "Atletas Monster nos X Games New Orleans 2026",
    href: OFFICIAL.home,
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
  },
  {
    id: "musica",
    category: "musica",
    kind: "placeholder",
    kicker: "Espaço reservado · Música",
    title: "Música: sem conteúdo no site brasileiro consultado",
    href: OFFICIAL.home,
  },
];
