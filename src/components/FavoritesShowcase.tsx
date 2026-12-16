"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FAVORITES } from "@/data/copy";
import type { Product } from "@/data/types";
import { applyTheme, gsap, MQ, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { Icon, ICONS, RoundButton } from "./Button";
import { Eyebrow } from "./Eyebrow";
import { FavoritesStage } from "./FavoritesStage";
import { FavoritesStrip } from "./FavoritesStrip";

/** Origem da troca: só a navegação (setas, teclado, botões) rola a faixa até o cartão. */
export type FavSource = "nav" | "hover";

export type FavState = {
  index: number;
  /** Lata anterior (só na Vitrine, enquanto sai); -1 sem camada antiga. */
  prev: number;
  dir: 1 | -1;
  /** Contador de trocas. */
  n: number;
  src: FavSource;
};

export const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Favoritos dos fãs (F10): uma seleção da marca em duas composições, escolhidas pela largura
 * (decisão de Matheus, 11/12/2026); as duas vão no HTML e o CSS (`dk:`) mostra uma só.
 * - Desktop · Faixa (`FavoritesStrip`): cartões coloridos lado a lado, com scroll-snap.
 * - Celular · Vitrine (`FavoritesStage`): lata grande com sombra de chão, informações e miniaturas.
 * A lata ativa e os controles (setas, contador) são comuns. A cada troca o fundo da lata nova é revelado por
 * `clip-path: circle()` a partir da lata/cartão ativo, com um lampejo curto na cor do acento.
 */
export function FavoritesShowcase({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const total = products.length;
  const [state, setState] = useState<FavState>({ index: 0, prev: -1, dir: 1, n: 0, src: "nav" });
  const p = products[state.index]!;

  // Fila (padrão da hero): durante a troca animada da Vitrine guarda só o último pedido.
  const indexRef = useRef(0);
  const busy = useRef(false);
  const pending = useRef<{ i: number; src: FavSource } | null>(null);

  const go = useCallback(
    (next: number, src: FavSource = "nav", dir?: 1 | -1) => {
      const index = ((next % total) + total) % total;
      if (busy.current) {
        pending.current = { i: index, src };
        return;
      }
      const cur = indexRef.current;
      if (index === cur) return;
      const d = dir ?? (index > cur ? 1 : -1);
      // Só a Vitrine (celular) tem troca animada com fila.
      const animate = window.matchMedia(MQ.mobile).matches && !prefersReducedMotion();
      if (animate) busy.current = true;
      indexRef.current = index;
      setState((s) => ({ index, prev: animate ? s.index : -1, dir: d, n: s.n + 1, src }));
    },
    [total],
  );

  /** Fim da troca da Vitrine: limpa a lata antiga e atende o último pedido guardado. */
  const settle = useCallback(() => {
    busy.current = false;
    setState((s) => (s.prev === -1 ? s : { ...s, prev: -1 }));
    const nx = pending.current;
    pending.current = null;
    if (nx && nx.i !== indexRef.current) go(nx.i, nx.src);
  }, [go]);

  // Fundo: a camada da lata nova sobe e é revelada em círculo a partir da lata/cartão ativo;
  // as cores do texto trocam no meio do corte; lampejo curto no mesmo ponto.
  const shown = useRef(0);
  const zTop = useRef(1);
  useEffect(() => {
    const el = root.current;
    if (!el || shown.current === state.index) return;
    shown.current = state.index;
    const reduced = prefersReducedMotion();
    const sec = el.getBoundingClientRect();
    const origin = Array.from(el.querySelectorAll<HTMLElement>("[data-fav-origin]"))
      .find((o) => o.offsetParent)
      ?.getBoundingClientRect();
    const x = origin ? origin.left + origin.width / 2 - sec.left : sec.width / 2;
    const y = origin ? origin.top + origin.height / 2 - sec.top : sec.height / 2;
    const at = `${Math.round(x)}px ${Math.round(y)}px`;

    const layer = el.querySelector<HTMLElement>(`[data-fav-bg="${state.index}"]`);
    if (layer) {
      layer.style.zIndex = String(++zTop.current);
      gsap.killTweensOf(layer);
      if (reduced) gsap.set(layer, { clipPath: `circle(150% at ${at})` });
      else
        gsap.fromTo(
          layer,
          { clipPath: `circle(0% at ${at})` },
          { clipPath: `circle(150% at ${at})`, duration: 0.85, ease: "power3.inOut" },
        );
    }
    const flash = el.querySelector<HTMLElement>(".fav-flash");
    if (flash && !reduced) {
      flash.style.setProperty("--fx", `${Math.round(x)}px`);
      flash.style.setProperty("--fy", `${Math.round(y)}px`);
      gsap.killTweensOf(flash);
      gsap
        .timeline()
        .fromTo(flash, { opacity: 0 }, { opacity: 0.55, duration: 0.12, ease: "power2.out" })
        .to(flash, { opacity: 0, duration: 0.45, ease: "power2.in" });
    }
    const call = gsap.delayedCall(reduced ? 0 : 0.3, () =>
      applyTheme(el, products[state.index]!.theme, reduced ? 0 : 0.3),
    );
    return () => {
      call.kill();
    };
  }, [state.index, products]);

  // Entrada do cabeçalho ao rolar.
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
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="favoritos"
      aria-roledescription={FAVORITES.roledescription}
      aria-labelledby="fav-title"
      data-atmo={encodeTheme(p.theme)}
      data-nav="linhas"
      style={themeStyle(products[0]!.theme)}
      className="relative min-h-svh overflow-clip bg-bg px-5 pt-24 pb-[110px] text-fg dk:px-(--gutter) dk:pt-[110px] dk:pb-12"
    >
      {/* Fundos: um por lata, empilhados; o da lata ativa sobe e é revelado por clip-path. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate">
        {products.map((x, i) => (
          <div
            key={x.id}
            data-fav-bg={i}
            style={{
              ...themeStyle(x.theme),
              background: "linear-gradient(165deg, var(--bg) 25%, var(--bg2) 150%)",
            }}
            className={`absolute inset-0 ${i === 0 ? "" : "[clip-path:circle(0%)]"}`}
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="fav-flash pointer-events-none absolute inset-0 opacity-0 [background:radial-gradient(circle_at_var(--fx,50%)_var(--fy,50%),var(--accent)_0%,transparent_45%)]"
      />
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

      <div className="relative">
        <FavoritesStrip products={products} state={state} go={go} />
        <FavoritesStage products={products} state={state} go={go} settle={settle} />
      </div>

      {/* Controles (os dois modos) */}
      <div className="relative mt-4 flex items-center gap-4 dk:mt-[26px]">
        <RoundButton aria-label={FAVORITES.prev} onClick={() => go(state.index - 1, "nav", -1)}>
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
        <RoundButton aria-label={FAVORITES.next} onClick={() => go(state.index + 1, "nav", 1)}>
          <Icon d={ICONS.next} />
        </RoundButton>
      </div>
    </section>
  );
}
