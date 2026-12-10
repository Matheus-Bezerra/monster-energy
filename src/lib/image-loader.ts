/**
 * Loader de next/image para as fotos das latas.
 * As variantes já vêm prontas de scripts/download-images.mjs
 * ({id}-{640,960,1440}.webp); o `src` traz as larguras em `?w=640,960,1440`.
 * Escolhe a menor variante >= largura pedida (sem reprocessar no servidor).
 */
export default function canImageLoader({ src, width }: { src: string; width: number }): string {
  const [path = src, query = ""] = src.split("?");
  const widths = new URLSearchParams(query)
    .get("w")
    ?.split(",")
    .map(Number)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  if (!widths?.length) return path;
  const pick = widths.find((w) => w >= width) ?? widths[widths.length - 1]!;
  return path.replace(/-\d+\.webp$/, `-${pick}.webp`);
}
