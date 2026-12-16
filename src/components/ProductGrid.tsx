"use client";

import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { CATALOG } from "@/data/copy";
import { BASE_THEME, LINES } from "@/data/lines";
import type { Product, Theme } from "@/data/types";
import { setCatalogFilter, useCatalogFilter, type CatalogFilter } from "@/lib/catalog-filter";
import {
  applyTheme,
  Flip,
  gsap,
  MQ,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { CatalogFilters } from "./CatalogFilters";
import { Eyebrow } from "./Eyebrow";
import { ProductCard } from "./ProductCard";

const themeFor = (f: CatalogFilter): Theme =>
  f === "all" || f === "fav" ? BASE_THEME : LINES[f].theme;

/**
 * 05 · Catálogo: 16 cards, filtro por linha ou "Favoritos" (seleção) com Flip,
 * contador ao vivo e inclinação 3D com o mouse. Filtro refletido em `?linha=`.
 */
export function ProductGrid({
  products,
  favoriteIds,
  headingLevel = 2,
}: {
  products: readonly Product[];
  favoriteIds: readonly string[];
  headingLevel?: 1 | 2;
}) {
  const root = useRef<HTMLElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const filter = useCatalogFilter();
  const isFav = (p: Product) => favoriteIds.includes(p.id);
  const match = (p: Product) =>
    filter === "all" || (filter === "fav" ? isFav(p) : p.line === filter);
  const count = products.filter(match).length;
  const theme = themeFor(filter);
  const anyProvisional = products.some((p) => !p.image);

  const change = (f: CatalogFilter) => {
    if (f === filter) return;
    if (!prefersReducedMotion() && root.current)
      flipState.current = Flip.getState(root.current.querySelectorAll(".card-item"));
    setCatalogFilter(f);
  };

  // Tema + Flip a cada troca de filtro.
  useGSAP(
    () => {
      applyTheme(root.current, theme, 0.8);
      const state = flipState.current;
      flipState.current = null;
      if (!state) return;
      Flip.from(state, {
        duration: 0.7,
        ease: "power3.inOut",
        scale: true,
        absolute: true,
        stagger: 0.015,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, scale: 0.85 },
            { opacity: 1, scale: 1, duration: 0.55, delay: 0.15 },
          ),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.35 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { scope: root, dependencies: [filter] },
  );

  // Abertura da página: voltar, título em máscara, texto e filtros em cascata.
  // Depois, os cards entram em lote ao rolar (de baixo, com leve giro).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".cat-back", { x: -24, opacity: 0, duration: 0.7 }, 0)
          .from(".cat-eyebrow", { y: 16, opacity: 0, duration: 0.7 }, 0.05)
          .from(".cat-line", { yPercent: 115, duration: 1, stagger: 0.12 }, 0.1)
          .from(".cat-lead", { y: 24, opacity: 0, duration: 0.9 }, 0.35)
          .from(".cat-chip", { y: 20, opacity: 0, scale: 0.9, duration: 0.7, stagger: 0.06 }, 0.45)
          .from(".cat-count", { opacity: 0, duration: 0.6 }, 0.8);
        // Palavra gigante ao fundo: desliza com a rolagem.
        gsap.fromTo(
          ".cat-ghost",
          { xPercent: 8 },
          {
            xPercent: -12,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        ScrollTrigger.batch(".card-item", {
          start: "top 94%",
          once: true,
          onEnter: (els) =>
            gsap.from(els, {
              y: 70,
              rotation: 2.5,
              scale: 0.93,
              opacity: 0,
              stagger: { each: 0.05, from: "start" },
              duration: 0.9,
              ease: "expo.out",
              clearProps: "transform,opacity",
            }),
        });
      });
    },
    { scope: root },
  );

  // Inclinação 3D (±5°) só com mouse e movimento ligado.
  const onMove = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const card = (e.target as Element).closest<HTMLElement>(".card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    card.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  };
  const onOut = (e: PointerEvent<HTMLUListElement>) => {
    const card = (e.target as Element).closest<HTMLElement>(".card");
    if (card && !card.contains(e.relatedTarget as Node | null)) {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    }
  };

  const Heading = headingLevel === 1 ? "h1" : "h2";
  const suffix =
    filter === "fav"
      ? ` · ${CATALOG.countFav}`
      : filter !== "all"
        ? ` · ${LINES[filter].name}`
        : "";

  return (
    <section
      ref={root}
      id="produtos"
      aria-labelledby="produtos-title"
      data-atmo={encodeTheme(theme)}
      data-nav="produtos"
      style={themeStyle(BASE_THEME)}
      className="relative overflow-clip bg-bg px-4 pt-7 pb-[110px] text-fg dk:px-(--gutter) dk:pt-[76px] dk:pb-[100px]"
    >
      <span
        aria-hidden="true"
        className="cat-ghost pointer-events-none absolute top-[70px] right-0 font-display text-[clamp(120px,24vw,400px)] leading-none whitespace-nowrap text-fg/[.05] uppercase select-none"
      >
        {CATALOG.ghost}
      </span>
      {headingLevel === 1 && (
        <Link
          href="/#inicio"
          className="cat-back group relative mb-2 inline-flex min-h-11 items-center gap-2 font-mono text-[12px] tracking-[0.12em] uppercase dk:mb-5"
        >
          <span className="transition-transform duration-300 group-hover:-translate-x-1.5">←</span>
          <span className="border-b border-transparent transition-colors duration-300 group-hover:border-current">
            {CATALOG.back.replace("← ", "")}
          </span>
        </Link>
      )}
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow className="cat-eyebrow mb-3.5">{CATALOG.eyebrow}</Eyebrow>
          <Heading
            id="produtos-title"
            className="flex flex-wrap gap-x-[.22em] font-display text-[clamp(40px,13.5vw,64px)] leading-[.9] font-normal uppercase dk:text-(length:--text-section)"
          >
            <span className="block overflow-hidden pb-[.06em]">
              <span className="cat-line block">{CATALOG.title[0]}</span>
            </span>
            <span className="block overflow-hidden pb-[.06em]">
              <span className="cat-line block">{CATALOG.title[1]}</span>
            </span>
          </Heading>
        </div>
        <p className="cat-lead max-w-[38ch] text-[17px] leading-normal opacity-85">
          {CATALOG.lead}
          {anyProvisional && ` ${CATALOG.leadPending}`}
        </p>
      </div>

      <CatalogFilters value={filter} total={products.length} onChange={change} />

      <p
        aria-live="polite"
        className="cat-count relative mb-5 font-mono text-[12px] tracking-[0.12em] uppercase opacity-75"
      >
        <span
          key={`${filter}-${count}`}
          className="inline-block animate-tick motion-reduce:animate-none"
        >
          {CATALOG.count(count)}
          {suffix}
        </span>
      </p>

      <ul
        onPointerMove={onMove}
        onPointerOut={onOut}
        // 16 latas: 2 colunas no celular, 4 (4×4) a partir de 640 px, 8 (2×8) em telas largas; sem lata sozinha na última linha.
        className="relative grid grid-cols-2 gap-2.5 min-[640px]:grid-cols-4 dk:gap-3.5 wide:grid-cols-8"
      >
        {products.map((p) => (
          <ProductCard key={p.id} product={p} favorite={isFav(p)} hidden={!match(p)} />
        ))}
      </ul>

      <p className="mt-[22px] max-w-[80ch] font-mono text-[12px] leading-[1.6] tracking-[0.02em] opacity-75">
        {CATALOG.note}
      </p>
    </section>
  );
}
