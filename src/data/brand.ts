import type { ProductImage } from "./types";

/**
 * Logotipo oficial · decisão de Matheus (10/12/2026): usar o logo do site oficial.
 * Arquivo enviado por Matheus em 15/12/2026 (o download automático é bloqueado pelo site),
 * 802×363 com fundo transparente, intacto. Registrado em public/img/CREDITS.md.
 * Permissão de uso a verificar antes de publicar.
 */
export const BRAND_LOGO: ProductImage | null = {
  src: "/img/brand/logo-monster.png",
  width: 802,
  height: 363,
  alt: "Monster Energy",
  alpha: true,
};

/**
 * M de garra da abertura da hero. Desenho próprio (polígonos feitos à mão, inspirados no M da
 * lata, sem arquivo oficial). Aprovado por Matheus como definitivo em 10/12/2026; só trocar se ele
 * enviar o SVG oficial. Três traços, da esquerda para a direita.
 */
export const CLAW_M = {
  viewBox: "0 0 300 360",
  strokes: [
    "M40 18 L56 8 L66 20 L80 6 L86 22 L80 60 L84 96 L76 132 L80 170 L72 206 L74 242 L66 276 L62 306 L52 340 L48 308 L42 276 L46 244 L38 208 L42 172 L34 134 L38 98 L30 62 Z",
    "M126 10 L142 2 L152 16 L166 4 L176 18 L170 64 L174 104 L166 146 L170 186 L162 226 L164 262 L156 300 L152 332 L146 358 L140 330 L138 298 L132 262 L134 226 L126 186 L130 146 L122 104 L126 64 Z",
    "M216 20 L232 10 L242 22 L256 8 L266 22 L258 62 L262 100 L254 138 L256 174 L248 210 L248 244 L240 278 L236 306 L230 284 L226 250 L224 212 L218 176 L220 138 L212 100 L216 62 Z",
  ],
} as const;
