"use client";

import { useRef } from "react";
import { HERO } from "@/data/copy";
import { HD_IMAGES } from "@/data/hd-images.generated";
import { BASE_THEME } from "@/data/lines";
import type { Product } from "@/data/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { INTRO } from "@/data/story";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { encodeTheme, themeStyle } from "@/lib/theme";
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
export function Hero({ product }: { product: Product }) {
  const root = useRef<HTMLElement>(null);
  const canRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const motionOn = useRef(false);
  const maskSrc = (HD_IMAGES[product.id] ?? product.image)?.src.split("?")[0];

  useGSAP(
    () => {
      sceneMedia({
        motion: () => {
          motionOn.current = true;
          const el = root.current;
          if (!el) return;

          // Entrada (a lata sobe só com transform: nunca fica em opacity 0, por causa do LCP)
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.from(".hero-ln > span", { yPercent: 115, duration: 1.2, stagger: 0.09 })
            .from(".hero-can-in", { yPercent: -130, rotate: -30, duration: 1.3, ease: "back.out(1.3)" }, 0.2)
            .from(".hero-ghost > span", { yPercent: 30, opacity: 0, duration: 1.6, stagger: 0.12 }, 0.1)
            .fromTo(
              ".hero-shock",
              { scale: 0.2, opacity: 1 },
              { scale: 1.5, opacity: 0, duration: 1.1, ease: "power2.out" },
              "-=.7",
            )
            .from(".hero-glow", { opacity: 0, scale: 0.6, duration: 1.6 }, "<")
            .from(".hero-layer", { opacity: 0, duration: 1.4, stagger: 0.15 }, "<")
            .from(
              ".hero-meta > *, .hero-side, .hero-hint",
              { y: 26, opacity: 0, stagger: 0.07, duration: 0.9 },
              "-=1",
            );

          // Com a abertura ativa, a entrada espera o overlay se abrir (ou ser pulado)
          if (document.documentElement.hasAttribute(INTRO.attr)) {
            tl.pause(0);
            const go = () => {
              window.removeEventListener(INTRO.revealEvent, go);
              window.removeEventListener(INTRO.endEvent, go);
              tl.play();
            };
            window.addEventListener(INTRO.revealEvent, go);
            window.addEventListener(INTRO.endEvent, go);
          }

          // Brilho: ativa a máscara depois da entrada (evita pedido extra durante o LCP)
          const shine = el.querySelector<HTMLElement>(".hero-shine");
          const bar = el.querySelector<HTMLElement>(".hero-shine-bar");
          if (shine && bar && maskSrc) {
            shine.style.setProperty("--can-mask", `url(${maskSrc})`);
            gsap.set(shine, { opacity: 1 });
          }
          const sweep = gsap.timeline({ repeat: -1, repeatDelay: 4.5, delay: 1.6, paused: true });
          sweep.fromTo(bar, { xPercent: -160 }, { xPercent: 260, duration: 1.4, ease: "power2.inOut" });

          // Movimento contínuo (pausa fora da tela)
          const ambient = gsap.timeline({ paused: true });
          ambient.to(".hero-can-float", { y: -14, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" }, 0);
          gsap.utils.toArray<HTMLElement>(".hero-spark").forEach((sp, i) => {
            ambient.to(
              sp,
              { y: i % 2 ? -18 : 18, opacity: 0.35, duration: 2 + (i % 4) * 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" },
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
            x: gsap.quickTo(`.hero-layer[data-layer="${name}"]`, "x", { duration: 1.1, ease: "power3" }),
            y: gsap.quickTo(`.hero-layer[data-layer="${name}"]`, "y", { duration: 1.1, ease: "power3" }),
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

          // Parallax ao rolar: palavra-fantasma sobe no sentido oposto ao da lata
          gsap
            .timeline({
              scrollTrigger: sceneTrigger({
                trigger: el,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              }),
            })
            .to(canRef.current, { yPercent: -16, rotate: 16, scale: 0.84 }, 0)
            .to(".hero-ln:nth-child(1)", { xPercent: -16 }, 0)
            .to(".hero-ln:nth-child(2)", { xPercent: 12 }, 0)
            .to(".hero-ln:nth-child(3)", { xPercent: -7 }, 0)
            .to(".hero-ghost", { yPercent: 14, scale: 1.06 }, 0)
            .to(".hero-glow", { scale: 1.5, opacity: 0.85 }, 0)
            .to(".hero-meta, .hero-side, .hero-hint", { opacity: 0, y: -40 }, 0);

          return () => {
            motionOn.current = false;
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
    if (!motionOn.current || !canRef.current || !root.current || !fxRef.current) return;
    playBurst(root.current, canRef.current, tiltRef.current, fxRef.current);
  };

  return (
    <section
      ref={root}
      id="inicio"
      data-atmo={encodeTheme(BASE_THEME)}
      data-nav="inicio"
      style={themeStyle(BASE_THEME)}
      className="relative h-svh min-h-[600px] overflow-clip bg-bg text-fg dk:min-h-[540px]"
    >
      <div
        aria-hidden="true"
        className="hero-glow absolute top-[52%] left-1/2 aspect-square w-[78vw] -translate-1/2 bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_50%,transparent)_0%,transparent_60%)] opacity-50 blur-[10px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_46px,color-mix(in_srgb,var(--accent)_13%,transparent)_46px_48px)] [mask-image:radial-gradient(ellipse_at_50%_60%,#000_0,transparent_62%)]"
      />
      <div className="grain" aria-hidden="true" />

      {/* Palavra gigante (decorativa) */}
      <div
        aria-hidden="true"
        className="hero-ghost pointer-events-none absolute inset-x-0 top-[calc(var(--notice-h)+52px)] text-center font-display text-[34vw] leading-[0.8] uppercase select-none dk:top-1/2 dk:-translate-y-[52%] dk:text-[25vw] dk:leading-none"
      >
        {HERO.ghost.map((part) => (
          <span key={part} className="block dk:inline">
            {part}
          </span>
        ))}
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

      <h1 className="pointer-events-none absolute inset-x-0 top-[calc(var(--notice-h)+104px)] z-1 text-center font-display text-(length:--text-hero) leading-(--leading-tight-display) uppercase dk:top-[46%] dk:-translate-y-[54%] dk:text-(length:--text-hero-dk)">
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
        aria-label={`${product.image?.alt ?? `Lata ilustrativa de ${product.full}`}. ${HERO.canLabel}`}
        onClick={burst}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            burst();
          }
        }}
        className="absolute top-[55%] left-1/2 z-2 h-[50svh] -translate-1/2 cursor-pointer dk:top-[51%] dk:h-[76svh]"
      >
        <div className="hero-can-in h-full">
          <div className="hero-can-float h-full">
            <div ref={tiltRef} className="relative h-full -rotate-7 [transform-style:preserve-3d]">
              <CanAnchor id="hero" className="h-full">
                <CanIllustration
                  product={product}
                  stamp
                  decorative
                  priority
                  hd
                  sizes="(min-width: 761px) 32vh, 22vh"
                  className="drop-shadow-[0_50px_60px_rgba(0,0,0,.65)]"
                />
              </CanAnchor>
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

      <p
        aria-hidden="true"
        className="hero-hint absolute top-[40%] right-5 z-3 flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-accent uppercase before:h-px before:w-9 before:bg-current dk:top-[30%] dk:right-auto dk:left-[calc(50%+11vw)]"
      >
        {HERO.hint}
      </p>

      <div className="hero-meta absolute inset-x-5 bottom-24 z-3 grid gap-3 dk:right-auto dk:bottom-10 dk:left-(--gutter) dk:max-w-[min(560px,40vw)] dk:gap-3.5">
        <Eyebrow>{HERO.eyebrow}</Eyebrow>
        <p className="max-w-[44ch] text-[15px] leading-normal text-fg/85 dk:text-(length:--text-lead)">
          {HERO.lead}
        </p>
        <div className="hidden flex-wrap gap-2.5 dk:flex">
          <ButtonLink href={HERO.ctaPrimary.href}>{HERO.ctaPrimary.label}</ButtonLink>
          <ButtonLink href={HERO.ctaSecondary.href} variant="ghost">
            {HERO.ctaSecondary.label}
          </ButtonLink>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="hero-side absolute right-(--gutter) bottom-[42px] z-3 hidden gap-2 text-right font-mono text-[11px] leading-normal tracking-label uppercase opacity-70 dk:grid"
      >
        {HERO.side.map((s) => (
          <span key={s}>{s}</span>
        ))}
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
