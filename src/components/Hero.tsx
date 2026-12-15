"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { HERO } from "@/data/copy";
import { HD_IMAGES } from "@/data/hd-images.generated";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";
import { applyTheme, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CLAW_M } from "@/data/brand";
import { HERO_ENTRY } from "@/data/story";
import { productHref } from "@/lib/products";
import { selectProduct, useSelectedId } from "@/lib/selection";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { encodeTheme, themeStyle } from "@/lib/theme";

const ORBIT_ARC = Math.PI * 0.8;
import { ButtonLink } from "./Button";
import { CanAnchor } from "./CanAnchor";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";

/** Camadas de profundidade: fator de parallax do cursor (px por 0,5 de deslocamento). */
const LAYERS = [
  { name: "back", depth: 14 },
  { name: "mid", depth: 34 },
  { name: "front", depth: 70 },
] as const;
type LayerName = (typeof LAYERS)[number]["name"];

/** Faíscas (traços) e gotas de condensação desenhadas em código. Posições fixas (sem Math.random: SSR estável). */
const SPARKS: readonly { l: number; t: number; h: number; r: number; layer: LayerName }[] = [
  { l: 9, t: 22, h: 14, r: 24, layer: "back" },
  { l: 84, t: 18, h: 10, r: -32, layer: "back" },
  { l: 22, t: 74, h: 12, r: 52, layer: "back" },
  { l: 91, t: 66, h: 16, r: -18, layer: "back" },
  { l: 31, t: 12, h: 22, r: -40, layer: "mid" },
  { l: 68, t: 80, h: 20, r: 36, layer: "mid" },
  { l: 14, t: 52, h: 18, r: 14, layer: "mid" },
  { l: 78, t: 38, h: 24, r: -52, layer: "mid" },
  { l: 40, t: 86, h: 34, r: 28, layer: "front" },
  { l: 60, t: 8, h: 30, r: -24, layer: "front" },
];
const DROPS: readonly { l: number; t: number; s: number; layer: LayerName }[] = [
  { l: 17, t: 36, s: 10, layer: "back" },
  { l: 88, t: 48, s: 8, layer: "back" },
  { l: 27, t: 62, s: 16, layer: "mid" },
  { l: 73, t: 24, s: 14, layer: "mid" },
  { l: 82, t: 78, s: 22, layer: "front" },
  { l: 8, t: 84, s: 26, layer: "front" },
];

/**
 * 01 · Hero. Palavra gigante atrás, lata ao centro (cursor inclina, clique = surpresa),
 * camadas de parallax (riscos, faíscas, gotas) e brilho que passa na lata.
 * Sem movimento ou sem JS: composição completa e estática.
 */
