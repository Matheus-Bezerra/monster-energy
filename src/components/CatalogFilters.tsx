"use client";

import type { MouseEvent, ReactNode } from "react";
import { CATALOG } from "@/data/copy";
import { LINES, LINE_ORDER } from "@/data/lines";
import { setCatalogFilter, type CatalogFilter } from "@/lib/catalog-filter";
import { prefersReducedMotion } from "@/lib/gsap";

const chip =
  "inline-flex h-[46px] shrink-0 items-center gap-2 rounded-pill border border-fg/25 px-[18px] text-[12.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase transition-[color,background-color,scale,translate] duration-300 ease-out hover:-translate-y-0.5 active:scale-95 aria-pressed:bg-fg aria-pressed:text-bg";

/** Filtros do catálogo (toolbar com aria-pressed). */
export function CatalogFilters({
  value,
  total,
  onChange,
}: {
  value: CatalogFilter;
  total: number;
  onChange: (f: CatalogFilter) => void;
}) {
  return (
    <div
      role="toolbar"
      aria-label={CATALOG.filtersLabel}
      className="no-scrollbar -mx-4 mt-[22px] mb-3 flex gap-2.5 overflow-x-auto px-4 dk:mx-0 dk:mt-[30px] dk:mb-3.5 dk:flex-wrap dk:overflow-visible dk:px-0"
    >
      <button
        type="button"
        aria-pressed={value === "all"}
        onClick={() => onChange("all")}
        className={`cat-chip ${chip}`}
      >
        {CATALOG.all} <span className="opacity-60">{total}</span>
      </button>
      {LINE_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`cat-chip ${chip}`}
        >
          <i
            aria-hidden="true"
            className="size-2.5 rounded-full"
            style={{ background: LINES[id].swatch }}
          />
          {LINES[id].name}
        </button>
      ))}
      <button
        type="button"
        aria-pressed={value === "fav"}
        onClick={() => onChange("fav")}
        className={`cat-chip ${chip} border-dashed`}
      >
        {CATALOG.favorites}
      </button>
    </div>
  );
}

/**
 * Link que filtra o catálogo da página atual e rola até ele; sem o catálogo
 * na página (ou sem JS), navega para `href`.
 */
export function CatalogFilterLink({
  filter,
  href,
  className,
  children,
}: {
  filter: CatalogFilter;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("produtos");
    if (!target || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setCatalogFilter(filter);
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  return (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
