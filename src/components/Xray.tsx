"use client";

import { useRef } from "react";
import { XRAY as COPY } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { XRAY } from "@/data/story";
import type { Product } from "@/data/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { xrayProductFor } from "@/lib/products";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { useSelectedId } from "@/lib/selection";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { CanAnchor } from "./CanAnchor";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";
import { PinProgress } from "./PinProgress";

/** "2026-12-10" → "10/12/2026". */
const brDate = (iso: string): string => iso.split("-").reverse().join("/");

/** Separa "170 kcal" em número, casas decimais, vírgula e unidade. Null se não começar por número. */
function parseValue(value: string): { to: number; dec: number; comma: boolean; unit: string } | null {
  const m = value.match(/^(\d+)([.,](\d+))?(.*)$/);
  if (!m) return null;
  const comma = m[2]?.startsWith(",") ?? false;
  return { to: parseFloat(`${m[1]}.${m[3] ?? "0"}`), dec: m[3]?.length ?? 0, comma, unit: m[4] ?? "" };
}

const fmt = (v: number, dec: number, comma: boolean, unit: string): string => {
  const n = v.toFixed(dec);
  return `${comma ? n.replace(".", ",") : n}${unit}`;
};

/**
 * 03 · Raio-X (F6). Fundo escuro, lata ao centro (conduzida pelo CanStage), anéis
 * de varredura e colchetes em volta, e os dados conferidos do produto: cada um com
 * uma linha-guia que se desenha até a lata e o número contando até o valor exato.
 * Só entram fatos com valor; o texto final é sempre o do dado (o leitor de tela lê
 * o valor completo, a contagem é decorativa). Lata-guia: a escolhida na hero se
 * tiver dados; senão a Original Green (`xrayProductFor`).
 * Sem JS ou com movimento reduzido: tudo visível, sem pin, lata estática.
 */
