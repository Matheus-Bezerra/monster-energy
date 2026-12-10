"use client";

import { useRef } from "react";
import { MANIFESTO } from "@/data/copy";
import { BASE_THEME, SIGNAL_THEME } from "@/data/lines";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { encodeTheme, themeStyle, themeVars } from "@/lib/theme";

/**
 * 02 · Transição de universo. Seção fixada: as quatro palavras surgem com a
 * rolagem e, no fim, o fundo interpola para o verde. Com movimento reduzido,
 * aparece inteira e sem fixação.
 */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const el = root.current;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "+=170%",
              scrub: 0.5,
              pin: true,
              anticipatePin: 1,
            },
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
          .to(
            el,
            {
              "--bg": SIGNAL_THEME.bg,
              "--fg": SIGNAL_THEME.fg,
              "--accent": SIGNAL_THEME.accent,
              duration: 1.1,
              ease: "none",
            },
            "+=.1",
          );
        return () => {
          // Ao sair do modo com movimento, volta ao tema-base.
          if (el) {
            for (const [k, v] of Object.entries(themeVars(BASE_THEME))) el.style.setProperty(k, v);
          }
        };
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
      className="relative grid h-svh place-items-center overflow-clip bg-bg px-(--gutter) text-center text-fg"
    >
      <div className="grain" aria-hidden="true" />
      <div className="relative">
        <p className="font-mono text-[12px] leading-[1.3] tracking-eyebrow uppercase opacity-80">
          {MANIFESTO.eyebrow}
        </p>
        <h2
          id="manifesto-title"
          className="mt-[18px] mb-[22px] flex flex-col flex-wrap justify-center gap-x-[2.4vw] font-display text-(length:--text-mani) leading-[.9] font-normal uppercase dk:flex-row dk:text-(length:--text-mani-dk)"
          style={{ ["--outline" as string]: "var(--fg)" }}
        >
          {MANIFESTO.words.map((w, i) => (
            <span key={w} className={`mani-word inline-block ${i % 2 ? "text-outline" : ""}`}>
              {w}
              {i < MANIFESTO.words.length - 1 ? " " : ""}
            </span>
          ))}
        </h2>
        <p className="mani-sub mx-auto max-w-[46ch] text-[15.5px] leading-normal opacity-85 dk:text-(length:--text-lead)">
          {MANIFESTO.sub}
        </p>
      </div>
    </section>
  );
}
