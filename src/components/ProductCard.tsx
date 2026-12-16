import Link from "next/link";
import type { CSSProperties } from "react";
import { CATALOG } from "@/data/copy";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";
import { productHref } from "@/lib/products";
import { CanIllustration } from "./CanIllustration";
import { Tag } from "./Tag";

/** Card do catálogo: preenchimento de cor no hover, lata inclina e sobe. */
export function ProductCard({
  product: p,
  favorite,
  hidden,
}: {
  product: Product;
  favorite: boolean;
  hidden?: boolean;
}) {
  const line = LINES[p.line].name;
  return (
    <li data-card={p.id} hidden={hidden} className="card-item">
      <Link
        href={productHref(p)}
        scroll={false}
        data-cursor
        aria-label={CATALOG.cardLabel(p.full, line)}
        style={
          {
            "--cb": p.theme.bg2,
            "--ca": p.theme.accent,
            "--cf": p.theme.fg,
            "--cbg": p.theme.bg,
          } as CSSProperties
        }
        className="card group relative flex aspect-[3/4.15] [transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] flex-col justify-end gap-1.5 overflow-hidden rounded-[18px] border border-fg/10 bg-fg/5 p-3 text-left text-fg transition-[transform,color] duration-[350ms,450ms] hover:text-(--cf) focus-visible:text-(--cf) dk:rounded-card dk:p-4"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 origin-bottom scale-y-0 bg-[radial-gradient(circle_at_50%_32%,var(--ca)_-60%,var(--cb)_72%)] transition-transform duration-600 ease-out-expo group-hover:scale-y-100 group-focus-visible:scale-y-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-18deg] bg-linear-to-r from-transparent via-white/25 to-transparent transition-transform duration-900 ease-out-expo group-hover:translate-x-[320%]"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-[7%] flex h-[62%] justify-center transition-transform duration-600 ease-out-expo group-hover:-translate-y-2 group-hover:scale-105 group-hover:-rotate-6"
        >
          <CanIllustration
            product={p}
            decorative
            sizes="(min-width: 1880px) 12vw, (min-width: 640px) 22vw, 46vw"
            className="drop-shadow-[0_18px_20px_rgba(0,0,0,.35)]"
          />
        </span>
        {favorite && (
          <span className="absolute top-3.5 left-3.5 rounded-pill bg-fg px-[9px] py-1.5 font-mono text-[11px] tracking-[0.12em] text-bg uppercase">
            {CATALOG.favoriteBadge}
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 hidden size-[38px] place-items-center rounded-full border border-current/35 transition-transform duration-400 group-hover:-rotate-45 dk:grid"
        >
          →
        </span>
        <Tag swatch={p.theme.accent} className="relative">
          {line}
        </Tag>
        <span className="relative font-display text-[19px] leading-[.95] uppercase dk:text-[25px]">
          {p.short}
        </span>
      </Link>
    </li>
  );
}
