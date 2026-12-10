"use client";

import { useRef } from "react";
import { CHAPTER } from "@/data/story";
import type { Product } from "@/data/types";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { useSelectedId } from "@/lib/selection";
import { CanIllustration } from "./CanIllustration";

/** Inclinação da lata da hero (mesmo valor de `-rotate-7` no Hero). */
const HERO_TILT = -7;

type Pose = { x: number; y: number; scale: number };

/**
 * Lata única que atravessa a hero e o capítulo Original (F5).
 *
 * Contrato: cada cena tem uma âncora (`CanAnchor`) com a lata estática. Com
 * movimento ligado, o stage esconde a lata da hero (crossfade nos primeiros
 * pixels de rolagem), esconde a do capítulo e conduz uma só imagem entre os
 * retângulos das âncoras. No fim do capítulo a lata sai para cima. Sem JS ou
 * com movimento reduzido, a camada nunca aparece e cada âncora mostra a sua.
 * Decorativa (`aria-hidden`): a lata com `alt` está nas âncoras.
 */
export function CanStage({ products }: { products: readonly Product[] }) {
  const root = useRef<HTMLDivElement>(null);
  const canRef = useRef<HTMLDivElement>(null);
  const selectedId = useSelectedId();
  const product = products.find((p) => p.id === selectedId) ?? products[0];

  useGSAP(
    () => {
      sceneMedia({
        motion: () => {
          const stage = root.current;
          const can = canRef.current;
          const hero = document.getElementById("inicio");
          const chapter = document.getElementById("original");
          const heroFrame = hero?.querySelector<HTMLElement>("[data-can-frame]");
          const chapterAnchor = chapter?.querySelector<HTMLElement>('[data-can-anchor="original"]');
          if (!stage || !can || !hero || !chapter || !heroFrame || !chapterAnchor) return;

          // A lata do capítulo é conduzida pelo stage enquanto o movimento estiver ligado.
          document.documentElement.setAttribute("data-can-stage", "");
          gsap.set(stage, { autoAlpha: 0 });

          const heroPose = (): Pose => {
            const r = heroFrame.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, scale: 1 };
          };
          // Âncora do capítulo medida dentro da seção: vale com a seção fixada (pin).
          const chapterPose = (): Pose => {
            const s = chapter.getBoundingClientRect();
            const a = chapterAnchor.getBoundingClientRect();
            return {
              x: a.left - s.left + a.width / 2,
              y: a.top - s.top + a.height / 2,
              scale: chapterAnchor.offsetHeight / can.offsetHeight,
            };
          };
          // Posição da hero no fim da fase A: a seção entra, mas a lata mira onde ela ficará fixada.
          const pin = () => (window.matchMedia(MQ.desktop).matches ? CHAPTER.pinDesktop : CHAPTER.pinMobile);

          // Fase A · rolagem da hero: a lata viaja da hero até a âncora do capítulo.
          gsap
            .timeline({
              scrollTrigger: sceneTrigger({
                trigger: hero,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              }),
            })
            .fromTo(
              can,
              {
                x: () => heroPose().x,
                y: () => heroPose().y,
                scale: 1,
                rotation: HERO_TILT,
              },
              {
                x: () => chapterPose().x,
                y: () => chapterPose().y,
                scale: () => chapterPose().scale,
                rotation: 0,
                ease: "power1.inOut",
                duration: 1,
              },
              0,
            )
            // Crossfade curto: a lata da hero some e a do stage assume.
            .fromTo(stage, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04, ease: "none" }, 0)
            .to(heroFrame, { autoAlpha: 0, duration: 0.04, ease: "none" }, 0);

          // Fase B · capítulo fixado: a lata gira; no fim sai para cima.
          // Valores de partida explícitos + immediateRender:false: a fase B não depende da A.
          const exit = 0.8;
          const hold = () => {
            const c = chapterPose();
            return { x: c.x, y: c.y, scale: c.scale };
          };
          gsap
            .timeline({
              defaults: { immediateRender: false },
              scrollTrigger: sceneTrigger({
                trigger: chapter,
                start: "top top",
                end: () => `+=${(pin() / 100) * window.innerHeight}`,
                scrub: 0.6,
              }),
            })
            .fromTo(
              can,
              { x: () => hold().x, y: () => hold().y, scale: () => hold().scale, rotation: 0 },
              {
                x: () => hold().x,
                y: () => hold().y,
                scale: () => hold().scale,
                rotation: CHAPTER.spin,
                ease: "none",
                duration: exit,
              },
              0,
            )
            .fromTo(
              can,
              { x: () => hold().x, y: () => hold().y, scale: () => hold().scale, rotation: CHAPTER.spin },
              {
                x: () => hold().x,
                y: () => hold().y - window.innerHeight * 0.9,
                scale: () => hold().scale * 0.7,
                rotation: CHAPTER.spin + 25,
                ease: "power2.in",
                duration: 1 - exit,
              },
              exit,
            )
            .fromTo(stage, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.06, ease: "none" }, 0.94);

          return () => {
            document.documentElement.removeAttribute("data-can-stage");
            gsap.set(heroFrame, { clearProps: "visibility,opacity" });
          };
        },
      });
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none invisible fixed top-0 left-0 z-39"
    >
      <div
        ref={canRef}
        className="h-[40svh] -translate-x-1/2 -translate-y-1/2 will-change-transform dk:h-[76svh]"
      >
        {product && (
          <CanIllustration
            product={product}
            stamp
            decorative
            hd
            sizes="(min-width: 761px) 32vh, 22vh"
            className="drop-shadow-[0_50px_60px_rgba(0,0,0,.65)]"
          />
        )}
      </div>
    </div>
  );
}
