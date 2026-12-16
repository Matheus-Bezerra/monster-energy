"use client";

import { useRef } from "react";
import { CHAPTER, LINES_EXPLORER, XRAY } from "@/data/story";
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
 * retângulos das âncoras (hero → capítulo Original → Raio-X). No fim do Raio-X a lata sai para cima. Sem JS ou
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
      // O explorador de linhas recebe a lata (F7 desktop, F8 celular: âncora `linhas-m`, 1º painel).
      const build = () => {
          const stage = root.current;
          const can = canRef.current;
          const hero = document.getElementById("inicio");
          const chapter = document.getElementById("original");
          const heroFrame = hero?.querySelector<HTMLElement>("[data-can-frame]");
          const chapterAnchor = chapter?.querySelector<HTMLElement>('[data-can-anchor="original"]');
          const xray = document.getElementById("raio-x");
          const xrayAnchor = xray?.querySelector<HTMLElement>('[data-can-anchor="raio-x"]');
          const explorer = document.getElementById("linhas-explorer");
          const explorerAnchor = explorer?.querySelector<HTMLElement>(
            `[data-can-anchor="${window.matchMedia(MQ.desktop).matches ? "linhas" : "linhas-m"}"]`,
          );
          if (!stage || !can || !hero || !chapter || !heroFrame || !chapterAnchor || !xray || !xrayAnchor) return;

          // A lata do capítulo é conduzida pelo stage enquanto o movimento estiver ligado.
          document.documentElement.setAttribute("data-can-stage", "");
          gsap.set(stage, { autoAlpha: 0 });

          const heroPose = (): Pose => {
            const r = heroFrame.getBoundingClientRect();
            // A hero é a primeira seção: posição no documento = posição na tela com scroll 0.
            return { x: r.left + r.width / 2, y: r.top + window.scrollY + r.height / 2, scale: heroFrame.offsetHeight / can.offsetHeight };
          };
          // Âncora medida dentro da seção: vale com a seção fixada (pin).
          const poseIn = (section: HTMLElement, anchor: HTMLElement): Pose => {
            const sr = section.getBoundingClientRect();
            const a = anchor.getBoundingClientRect();
            return {
              x: a.left - sr.left + a.width / 2,
              y: a.top - sr.top + a.height / 2,
              scale: anchor.offsetHeight / can.offsetHeight,
            };
          };
          const chapterPose = (): Pose => poseIn(chapter, chapterAnchor);
          const xrayPose = (): Pose => poseIn(xray, xrayAnchor);
          const explorerPose = (): Pose | null => (explorer && explorerAnchor ? poseIn(explorer, explorerAnchor) : null);
          const desktop = () => window.matchMedia(MQ.desktop).matches;
          const pinPx = (pct: { d: number; m: number }) => (desktop() ? pct.d : pct.m) / 100 * window.innerHeight;

          // Centro da lata em (x, y): sem `translate` de CSS (o GSAP o descarta ao reiniciar a animação).
          const cx = (pose: Pose) => pose.x - can.offsetWidth / 2;
          const cy = (pose: Pose) => pose.y - can.offsetHeight / 2;
          const at = (pose: () => Pose, dy = 0, k = 1) => ({
            x: () => cx(pose()),
            y: () => cy(pose()) + dy,
            scale: () => pose().scale * k,
          });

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
              { ...at(heroPose), rotation: HERO_TILT },
              {
                ...at(chapterPose),
                rotation: 0,
                ease: "power1.inOut",
                duration: 1,
              },
              0,
            )
            // Crossfade curto: a lata da hero some e a do stage assume.
            .fromTo(stage, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04, ease: "none" }, 0)
            .fromTo(heroFrame, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.04, ease: "none", immediateRender: false }, 0);

          // Fases B, C e D usam valores de partida explícitos + immediateRender:false:
          // nenhuma depende de a anterior ter renderizado (recarregar no meio da página).
          // Fase B · capítulo fixado: a lata gira.
          gsap
            .timeline({
              defaults: { immediateRender: false },
              scrollTrigger: sceneTrigger({
                trigger: chapter,
                start: "top top",
                end: () => `+=${pinPx({ d: CHAPTER.pinDesktop, m: CHAPTER.pinMobile })}`,
                scrub: 0.6,
              }),
            })
            .fromTo(can, { ...at(chapterPose), rotation: 0 }, { ...at(chapterPose), rotation: CHAPTER.spin, ease: "none" }, 0);

          // Fase C · o capítulo sai e o Raio-X entra: a lata vai da âncora do capítulo à do Raio-X.
          gsap
            .timeline({
              defaults: { immediateRender: false },
              scrollTrigger: sceneTrigger({
                trigger: xray,
                start: "top bottom",
                end: "top top",
                scrub: 0.6,
              }),
            })
            .fromTo(
              can,
              { ...at(chapterPose), rotation: CHAPTER.spin },
              { ...at(xrayPose), rotation: 0, ease: "power1.inOut" },
              0,
            );

          // Saída do Raio-X: só um leve impulso para cima (sem sair da tela) e a lata já segue para o
          // explorador, em vez de subir quase uma tela e descer de novo.
          const exitPose = () => ({
            x: () => cx(xrayPose()),
            y: () => cy(xrayPose()) - window.innerHeight * 0.1,
            scale: () => xrayPose().scale * 0.92,
            rotation: 10,
          });

          // Fase D · Raio-X fixado: a lata sobe e desce devagar e, no fim, sai para cima (F7 a recebe).
          const exit = 0.8;
          const bob = desktop() ? -22 : -8;
          const stageExit = gsap
            .timeline({
              defaults: { immediateRender: false },
              scrollTrigger: sceneTrigger({
                trigger: xray,
                start: "top top",
                end: () => `+=${pinPx({ d: XRAY.pinDesktop, m: XRAY.pinMobile })}`,
                scrub: 0.6,
              }),
            })
            .fromTo(can, { ...at(xrayPose), rotation: 0 }, { ...at(xrayPose, bob), rotation: -4, ease: "sine.inOut", duration: exit / 2 }, 0)
            .fromTo(can, { ...at(xrayPose, bob), rotation: -4 }, { ...at(xrayPose), rotation: 0, ease: "sine.inOut", duration: exit / 2 }, exit / 2)
            .fromTo(
              can,
              { ...at(xrayPose), rotation: 0 },
              {
                ...exitPose(),
                ease: "power1.in",
                duration: 1 - exit,
              },
              exit,
            );
          if (!explorer || !explorerAnchor) {
            stageExit.fromTo(stage, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.06, ease: "none" }, 0.94);
          } else {
            // Fase E · o explorador de linhas entra: a lata cai da saída do Raio-X até a âncora dele.
            // No fim (pin do explorador começa) o stage some e a lata do explorador assume.
            const land = (): Pose => explorerPose() ?? xrayPose();
            const html = document.documentElement;
            const landing = gsap
              .timeline({
                defaults: { immediateRender: false },
                scrollTrigger: sceneTrigger({
                  trigger: explorer,
                  start: "top bottom",
                  end: "top top",
                  // Celular: a seção não é fixada e segue subindo depois do pouso; com atraso de scrub a
                  // lata chegaria tarde e daria um salto ao passar para a lata do painel. Preso à rolagem.
                  scrub: desktop() ? 0.6 : true,
                }),
              })
              .fromTo(
                can,
                exitPose(),
                { ...at(land), rotation: LINES_EXPLORER.tilt, ease: "power2.out", duration: 1 },
                0,
              )
              .set(stage, { autoAlpha: 0 }, 1);
            // A lata do explorador assume no mesmo quadro em que o stage some (e não pela rolagem
            // crua, que anda à frente do scrub): evita duas latas ao mesmo tempo.
            landing.eventCallback("onUpdate", () => {
              if (landing.progress() >= 1) html.setAttribute("data-can-landed", "");
              else html.removeAttribute("data-can-landed");
            });
          }

          return () => {
            document.documentElement.removeAttribute("data-can-stage");
            document.documentElement.removeAttribute("data-can-landed");
            gsap.set(heroFrame, { clearProps: "visibility,opacity" });
          };
      };
      sceneMedia({ desktop: build, mobile: build });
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
        className="h-[40svh] will-change-transform dk:h-[76svh]"
      >
        {product && (
          <CanIllustration
            product={product}
            stamp
            decorative
            hd
            eager
            sizes="(min-width: 900px) 32vh, 22vh"
            className="drop-shadow-[0_50px_60px_rgba(0,0,0,.65)]"
          />
        )}
      </div>
    </div>
  );
}
