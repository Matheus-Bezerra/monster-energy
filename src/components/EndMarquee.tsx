"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { END } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import type { Product } from "@/data/types";
import { productHref } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { buttonClass } from "./Button";
import { CanIllustration } from "./CanIllustration";

/**
 * 08 · Encerramento: duas esteiras com as 16 latas (CSS; pausa no hover, para com
 * movimento reduzido), chamada final e "Me surpreenda" (produto aleatório).
 */
export function EndMarquee({ products }: { products: readonly Product[] }) {
  const router = useRouter();
  const surprise = () => {
    const p = products[Math.floor(Math.random() * products.length)];
    if (p) router.push(productHref(p), { scroll: false });
  };

  return (
    <section
      id="fim"
      aria-labelledby="fim-title"
      data-atmo={encodeTheme(BASE_THEME)}
      style={themeStyle(BASE_THEME)}
      className="relative overflow-clip bg-bg pt-14 pb-[120px] text-center text-fg dk:pt-16"
    >
      <Row products={products} />
      <h2
        id="fim-title"
        className="mx-auto mt-14 mb-[26px] max-w-[14ch] px-(--gutter) font-display text-(length:--text-section) leading-[.9] font-normal uppercase"
      >
        {END.title}
      </h2>
      <div className="mb-14 flex flex-wrap justify-center gap-2.5 px-(--gutter)">
        <Link href={END.cta.href} className={buttonClass("primary", "md", "flex-auto dk:flex-none")}>
          {END.cta.label}
        </Link>
        <button
          type="button"
          onClick={surprise}
          className={buttonClass("ghost", "md", "flex-auto dk:flex-none")}
        >
          {END.surprise}
        </button>
      </div>
      <Row products={[...products].reverse()} reverse />
    </section>
  );
}

const COPIES = [0, 1, 2, 3] as const;

function Row({ products, reverse }: { products: readonly Product[]; reverse?: boolean }) {
  // Lista repetida 4× (o laço anda 50 %): cada metade passa da largura da tela, sem trecho vazio.
  // As cópias ficam fora da árvore de acessibilidade.
  return (
    <div className="overflow-hidden">
      <div
        className={`flex h-[130px] w-max hover:[animation-play-state:paused] motion-reduce:animate-none dk:h-[180px] ${
          reverse ? "animate-marquee-long-reverse" : "animate-marquee-long"
        }`}
      >
        {COPIES.map((copy) => (
          <ul
            key={copy}
            className="flex gap-[26px] pr-[26px]"
            aria-hidden={copy > 0 || undefined}
          >
            {products.map((p) => (
              <li key={p.id} className="h-full">
                <Link
                  href={productHref(p)}
                  scroll={false}
                  tabIndex={copy > 0 ? -1 : undefined}
                  aria-label={p.full}
                  data-cursor
                  className="flex h-full transition-transform duration-400 hover:-translate-y-2.5 hover:-rotate-6"
                >
                  <CanIllustration product={p} decorative sizes="80px" />
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
