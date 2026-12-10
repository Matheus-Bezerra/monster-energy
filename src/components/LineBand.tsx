"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { LINES_COPY } from "@/data/copy";
import type { Line, Product } from "@/data/types";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { productHref } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { buttonClass } from "./Button";
import { CanIllustration } from "./CanIllustration";
import { CatalogFilterLink } from "./CatalogFilters";
import { LineMotif } from "./LineMotif";

/**
 * Universo de uma linha em tela cheia: motivo gráfico, leque de latas,
 * chips de produtos e botão que filtra o catálogo.
 */
export function LineBand({
  line,
  index,
  total,
  products,
}: {
  line: Line;
  index: number;
  total: number;
  products: Product[];
}) {
  const root = useRef<HTMLElement>(null);
  const n = products.length;
  const titleId = `linha-${line.id}-title`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;
        const el = root.current;
        gsap.from(".fan-c", {
          yPercent: 70,
          opacity: 0,
          stagger: 0.07,
          duration: 1.1,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: desktop ? "top 60%" : "top 75%" },
        });
        gsap.from(".band-txt > *", {
          y: 40,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 65%" },
        });
        const scrub = { trigger: el, start: "top bottom", end: "bottom top", scrub: true };
        if (desktop)
          gsap.fromTo(
            ".band-name",
            { xPercent: 6 },
            { xPercent: -6, ease: "none", scrollTrigger: scrub },
          );
        gsap.fromTo(".fan", { yPercent: 10 }, { yPercent: -8, ease: "none", scrollTrigger: scrub });
        gsap.fromTo(
          ".band-deco",
          { yPercent: -6 },
          { yPercent: 6, ease: "none", scrollTrigger: scrub },
        );
      });
    },
    { scope: root },
  );

  const [first, ...rest] = line.name.split(" ");

  return (
    <section
      ref={root}
      id={`linha-${line.id}`}
      aria-labelledby={titleId}
      data-atmo={encodeTheme(line.theme)}
      data-nav="linhas"
      style={{
        ...themeStyle(line.theme),
        background: `linear-gradient(160deg, var(--bg) 20%, var(--bg2) 140%)`,
      }}
      className="relative grid min-h-svh grid-cols-1 content-start items-center gap-2 overflow-clip px-5 pt-[90px] pb-[110px] text-fg dk:grid-cols-[1fr_1.1fr] dk:content-center dk:gap-[3vw] dk:px-(--gutter) dk:pt-[110px] dk:pb-[70px]"
    >
      <LineMotif line={line} />
      <div className="grain" aria-hidden="true" />

      <div className="band-txt relative z-2 grid content-center gap-5">
        <p className="font-mono text-[12px] tracking-[0.16em] text-accent">
          {LINES_COPY.index(index, total)}
        </p>
        <h3
          id={titleId}
          className="band-name font-display text-(length:--text-band) leading-[.9] font-normal uppercase dk:text-(length:--text-band-dk) dk:whitespace-nowrap"
        >
          {first} <br />
          {rest.join(" ")}
        </h3>
        <p className="max-w-[36ch] text-base leading-normal opacity-90 dk:text-lg">
          {line.mood}
          {line.moodSource && (
            <small className="mt-1.5 block font-mono text-[10.5px] tracking-[0.1em] uppercase opacity-75">
              {line.moodSource}
            </small>
          )}
        </p>
        <ul className="flex flex-wrap gap-2">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={productHref(p)}
                scroll={false}
                className="inline-flex min-h-11 items-center rounded-pill border border-fg/28 px-[15px] text-[13px] font-semibold transition-colors duration-300 hover:bg-fg hover:text-bg"
              >
                {p.short}
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <CatalogFilterLink
            filter={line.id}
            href={`/produtos?linha=${line.id}`}
            className={buttonClass("primary")}
          >
            {LINES_COPY.cta(n)}
          </CatalogFilterLink>
        </div>
      </div>

      <ul
        aria-hidden="true"
        className="fan relative z-2 order-first mt-2.5 h-[42svh] min-h-[300px] dk:order-none dk:mt-0 dk:h-[64svh] dk:min-h-[380px]"
        style={{ "--n": n } as CSSProperties}
      >
        {products.map((p, k) => {
          const o = k - (n - 1) / 2;
          return (
            <li
              key={p.id}
              className="absolute bottom-[4%] left-1/2 h-[80%] origin-bottom"
              style={
                {
                  translate: `calc(-50% + ${o} * min(var(--fan-sp), calc(74vw / ${n}))) ${Math.abs(o) * 16}px`,
                  rotate: `${o * 7}deg`,
                  zIndex: 20 - Math.round(Math.abs(o) * 2),
                } as CSSProperties
              }
            >
              <Link
                href={productHref(p)}
                scroll={false}
                tabIndex={-1}
                data-cursor
                className="group block h-full"
              >
                <span className="fan-c block h-full transition-transform duration-500 ease-out-expo group-hover:-translate-y-[18px] group-hover:scale-[1.04]">
                  <CanIllustration
                    product={p}
                    decorative
                    sizes="(min-width: 761px) 18vh, 14vh"
                    className="drop-shadow-[0_30px_40px_rgba(0,0,0,.4)]"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
