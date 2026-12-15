"use client";

import Link from "next/link";
import { useRef, type MouseEvent, type PointerEvent } from "react";
import { CATALOG, WALL } from "@/data/copy";
import { BASE_THEME, LINES, LINE_ORDER } from "@/data/lines";
import type { LineId, Product } from "@/data/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { productHref } from "@/lib/products";
import { sceneMedia } from "@/lib/scene";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { buttonClass } from "./Button";
import { CanIllustration } from "./CanIllustration";
import { Eyebrow } from "./Eyebrow";

const pad = (n: number) => String(n).padStart(2, "0");

/** Lata que sobe e endireita no hover/foco (`group`). Lista `translate`/`rotate`, não `transform`. */
const canLift =
  "transition-[translate,rotate] duration-500 ease-out -rotate-3 group-hover:-translate-y-4 group-hover:rotate-0 group-focus-visible:-translate-y-4 group-focus-visible:rotate-0";

/**
 * Parede de latas (F11, cena `#todas`): uma faixa por linha, com o tema e o nome da linha ao fundo.
 * Cada faixa tem o próprio `data-atmo`, então o cabeçalho acompanha a faixa que cruza o topo.
 * Movimento: a faixa abre por `clip-path`, o título sobe numa máscara e as latas caem em cascata;
 * a palavra-fantasma desliza com a rolagem (parallax). No celular as latas rolam na horizontal
 * (snap) e ganham escala/opacidade conforme se afastam do centro.
 */
