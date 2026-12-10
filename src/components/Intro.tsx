"use client";

import { useRef } from "react";
import { INTRO_COPY } from "@/data/copy";
import { INTRO } from "@/data/story";
import { gsap, useGSAP } from "@/lib/gsap";
import { sceneMedia } from "@/lib/scene";

/** Riscos verdes (desenho próprio): posição horizontal (vw), largura (vw) e atraso. */
const SLASHES = [
  { x: -6, w: 22, d: 0 },
  { x: 14, w: 9, d: 0.08 },
  { x: 34, w: 26, d: 0.16 },
  { x: 60, w: 11, d: 0.24 },
  { x: 76, w: 24, d: 0.32 },
] as const;

/**
 * Abertura (~2,5 s; ~1,8 s no celular). Overlay sobre a própria hero: riscos verdes
 * cortam o preto, que se recolhe por clip-path e entrega a vez à entrada da hero.
 * Ligada por <html data-intro> (script inline). "Pular" e Esc encerram na hora.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const skipFn = useRef<() => void>(() => {});

  useGSAP(() => {
    const html = document.documentElement;
    if (!html.hasAttribute(INTRO.attr)) return;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      html.removeAttribute(INTRO.attr);
      html.style.removeProperty("overflow");
      window.removeEventListener("keydown", onKey);
      const active = document.activeElement;
      if (active === skipRef.current) document.getElementById("conteudo")?.focus();
      window.dispatchEvent(new Event(INTRO.endEvent));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };

    const play = (scale: number) => {
      html.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
      const tl = gsap.timeline({ onComplete: finish });
      tl.timeScale(scale);
      tl.set(root.current, { clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" })
        .from(".intro-slash", {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
        })
        .to(".intro-slash", { skewX: -4, duration: 0.25, ease: "power1.inOut" }, "-=.05")
        // Recolhe o preto e os riscos em diagonal e libera a hero
        .call(() => window.dispatchEvent(new Event(INTRO.revealEvent)), [], "+=.1")
        .to(root.current, {
          clipPath: "polygon(0 0,100% 0,100% 0%,0 -30%)",
          duration: 0.75,
          ease: "power4.inOut",
        });
      return tl;
    };

    let tl: gsap.core.Timeline | undefined;
    function skip() {
      tl?.kill();
      finish();
    }
    skipFn.current = skip;

    const mm = sceneMedia({
      desktop: () => {
        tl = play(1);
      },
      mobile: () => {
        tl = play(1.4);
      },
      reduced: finish,
    });
    return () => {
      mm.revert();
      tl?.kill();
      finish();
    };
  });

  return (
    <>
      <div
        ref={root}
        aria-hidden="true"
        className="intro-ui pointer-events-none fixed inset-0 z-35 overflow-hidden bg-[#060806]"
      >
        {SLASHES.map((s) => (
          <i
            key={s.x}
            className="intro-slash absolute -top-[10%] block h-[130%] -skew-x-[14deg] bg-signal"
            style={{ left: `${s.x}vw`, width: `${s.w}vw` }}
          />
        ))}
      </div>
      <button
        ref={skipRef}
        type="button"
        onClick={() => skipFn.current()}
        className="intro-ui fixed top-[calc(var(--notice-h)+84px)] right-(--gutter) z-45 min-h-11 cursor-pointer rounded-pill border border-fg/40 bg-bg/70 px-5 font-mono text-[11px] tracking-label text-fg uppercase backdrop-blur-sm"
      >
        {INTRO_COPY.skip}
      </button>
    </>
  );
}
