"use client";

import { useRef } from "react";
import { XRAY as COPY } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { XRAY } from "@/data/story";
import type { Product } from "@/data/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { xrayProductFor } from "@/lib/products";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { useSelectedId } from "@/lib/selection";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { CanAnchor } from "./CanAnchor";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";

/** "2026-12-10" → "10/12/2026". */
const brDate = (iso: string): string => iso.split("-").reverse().join("/");

/**
 * 03 · Raio-X (F6). Fundo escuro, lata ao centro (conduzida pelo CanStage) e os
 * dados conferidos do produto, cada um com uma linha-guia que se desenha até a
 * lata. Só entram fatos com valor; nada é calculado ou inventado. Lata-guia:
 * a escolhida na hero se tiver dados; senão a Original Green (`xrayProductFor`).
 * Sem JS ou com movimento reduzido: tudo visível, sem pin, lata estática.
 */
export function Xray({ products }: { products: readonly Product[] }) {
  const root = useRef<HTMLElement>(null);
  const selectedId = useSelectedId();
  const guide = xrayProductFor(selectedId);
  const product = products.find((p) => p.id === guide.id) ?? guide;
  const facts = (product.facts ?? []).filter((f): f is { label: string; value: string } => Boolean(f.value));
  const theme = { ...BASE_THEME, accent: product.theme.accent };

  useGSAP(
    () => {
      const build = (pin: number) => {
        const tl = gsap.timeline({
          scrollTrigger: sceneTrigger({
            trigger: root.current,
            start: "top top",
            end: `+=${pin}%`,
            scrub: 0.5,
            pin: true,
            anticipatePin: 1,
          }),
        });
        tl.from(".xray-head > *", { y: 24, opacity: 0, stagger: 0.12, duration: 0.5 })
          .from(".xray-line", { scale: 0, duration: 0.5, stagger: 0.3, ease: "power2.out" }, "+=.1")
          .from(".xray-fact", { opacity: 0, y: 16, stagger: 0.3, duration: 0.5 }, "<+=.2")
          .from(".xray-note", { opacity: 0, duration: 0.4 }, ">")
          // Pausa no fim: os dados ficam legíveis antes de a lata sair (CanStage sai aos 80 % do pin).
          .to({}, { duration: 0.9 });
      };
      sceneMedia({
        desktop: () => build(XRAY.pinDesktop),
        mobile: () => build(XRAY.pinMobile),
      });
    },
    { scope: root, dependencies: [product.id] },
  );

  return (
    <section
      ref={root}
      id="raio-x"
      data-nav="inicio"
      aria-labelledby="xray-title"
      data-atmo={encodeTheme(theme)}
      style={themeStyle(theme)}
      className="relative h-svh overflow-clip bg-bg text-fg"
    >
      <div className="grain" aria-hidden="true" />
      <div className="relative grid h-full grid-rows-[auto_30svh_1fr] justify-items-center gap-y-4 px-(--gutter) pt-[calc(var(--top-h)+84px)] pb-[calc(96px+env(safe-area-inset-bottom))] text-center dk:grid-cols-[1fr_auto_1fr] dk:grid-rows-[auto_1fr_1fr_auto] dk:items-center dk:gap-x-[6vw] dk:pt-[calc(var(--top-h)+72px)] dk:pb-12">
        <div className="xray-head grid gap-2 dk:col-span-3">
          <Eyebrow>{COPY.eyebrow}</Eyebrow>
          <h2
            id="xray-title"
            className="font-display text-[length:min(11vw,6svh)] leading-[.95] font-normal uppercase dk:text-[length:min(5vw,8svh)]"
          >
            {COPY.title}
          </h2>
        </div>

        <CanAnchor
          id="raio-x"
          productId={product.id}
          className="mt-3 h-[26svh] w-fit dk:mt-0 dk:col-start-2 dk:row-span-2 dk:row-start-2 dk:h-[54svh]"
        >
          <CanIllustration
            product={product}
            stamp
            hd
            sizes="(min-width: 761px) 24vh, 14vh"
            className="drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]"
          />
        </CanAnchor>

        <ul
          aria-label={COPY.listLabel(product.full)}
          className="grid w-full max-w-[340px] grid-cols-2 content-start gap-x-6 gap-y-5 dk:contents"
        >
          {facts.map((f, i) => {
            const left = i % 2 === 0;
            return (
              <li
                key={f.label}
                className={`xray-fact relative grid gap-1 pt-4 dk:pt-0 ${
                  left ? "dk:col-start-1 dk:justify-items-end dk:justify-self-end dk:text-right" : "dk:col-start-3 dk:justify-items-start dk:justify-self-start dk:text-left"
                } ${i < 2 ? "dk:row-start-2" : "dk:row-start-3"}`}
              >
                {/* Linha-guia: vertical curta no celular; horizontal até a lata no desktop. */}
                <span
                  aria-hidden="true"
                  className={`xray-line absolute top-0 left-1/2 h-3 w-px origin-top bg-accent dk:top-1/2 dk:h-px dk:w-[6vw] ${
                    left ? "dk:left-full dk:origin-left" : "dk:right-full dk:left-auto dk:origin-right"
                  }`}
                />
                <span className="font-mono text-[11px] tracking-label text-fg/70 uppercase">{f.label}</span>
                <span className="font-display text-[length:min(11vw,5.5svh)] leading-none text-accent dk:text-[length:min(4.2vw,8svh)]">
                  {f.value}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="xray-note font-mono text-[10px] tracking-label text-fg/60 dk:col-span-3 dk:row-start-4">
          {COPY.source(brDate(product.verifiedAt ?? ""))}
        </p>
      </div>
    </section>
  );
}
