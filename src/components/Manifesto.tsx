"use client";

import { useRef } from "react";
import { MANIFESTO } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { CHAPTER } from "@/data/story";
import type { Product } from "@/data/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { useSelectedId } from "@/lib/selection";
import { darkThemeFor, encodeTheme, themeStyle } from "@/lib/theme";
import { CanAnchor } from "./CanAnchor";
import { CanIllustration } from "./CanIllustration";
import { PinProgress } from "./PinProgress";

/**
 * 02 · Capítulo Original (F5). Seção fixada: a lata que veio da hero (CanStage)
 * pousa na âncora ao lado do texto e gira; as quatro palavras entram em
 * sequência e, no fim, o fundo faz um flash e interpola para o verde.
 * Sem JS ou com movimento reduzido: tudo aparece, sem pin, com a lata estática.
 * O clímax mantém o fundo preto: brilho verde atrás da lata e riscos rasgados (sem fundo chapado).
 */
export function Manifesto({ products }: { products: readonly Product[] }) {
  const root = useRef<HTMLElement>(null);
  const selectedId = useSelectedId();
  const product = products.find((p) => p.id === selectedId) ?? products[0];
  // Fundo preto da marca; o verde vira o acento da lata escolhida na hero.
  const theme = product ? darkThemeFor(BASE_THEME, product) : BASE_THEME;

  useGSAP(
    () => {
      const el = root.current;
      const build = (pin: number) => {
        const tl = gsap.timeline({
            scrollTrigger: sceneTrigger({
              trigger: el,
              start: "top top",
              end: `+=${pin}%`,
              scrub: 0.5,
              pin: true,
              anticipatePin: 1,
            }),
          });
        tl.from(".mani-word", {
            opacity: 0.06,
            yPercent: 45,
            scale: 0.85,
            stagger: 0.5,
            duration: 1,
            ease: "power2.out",
          })
          .from(".mani-sub", { opacity: 0, y: 20, duration: 0.6 }, "-=.4")
          .addLabel("flash", "+=.1")
          // Clímax na identidade da marca: o fundo continua preto; o verde entra como brilho
          // atrás da lata e riscos rasgados (clip-path), sem inundar a tela.
          .to(".mani-flash", { opacity: 0.55, duration: 0.18, ease: "power2.out" }, "flash")
          .fromTo(
            ".mani-slash",
            { clipPath: "inset(0 100% 0 0)" },
            { clipPath: "inset(0 0% 0 0)", stagger: 0.12, duration: 0.7, ease: "power3.out" },
            "flash+=.05",
          )
          .to(".mani-glow", { opacity: 1, duration: 1.1, ease: "none" }, "flash+=.1")
          .to(".mani-flash", { opacity: 0, duration: 0.5, ease: "power1.in" }, "flash+=.18");
        tl.fromTo(".pin-progress-bar", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);
        return undefined;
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
      data-atmo={encodeTheme(theme)}
      style={themeStyle(theme)}
      className="relative h-svh overflow-clip bg-bg text-fg"
    >
      <div className="grain" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="mani-flash pointer-events-none absolute inset-0 z-1 opacity-0"
        style={{ background: "radial-gradient(circle at 30% 50%, var(--accent) 0, transparent 62%)" }}
      />
      <div
        aria-hidden="true"
        className="mani-glow pointer-events-none absolute inset-0 opacity-0 dk:[background:radial-gradient(circle_at_28%_50%,color-mix(in_srgb,var(--accent)_28%,transparent)_0,transparent_55%)] [background:radial-gradient(circle_at_50%_26%,color-mix(in_srgb,var(--accent)_28%,transparent)_0,transparent_60%)]"
      />
      {/* Riscos verdes rasgados (motivo da linha Energy), atrás de tudo. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip">
        {[
          "top-[18%] -left-[10%] h-[9svh] w-[70%] -rotate-12 opacity-30",
          "top-[52%] -right-[12%] h-[6svh] w-[62%] -rotate-12 opacity-20",
          "top-[78%] -left-[6%] h-[4svh] w-[48%] -rotate-12 opacity-15",
        ].map((c) => (
          <span key={c} className={`mani-slash absolute bg-accent ${c}`} />
        ))}
      </div>
      <div className="relative flex h-full flex-col items-center justify-center gap-3 px-(--gutter) pt-[calc(var(--top-h)+36px)] pb-[calc(92px+env(safe-area-inset-bottom))] text-center dk:grid dk:grid-cols-[1fr_1.15fr] dk:gap-[4vw] dk:pt-0 dk:pb-0 dk:text-left">
        <CanAnchor
          id="original"
          productId={product?.id}
          className="h-[min(24svh,200px)] w-fit shrink-0 dk:h-[54svh] dk:justify-self-center"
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
        <div>
          <p className="font-mono text-[12px] leading-[1.3] tracking-eyebrow uppercase opacity-80">
            {MANIFESTO.eyebrow}
          </p>
          <h2
            id="manifesto-title"
            className="mt-2 mb-3 flex flex-col font-display text-[length:min(15vw,7svh)] leading-[.92] font-normal uppercase dk:mt-[18px] dk:mb-[22px] dk:text-[length:min(10.5vw,16svh)]"
            style={{ ["--outline" as string]: "var(--fg)" }}
          >
            {MANIFESTO.words.map((w, i) => (
              <span key={w} className={`mani-word inline-block ${i % 2 ? "text-outline" : ""}`}>
                {w}
              </span>
            ))}
          </h2>
          <p className="mani-sub mx-auto max-w-[46ch] text-[14px] text-pretty leading-normal opacity-85 dk:mx-0 dk:text-(length:--text-lead)">
            {MANIFESTO.sub}
          </p>
        </div>
      </div>
      <PinProgress />
    </section>
  );
}
