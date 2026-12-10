"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { LINES_COPY } from "@/data/copy";
import { LINES, LINE_ORDER } from "@/data/lines";
import { LINES_EXPLORER } from "@/data/story";
import type { LineId, Product } from "@/data/types";
import { applyTheme, gsap, MQ, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { productHref } from "@/lib/products";
import { sceneMedia, sceneTrigger } from "@/lib/scene";
import { useSelectedId } from "@/lib/selection";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { buttonClass } from "./Button";
import { CanAnchor } from "./CanAnchor";
import { CanIllustration } from "./CanIllustration";
import { CatalogFilterLink } from "./CatalogFilters";
import { Eyebrow } from "./Eyebrow";
import { LineMotif } from "./LineMotif";
import { PinProgress } from "./PinProgress";

const isLineId = (s: string): s is LineId => (LINE_ORDER as readonly string[]).includes(s);

/** Nome sem a marca ("Monster Ultra" → "Ultra"): palavra-fantasma da linha. */
const ghostWord = (name: string): string =>
  name
    .split(" ")
    .filter((w) => w.toLowerCase() !== "monster")
    .join(" ") || name;

type Pos = "before" | "active" | "after";

/**
 * 04 · Explorador de linhas (F7, desktop). Seção fixada: a lata que veio do Raio-X
 * (CanStage) pousa na âncora e o visitante percorre as 4 linhas por rolagem (com snap),
 * abas ou setas. As posições seguem a ordem cíclica a partir da linha da lata escolhida
 * na hero. Estado único = `index` (posição); a rolagem o define no pin, a aba o define
 * direto quando não há pin (movimento reduzido). Troca: lata, motivo e palavra-fantasma
 * deslizam por CSS (data-pos), o tema interpola por `applyTheme`, o texto entra em stagger.
 * No celular esta cena fica escondida (LinesIntro + LineBand até a F8).
 */
export function LinesExplorer({
  products,
  byLine,
  className = "",
}: {
  /** Uma lata por linha (HERO_LINEUP): a lata inicial de cada linha. */
  products: readonly Product[];
  byLine: Record<LineId, Product[]>;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const selectedId = useSelectedId();
  const n = LINE_ORDER.length;

  const lineupOf = useMemo(() => {
    const m = new Map<LineId, Product>();
    for (const p of products) if (!m.has(p.line)) m.set(p.line, p);
    return m;
  }, [products]);

  const startLine: LineId = products.find((p) => p.id === selectedId)?.line ?? LINE_ORDER[0]!;
  const order = useMemo<LineId[]>(() => {
    const s = LINE_ORDER.indexOf(startLine);
    return LINE_ORDER.map((_, i) => LINE_ORDER[(s + i) % n]!);
  }, [startLine, n]);

  const [index, setIndex] = useState(0);
  const [override, setOverride] = useState<Partial<Record<LineId, string>>>({});
  const line = LINES[order[index] ?? order[0]!];
  const lineId = line.id;

  const featuredOf = (id: LineId): Product | undefined => {
    const chosen = override[id];
    const list = byLine[id];
    return (
      list.find((p) => p.id === chosen) ??
      (id === startLine ? products.find((p) => p.id === selectedId) : undefined) ??
      lineupOf.get(id) ??
      list[0]
    );
  };
  const featured = featuredOf(lineId);

  // Pin + snap. O estado nasce da rolagem; `data-can-landed` libera a lata do explorador
  // depois que o stage pousou (CanStage, fase E termina onde este pin começa).
  useGSAP(
    () => {
      sceneMedia({
        desktop: () => {
          const el = root.current;
          if (!el) return;
          const end = `+=${LINES_EXPLORER.pinDesktop}%`;
          const html = document.documentElement;
          const sync = (self: ScrollTrigger) => {
            if (self.scroll() >= self.start - 3) html.setAttribute("data-can-landed", "");
            else html.removeAttribute("data-can-landed");
          };
          const st = ScrollTrigger.create(
            sceneTrigger({
              trigger: el,
              start: "top top",
              end,
              pin: true,
              anticipatePin: 1,
              snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.05, ease: "power1.inOut" },
              onUpdate: (self) => {
                setIndex(Math.round(self.progress * (n - 1)));
                sync(self);
              },
              onRefresh: sync,
            }),
          );
          stRef.current = st;
          gsap.fromTo(
            ".pin-progress-bar",
            { scaleX: 0 },
            { scaleX: 1, ease: "none", scrollTrigger: sceneTrigger({ trigger: el, start: "top top", end, scrub: true }) },
          );
          return () => {
            stRef.current = null;
            html.removeAttribute("data-can-landed");
          };
        },
      });
    },
    { scope: root },
  );

  // Tema da seção segue a linha ativa (instantâneo com movimento reduzido).
  useEffect(() => {
    applyTheme(root.current, LINES[lineId].theme, LINES_EXPLORER.swap);
  }, [lineId]);

  // Texto entra em stagger a cada troca (não na montagem).
  const shown = useRef(lineId);
  useGSAP(
    () => {
      if (shown.current === lineId) return;
      shown.current = lineId;
      sceneMedia({
        desktop: () => {
          gsap.from(".lx-txt > *", {
            y: 34,
            opacity: 0,
            stagger: 0.07,
            duration: 0.8,
            ease: "expo.out",
            clearProps: "transform,opacity",
          });
        },
      });
    },
    { scope: root, dependencies: [lineId], revertOnUpdate: true },
  );

  // Aba/atalho → posição. Com pin, rola até o ponto de snap (a rolagem define o estado).
  const goTo = useCallback(
    (pos: number) => {
      const st = stRef.current;
      if (st) {
        const top = st.start + (pos / (n - 1)) * (st.end - st.start);
        window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      } else {
        setIndex(pos);
      }
    },
    [n],
  );

  // Links `#linha-{id}` (Favoritos etc.): no desktop levam à posição da linha. No celular
  // valem os ids nativos dos LineBand.
  useEffect(() => {
    const go = (hash: string): boolean => {
      const id = hash.replace(/^#linha-/, "");
      if (!hash.startsWith("#linha-") || !isLineId(id) || !window.matchMedia(MQ.desktop).matches) return false;
      const pos = order.indexOf(id);
      if (!stRef.current) root.current?.scrollIntoView({ behavior: "auto" });
      goTo(pos);
      return true;
    };
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#linha-"]');
      if (a && go(a.getAttribute("href") ?? "")) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    const t = window.setTimeout(() => go(window.location.hash), 600);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(t);
    };
  }, [order, goTo]);

  const select = (id: LineId) => goTo(order.indexOf(id));
  const onTabKey = (e: KeyboardEvent<HTMLElement>, i: number) => {
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    const id = LINE_ORDER[next]!;
    document.getElementById(`lx-tab-${id}`)?.focus();
    select(id);
  };

  const posOf = (id: LineId): Pos => {
    const i = order.indexOf(id);
    return i < index ? "before" : i > index ? "after" : "active";
  };
  const [first, ...rest] = line.name.split(" ");

  return (
    <section
      ref={root}
      id="linhas-explorer"
      aria-labelledby="lx-title"
      data-atmo={encodeTheme(line.theme)}
      data-nav="linhas"
      style={{
        ...themeStyle(LINES[startLine].theme),
        background: "linear-gradient(160deg, var(--bg) 20%, var(--bg2) 140%)",
      }}
      className={`relative h-svh overflow-clip text-fg ${className}`}
    >
      {/* Motivos e palavras-fantasma: uma camada por linha, deslizam conforme a posição. */}
      {LINE_ORDER.map((id) => (
        <div
          key={`m-${id}`}
          aria-hidden="true"
          data-pos={posOf(id)}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 motion-reduce:transition-none data-[pos=active]:opacity-100"
        >
          <LineMotif line={LINES[id]} />
        </div>
      ))}
      <div className="grain" aria-hidden="true" />
      {LINE_ORDER.map((id) => (
        <div
          key={`g-${id}`}
          aria-hidden="true"
          data-pos={posOf(id)}
          className="pointer-events-none absolute inset-0 z-1 grid place-items-center opacity-0 transition-[transform,opacity] duration-900 ease-out-expo motion-reduce:transition-none data-[pos=active]:opacity-100 data-[pos=after]:translate-x-[14vw] data-[pos=before]:-translate-x-[14vw]"
        >
          <span className="text-ghost font-display text-[length:min(21vw,42svh)] leading-none whitespace-nowrap uppercase">
            {ghostWord(LINES[id].name)}
          </span>
        </div>
      ))}

      <div className="relative z-2 grid h-full grid-cols-[1fr_1.1fr] grid-rows-[auto_1fr] gap-x-[3vw] px-(--gutter) pt-[calc(var(--top-h)+72px)] pb-16">
        <div className="col-span-2 flex items-end justify-between gap-8">
          <div className="grid gap-2">
            <Eyebrow>{LINES_COPY.eyebrow}</Eyebrow>
            <h2
              id="lx-title"
              className="font-display text-[length:min(4vw,6.5svh)] leading-[.95] font-normal uppercase"
            >
              {LINES_COPY.title[0]} {LINES_COPY.title[1]}
            </h2>
          </div>
          <div role="tablist" aria-label={LINES_COPY.tabsLabel} className="flex flex-wrap justify-end gap-2.5">
            {LINE_ORDER.map((id, i) => (
              <a
                key={id}
                id={`lx-tab-${id}`}
                role="tab"
                href={`/produtos?linha=${id}`}
                aria-selected={lineId === id}
                aria-controls="lx-panel"
                tabIndex={lineId === id ? 0 : -1}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  select(id);
                }}
                onKeyDown={(e) => onTabKey(e, i)}
                className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-fg/30 px-[18px] text-[12.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 aria-selected:border-fg aria-selected:bg-fg aria-selected:text-bg"
              >
                <i aria-hidden="true" className="size-2.5 rounded-full" style={{ background: LINES[id].swatch }} />
                {LINES[id].name}
              </a>
            ))}
          </div>
        </div>

        <div
          id="lx-panel"
          role="tabpanel"
          aria-labelledby={`lx-tab-${lineId}`}
          className="lx-txt grid content-center gap-5 self-center"
        >
          <p className="font-mono text-[12px] tracking-[0.16em] text-accent">
            {LINES_COPY.index(LINE_ORDER.indexOf(lineId), n)}
          </p>
          <h3 className="font-display text-(length:--text-band-dk) leading-[.9] font-normal whitespace-nowrap uppercase">
            {first} <br />
            {rest.join(" ")}
          </h3>
          <p className="max-w-[36ch] text-lg leading-normal opacity-90">
            {line.mood}
            {line.moodSource && (
              <small className="mt-1.5 block font-mono text-[10.5px] tracking-[0.1em] uppercase opacity-75">
                {line.moodSource}
              </small>
            )}
          </p>
          <ul aria-label={LINES_COPY.chipsLabel(line.name)} className="flex flex-wrap gap-2">
            {byLine[lineId].map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={featured?.id === p.id}
                  onClick={() => setOverride((o) => ({ ...o, [lineId]: p.id }))}
                  className="inline-flex min-h-11 items-center rounded-pill border border-fg/28 px-[15px] text-[13px] font-semibold transition-colors duration-300 hover:bg-fg hover:text-bg aria-pressed:bg-fg aria-pressed:text-bg"
                >
                  {p.short}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <CatalogFilterLink
              filter={lineId}
              href={`/produtos?linha=${lineId}`}
              className={buttonClass("primary")}
            >
              {LINES_COPY.cta(byLine[lineId].length)}
            </CatalogFilterLink>
            {featured && (
              <Link href={productHref(featured)} scroll={false} className={buttonClass("ghost")}>
                {LINES_COPY.seeCan(featured.short)}
              </Link>
            )}
          </div>
        </div>

        <div className="relative grid place-items-center self-center">
          <CanAnchor id="linhas" productId={featuredOf(order[0]!)?.id} className="relative h-[54svh] w-[28svh]">
            {LINE_ORDER.map((id) => {
              const p = featuredOf(id);
              return (
                <div
                  key={id}
                  data-pos={posOf(id)}
                  className="invisible absolute inset-0 flex justify-center opacity-0 transition-[transform,opacity,visibility] duration-900 ease-out-expo motion-reduce:transition-none data-[pos=active]:visible data-[pos=active]:-rotate-6 data-[pos=active]:opacity-100 data-[pos=after]:translate-x-[45%] data-[pos=after]:rotate-[14deg] data-[pos=before]:-translate-x-[45%] data-[pos=before]:-rotate-[24deg]"
                >
                  {p && (
                    <CanIllustration
                      product={p}
                      stamp
                      hd
                      sizes="(min-width: 761px) 24vh, 14vh"
                      className="drop-shadow-[0_40px_50px_rgba(0,0,0,.5)]"
                    />
                  )}
                </div>
              );
            })}
          </CanAnchor>
        </div>
      </div>
      <PinProgress />
    </section>
  );
}
