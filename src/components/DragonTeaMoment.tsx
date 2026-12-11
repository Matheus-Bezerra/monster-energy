"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DRAGON as COPY } from "@/data/copy";
import { LINES } from "@/data/lines";
import { DRAGON_TEA } from "@/data/story";
import type { Product } from "@/data/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { buttonClass } from "./Button";
import { CatalogFilterLink } from "./CatalogFilters";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";
import { PinProgress } from "./PinProgress";

const LINE = LINES.dragon;
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"] as const;

/** "2026-10" → "out/2026". */
const monthYear = (iso: string): string => {
  const [y, m] = iso.split("-");
  return `${MONTHS[Number(m) - 1] ?? m}/${y}`;
};

/** Passos do polígono da onda (x de 0 a 100 %). */
const WAVE_STEPS = 24;

/** Polígono do "chá": superfície ondulada em `level` (% da altura, 105 = vazio, −6 = cheio). */
function teaClip(level: number, phase: number): string {
  // A onda se acalma quando o copo enche: no fim a borda fica reta e fora da tela.
  const amp = 4.5 * Math.min(1, Math.max(0, level) / 55);
  const pts: string[] = [];
  for (let i = 0; i <= WAVE_STEPS; i++) {
    const x = (i / WAVE_STEPS) * 100;
    const y = level + amp * Math.sin((i / WAVE_STEPS) * Math.PI * 4 + phase);
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${pts.join(",")},100% 110%,0% 110%)`;
}

/**
 * 05 · Dragon Tea (F9). Fundo verde-floresta que "enche" de baixo como chá (clip-path em onda), o ideograma 茶
 * que se desenha (contorno revelado de cima para baixo e depois preenchido), lata própria que balança devagar,
 * selo circular com texto girando e os dados conferidos do sabor escolhido (Limão com foto; Pêssego com SVG
 * provisório até chegar a foto oficial). Cores do tema da linha Dragon Tea (douradas sobre verde-floresta).
 * Desktop com movimento: seção fixada (~80 %). Celular: sem pin, a infusão acompanha a entrada da cena.
 * Sem JS ou com movimento reduzido: estado final estático (tudo cheio e visível), selo parado.
 */
export function DragonTeaMoment({ products }: { products: readonly Product[] }) {
  const root = useRef<HTMLElement>(null);
  const swapRef = useRef<HTMLDivElement>(null);
  const factsRef = useRef<HTMLUListElement>(null);
  const sealId = useId();
  const [id, setId] = useState(products[0]?.id ?? "");
  const product = products.find((p) => p.id === id) ?? products[0];
  const first = useRef(true);

  const facts = (product?.facts ?? []).filter((f): f is { label: string; value: string } => Boolean(f.value));
  const volume = facts.find((f) => f.label === "Volume")?.value;
  const sealLine = [...COPY.seal, ...(volume ? [volume] : [])].join(" · ").toUpperCase();
  const sealText = `${sealLine} · `.repeat(Math.max(1, Math.ceil(44 / (sealLine.length + 3)))).trim();

  // Troca de sabor: a lata e os dados entram com um giro curto (a cena inteira não é refeita).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = [swapRef.current, factsRef.current].filter((t): t is HTMLDivElement | HTMLUListElement => t !== null);
    gsap.fromTo(
      targets,
      { opacity: 0, y: 18, rotation: (i: number) => (i === 0 ? -8 : 0) },
      { opacity: 1, y: 0, rotation: 0, duration: 0.6, ease: "power3.out", overwrite: "auto" },
    );
  }, [id]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = <T extends Element>(s: string) => el.querySelector<T>(s);
      const tea = q<HTMLElement>(".dt-tea");
      const outline = q<SVGElement>(".dt-glyph-outline");
      const fill = q<SVGElement>(".dt-glyph-fill");
      const spin = q<HTMLElement>(".dt-seal-spin");
      if (!tea || !outline || !fill) return;

      const build = (trigger: ScrollTrigger.Vars) => {
        const wave = { level: 105, phase: 0 };
        const paint = () => {
          tea.style.clipPath = teaClip(wave.level, wave.phase);
        };
        paint();
        gsap.set(outline, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(fill, { opacity: 0 });

        const tl = gsap.timeline({ scrollTrigger: sceneTrigger({ trigger: el, scrub: 0.6, ...trigger }) });
        // Infusão: o nível sobe e a superfície balança (fase avança junto), acalmando perto do topo.
        tl.to(wave, { level: -6, phase: Math.PI * 3, duration: 1.3, ease: "power1.inOut", onUpdate: paint }, 0)
          .from(".dt-head > *", { y: 28, opacity: 0, stagger: 0.12, duration: 0.5 }, 0.15)
          // Ideograma: o contorno se desenha de cima para baixo e depois ganha o preenchimento.
          .to(outline, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power1.inOut" }, 0.35)
          .to(fill, { opacity: 1, duration: 0.4 }, 1.15)
          .from(".dt-can", { y: 70, opacity: 0, rotation: -14, duration: 0.9, ease: "power3.out" }, 0.4)
          .to(".dt-can", { rotation: 7, y: -14, duration: 1.2, ease: "sine.inOut" }, 1.3)
          .from(".dt-seal", { scale: 0.5, opacity: 0, duration: 0.5, ease: "back.out(2)" }, 1.0)
          .from(".dt-chip", { y: 14, opacity: 0, stagger: 0.08, duration: 0.35 }, 1.1)
          .from(".dt-facts", { y: 18, opacity: 0, duration: 0.45 }, 1.3)
          .from(".dt-foot > *", { y: 14, opacity: 0, stagger: 0.1, duration: 0.4 }, 1.45)
          // Pausa no fim: a cena cheia fica legível antes de sair.
          .to({}, { duration: 0.3 });
        tl.fromTo(".pin-progress-bar", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);

        // Selo: giro contínuo e lento, só enquanto a cena está na tela.
        const turn = spin
          ? gsap.to(spin, { rotation: 360, duration: DRAGON_TEA.sealTurn, ease: "none", repeat: -1, paused: true })
          : null;
        const watch = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => turn?.paused(!self.isActive),
        });

        return () => {
          watch.kill();
          turn?.kill();
          tea.style.removeProperty("clip-path");
          gsap.set([outline, fill, spin], { clearProps: "clipPath,opacity,rotation,transform" });
        };
      };

      sceneMedia({
        desktop: () => {
          ScrollTrigger.create(
            sceneTrigger({ trigger: el, start: "top top", end: `+=${DRAGON_TEA.pinDesktop}%`, pin: true, anticipatePin: 1 }),
          );
          // A infusão começa já na entrada da cena e termina junto com o fim do pin.
          return build({
            start: `top ${DRAGON_TEA.startDesktop}%`,
            end: `+=${DRAGON_TEA.startDesktop + DRAGON_TEA.pinDesktop}%`,
          });
        },
        mobile: () => build({ start: "top 80%", end: "top 8%" }),
      });
    },
    { scope: root },
  );

  if (!product) return null;

  return (
    <section
      ref={root}
      id="dragon-tea"
      data-nav="linhas"
      aria-labelledby="dragon-title"
      data-atmo={encodeTheme(LINE.theme)}
      style={themeStyle(LINE.theme)}
      className="relative min-h-svh overflow-clip bg-bg text-fg dk:h-svh"
    >
      <div className="grain" aria-hidden="true" />
      {/* Chá: camada que enche de baixo (clip-path via GSAP; sem JS fica cheia). */}
      <div
        aria-hidden="true"
        className="dt-tea pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_30%,var(--bg2),color-mix(in_srgb,var(--bg2)_55%,var(--bg)))]"
      />

      {/* Ideograma 茶: contorno que se desenha + preenchimento translúcido. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="pointer-events-none absolute top-1/2 right-[-6%] h-[88svh] w-auto -translate-y-1/2 font-serif dk:right-[4%] dk:h-[110svh]"
      >
        <text
          className="dt-glyph-fill"
          x="50"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="92"
          fill="var(--accent)"
          fillOpacity=".12"
        >
          {LINE.motif.glyph}
        </text>
        <text
          className="dt-glyph-outline"
          x="50"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="92"
          fill="none"
          stroke="var(--accent)"
          strokeWidth=".35"
          strokeOpacity=".7"
        >
          {LINE.motif.glyph}
        </text>
      </svg>

      <div className="relative grid min-h-svh content-center justify-items-center gap-y-5 px-(--gutter) pt-[calc(var(--top-h)+40px)] pb-[calc(96px+env(safe-area-inset-bottom))] text-center dk:h-full dk:grid-cols-[1fr_auto_1fr] dk:grid-rows-[1fr_auto] dk:items-center dk:justify-items-stretch dk:gap-x-[5vw] dk:gap-y-4 dk:pt-[calc(var(--top-h)+72px)] dk:pb-16 dk:text-left">
        <div className="dt-head grid max-w-[34rem] gap-3 dk:col-start-1 dk:row-start-1 dk:self-center">
          <Eyebrow>
            {COPY.eyebrow} · <span lang="zh">{LINE.motif.glyph}</span>
          </Eyebrow>
          <h2
            id="dragon-title"
            className="font-display text-[length:min(13vw,6.5svh)] leading-[.95] font-normal uppercase dk:text-[length:min(5.6vw,10svh)]"
          >
            {COPY.title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
          {product.description && (
            <p className="text-[15px] leading-relaxed text-fg/80 dk:text-base">{product.description}</p>
          )}
        </div>

        <div className="relative grid place-items-center dk:col-start-2 dk:row-start-1">
          <div className="dt-can">
            <div ref={swapRef} className="h-[min(34svh,300px)] w-fit dk:h-[58svh]">
              <CanIllustration
                key={product.id}
                product={product}
                stamp
                eager
                sizes="(min-width: 761px) 26vh, 16vh"
                className="drop-shadow-[0_40px_50px_rgba(0,0,0,.55)]"
              />
            </div>
          </div>
          {/* Selo girando (decorativo; o conteúdo está no título e nos dados). */}
          <div
            aria-hidden="true"
            className="dt-seal pointer-events-none absolute -right-[22%] -bottom-[6%] size-[min(30vw,120px)] dk:-right-[34%] dk:bottom-[4%] dk:size-[min(11vw,170px)]"
          >
            <svg viewBox="0 0 100 100" className="dt-seal-spin size-full overflow-visible">
              <defs>
                <path id={sealId} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
              </defs>
              <circle cx="50" cy="50" r="49" className="fill-bg/80 stroke-accent/60" strokeWidth=".6" />
              <circle cx="50" cy="50" r="30" className="fill-none stroke-accent/30" strokeWidth=".4" />
              <text className="fill-accent font-mono" fontSize="7.4" letterSpacing=".6">
                <textPath href={`#${sealId}`} textLength="237" lengthAdjust="spacing">
                  {sealText}
                </textPath>
              </text>
            </svg>
            <span className="absolute inset-0 grid place-items-center font-serif text-[min(9vw,34px)] leading-none text-accent dk:text-[min(3.4vw,52px)]">
              {LINE.motif.glyph}
            </span>
          </div>
        </div>

        <div className="grid w-full max-w-[34rem] gap-4 dk:col-start-3 dk:row-start-1 dk:max-w-none dk:justify-items-start dk:self-center">
          <div role="group" aria-label={COPY.flavorsLabel} className="flex flex-wrap justify-center gap-2 dk:justify-start">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === product.id}
                onClick={() => setId(p.id)}
                className="dt-chip inline-flex h-11 items-center gap-2 rounded-pill border-[1.5px] border-fg/35 px-5 font-sans text-xs font-extrabold tracking-button uppercase transition-[background-color,color,border-color] duration-200 hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on"
              >
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: p.theme.accent }} />
                {p.short}
              </button>
            ))}
          </div>
          <ul
            ref={factsRef}
            aria-label={COPY.listLabel(product.full)}
            className="dt-facts grid w-full grid-cols-2 gap-x-6 gap-y-4 border-t border-accent/40 pt-4 dk:max-w-[26rem]"
          >
            {facts.map((f) => (
              <li key={f.label} className="grid gap-1">
                <span className="font-mono text-[11px] tracking-label text-fg/70 uppercase">{f.label}</span>
                <span className="font-display text-[length:min(9vw,5svh)] leading-none text-accent dk:text-[length:min(3.2vw,6svh)]">
                  {f.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="dt-foot grid gap-3 justify-items-center dk:col-span-3 dk:row-start-2 dk:flex dk:items-center dk:justify-between">
          <p className="font-mono text-[10px] tracking-label text-fg/65">{COPY.source(monthYear(product.verifiedAt ?? ""))}</p>
          <CatalogFilterLink filter="dragon" href="/produtos?linha=dragon" className={buttonClass("ghost", "sm")}>
            {COPY.cta}
          </CatalogFilterLink>
        </div>
      </div>
      <PinProgress />
    </section>
  );
}
