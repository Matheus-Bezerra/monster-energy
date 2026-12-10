"use client";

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
 * 05 · Catálogo: 17 cards, filtro por linha ou "Favoritos" (seleção) com Flip,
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

  // Entrada em lote ao rolar.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        ScrollTrigger.batch(".card-item", {
          start: "top 92%",
          once: true,
          onEnter: (els) =>
            gsap.from(els, {
              y: 50,
              opacity: 0,
              stagger: 0.05,
              duration: 0.8,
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
      className="relative bg-bg px-4 pt-24 pb-[110px] text-fg dk:px-(--gutter) dk:pt-[120px] dk:pb-[100px]"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow className="mb-3.5">{CATALOG.eyebrow}</Eyebrow>
          <Heading
            id="produtos-title"
            className="font-display text-(length:--text-section) leading-[.9] font-normal uppercase"
          >
            {CATALOG.title[0]} <br />
            {CATALOG.title[1]}
          </Heading>
        </div>
        <p className="max-w-[38ch] text-[17px] leading-normal opacity-85">
          {CATALOG.lead}
          {anyProvisional && ` ${CATALOG.leadPending}`}
        </p>
      </div>

      <CatalogFilters value={filter} total={products.length} onChange={change} />

      <p
        aria-live="polite"
        className="mb-5 font-mono text-[12px] tracking-[0.12em] uppercase opacity-75"
      >
        {CATALOG.count(count)}
        {suffix}
      </p>

      <ul
        onPointerMove={onMove}
        onPointerOut={onOut}
        className="grid grid-cols-2 gap-2.5 dk:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] dk:gap-3.5"
      >
        {products.map((p) => (
          <ProductCard key={p.id} product={p} favorite={isFav(p)} hidden={!match(p)} />
        ))}
      </ul>

      <p className="mt-[22px] max-w-[80ch] font-mono text-[11px] leading-[1.6] tracking-[0.08em] opacity-70">
        {CATALOG.note}
      </p>
    </section>
  );
}
