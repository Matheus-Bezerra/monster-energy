import Image from "next/image";
import { BRAND } from "@/data/copy";
import { BRAND_LOGO } from "@/data/brand";

/**
 * Marca no cabeçalho. Usa o logo oficial quando liberado em src/data/brand.ts;
 * senão, o nome em tipografia (Anton), sem recriar a marca gráfica.
 */
export function BrandMark() {
  return (
    <span className="flex items-baseline gap-2.5">
      {BRAND_LOGO ? (
        <Image
          src={BRAND_LOGO.src}
          width={BRAND_LOGO.width}
          height={BRAND_LOGO.height}
          alt={BRAND_LOGO.alt}
          preload
          unoptimized
          className="h-11 w-auto self-center dk:h-14"
        />
      ) : (
        <b className="font-display text-[28px] leading-none font-normal tracking-[0.04em] uppercase">
          {BRAND.wordmark}
        </b>
      )}
    </span>
  );
}