export function Hero({ products }: { products: Product[] }) {
  const selectedId = useSelectedId();
  // `view` = lata exibida; `prev` = lata que ainda está saindo em órbita.
  const [view, setView] = useState<{ id: string; prev: string | null; dir: 1 | -1 }>({
    id: selectedId,
    prev: null,
    dir: 1,
  });
  if (view.id !== selectedId) {
    const from = products.findIndex((p) => p.id === view.id);
    const to = products.findIndex((p) => p.id === selectedId);
    setView({
      id: selectedId,
      prev: prefersReducedMotion() ? null : view.id,
      dir: to >= from ? 1 : -1,
    });
  }
  const index = Math.max(
    0,
    products.findIndex((p) => p.id === view.id),
  );
  const product = products[index]!;
  const prevProduct = products.find((p) => p.id === view.prev);
  const line = LINES[product.line];
  const facts = (product.facts ?? []).filter((f) => f.value).slice(0, 2);
  const root = useRef<HTMLElement>(null);
  const canRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const motionOn = useRef(false);
  const firstRun = useRef(true);
  const busy = useRef(false);
  const pending = useRef<string | null>(null);
  const hoverTimer = useRef<number>(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const maskSrc = (HD_IMAGES[product.id] ?? product.image)?.src.split("?")[0];
  const maskRef = useRef(maskSrc);

  // Troca de lata: o brilho em máscara acompanha a imagem atual (só depois de ligado pela entrada).
  useEffect(() => {
    maskRef.current = maskSrc;
    const shine = root.current?.querySelector<HTMLElement>(".hero-shine");
    if (motionOn.current && shine?.style.getPropertyValue("--can-mask") && maskSrc) {
      shine.style.setProperty("--can-mask", `url(${maskSrc})`);
    }
  }, [maskSrc]);

  // Tema da hero acompanha a lata (fora do contexto do GSAP para não ser revertido).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (firstRun.current) {
      firstRun.current = false;
      if (product.id !== products[0]?.id) applyTheme(el, product.theme, 0);
      return;
    }
    applyTheme(el, product.theme, 0.9);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.id]);

  // Troca de lata: a anterior sai em órbita, a nova entra pelo lado oposto.
  useGSAP(
    () => {
      const el = root.current;
      const outgoing = view.prev;
      if (!el || !outgoing || !motionOn.current) {
        busy.current = false;
        return;
      }
      const cur = el.querySelector<HTMLElement>(".hero-orbit-cur");
      const old = el.querySelector<HTMLElement>(".hero-orbit-prev");
      if (!cur || !old) {
        busy.current = false;
        return;
      }
      busy.current = true;
      const dir = view.dir;
      const radius = window.innerWidth * (window.innerWidth > 760 ? 0.24 : 0.46);
      const clamp = (v: number) => Math.min(1, Math.max(0, v));
      const place = (node: HTMLElement, theta: number, alpha: number) => {
        const depth = Math.cos(theta);
        gsap.set(node, {
          x: radius * Math.sin(theta),
          y: (1 - depth) * -radius * 0.05,
          scale: 0.62 + 0.38 * ((depth + 1) / 2),
          rotation: theta * 7,
          opacity: alpha,
          zIndex: depth > 0 ? 2 : 0,
        });
      };
      const orbit = { p: 0 };
      const render = () => {
        const p = orbit.p;
        place(cur, -dir * ORBIT_ARC * (1 - p), clamp(p * 2.4));
        place(old, dir * ORBIT_ARC * p, 1 - clamp((p - 0.4) / 0.6));
      };
      render();
      gsap.to(orbit, {
        p: 1,
        duration: 1.15,
        ease: "power2.inOut",
        onUpdate: render,
        onComplete: () => {
          gsap.set([cur, old], { clearProps: "all" });
          busy.current = false;
          setView((v) => (v.prev ? { ...v, prev: null } : v));
          const next = pending.current;
          pending.current = null;
          if (next && next !== view.id) {
            busy.current = true;
            selectProduct(next);
          }
        },
      });
      gsap.fromTo(
        ".hero-shock",
        { scale: 0.3, opacity: 0.9 },
        { scale: 1.5, opacity: 0, duration: 1.1, ease: "power2.out" },
      );
      gsap.fromTo(
        ".hero-pick-info > *",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: "power3.out", delay: 0.25 },
      );
    },
    { scope: root, dependencies: [view.id] },
  );

  /** Pede uma troca; durante a órbita guarda só o último pedido. */
  const requestSelect = (id: string) => {
    if (id === view.id) {
      pending.current = null;
      return;
    }
    if (busy.current) {
      pending.current = id;
      return;
    }
    if (motionOn.current) busy.current = true;
    selectProduct(id);
  };
  const step = (delta: number) => {
    const n = products.length;
    requestSelect(products[(index + delta + n) % n]!.id);
  };
  const onPickKeys = (e: KeyboardEvent<HTMLUListElement>) => {
    let target: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") target = (index + 1) % products.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      target = (index - 1 + products.length) % products.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = products.length - 1;
    if (target === null) return;
    e.preventDefault();
    requestSelect(products[target]!.id);
    e.currentTarget.querySelectorAll<HTMLElement>("a")[target]?.focus();
  };

  useGSAP(
    () => {
      sceneMedia({
        motion: () => {
          motionOn.current = true;
          const el = root.current;
          if (!el) return;

          // Entrada (~2,3 s, toda vez que a hero monta). 1) O M de garra é riscado em três
          // golpes sobre o fundo escuro e dá um tranco; 2) as garras se esticam e somem enquanto
          // o fundo se abre ao meio e a lata cai pela abertura; 3) "MONSTER" nasce letra por
          // letra e o resto monta em cascata. A lata só se move com transform (nunca opacity 0,
          // por causa do LCP). Tudo usa `from`: sem JS ou com movimento reduzido, o HTML já é o fim.
          const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
          const R = 1; // instante em que o fundo abre e a hero começa a montar
          gsap.set(".hero-intro", { autoAlpha: 1 });
          tl.fromTo(
            ".hero-m-claw",
            { clipPath: "inset(0% 0% 100% 0%)", y: -14 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              y: 0,
              duration: 0.32,
              stagger: 0.14,
              ease: "power2.in",
            },
            0.05,
          )
            // Tranco: o M cresce e treme ao terminar o último risco
            .fromTo(
              ".hero-m",
              { scale: 1 },
              { scale: 1.06, duration: 0.3, ease: "back.out(3)" },
              0.66,
            )
            .to(
              ".hero-m",
              {
                keyframes: [
                  { x: -6, duration: 0.04 },
                  { x: 6, duration: 0.05 },
                  { x: -3, duration: 0.04 },
                  { x: 0, duration: 0.05 },
                ],
              },
              0.66,
            )
            // Abertura: garras se esticam e somem; o fundo se parte ao meio
            .to(
              ".hero-m-claw",
              { scaleY: 1.5, opacity: 0, duration: 0.45, stagger: 0.05, ease: "power3.in" },
              R - 0.1,
            )
            .to(
              ".hero-intro-half[data-half='a']",
              { xPercent: -101, duration: 0.8, ease: "power3.inOut" },
              R,
            )
            .to(
              ".hero-intro-half[data-half='b']",
              { xPercent: 101, duration: 0.8, ease: "power3.inOut" },
              R,
            )
            .set(".hero-intro", { autoAlpha: 0 })
            .from(
              ".hero-can-in",
              { yPercent: -120, rotate: -24, duration: 1, ease: "back.out(1.4)" },
              R + 0.08,
            )
            // "MONSTER" nasce letra por letra, do centro para as pontas
            .from(
              ".hero-ghost-ch",
              {
                yPercent: 110,
                opacity: 0,
                rotate: (i: number) => (i % 2 ? 9 : -9),
                duration: 0.9,
                stagger: { each: 0.06, from: "center" },
                ease: "back.out(1.6)",
              },
              R - 0.05,
            )
            // Título: cada linha entra por um corte inclinado
            .from(
              ".hero-ln > span",
              {
                x: -40,
                clipPath: "polygon(0% 0%, 0% 0%, -25% 100%, -25% 100%)",
                duration: 0.8,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "clipPath",
              },
              R + 0.15,
            )
            .fromTo(
              ".hero-shock",
              { scale: 0.2, opacity: 1 },
              { scale: 1.5, opacity: 0, duration: 0.9, ease: "power2.out" },
              R + 0.5,
            )
            .from(".hero-glow", { opacity: 0, scale: 0.6, duration: 1.1 }, R + 0.3)
            .from(".hero-layer", { opacity: 0, duration: 0.9, stagger: 0.1 }, R + 0.35)
            // Seletor: bolinhas entram da direita, uma por uma, com giro e leve salto
            .from(
              ".hero-chip",
              {
                x: 70,
                scale: 0.4,
                rotate: 90,
                opacity: 0,
                duration: 0.55,
                stagger: 0.06,
                ease: "back.out(1.7)",
              },
              R + 0.2,
            )
            .from(
              ".hero-pick-info > *",
              { x: 40, opacity: 0, duration: 0.5, stagger: 0.05, ease: "power3.out" },
              R + 0.35,
            )
            .from(".hero-hint", { x: -30, opacity: 0, duration: 0.6, ease: "power3.out" }, R + 0.6)
            // Textos e botões da esquerda: selo, texto (revelado por máscara) e cada botão
            .from(
              ".hero-meta-eyebrow",
              { x: -30, opacity: 0, duration: 0.5, ease: "power3.out" },
              R + 0.4,
            )
            .from(
              ".hero-meta-lead",
              {
                y: 18,
                opacity: 0,
                clipPath: "inset(0 0 100% 0)",
                duration: 0.7,
                ease: "power3.out",
                clearProps: "clipPath",
              },
              R + 0.48,
            )
            .from(
              ".hero-cta > *",
              {
                y: 22,
                scale: 0.9,
                opacity: 0,
                duration: 0.55,
                stagger: 0.08,
                ease: "back.out(1.8)",
              },
              R + 0.6,
            )
            // Brilho que atravessa o botão principal quando ele assenta
            .fromTo(
              ".hero-cta-shine",
              { xPercent: -130, opacity: 1 },
              { xPercent: 420, duration: 0.7, ease: "power2.inOut" },
              R + 1.05,
            )
            .set(".hero-cta-shine", { opacity: 0 })
            .from(
              ".hero-side > span",
              { x: 24, opacity: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" },
              R + 0.7,
            );
          // Tudo já está no estado inicial da entrada: libera a ocultação do primeiro paint
          document.documentElement.removeAttribute(HERO_ENTRY.attr);
          // Só dispara quando a hidratação do resto da página terminar: as tarefas longas do
          // primeiro carregamento (outras cenas, ScrollTriggers) faziam a entrada engasgar.
          let skipped = false;
          const start = () => {
            if (!skipped) tl.play();
          };
          // Saída da abertura: botão "Pular" (só visível durante a entrada) e Esc.
          const skipBtn = el.querySelector<HTMLElement>(".hero-skip");
          const hideSkip = () => {
            if (skipBtn) gsap.set(skipBtn, { autoAlpha: 0 });
            window.removeEventListener("keydown", onSkipKey);
          };
          const skipIntro = () => {
            skipped = true;
            tl.progress(1);
            hideSkip();
          };
          function onSkipKey(e: globalThis.KeyboardEvent) {
            if (e.key === "Escape") skipIntro();
          }
          tl.eventCallback("onComplete", hideSkip);
          skipBtn?.addEventListener("click", skipIntro);
          window.addEventListener("keydown", onSkipKey);
          if (skipBtn) gsap.set(skipBtn, { autoAlpha: 1 });
          const idle = window.requestIdleCallback?.(start, { timeout: 350 });
          const fallback = idle === undefined ? window.setTimeout(start, 120) : 0;

          // Brilho: ativa a máscara depois da entrada (evita pedido extra durante o LCP)
          const shine = el.querySelector<HTMLElement>(".hero-shine");
          const bar = el.querySelector<HTMLElement>(".hero-shine-bar");
          if (shine && bar && maskRef.current) {
            shine.style.setProperty("--can-mask", `url(${maskRef.current})`);
            gsap.set(shine, { opacity: 1 });
          }
          const sweep = gsap.timeline({ repeat: -1, repeatDelay: 4.5, delay: 1.6, paused: true });
          sweep.fromTo(
            bar,
            { xPercent: -160 },
            { xPercent: 260, duration: 1.4, ease: "power2.inOut" },
          );

          // Movimento contínuo (pausa fora da tela)
          const ambient = gsap.timeline({ paused: true });
          ambient.to(
            ".hero-can-float",
            { y: -14, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" },
            0,
          );
          gsap.utils.toArray<HTMLElement>(".hero-spark").forEach((sp, i) => {
            ambient.to(
              sp,
              {
                y: i % 2 ? -18 : 18,
                opacity: 0.35,
                duration: 2 + (i % 4) * 0.5,
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
              },
              0,
            );
          });
          const gate = ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => {
              if (self.isActive) {
                ambient.play();
                sweep.play();
              } else {
                ambient.pause();
                sweep.pause();
              }
            },
          });

          // Lata acompanha o cursor; camadas se deslocam em profundidades diferentes
          const tx = gsap.quickTo(tiltRef.current, "x", { duration: 0.8, ease: "power3" });
          const tr = gsap.quickTo(tiltRef.current, "rotationY", { duration: 0.8, ease: "power3" });
          const layerMoves = LAYERS.map(({ name, depth }) => ({
            depth,
            x: gsap.quickTo(`.hero-layer[data-layer="${name}"]`, "x", {
              duration: 1.1,
              ease: "power3",
            }),
            y: gsap.quickTo(`.hero-layer[data-layer="${name}"]`, "y", {
              duration: 1.1,
              ease: "power3",
            }),
          }));
          const ghostX = gsap.quickTo(".hero-ghost", "x", { duration: 1.4, ease: "power3" });
          const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            tx(nx * 40);
            tr(nx * 24);
            ghostX(nx * 18);
            for (const l of layerMoves) {
              l.x(-nx * l.depth);
              l.y(-ny * l.depth * 0.6);
            }
          };
          window.addEventListener("pointermove", onMove, { passive: true });

          // Parallax ao rolar (a lata é conduzida pelo CanStage): palavra-fantasma sobe no sentido oposto
          gsap
            .timeline({
              scrollTrigger: sceneTrigger({
                trigger: el,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              }),
            })
            .to(".hero-ln:nth-child(1)", { xPercent: -16 }, 0)
            .to(".hero-ln:nth-child(2)", { xPercent: 12 }, 0)
            .to(".hero-ln:nth-child(3)", { xPercent: -7 }, 0)
            .to(".hero-ghost", { yPercent: 14, scale: 1.06 }, 0)
            // A entrada anima os itens (`.hero-pick` etc.) e o brilho (`.hero-glow`); o fade da rolagem
            // anima elementos próprios (`.hero-ui`, `.hero-glow-in`). Dois tweens no mesmo elemento
            // faziam o ScrollTrigger reverter para o estado inicial da entrada (opacity 0).
            .fromTo(
              ".hero-glow-in",
              { scale: 1, opacity: 0.5 },
              { scale: 1.5, opacity: 0.85, immediateRender: false },
              0,
            )
            .fromTo(
              ".hero-ui",
              { autoAlpha: 1, y: 0 },
              { autoAlpha: 0, y: -40, immediateRender: false },
              0,
            );

          return () => {
            motionOn.current = false;
            if (idle !== undefined) window.cancelIdleCallback(idle);
            window.clearTimeout(fallback);
            skipBtn?.removeEventListener("click", skipIntro);
            window.removeEventListener("keydown", onSkipKey);
            if (skipBtn) gsap.set(skipBtn, { autoAlpha: 0 });
            tl.kill();
            gate.kill();
            window.removeEventListener("pointermove", onMove);
            shine?.style.removeProperty("--can-mask");
          };
        },
      });
    },
    { scope: root },
  );

  const burst = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (!motionOn.current || !canRef.current || !root.current || !fxRef.current) return;
    playBurst(root.current, canRef.current, tiltRef.current, fxRef.current);
  };

  return (
    <section
      ref={root}
      id="inicio"
      data-atmo={encodeTheme(product.theme)}
      data-nav="inicio"
      style={themeStyle(products[0]!.theme)}
      className="relative h-svh min-h-[600px] overflow-clip bg-bg text-fg dk:min-h-[540px]"
    >
      {/* Brilho: `.hero-glow` recebe a entrada; `.hero-glow-in` recebe o fade da rolagem (um elemento por animação). */}
      <div
        aria-hidden="true"
        className="hero-glow absolute top-[52%] left-1/2 aspect-square w-[78vw] -translate-1/2"
      >
        <div className="hero-glow-in size-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_50%,transparent)_0%,transparent_60%)] opacity-50 blur-[10px]" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_46px,color-mix(in_srgb,var(--accent)_13%,transparent)_46px_48px)] [mask-image:radial-gradient(ellipse_at_50%_60%,#000_0,transparent_62%)]"
      />
      <div className="grain" aria-hidden="true" />

      {/* Palavra gigante (decorativa) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[calc(215px+(100svh-433px)/2)] -translate-y-1/2 dk:top-1/2 dk:-translate-y-[52%]"
      >
        {/* Invólucro posiciona (translate do CSS); `.hero-ghost` recebe só as transformações do GSAP. */}
        <div className="hero-ghost text-center font-display text-[34vw] leading-[0.8] uppercase select-none dk:text-[25vw] dk:leading-none">
          {HERO.ghost.map((part) => (
            <span key={part} className="block dk:inline">
              {Array.from(part).map((ch, i) => (
                <span key={`${ch}-${i}`} className="hero-ghost-ch inline-block">
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Camadas de parallax: faíscas e gotas (decorativas) */}
      {LAYERS.map(({ name }) => (
        <div
          key={name}
          aria-hidden="true"
          data-layer={name}
          className={`hero-layer pointer-events-none absolute inset-0 ${name === "front" ? "z-3" : "z-0"}`}
        >
          {SPARKS.filter((sp) => sp.layer === name).map((sp) => (
            <i
              key={`${sp.l}-${sp.t}`}
              className="hero-spark absolute block w-[3px] rounded-full bg-accent"
              style={{ left: `${sp.l}%`, top: `${sp.t}%`, height: sp.h, rotate: `${sp.r}deg` }}
            />
          ))}
          {DROPS.filter((d) => d.layer === name).map((d) => (
            <i
              key={`${d.l}-${d.t}`}
              className="absolute block rounded-[50%_50%_50%_50%/60%_60%_40%_40%] border border-fg/30 bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,.55),rgba(255,255,255,.06)_55%,transparent_70%)]"
              style={{ left: `${d.l}%`, top: `${d.t}%`, width: d.s, height: d.s * 1.25 }}
            />
          ))}
        </div>
      ))}

      <div
        aria-hidden="true"
        className="hero-shock pointer-events-none absolute top-[55%] left-1/2 z-1 aspect-square w-[90vw] -translate-1/2 rounded-full border-2 border-accent opacity-0 dk:top-[51%] dk:w-[46vw]"
      />

      <h1 className="pointer-events-none absolute inset-x-0 top-[calc(var(--top-h)+56px)] z-1 text-center font-display text-[length:min(11vw,6.4svh)] leading-(--leading-tight-display) uppercase dk:inset-x-auto dk:top-[26%] dk:left-(--gutter) dk:text-left dk:text-[length:min(7.8vw,14svh)]">
        {HERO.title.map((line, i) => (
          <span key={line} className="hero-ln block overflow-hidden px-[.06em] py-[.02em]">
            <span className={`inline-block ${i === HERO.title.length - 1 ? "text-outline" : ""}`}>
              {line}
              {i < HERO.title.length - 1 ? " " : ""}
            </span>
          </span>
        ))}
      </h1>

      <div
        ref={canRef}
        role="button"
        tabIndex={0}
        data-cursor
        data-can-frame
        aria-label={`${product.image?.alt ?? `Lata ilustrativa de ${product.full}`}. ${HERO.canLabel}`}
        onClick={burst}
        onPointerDown={(e) => {
          if (e.pointerType === "touch") swipe.current = { x: e.clientX, y: e.clientY };
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            swiped.current = true;
            step(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            burst();
          }
        }}
        className="absolute top-[calc(215px+(100svh-433px-var(--hero-can-h))/2)] left-1/2 z-2 h-(--hero-can-h) -translate-x-1/2 cursor-pointer touch-pan-y [--hero-can-h:min(46svh,calc(100svh-433px))] dk:top-[51%] dk:h-[76svh] dk:-translate-y-1/2"
      >
        <div className="hero-can-in h-full">
          <div className="hero-can-float h-full">
            <div ref={tiltRef} className="relative h-full -rotate-7 [transform-style:preserve-3d]">
              <div className="hero-orbit-cur relative h-full">
                <CanAnchor id="hero" productId={product.id} className="h-full">
                  <CanIllustration
                    product={product}
                    stamp
                    decorative
                    priority={product.id === products[0]?.id}
                    hd
                    sizes="(min-width: 761px) 32vh, 22vh"
                    className="drop-shadow-[0_50px_60px_rgba(0,0,0,.65)]"
                  />
                </CanAnchor>
              </div>
              {prevProduct && (
                <div
                  aria-hidden="true"
                  className="hero-orbit-prev pointer-events-none absolute top-0 left-1/2 h-full -translate-x-1/2"
                >
                  <CanIllustration
                    product={prevProduct}
                    stamp
                    decorative
                    hd
                    sizes="(min-width: 761px) 32vh, 22vh"
                    className="drop-shadow-[0_50px_60px_rgba(0,0,0,.65)]"
                  />
                </div>
              )}
              <div
                aria-hidden="true"
                className="hero-shine pointer-events-none absolute inset-0 overflow-hidden opacity-0"
              >
                <div className="hero-shine-bar absolute inset-y-0 left-0 w-[45%] -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Camada de interface: a entrada anima cada item; o fade da rolagem anima só este invólucro. */}
      <div className="hero-ui pointer-events-none absolute inset-0 z-3">
        <p
          aria-hidden="true"
          className="hero-hint absolute top-[calc(215px+(100svh-433px)/2)] right-3 z-3 flex max-w-[8ch] items-center gap-2 text-right font-mono text-[11px] tracking-[0.12em] text-accent uppercase before:hidden before:h-px before:w-9 before:bg-current dk:top-[24%] dk:right-auto dk:left-[calc(50%+11vw)] dk:max-w-none dk:text-left dk:before:block"
        >
          <span className="dk:hidden">{HERO.hint.touch}</span>
          <span className="hidden dk:inline">{HERO.hint.pointer}</span>
        </p>

        <div className="hero-meta pointer-events-auto absolute inset-x-5 bottom-24 z-3 hidden gap-3 dk:right-auto dk:bottom-10 dk:left-(--gutter) dk:grid dk:max-w-[min(560px,40vw)] dk:gap-3.5">
          <div className="hero-meta-eyebrow">
            <Eyebrow>{HERO.eyebrow}</Eyebrow>
          </div>
          <p className="hero-meta-lead max-w-[44ch] text-(length:--text-lead) leading-normal text-fg/85">
            {HERO.lead}
          </p>
          <div className="hero-cta flex flex-wrap gap-2.5">
            <ButtonLink href={HERO.ctaPrimary.href}>
              <span
                aria-hidden="true"
                className="hero-cta-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent)] opacity-0"
              />
              {HERO.ctaPrimary.label}
            </ButtonLink>
            <ButtonLink href={HERO.ctaSecondary.href} variant="ghost">
              {HERO.ctaSecondary.label}
            </ButtonLink>
          </div>
        </div>

        <div className="hero-pick pointer-events-auto absolute inset-x-5 bottom-[calc(104px+env(safe-area-inset-bottom))] z-3 grid justify-items-center gap-3 text-center dk:inset-x-auto dk:top-[36%] dk:right-(--gutter) dk:bottom-auto dk:w-[min(300px,24vw)] dk:justify-items-start dk:gap-5 dk:text-left">
          <nav aria-label={HERO.picker.group}>
            <ul className="flex gap-2.5" onKeyDown={onPickKeys}>
              {products.map((p, i) => {
                const active = i === index;
                return (
                  <li key={p.id} className="hero-chip">
                    <Link
                      href={productHref(p)}
                      aria-current={active ? "true" : undefined}
                      aria-label={HERO.picker.chip(p.full)}
                      data-cursor
                      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                          return;
                        e.preventDefault();
                        window.clearTimeout(hoverTimer.current);
                        requestSelect(p.id);
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        window.clearTimeout(hoverTimer.current);
                        hoverTimer.current = window.setTimeout(() => requestSelect(p.id), 70);
                      }}
                      onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                      className={`relative block size-14 overflow-hidden rounded-full border border-fg/25 transition-[opacity,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                        active
                          ? "shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--accent)]"
                          : "opacity-70 hover:opacity-100"
                      }`}
                      style={{ background: p.theme.bg2 }}
                    >
                      <span className="absolute top-[4%] left-1/2 block h-[118px] -translate-x-1/2 rotate-[22deg]">
                        <CanIllustration product={p} decorative sizes="40px" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hero-pick-info grid justify-items-center gap-1.5 dk:justify-items-start dk:gap-2.5">
            <p className="hidden font-mono text-[11px] tracking-label text-fg/70 uppercase dk:block">
              {HERO.picker.label} · {HERO.picker.index(index, products.length)}
            </p>
            <p className="font-display text-[length:clamp(30px,3.4vw,50px)] leading-[0.95] uppercase">
              {product.short}
            </p>
            <p className="hidden font-mono text-[11px] tracking-label text-accent uppercase dk:block">
              {line.name}
            </p>
            {facts.length > 0 && (
              <div className="hidden gap-1 dk:grid">
                <dl className="grid gap-0.5 font-mono text-[11px] tracking-label text-fg/80 uppercase">
                  {facts.map((f) => (
                    <div key={f.label} className="flex gap-2">
                      <dt className="text-fg/60">{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="font-mono text-[12px] leading-[1.5] tracking-[0.02em] text-fg/60">{HERO.picker.factsSource}</p>
              </div>
            )}
            <Link
              href={productHref(product)}
              className="hidden min-h-11 items-center gap-2 font-mono text-[12px] tracking-label text-accent uppercase underline-offset-4 hover:underline focus-visible:underline dk:inline-flex"
            >
              {HERO.picker.detail} →
            </Link>
          </div>
          <p className="sr-only" aria-live="polite">
            {HERO.picker.live(product.full)}
          </p>
        </div>

        <div
          aria-hidden="true"
          className="hero-side absolute right-(--gutter) bottom-[42px] z-3 hidden gap-2 text-right font-mono text-[11px] leading-normal tracking-label uppercase opacity-70 dk:grid"
        >
          {HERO.side.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>

      {/* Saída da abertura: discreta, invisível (e fora do Tab) até a entrada começar. */}
      <button
        type="button"
        className="hero-skip invisible fixed right-(--gutter) bottom-[calc(100px+env(safe-area-inset-bottom))] z-80 font-mono text-[11px] text-fg/60 underline-offset-4 hover:text-fg hover:underline focus-visible:text-fg focus-visible:underline dk:bottom-5"
      >
        {HERO.skipIntro}
      </button>

      {/* Abertura da hero: fundo em duas metades e o M de garra (provisório, ver CLAW_M).
          Invisível por padrão; só a timeline de entrada a mostra. */}
      <div
        aria-hidden="true"
        className="hero-intro pointer-events-none invisible absolute inset-0 z-4 overflow-hidden"
      >
        <div
          data-half="a"
          className="hero-intro-half absolute inset-y-0 left-0 w-[calc(50%+1px)] bg-bg"
        />
        <div
          data-half="b"
          className="hero-intro-half absolute inset-y-0 right-0 w-[calc(50%+1px)] bg-bg"
        />
        {/* Invólucro centraliza (translate do CSS); `.hero-m` recebe só as transformações do GSAP. */}
        <div className="absolute top-1/2 left-1/2 aspect-[300/360] w-[min(78vw,38svh)] -translate-1/2 dk:h-[46svh] dk:w-auto">
          <div className="hero-m relative size-full">
            {CLAW_M.strokes.map((d) => (
              <svg
                key={d}
                viewBox={CLAW_M.viewBox}
                className="hero-m-claw absolute inset-0 size-full origin-top fill-accent"
              >
                <path d={d} />
              </svg>
            ))}
          </div>
        </div>
      </div>

      <div ref={fxRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-70" />
    </section>
  );
}

/** Surpresa: tremor, onomatopeia, 26 partículas e onda de choque (só com movimento). */
function playBurst(
  section: HTMLElement,
  can: HTMLElement,
  tilt: HTMLElement | null,
  fx: HTMLElement,
): void {
  const r = can.getBoundingClientRect();
  const s = section.getBoundingClientRect();
  const cx = r.left - s.left + r.width / 2;
  const cy = r.top - s.top + r.height * 0.28;

  gsap.fromTo(
    tilt,
    { rotate: 0 },
    {
      keyframes: [
        { rotate: -6, duration: 0.06 },
        { rotate: 6, duration: 0.08 },
        { rotate: -4, duration: 0.07 },
        { rotate: 0, duration: 0.1 },
      ],
    },
  );

  const pop = document.createElement("span");
  pop.className =
    "absolute font-display text-[64px] leading-none text-accent uppercase [-webkit-text-stroke:2px_var(--bg)]";
  pop.textContent = HERO.pops[Math.floor(Math.random() * HERO.pops.length)] ?? "";
  pop.style.left = `${cx}px`;
  pop.style.top = `${cy}px`;
  fx.appendChild(pop);
  gsap.fromTo(
    pop,
    { xPercent: -50, yPercent: -50, scale: 0.2, rotate: -12, opacity: 1 },
    {
      scale: 1.2,
      y: -110,
      rotate: -6,
      duration: 0.7,
      ease: "back.out(2)",
      onComplete: () => {
        gsap.to(pop, { opacity: 0, y: -150, duration: 0.35, onComplete: () => pop.remove() });
      },
    },
  );

  for (let i = 0; i < 26; i++) {
    const sp = document.createElement("i");
    const size = 4 + Math.random() * 12;
    sp.className = "absolute rounded-full bg-accent";
    sp.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size}px`;
    fx.appendChild(sp);
    const a = Math.random() * Math.PI * 2;
    const rr = 80 + Math.random() * 220;
    gsap.fromTo(
      sp,
      { x: 0, y: 0, opacity: 1 },
      {
        x: Math.cos(a) * rr,
        y: Math.sin(a) * rr - 60,
        opacity: 0,
        scale: 0.2,
        duration: 0.9 + Math.random() * 0.7,
        ease: "expo.out",
        onComplete: () => sp.remove(),
      },
    );
  }
  gsap.fromTo(
    section.querySelector(".hero-shock"),
    { scale: 0.3, opacity: 1 },
    { scale: 1.5, opacity: 0, duration: 1, ease: "power2.out" },
  );
}
