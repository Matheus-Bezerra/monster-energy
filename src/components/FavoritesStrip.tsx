"use client";

import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { FAVORITES } from "@/data/copy";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";
import { gsap, MQ, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { productHref } from "@/lib/products";
import { themeStyle } from "@/lib/theme";
import { CanIllustration } from "./CanIllustration";
import type { FavSource, FavState } from "./FavoritesShowcase";
import { Tag } from "./Tag";

const pad = (n: number) => String(n).padStart(2, "0");

type Props = {
  products: Product[];
  state: FavState;
  go: (next: number, src?: FavSource, dir?: 1 | -1) => void;
};

/**
 * Favoritos · Faixa, só no desktop (F10; no celular entra a Vitrine). Cartões coloridos (tema da
 * própria lata) num trilho horizontal com scroll-snap. O cartão ativo cresce e a lata endireita;
 * ativa por hover (70 ms, só mouse) e foco do teclado. Cada cartão é um link para a lata.
 * Arraste com mouse rola o trilho (o clique é cancelado se houve arraste).
 */
export function FavoritesStrip({ products, state, go }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const hoverTimer = useRef(0);
  const total = products.length;

  // Setas, teclado e botões ‹ › rolam o trilho até o cartão ativo (hover/foco/rolagem não).
  useEffect(() => {
    if (state.src !== "nav") return;
    const t = track.current;
    const card = t?.children[state.index] as HTMLElement | undefined;
    if (!t || !card || !t.offsetParent) return;
    const pad = parseFloat(getComputedStyle(t).paddingLeft) || 0;
    const inView =
      card.offsetLeft >= t.scrollLeft &&
      card.offsetLeft + card.offsetWidth <= t.scrollLeft + t.clientWidth;
    if (inView) return;
    t.scrollTo({
      left: card.offsetLeft - pad,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [state.index, state.n, state.src]);

  // Entrada: cartões sobem em cascata (invólucro de cada cartão).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        gsap.from(".fav-card-in", {
          y: 60,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  // Arraste com mouse.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      e.currentTarget.style.scrollSnapType = "none";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const onEnd = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d) return;
    e.currentTarget.style.scrollSnapType = "";
    // Mantém `moved` até o clique (que vem depois do pointerup) para cancelá-lo.
    if (!d.moved) drag.current = null;
    else window.setTimeout(() => (drag.current = null), 0);
  };
  const onClickCapture = (e: MouseEvent) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const fwd = e.key === "ArrowRight";
    const back = e.key === "ArrowLeft";
    if (!fwd && !back) return;
    e.preventDefault();
    const index = (state.index + (fwd ? 1 : -1) + total) % total;
    go(index, "nav", fwd ? 1 : -1);
    e.currentTarget.querySelector<HTMLElement>(`[data-card="${index}"]`)?.focus({
      preventScroll: true,
    });
  };

  return (
    <div ref={root} className="-mx-(--gutter) hidden dk:block">
      <ul
        ref={track}
        aria-label={FAVORITES.stripLabel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onClickCapture={onClickCapture}
        onKeyDown={onKey}
        className="no-scrollbar mt-6 flex snap-x snap-mandatory scroll-px-(--gutter) gap-5 overflow-x-auto overscroll-x-contain px-(--gutter) pt-16 pb-6"
      >
        {products.map((x, i) => {
          const sel = i === state.index;
          return (
            <li
              key={x.id}
              data-i={i}
              className="fav-card-in w-[clamp(240px,22vw,340px)] shrink-0 snap-start"
            >
              <Link
                href={productHref(x)}
                scroll={false}
                draggable={false}
                data-card={i}
                data-fav-origin={sel ? "" : undefined}
                onFocus={() => go(i, "hover")}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse" || drag.current) return;
                  window.clearTimeout(hoverTimer.current);
                  hoverTimer.current = window.setTimeout(() => go(i, "hover"), 70);
                }}
                onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                style={{
                  ...themeStyle(x.theme),
                  background: "linear-gradient(165deg, var(--bg) 30%, var(--bg2) 140%)",
                }}
                className={`relative flex h-[min(50svh,470px)] min-h-[360px] flex-col justify-end rounded-card p-5 text-fg ring-1 ring-fg/15 transition-[scale,box-shadow] duration-500 ease-out select-none ${
                  sel ? "scale-100 shadow-[0_22px_26px_-14px_rgba(0,0,0,.5)]" : "scale-[.93]"
                }`}
              >
                {/* Lata saindo do topo do cartão */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 -top-12 bottom-[34%] flex justify-center transition-[translate,rotate,opacity] duration-500 ease-out ${
                    sel
                      ? "-translate-y-3 rotate-0 opacity-100"
                      : "translate-y-0 -rotate-6 opacity-80"
                  }`}
                >
                  <CanIllustration
                    product={x}
                    decorative
                    sizes="18vh"
                    className="drop-shadow-[0_14px_12px_rgba(0,0,0,.35)]"
                  />
                </span>
                <span className="relative grid gap-2.5">
                  <span className="flex items-center justify-between gap-3">
                    <Tag swatch={x.theme.accent}>{LINES[x.line].name}</Tag>
                    <span className="font-mono text-[12px] tracking-label text-accent">
                      {pad(i + 1)}
                    </span>
                  </span>
                  <span className="font-display text-[clamp(30px,2.6vw,44px)] leading-[.9] uppercase">
                    {x.short}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
