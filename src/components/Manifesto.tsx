"use client";

import { useRef } from "react";
import { MANIFESTO } from "@/data/copy";
import { BASE_THEME, SIGNAL_THEME } from "@/data/lines";
import { CHAPTER } from "@/data/story";
import type { Product } from "@/data/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { useSelectedId } from "@/lib/selection";
import { encodeTheme, themeStyle, themeVars } from "@/lib/theme";
import { CanAnchor } from "./CanAnchor";
import { CanIllustration } from "./CanIllustration";

/**
 * 02 · Capítulo Original (F5). Seção fixada: a lata que veio da hero (CanStage)
 * pousa na âncora ao lado do texto e gira; as quatro palavras entram em
 * sequência e, no fim, o fundo faz um flash e interpola para o verde.
 * Sem JS ou com movimento reduzido: tudo aparece, sem pin, com a lata estática.
 */
export function Manifesto({ products }: { products: readonly Product[] }) {
  const root = useRef<HTMLElement>(null);
  const selectedId = useSelectedId();
  const product = products.find((p) => p.id === selectedId) ?? products[0];

  useGSAP(
    () => {
      const el = root.current;
      const build = (pin: number) => {
        gsap
          .timeline({
            scrollTrigger: sceneTrigger({
              trigger: el,
              start: "top top",
              end: `+=${pin}%`,
              scrub: 0.5,
              pin: true,
              anticipatePin: 1,
            }),
          })
          .from(".mani-word", {
            opacity: 0.06,
            yPercent: 45,
            scale: 0.85,
            stagger: 0.5,
            duration: 1,
            ease: "power2.out",
          })
          .from(".mani-sub", { opacity: 0, y: 20, duration: 0.6 }, "-=.4")
          .addLabel("flash", "+=.1")
          .to(".mani-flash", { opacity: 0.9, duration: 0.18, ease: "power2.out" }, "flash")
          .to(
            el,
            {
              "--bg": SIGNAL_THEME.bg,
              "--fg": SIGNAL_THEME.fg,
              "--accent": SIGNAL_THEME.accent,
              duration: 1.1,
              ease: "none",
            },
            "flash+=.1",
          )
          .to(".mani-flash", { opacity: 0, duration: 0.5, ease: "power1.in" }, "flash+=.18");
        return () => {
          // Ao sair do modo com movimento, volta ao tema-base.
          if (el) {
            for (const [k, v] of Object.entries(themeVars(BASE_THEME))) el.style.setProperty(k, v);
          }
        };
      };
      sceneMedia({
        desktop: () => build(CHAPTER.pinDesktop),
        mobile: () => build(CHAPTER.pinMobile),
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="original"
      data-nav="inicio"
      aria-labelledby="manifesto-title"
      data-atmo={encodeTheme(BASE_THEME)}
      style={themeStyle(BASE_THEME)}
      className="relative h-svh overflow-clip bg-bg text-fg"
    >
      <div className="grain" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="mani-flash pointer-events-none absolute inset-0 z-1 opacity-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, #fff 0, ${SIGNAL_THEME.bg} 62%)`,
        }}
      />
      <div className="relative grid h-full grid-rows-[30svh_1fr] items-start justify-items-center px-(--gutter) pt-[calc(var(--top-h)+84px)] text-center dk:grid-cols-[1fr_1.15fr] dk:grid-rows-1 dk:items-center dk:gap-[4vw] dk:pt-0 dk:text-left">
        <CanAnchor
          id="original"
          productId={product?.id}
          className="h-[26svh] w-fit dk:h-[54svh] dk:justify-self-center"
        >
          {product && (
            <CanIllustration
              product={product}
              stamp
              hd
              sizes="(min-width: 761px) 24vh, 14vh"
              className="drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]"
            />
          )}
        </CanAnchor>
        <div className="pt-6 dk:pt-0">
          <p className="font-mono text-[12px] leading-[1.3] tracking-eyebrow uppercase opacity-80">
            {MANIFESTO.eyebrow}
          </p>
          <h2
            id="manifesto-title"
            className="mt-3 mb-4 flex flex-col font-display text-[length:min(17vw,8.5svh)] leading-[.92] font-normal uppercase dk:mt-[18px] dk:mb-[22px] dk:text-[length:min(10.5vw,16svh)]"
            style={{ ["--outline" as string]: "var(--fg)" }}
          >
            {MANIFESTO.words.map((w, i) => (
              <span key={w} className={`mani-word inline-block ${i % 2 ? "text-outline" : ""}`}>
                {w}
              </span>
            ))}
          </h2>
          <p className="mani-sub mx-auto max-w-[46ch] text-[15.5px] leading-normal opacity-85 dk:mx-0 dk:text-(length:--text-lead)">
            {MANIFESTO.sub}
          </p>
        </div>
      </div>
    </section>
  );
}
