"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { DETAIL, FAVORITES } from "@/data/copy";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";
import { applyTheme, gsap, MQ, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { productHref } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { buttonClass, Icon, ICONS, RoundButton } from "./Button";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";
import { Tag } from "./Tag";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 03 · Favoritos dos fãs (seleção, não linha). Troca por lista, miniaturas,
 * setas, teclado e arrastar; fundo, cor, nome-fantasma e cabeçalho mudam com a lata.
 */
export function FavoritesShowcase({ products }: { products: Product[] }) {
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const [state, setState] = useState({ index: 0, prev: -1, dir: 1 as 1 | -1, n: 0 });
  const p = products[state.index]!;
  const total = products.length;

  const go = (next: number, dir: 1 | -1) => {
    const index = (next + total) % total;
    if (index === state.index) return;
    setState((s) => ({ index, prev: prefersReducedMotion() ? -1 : s.index, dir, n: s.n + 1 }));
  };

  // Troca animada (tema, lata, informações, nome-fantasma, brilho).
  useGSAP(
    () => {
      if (state.n === 0) return;
      applyTheme(root.current, p.theme, 0.9);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const d = state.dir;
        gsap.fromTo(
          ".fav-layer-new",
          { xPercent: 55 * d, yPercent: 8, rotate: 27 * d, opacity: 0 },
          // A camada já tem -5° (classe CSS); a animação termina em 0 extra.
          { xPercent: 0, yPercent: 0, rotate: 0, opacity: 1, duration: 1, ease: "expo.out" },
        );
        gsap.to(".fav-layer-old", {
          xPercent: -55 * d,
          yPercent: -6,
          rotate: -21 * d,
          opacity: 0,
          duration: 0.55,
          ease: "power3.in",
          onComplete: () => setState((s) => ({ ...s, prev: -1 })),
        });
        gsap.fromTo(
          ".fav-info > *",
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.05, duration: 0.7, ease: "power3.out" },
        );
        gsap.fromTo(
          ".fav-ghost",
          { xPercent: 12 * d, opacity: 0 },
          { xPercent: 0, opacity: 1, duration: 1.1, ease: "expo.out" },
        );
        gsap.fromTo(".fav-bloom", { scale: 0.55 }, { scale: 1, duration: 1.3, ease: "expo.out" });
      });
      // Miniatura ativa centralizada.
      const thumb = root.current?.querySelector<HTMLElement>(`[data-thumb="${state.index}"]`);
      const strip = thumb?.parentElement;
      if (thumb && strip && strip.offsetParent) {
        strip.scrollTo({
          left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2,
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      }
    },
    { scope: root, dependencies: [state.n] },
  );

  // Entrada da seção ao rolar.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".fav-head > *", {
          y: 50,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
        gsap.from(".fav-can", {
          yPercent: 20,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 60%" },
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
    go(index, fwd || e.key === "End" ? 1 : -1);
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
      go(state.index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) router.push(productHref(p), { scroll: false });
  };

  const tabId = (i: number) => `fav-tab-${i}`;
  const prev = state.prev >= 0 ? products[state.prev] : undefined;

  return (
    <section
      ref={root}
      id="favoritos"
      aria-roledescription={FAVORITES.roledescription}
      aria-labelledby="fav-title"
      data-atmo={encodeTheme(p.theme)}
      style={themeStyle(products[0]!.theme)}
      className="relative min-h-svh overflow-clip bg-bg px-5 pt-24 pb-[110px] text-fg dk:px-(--gutter) dk:pt-[110px] dk:pb-12"
    >
      <div
        aria-hidden="true"
        className="fav-bloom pointer-events-none absolute top-[38%] left-1/2 aspect-square w-[90vw] -translate-1/2 rounded-full bg-[radial-gradient(circle,var(--bg2)_0%,transparent_62%)] dk:top-[56%]"
      />
      <div
        aria-hidden="true"
        className="fav-ghost text-ghost pointer-events-none absolute -inset-x-[5%] top-[38%] -translate-y-1/2 text-center font-display text-[34vw] leading-(--leading-tight-display) whitespace-nowrap uppercase dk:top-[56%] dk:text-[20vw]"
      >
        {p.short}
      </div>
      <div className="grain" aria-hidden="true" />

      <div className="fav-head relative">
        <Eyebrow className="mb-3.5">{FAVORITES.eyebrow(total)}</Eyebrow>
        <h2
          id="fav-title"
          className="font-display text-(length:--text-fav) leading-[.9] font-normal uppercase"
        >
          {FAVORITES.title}
        </h2>
      </div>

      <div className="relative mt-2 grid grid-cols-1 items-center gap-3 dk:mt-6 dk:grid-cols-[minmax(210px,.9fr)_minmax(240px,1.1fr)_minmax(260px,1fr)] dk:gap-[3vw]">
        {/* Lista (desktop) */}
        <div
          role="tablist"
          aria-label={FAVORITES.tablist}
          aria-orientation="vertical"
          onKeyDown={onTabKey}
          className="hidden dk:grid"
        >
          {products.map((x, i) => {
            const sel = i === state.index;
            return (
              <button
                key={x.id}
                id={tabId(i)}
                data-tab={i}
                type="button"
                role="tab"
                aria-selected={sel}
                aria-controls="fav-panel"
                tabIndex={sel ? 0 : -1}
                onClick={() => go(i, i > state.index ? 1 : -1)}
                className={`flex min-h-12 w-full items-baseline gap-3.5 border-b border-fg/14 py-3 text-left text-[15px] font-semibold transition-[color,padding] duration-300 hover:text-fg ${
                  sel ? "pl-2.5 text-fg" : "text-fg/60"
                }`}
              >
                <span className={`font-mono text-[11px] ${sel ? "text-accent" : ""}`}>
                  {pad(i + 1)}
                </span>
                {x.short}
              </button>
            );
          })}
        </div>

        {/* Lata */}
        <div
          id="fav-panel"
          role="tabpanel"
          aria-label={p.full}
          aria-live="polite"
          data-cursor
          onPointerDown={onDown}
          onPointerUp={onUp}
          className="fav-can relative order-1 h-[42svh] min-h-[300px] cursor-grab touch-pan-y select-none dk:order-none dk:h-[60svh] dk:min-h-[360px]"
        >
          {prev && (
            <div
              key={`old-${prev.id}-${state.n}`}
              className="fav-layer-old absolute inset-0 flex -rotate-5 items-center justify-center"
            >
              <CanIllustration
                product={prev}
                stamp
                decorative
                sizes="(min-width: 761px) 22vh, 18vh"
                className="drop-shadow-[0_40px_50px_rgba(0,0,0,.45)]"
              />
            </div>
          )}
          <div
            key={`new-${p.id}-${state.n}`}
            className="fav-layer-new absolute inset-0 flex -rotate-5 items-center justify-center"
          >
            <CanIllustration
              product={p}
              stamp
              sizes="(min-width: 761px) 22vh, 18vh"
              className="drop-shadow-[0_40px_50px_rgba(0,0,0,.45)]"
            />
          </div>
        </div>

        {/* Informações */}
        <div
          className="fav-info order-2 grid content-center justify-items-center gap-4 text-center dk:order-none dk:justify-items-start dk:text-left"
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
          <div className="mt-1.5 flex flex-wrap justify-center gap-2.5 dk:justify-start">
            <Link href={productHref(p)} scroll={false} className={buttonClass("primary")}>
              {FAVORITES.detail}
            </Link>
            <Link href={`#linha-${p.line}`} className={buttonClass("ghost")}>
              {FAVORITES.line}
            </Link>
          </div>
        </div>
      </div>

      {/* Miniaturas (mobile) */}
      <div
        role="tablist"
        aria-label={FAVORITES.thumbs}
        onKeyDown={onTabKey}
        className="no-scrollbar relative mt-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-0.5 pt-1 pb-2 dk:hidden"
      >
        {products.map((x, i) => {
          const sel = i === state.index;
          return (
            <button
              key={x.id}
              data-tab={i}
              data-thumb={i}
              type="button"
              role="tab"
              aria-selected={sel}
              aria-controls="fav-panel"
              aria-label={x.short}
              tabIndex={sel ? 0 : -1}
              onClick={() => go(i, i > state.index ? 1 : -1)}
              className={`flex h-24 w-16 shrink-0 snap-center justify-center rounded-panel border-[1.5px] bg-fg/7 py-2 ${
                sel ? "border-accent" : "border-transparent"
              }`}
            >
              <CanIllustration product={x} decorative sizes="40px" />
            </button>
          );
        })}
      </div>

      {/* Controles */}
      <div className="relative mt-4 flex items-center gap-4 dk:mt-[26px]">
        <RoundButton aria-label={FAVORITES.prev} onClick={() => go(state.index - 1, -1)}>
          <Icon d={ICONS.prev} />
        </RoundButton>
        <span className="font-mono text-[12px] tracking-label" aria-hidden="true">
          {pad(state.index + 1)} / {pad(total)}
        </span>
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {products.map((x, i) => (
            <i
              key={x.id}
              className={`h-[3px] flex-1 rounded-sm transition-colors duration-400 ${
                i === state.index ? "bg-accent" : "bg-fg/18"
              }`}
            />
          ))}
        </div>
        <RoundButton aria-label={FAVORITES.next} onClick={() => go(state.index + 1, 1)}>
          <Icon d={ICONS.next} />
        </RoundButton>
      </div>
    </section>
  );
}
