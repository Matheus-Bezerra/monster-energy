/** Modelo de dados · design/HANDOFF.md §8 */

export type LineId = "energy" | "ultra" | "juice" | "dragon";

/** As cinco variáveis de atmosfera de cada universo/produto. */
export type Theme = {
  bg: string;
  bg2: string;
  fg: string;
  accent: string;
  /** Texto sobre o acento. */
  on: string;
};

/** `value: null` = "a importar da página oficial". */
export type Fact = { label: string; value: string | null };

export type ProductImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  widths?: number[];
  alpha?: boolean;
};

export interface Product {
  id: string;
  line: LineId;
  /** Nome de exibição. */
  short: string;
  /** Nome no catálogo oficial. */
  full: string;
  /** Slug da página oficial. INFERIDO, a validar (HANDOFF §3). */
  officialSlug: string;
  small?: boolean;
  /** Cores da ilustração provisória. */
  can: { body: string; ink: string; ink2?: string };
  /** Foto oficial, quando baixada (scripts/download-images.mjs). */
  image?: ProductImage;
  theme: Theme;
  /** Só texto conferido na página oficial, reescrito em palavras próprias. */
  description?: string;
  /** Só dados conferidos. */
  facts?: Fact[];
  factsNote?: string;
  ingredients?: string;
  warning?: string;
  verifiedAt?: string;
}

export interface Line {
  id: LineId;
  name: string;
  /** Segmento de URL (oficial e interno). */
  path: string;
  mood: string;
  /** Origem da frase, exibida só quando houver (ex.: "resumo das páginas oficiais"). */
  moodSource?: string;
  theme: Theme;
  /** Cor da bolinha nos filtros (o acento do Ultra é preto). */
  swatch: string;
  /** Motivo gráfico do universo (HANDOFF §5). */
  motif: { kind: "slashes" | "rings" | "blobs" | "glyph"; colors?: string[]; glyph?: string };
}

export type UniverseCategory = "surf" | "radical" | "video" | "atletas" | "musica";

export interface UniverseItem {
  id: string;
  category: UniverseCategory;
  big?: boolean;
  kind: "headline" | "placeholder";
  kicker: string;
  title: string;
  href: string;
  /** Foto oficial da manchete (origem em public/img/CREDITS.md). */
  image?: { src: string; width: number; height: number };
}

/** Saída de scripts/download-images.mjs. */
export type GeneratedImage = ProductImage & {
  /** Larguras geradas em WebP/AVIF ({id}-{w}.webp). */
  widths: number[];
  /** true = fundo transparente; false = fundo sólido. */
  alpha: boolean;
};