export function Xray({ products }: { products: readonly Product[] }) {
  const root = useRef<HTMLElement>(null);
  const selectedId = useSelectedId();
  const guide = xrayProductFor(selectedId);
  const product = products.find((p) => p.id === guide.id) ?? guide;
  const facts = (product.facts ?? []).filter((f): f is { label: string; value: string } => Boolean(f.value));
  const theme = { ...BASE_THEME, accent: product.theme.accent };

  // Pin: criado uma vez só. Refazê-lo ao trocar a lata deixava a seção fixada na posição errada.
  useGSAP(
    () => {
      sceneMedia({
        desktop: () => {
          ScrollTrigger.create(
            sceneTrigger({ trigger: root.current, start: "top top", end: `+=${XRAY.pinDesktop}%`, pin: true, anticipatePin: 1 }),
          );
        },
        mobile: () => {
          ScrollTrigger.create(
            sceneTrigger({ trigger: root.current, start: "top top", end: `+=${XRAY.pinMobile}%`, pin: true, anticipatePin: 1 }),
          );
        },
      });
    },
    { scope: root },
  );

  // Conteúdo: depende dos dados da lata, então é refeito ao trocá-la (sem tocar no pin).
  useGSAP(
    () => {
      const el = root.current;
      const build = (pin: number) => {
        const tl = gsap.timeline({
          scrollTrigger: sceneTrigger({ trigger: el, start: "top top", end: `+=${pin}%`, scrub: 0.5 }),
        });
        tl.from(".xray-head > *", { y: 24, opacity: 0, stagger: 0.12, duration: 0.5 })
          // Varredura: anéis se expandem do centro da lata e colchetes fecham o enquadramento.
          .from(".xray-ring", { scale: 0.2, opacity: 0, stagger: 0.18, duration: 0.8, ease: "power2.out" }, "-=.2")
          .from(".xray-corner", { scale: 2.2, opacity: 0, duration: 0.45, ease: "power3.out" }, "<+=.2");

        // Um dado por vez: linha se desenha, ponto acende, número conta e o rótulo aparece.
        // O número que conta é um elemento à parte (`.xray-num-live`), sem filhos do React:
        // o texto exato do dado (`.xray-num-final`) continua no DOM para leitor de tela e sem JS.
        const lives: { live: HTMLElement; final: HTMLElement }[] = [];
        el?.querySelectorAll<HTMLElement>(".xray-fact").forEach((fact, i) => {
          const at = `fact${i}`;
          tl.addLabel(at, i === 0 ? "+=.15" : `fact${i - 1}+=.45`);
          tl.from(fact.querySelector(".xray-line"), { scale: 0, duration: 0.35, ease: "power2.out" }, at)
            .from(fact.querySelector(".xray-dot"), { scale: 0, duration: 0.25, ease: "back.out(3)" }, `${at}+=.3`)
            .from(fact.querySelector(".xray-label"), { opacity: 0, x: i % 2 ? 14 : -14, duration: 0.35 }, `${at}+=.2`)
            .from(fact.querySelector(".xray-flash"), { opacity: 0, scale: 0.4, duration: 0.2 }, `${at}+=.3`)
            .to(fact.querySelector(".xray-flash"), { opacity: 0, scale: 2.2, duration: 0.4 }, `${at}+=.5`);
          const num = fact.querySelector<HTMLElement>(".xray-num");
          const live = num?.querySelector<HTMLElement>(".xray-num-live");
          const final = num?.querySelector<HTMLElement>(".xray-num-final");
          const parsed = final?.textContent ? parseValue(final.textContent) : null;
          if (num && live && final && parsed) {
            lives.push({ live, final });
            gsap.set(final, { opacity: 0 }); // ocupa o espaço, mas quem aparece é o contador
            gsap.set(live, { opacity: 1 });
            const o = { v: 0 };
            tl.fromTo(
              o,
              { v: 0 },
              {
                v: parsed.to,
                duration: 0.7,
                ease: "power2.out",
                onUpdate: () => {
                  live.textContent = fmt(o.v, parsed.dec, parsed.comma, parsed.unit);
                },
              },
              `${at}+=.3`,
            );
            tl.from(num, { scale: 1.25, opacity: 0, duration: 0.3, ease: "back.out(2)" }, `${at}+=.3`);
          }
        });
        tl.from(".xray-note", { opacity: 0, duration: 0.4 }, ">-.2")
          // Pausa no fim: os dados ficam legíveis antes de a lata sair (CanStage sai aos 80 % do pin).
          .to({}, { duration: 1.6 });
        tl.fromTo(".pin-progress-bar", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);

        return () => {
          // Fora do modo com movimento (ou ao refazer): o dado exato volta a ser o que se vê.
          for (const { live, final } of lives) {
            live.textContent = "";
            gsap.set(live, { opacity: 0 });
            gsap.set(final, { clearProps: "opacity" });
          }
        };
      };
      sceneMedia({
        desktop: () => build(XRAY.pinDesktop),
        mobile: () => build(XRAY.pinMobile),
      });
    },
    // revertOnUpdate: sem isso o useGSAP mantém a animação anterior viva ao mudar a dependência (duas timelines no mesmo elemento).
    { scope: root, dependencies: [product.id], revertOnUpdate: true },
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
      <div className="relative grid h-full content-center justify-items-center gap-y-3 px-(--gutter) pt-[calc(var(--top-h)+36px)] pb-[calc(92px+env(safe-area-inset-bottom))] text-center dk:grid-cols-[1fr_auto_1fr] dk:grid-rows-[auto_1fr_1fr_auto] dk:content-stretch dk:items-center dk:gap-x-[6vw] dk:gap-y-4 dk:pt-[calc(var(--top-h)+72px)] dk:pb-14">
        <div className="xray-head grid gap-2 dk:col-span-3">
          <Eyebrow>{COPY.eyebrow}</Eyebrow>
          <h2
            id="xray-title"
            className="font-display text-[length:min(10vw,5.5svh)] leading-[.95] font-normal uppercase dk:text-[length:min(5vw,8svh)]"
          >
            {COPY.title}
          </h2>
        </div>

        <div className="relative mt-2 grid place-items-center dk:col-start-2 dk:row-span-2 dk:row-start-2 dk:mt-0">
          {/* Anéis de varredura e colchetes (decorativos) */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="xray-ring aspect-square shrink-0 h-[135%] rounded-full border border-accent/35" />
          </span>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="xray-ring aspect-square shrink-0 h-[108%] rounded-full border border-accent/20" />
          </span>
          {(["tl", "tr", "bl", "br"] as const).map((c) => (
            <span
              key={c}
              aria-hidden="true"
              className={`xray-corner pointer-events-none absolute size-3.5 border-accent ${
                c === "tl"
                  ? "-top-2 -left-3 border-t-2 border-l-2"
                  : c === "tr"
                    ? "-top-2 -right-3 border-t-2 border-r-2"
                    : c === "bl"
                      ? "-bottom-2 -left-3 border-b-2 border-l-2"
                      : "-right-3 -bottom-2 border-r-2 border-b-2"
              }`}
            />
          ))}
          <CanAnchor id="raio-x" productId={product.id} className="h-[min(22svh,190px)] w-fit dk:h-[54svh]">
            <CanIllustration
              product={product}
              stamp
              hd
              sizes="(min-width: 761px) 24vh, 14vh"
              className="drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]"
            />
          </CanAnchor>
        </div>

        <ul
          aria-label={COPY.listLabel(product.full)}
          className="mt-2 grid w-full max-w-[340px] grid-cols-2 content-start gap-x-6 gap-y-4 dk:contents"
        >
          {facts.map((f, i) => {
            const left = i % 2 === 0;
            return (
              <li
                key={f.label}
                className={`xray-fact relative grid gap-1 pt-4 dk:pt-0 ${
                  left
                    ? "dk:col-start-1 dk:justify-items-end dk:justify-self-end dk:text-right"
                    : "dk:col-start-3 dk:justify-items-start dk:justify-self-start dk:text-left"
                } ${i < 2 ? "dk:row-start-2" : "dk:row-start-3"}`}
              >
                {/* Linha-guia: vertical curta no celular; horizontal até a lata no desktop. */}
                <span
                  aria-hidden="true"
                  className={`xray-line absolute top-0 left-1/2 h-3 w-px origin-top bg-accent dk:top-1/2 dk:h-px dk:w-[6vw] ${
                    left ? "dk:left-full dk:origin-left" : "dk:right-full dk:left-auto dk:origin-right"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`xray-dot absolute top-0 left-1/2 -mt-[3px] -ml-[3px] size-1.5 rounded-full bg-accent dk:top-1/2 ${
                    left ? "dk:left-[calc(100%+6vw)]" : "dk:left-[-6vw]"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`xray-flash pointer-events-none absolute top-0 left-1/2 -mt-2.5 -ml-2.5 size-5 rounded-full border border-accent opacity-0 dk:top-1/2 ${
                    left ? "dk:left-[calc(100%+6vw)]" : "dk:left-[-6vw]"
                  }`}
                />
                <span className="xray-label font-mono text-[11px] tracking-label text-fg/70 uppercase">{f.label}</span>
                <span className="xray-num grid font-display text-[length:min(11vw,5.5svh)] leading-none text-accent dk:text-[length:min(4.2vw,8svh)]">
                  <span className="xray-num-final [grid-area:1/1]">{f.value}</span>
                  <span aria-hidden="true" className="xray-num-live opacity-0 [grid-area:1/1]" />
                </span>
              </li>
            );
          })}
        </ul>

        <p className="xray-note font-mono text-[12px] leading-[1.6] tracking-[0.02em] text-fg/65 dk:col-span-3 dk:row-start-4">
          {COPY.source(brDate(product.verifiedAt ?? ""))}
        </p>
      </div>
      <PinProgress />
    </section>
  );
}
