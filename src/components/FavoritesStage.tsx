"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { DETAIL, FAVORITES } from "@/data/copy";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { productHref } from "@/lib/products";
import { buttonClass } from "./Button";
import { CanIllustration } from "./CanIllustration";
import type { FavSource, FavState } from "./FavoritesShowcase";
import { Tag } from "./Tag";

const MOBILE_MOTION = `${MQ.motion} and ${MQ.mobile}`;

type Props = {
  products: Product[];
  state: FavState;
  go: (next: number, src?: FavSource, dir?: 1 | -1) => void;
  /** Avisa o fim da troca animada (libera a fila). */
  settle: () => void;
};

/**
 * Favoritos · Vitrine, só no celular (F10; no desktop entra a Faixa). Lata grande com sombra de
 * chão, informações e miniaturas (tablist). Na troca a lata antiga cai e some, a nova sobe com
 * tranco; o nome-fantasma (contorno) desliza no sentido oposto.
 */
export function FavoritesStage({ products, state, go, settle }: Props) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const p = products[state.index]!;
  const total = products.length;

  // Troca animada (só celular: no desktop a Vitrine fica oculta).
  const lastN = useRef(state.n);
  useGSAP(
    () => {
      if (lastN.current === state.n) return;
      lastN.current = state.n;
      const mm = gsap.matchMedia();
      mm.add(MOBILE_MOTION, () => {
        const d = state.dir;
        gsap.to(".fav-layer-old", {
          yPercent: 18,
          rotation: 8 * d,
          opacity: 0,
          duration: 0.35,
          ease: "power2.in",
        });
        gsap.fromTo(
          ".fav-layer-new",
          { yPercent: 30, rotation: -4 * d, opacity: 0 },
          {
            yPercent: 0,
            rotation: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.12,
            ease: "back.out(1.4)",
            onComplete: settle,
          },
        );
        gsap.fromTo(
          ".fav-floor",
          { scaleX: 0.45, opacity: 0.2 },
          { scaleX: 1, opacity: 1, duration: 0.7, delay: 0.15, ease: "back.out(1.6)" },
        );
        gsap.fromTo(
          ".fav-ghost",
          { xPercent: -10 * d, opacity: 0 },
          { xPercent: 0, opacity: 1, duration: 1, ease: "expo.out" },
        );
        gsap.fromTo(
          ".fav-info > *",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, delay: 0.15, ease: "power3.out" },
        );
      });
    },
    { scope: root, dependencies: [state.n] },
  );

  // Entrada ao rolar até a seção, em invólucros próprios.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOBILE_MOTION, () => {
        gsap.from(".fav-enter", {
          y: 40,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
    },
    { scope: root },
  );

  const onTabKey = (e: KeyboardEvent<HTMLElement>) => {
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
    const back = e.key === "ArrowLeft" || e.key === "ArrowUp";
    let target: number | null = null;
    if (fwd || back) target = state.index + (fwd ? 1 : -1);
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = total - 1;
    if (target === null) return;
    e.preventDefault();
    const index = (target + total) % total;
    go(index, "nav", fwd || e.key === "End" ? 1 : -1);
    const list = e.currentTarget;
    requestAnimationFrame(() => list.querySelector<HTMLElement>(`[data-tab="${index}"]`)?.focus());
  };

  // Arrastar / tocar na lata.
  const start = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
      go(state.index + (dx < 0 ? 1 : -1), "nav", dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) router.push(productHref(p), { scroll: false });
  };

  const prev = state.prev >= 0 ? products[state.prev] : undefined;

  return (
    <div ref={root} className="dk:hidden">
      <div
        aria-hidden="true"
        className="fav-bloom pointer-events-none absolute top-[34%] left-1/2 aspect-square w-[90vw] -translate-1/2 rounded-full bg-[radial-gradient(circle,var(--bg2)_0%,transparent_62%)]"
      />
      {/* Nome-fantasma (contorno): invólucro posiciona, o filho anima. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[5%] top-[34%] -translate-y-1/2"
      >
        <div className="fav-ghost text-ghost text-center font-display text-[34vw] leading-(--leading-tight-display) whitespace-nowrap uppercase">
          {p.short}
        </div>
      </div>

      <div className="relative mt-2 grid grid-cols-1 items-center gap-3">
        {/* Lata */}
        <div className="fav-enter relative">
          <div
            id="fav-panel"
            role="tabpanel"
            aria-label={p.full}
            data-cursor
            data-fav-origin
            onPointerDown={onDown}
            onPointerUp={onUp}
            className="relative h-[40svh] min-h-[260px] cursor-grab touch-pan-y select-none"
          >
            {/* Sombra de chão */}
            <div
              aria-hidden="true"
              className="absolute bottom-[1%] left-1/2 h-[7%] w-[46%] -translate-x-1/2"
            >
              <div className="fav-floor size-full rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,.5),transparent)]" />
            </div>
            {prev && (
              <div
                key={`old-${prev.id}-${state.n}`}
                className="fav-layer-old absolute inset-x-0 top-0 bottom-[4%] flex -rotate-4 items-end justify-center"
              >
                <CanIllustration
                  product={prev}
                  stamp
                  decorative
                  eager
                  sizes="18vh"
                  className="drop-shadow-[0_30px_40px_rgba(0,0,0,.4)]"
                />
              </div>
            )}
            <div
              key={`new-${p.id}-${state.n}`}
              className="fav-layer-new absolute inset-x-0 top-0 bottom-[4%] flex -rotate-4 items-end justify-center"
            >
              <CanIllustration
                product={p}
                stamp
                eager
                sizes="18vh"
                className="drop-shadow-[0_30px_40px_rgba(0,0,0,.4)]"
              />
            </div>
          </div>
        </div>

        {/* Informações */}
        <div
          className="fav-enter fav-info grid content-center justify-items-center gap-4 text-center"
          aria-live="polite"
        >
          <Tag swatch={p.theme.accent}>{LINES[p.line].name}</Tag>
          <h3 className="font-display text-(length:--text-fav-name) leading-[.86] font-normal uppercase">
            {p.short}
          </h3>
          <p className="max-w-[38ch] text-base leading-[1.55] opacity-85">
            {p.description ?? (
              <em className="font-mono text-[11px] leading-normal tracking-[0.1em] uppercase not-italic opacity-80">
                {DETAIL.descriptionPending}
              </em>
            )}
          </p>
          <div className="mt-1.5 flex flex-wrap justify-center gap-2.5">
            <Link href={productHref(p)} scroll={false} className={buttonClass("primary")}>
              {FAVORITES.detail}
            </Link>
            <Link href={`#linha-${p.line}`} className={buttonClass("ghost")}>
              {FAVORITES.line}
            </Link>
          </div>
        </div>
      </div>

      {/* Miniaturas: colunas iguais, da borda esquerda até o alinhamento da seta da direita. */}
      <div
        role="tablist"
        aria-label={FAVORITES.thumbs}
        onKeyDown={onTabKey}
        className="relative mt-4 grid auto-cols-fr grid-flow-col gap-2 pt-1 pb-2"
      >
        {products.map((x, i) => {
          const sel = i === state.index;
          return (
            <button
              key={x.id}
              data-tab={i}
              type="button"
              role="tab"
              aria-selected={sel}
              aria-controls="fav-panel"
              aria-label={x.short}
              tabIndex={sel ? 0 : -1}
              onClick={() => go(i, "nav", i > state.index ? 1 : -1)}
              className={`flex h-20 min-w-0 justify-center rounded-panel border-[1.5px] bg-fg/7 py-2 ${
                sel ? "border-accent" : "border-transparent"
              }`}
            >
              <CanIllustration product={x} decorative sizes="40px" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
