"use client";

import { useRef } from "react";
import { HERO } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import type { Product } from "@/data/types";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { ButtonLink } from "./Button";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";

/**
 * 01 · Abertura. Título em máscara, lata que entra com onda de choque, flutua,
 * acompanha o cursor e reage ao rolar. Clique/Enter/Espaço na lata = surpresa.
 */
export function Hero({ product }: { product: Product }) {
  const root = useRef<HTMLElement>(null);
  const canRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const motionOn = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        motionOn.current = true;
        // Entrada
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".hero-ln > span", { yPercent: 115, duration: 1.2, stagger: 0.09 })
          .from(
            ".hero-can-in",
            { yPercent: -130, rotate: -30, opacity: 0, duration: 1.3, ease: "back.out(1.3)" },
            0.2,
          )
          .fromTo(
            ".hero-shock",
            { scale: 0.2, opacity: 1 },
            { scale: 1.5, opacity: 0, duration: 1.1, ease: "power2.out" },
            "-=.7",
          )
          .from(".hero-glow", { opacity: 0, scale: 0.6, duration: 1.6 }, "<")
          .from(
            ".hero-meta > *, .hero-side, .hero-hint",
            { y: 26, opacity: 0, stagger: 0.07, duration: 0.9 },
            "-=1",
          );

        // Flutuação contínua
        gsap.to(".hero-can-float", {
          y: -14,
          duration: 2.6,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });

        // Lata acompanha o cursor (±20 px, ±12°)
        const tx = gsap.quickTo(tiltRef.current, "x", { duration: 0.8, ease: "power3" });
        const tr = gsap.quickTo(tiltRef.current, "rotationY", { duration: 0.8, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / window.innerWidth - 0.5;
          tx(nx * 40);
          tr(nx * 24);
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        // Parallax ao rolar
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          })
          .to(canRef.current, { yPercent: -16, rotate: 16, scale: 0.84 }, 0)
          .to(".hero-ln:nth-child(1)", { xPercent: -16 }, 0)
          .to(".hero-ln:nth-child(2)", { xPercent: 12 }, 0)
          .to(".hero-ln:nth-child(3)", { xPercent: -7 }, 0)
          .to(".hero-glow", { scale: 1.5, opacity: 0.85 }, 0)
          .to(".hero-meta, .hero-side, .hero-hint", { opacity: 0, y: -40 }, 0);

        return () => {
          motionOn.current = false;
          window.removeEventListener("pointermove", onMove);
        };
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
            <div ref={tiltRef} className="h-full -rotate-7 [transform-style:preserve-3d]">
              <CanIllustration
                product={product}
                stamp
                decorative
                priority
                hd
                sizes="(min-width: 761px) 32vh, 22vh"
                className="drop-shadow-[0_50px_60px_rgba(0,0,0,.65)]"
              />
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