export function CanWall({
  products,
  byLine,
}: {
  products: readonly Product[];
  byLine: Record<LineId, Product[]>;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      sceneMedia({
        motion: () => {
          gsap.utils.toArray<HTMLElement>(".wall-strip").forEach((strip) => {
            gsap
              .timeline({ scrollTrigger: { trigger: strip, start: "top 82%", once: true } })
              .from(
                strip,
                {
                  clipPath: "inset(0% 100% 0% 0% round 16px)",
                  duration: 0.9,
                  ease: "expo.out",
                  clearProps: "clipPath",
                },
                0,
              )
              .from(
                strip.querySelectorAll(".wall-title"),
                { yPercent: 110, duration: 0.8, ease: "expo.out" },
                0.2,
              )
              .from(
                strip.querySelectorAll(".wall-in"),
                {
                  y: -90,
                  rotation: -14,
                  scale: 0.85,
                  opacity: 0,
                  stagger: 0.07,
                  duration: 1,
                  ease: "back.out(1.5)",
                  clearProps: "transform,opacity",
                },
                0.25,
              )
              .from(
                strip.querySelectorAll(".wall-meta"),
                { opacity: 0, y: 12, duration: 0.6, ease: "power2.out" },
                0.7,
              )
              .to(
                strip.querySelectorAll(".wall-hint-arrow"),
                { x: 8, duration: 0.45, ease: "power1.inOut", repeat: 5, yoyo: true },
                1,
              );

            // Parallax da palavra-fantasma enquanto a faixa atravessa a tela.
            gsap.fromTo(
              strip.querySelectorAll(".wall-ghost"),
              { xPercent: 10 },
              {
                xPercent: -10,
                ease: "none",
                scrollTrigger: { trigger: strip, start: "top bottom", end: "bottom top", scrub: true },
              },
            );
          });
        },
        // Celular: escala/opacidade das latas conforme a distância ao centro do trilho.
        mobile: () => {
          const cleanups: Array<() => void> = [];
          root.current?.querySelectorAll<HTMLElement>(".wall-track").forEach((track) => {
            const items = Array.from(track.querySelectorAll<HTMLElement>(".wall-item"));
            let raf = 0;
            const update = () => {
              raf = 0;
              const box = track.getBoundingClientRect();
              const mid = box.left + box.width / 2;
              for (const el of items) {
                const r = el.getBoundingClientRect();
                const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / (box.width * 0.6));
                el.style.setProperty("--s", (1 - d * 0.18).toFixed(3));
                el.style.setProperty("--o", (1 - d * 0.45).toFixed(3));
              }
            };
            const schedule = () => {
              if (!raf) raf = requestAnimationFrame(update);
            };
            update();
            track.addEventListener("scroll", schedule, { passive: true });
            window.addEventListener("resize", schedule);
            cleanups.push(() => {
              track.removeEventListener("scroll", schedule);
              window.removeEventListener("resize", schedule);
              cancelAnimationFrame(raf);
              items.forEach((el) => {
                el.style.removeProperty("--s");
                el.style.removeProperty("--o");
              });
            });
          });
          return () => cleanups.forEach((c) => c());
        },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="todas"
      aria-labelledby="todas-title"
      data-atmo={encodeTheme(BASE_THEME)}
      data-nav="produtos"
      style={themeStyle(BASE_THEME)}
      className="relative overflow-clip bg-bg px-4 pt-24 pb-[110px] text-fg dk:px-(--gutter) dk:pt-[120px] dk:pb-[100px]"
    >
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow className="mb-3.5">{WALL.eyebrow(products.length)}</Eyebrow>
          <h2
            id="todas-title"
            className="font-display text-(length:--text-section) leading-[.9] font-normal uppercase"
          >
            {WALL.title[0]} <br />
            {WALL.title[1]}
          </h2>
        </div>
        <p className="max-w-[38ch] text-[17px] leading-normal opacity-85">
          <span className="dk:hidden">{WALL.lead.touch}</span>
          <span className="hidden dk:inline">{WALL.lead.pointer}</span>
        </p>
      </div>

      <div className="relative mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 dk:mt-16">
        {LINE_ORDER.map((id) => (
          <Strip key={id} line={id} items={byLine[id]} />
        ))}
      </div>

      <div className="relative mt-10 flex flex-wrap items-center gap-6">
        <Link href={WALL.cta.href} className={buttonClass("primary", "md", "flex-1 dk:flex-none")}>
          {WALL.cta.label}
        </Link>
        <p className="max-w-[80ch] font-mono text-[11px] leading-[1.6] tracking-[0.08em] opacity-70">
          {CATALOG.note}
        </p>
      </div>
    </section>
  );
}

/** Faixa de uma linha: tema da linha, palavra-fantasma e latas em pé (rolam na horizontal no celular). */
function Strip({ line, items }: { line: LineId; items: readonly Product[] }) {
  const L = LINES[line];

  // Arraste com mouse quando o trilho rola (celular emulado ou janela estreita).
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onDown = (e: PointerEvent<HTMLUListElement>) => {
    const t = e.currentTarget;
    if (e.pointerType !== "mouse" || e.button !== 0 || t.scrollWidth <= t.clientWidth) return;
    drag.current = { x: e.clientX, left: t.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      e.currentTarget.style.scrollSnapType = "none";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const onEnd = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d) return;
    e.currentTarget.style.scrollSnapType = "";
    if (!d.moved) drag.current = null;
    else window.setTimeout(() => (drag.current = null), 0);
  };
  const onClickCapture = (e: MouseEvent) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div
      id={`todas-${line}`}
      data-atmo={encodeTheme(L.theme)}
      data-nav="produtos"
      style={{
        ...themeStyle(L.theme),
        background: "linear-gradient(165deg, var(--bg) 30%, var(--bg2) 140%)",
      }}
      className="wall-strip relative min-w-0 overflow-clip rounded-card text-fg ring-1 ring-fg/15"
    >
      <span
        aria-hidden="true"
        className="wall-ghost pointer-events-none absolute -right-2 -bottom-6 font-display text-[clamp(90px,16vw,260px)] leading-none whitespace-nowrap text-fg/10 uppercase select-none"
      >
        {L.name}
      </span>
      <div className="relative flex items-baseline justify-between gap-4 px-5 pt-5 dk:px-8 dk:pt-7">
        <h3 className="overflow-hidden font-display text-[clamp(26px,2.6vw,40px)] leading-[1] font-normal uppercase">
          <span className="wall-title inline-block">{L.name}</span>
        </h3>
        <span
          aria-hidden="true"
          className="wall-meta font-mono text-[12px] tracking-label text-accent uppercase"
        >
          <span className="dk:hidden">
            {WALL.swipe} <span className="wall-hint-arrow inline-block">→</span>
          </span>
          <span className="hidden dk:inline">{pad(items.length)}</span>
        </span>
      </div>
      <ul
        aria-label={WALL.stripsLabel(L.name)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onClickCapture={onClickCapture}
        className="wall-track no-scrollbar relative flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)] px-5 pt-8 pb-6 dk:scroll-px-8 dk:flex-wrap dk:gap-x-6 dk:gap-y-8 dk:overflow-visible dk:[mask-image:none] dk:px-8 dk:pt-10 dk:pb-8"
      >
        {items.map((p) => (
          <li key={p.id} className="wall-in w-[128px] shrink-0 snap-center dk:w-[150px] dk:snap-align-none">
            <Link
              href={productHref(p)}
              scroll={false}
              draggable={false}
              data-wall-id={p.id}
              data-cursor
              className="wall-item group relative grid min-h-11 [scale:var(--s,1)] justify-items-center gap-3 text-center opacity-(--o,1) dk:[scale:1] dk:opacity-100"
            >
              {/* Brilho no acento atrás da lata (hover/foco) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-6 left-1/2 size-[150%] -translate-x-1/2 rounded-full opacity-0 transition-opacity duration-500 [background:radial-gradient(circle,var(--accent)_0%,transparent_60%)] group-hover:opacity-35 group-focus-visible:opacity-35"
              />
              <span aria-hidden="true" className={`relative block h-[180px] dk:h-[220px] ${canLift}`}>
                <CanIllustration
                  product={p}
                  decorative
                  sizes="(min-width: 761px) 12vw, 30vw"
                  className="drop-shadow-[0_10px_8px_rgba(0,0,0,.35)]"
                />
              </span>
              <span className="relative grid gap-1">
                <span className="font-display text-[clamp(16px,1.4vw,22px)] leading-[.95] uppercase transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent">
                  {p.short}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
