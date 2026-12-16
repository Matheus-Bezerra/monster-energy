"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { LINES_COPY } from "@/data/copy";
import { LINES, LINE_ORDER } from "@/data/lines";
import { LINES_EXPLORER } from "@/data/story";
import type { LineId, Product } from "@/data/types";
import { useMatchMedia } from "@/hooks/useMatchMedia";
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

/** Lata estática de um painel do trilho (celular). */
function PanelCan({ product }: { product: Product }) {
  return (
    <CanIllustration
      product={product}
      stamp
      hd
      sizes="(min-width: 900px) 32vh, 22vh"
      eager
      className="-rotate-6 drop-shadow-[0_35px_42px_rgba(0,0,0,.65)]"
    />
  );
}

/**
 * 04 · Explorador de linhas (F7, desktop). Seção fixada: a lata que veio do Raio-X
 * (CanStage) pousa na âncora e o visitante percorre as 4 linhas por rolagem (com snap),
 * abas ou setas. As posições seguem a ordem cíclica a partir da linha da lata escolhida
 * na hero. Estado único = `index` (posição); a rolagem o define no pin, a aba o define
 * direto quando não há pin (movimento reduzido). Troca: lata, motivo e palavra-fantasma
 * deslizam por CSS (data-pos), o fundo é revelado por clip-path, as cores por `applyTheme`, o texto entra em stagger.
 *
 * Celular (F8): sem pin. As abas ficam no topo (linha rolável) e os 4 painéis num trilho
 * horizontal com scroll-snap (o próximo espia à direita). Um IntersectionObserver define
 * `index` pelo painel visível; aba, setas e `#linha-*` rolam o trilho até o painel. O tema
 * interpola igual ao desktop; a lata de cada painel é estática. O CanStage pousa a lata no 1º
 * painel (âncora `linhas-m`); ao entrar na cena por rolagem o trilho volta a ele.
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
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  /** Até quando a navegação por aba/hash manda no trilho (não o reset ao entrar na cena). */
  const navUntil = useRef(0);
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

  // O painel que a aba controla muda com o layout: um só no desktop, um por linha no celular.
  const isDesktop = useMatchMedia("(min-width: 56.25rem)", true);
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

  // Pin + snap. O estado nasce da rolagem; a lata do explorador só aparece depois que o
  // stage pousou (o CanStage liga `data-can-landed` ao fim da fase E, que termina onde este pin começa).
  useGSAP(
    () => {
      sceneMedia({
        desktop: () => {
          const el = root.current;
          if (!el) return;
          const end = `+=${LINES_EXPLORER.pinDesktop}%`;
          const st = ScrollTrigger.create(
            sceneTrigger({
              trigger: el,
              start: "top top",
              end,
              pin: true,
              anticipatePin: 1,
              snap: {
                snapTo: 1 / (n - 1),
                duration: { min: 0.2, max: 0.6 },
                delay: 0.05,
                ease: "power1.inOut",
              },
              onUpdate: (self) => setIndex(Math.round(self.progress * (n - 1))),
            }),
          );
          stRef.current = st;
          gsap.fromTo(
            ".pin-progress-bar",
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: sceneTrigger({ trigger: el, start: "top top", end, scrub: true }),
            },
          );
          return () => {
            stRef.current = null;
          };
        },
        mobile: () => {
          const el = root.current;
          if (!el) return;
          // Entrando por rolagem normal, o trilho volta ao 1º painel: é nele que a lata do stage pousa.
          ScrollTrigger.create(
            sceneTrigger({
              trigger: el,
              start: "top bottom",
              onEnter: () => {
                if (performance.now() > navUntil.current)
                  trackRef.current?.scrollTo({ left: 0, behavior: "auto" });
              },
            }),
          );
        },
      });
    },
    { scope: root },
  );

  // Troca de linha: o fundo da nova linha é revelado por um corte em círculo (clip-path) a partir
  // da lata, em vez de interpolar as cores (que passava por cinzas e "piscava"). As cores de texto
  // e acento (variáveis da seção) trocam no meio do corte, quando o fundo novo já cobre a maior parte.
  const themeOf = useRef(lineId);
  const zTop = useRef(1);
  useEffect(() => {
    const el = root.current;
    if (!el || themeOf.current === lineId) return;
    themeOf.current = lineId;
    const reduced = prefersReducedMotion();
    const layer = el.querySelector<HTMLElement>(`[data-lx-bg="${lineId}"]`);
    if (layer) {
      layer.style.zIndex = String(++zTop.current);
      gsap.killTweensOf(layer);
      const at = window.matchMedia(MQ.desktop).matches ? "72% 50%" : "50% 28%";
      if (reduced) gsap.set(layer, { clipPath: `circle(150% at ${at})` });
      else
        gsap.fromTo(
          layer,
          { clipPath: `circle(0% at ${at})` },
          {
            clipPath: `circle(150% at ${at})`,
            duration: LINES_EXPLORER.swap,
            ease: "power3.inOut",
          },
        );
    }
    const call = gsap.delayedCall(reduced ? 0 : LINES_EXPLORER.swap * 0.35, () =>
      applyTheme(el, LINES[lineId].theme, reduced ? 0 : 0.3),
    );
    return () => {
      call.kill();
    };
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
            delay: LINES_EXPLORER.swap * 0.3,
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
      } else if (!window.matchMedia(MQ.desktop).matches) {
        navUntil.current = performance.now() + 1500;
        // Celular: rola o trilho até o painel (o IntersectionObserver atualiza o índice).
        const track = trackRef.current;
        const panel = track?.children[pos] as HTMLElement | undefined;
        if (!track || !panel) return;
        const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        const left = panel.offsetLeft - pad;
        // Painel vizinho: desliza. Mais longe: salta (senão cada painel do caminho dispara um corte de fundo).
        const near = Math.abs(left - track.scrollLeft) < panel.offsetWidth * 1.5;
        track.scrollTo({ left, behavior: prefersReducedMotion() || !near ? "auto" : "smooth" });
      } else {
        setIndex(pos);
      }
    },
    [n],
  );

  // Links `#linha-{id}` (Favoritos, menu etc.): levam à posição da linha. No desktop rolam até
  // o ponto do pin; no celular levam à seção e rolam o trilho até o painel.
  useEffect(() => {
    const go = (hash: string): boolean => {
      const id = hash.replace(/^#linha-/, "");
      if (!hash.startsWith("#linha-") || !isLineId(id)) return false;
      const pos = order.indexOf(id);
      if (window.matchMedia(MQ.desktop).matches) {
        if (!stRef.current) root.current?.scrollIntoView({ behavior: "auto" });
      } else {
        root.current?.scrollIntoView({ behavior: "auto" });
      }
      goTo(pos);
      return true;
    };
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>(
        'a[href^="#linha-"], a[href^="/#linha-"]',
      );
      const href = a?.getAttribute("href") ?? "";
      if (a && go(href.slice(href.indexOf("#")))) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    const t = window.setTimeout(() => go(window.location.hash), 600);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(t);
    };
  }, [order, goTo]);

  // Celular: o painel visível no trilho define o índice.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const i = Number((en.target as HTMLElement).dataset.i);
          if (Number.isFinite(i)) setIndex(i);
        }
      },
      { root: track, threshold: 0.6 },
    );
    for (const el of Array.from(track.children)) io.observe(el);
    return () => io.disconnect();
  }, []);

  // Celular: a aba ativa fica centralizada na linha de abas.
  useEffect(() => {
    if (window.matchMedia(MQ.desktop).matches) return;
    const list = tabsRef.current;
    const tab = document.getElementById(`lx-tab-${lineId}`);
    if (!list || !tab) return;
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [lineId]);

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
    const id = order[next]!;
    document.getElementById(`lx-tab-${id}`)?.focus();
    select(id);
  };

  const posOf = (id: LineId): Pos => {
    const i = order.indexOf(id);
    return i < index ? "before" : i > index ? "after" : "active";
  };

  /** Conteúdo textual de uma linha. `mobile` troca só o tamanho do título. */
  const panelBody = (id: LineId, mobile: boolean) => {
    const l = LINES[id];
    const feat = featuredOf(id);
    const [first, ...rest] = l.name.split(" ");
    return (
      <>
        <p className="font-mono text-[12px] tracking-[0.16em] text-accent">
          {LINES_COPY.index(order.indexOf(id), n)}
        </p>
        <h3
          className={`font-display leading-[.9] font-normal uppercase ${
            mobile ? "text-[13.5vw]" : "text-(length:--text-band-dk) whitespace-nowrap"
          }`}
        >
          {first} <br />
          {rest.join(" ")}
        </h3>
        <p className={`max-w-[36ch] leading-normal opacity-90 ${mobile ? "text-base" : "text-lg"}`}>
          {l.mood}
          {l.moodSource && (
            <small className="mt-1.5 block font-mono text-[11px] tracking-[0.1em] uppercase opacity-75">
              {l.moodSource}
            </small>
          )}
        </p>
        <ul aria-label={LINES_COPY.chipsLabel(l.name)} className="flex flex-wrap gap-2">
          {byLine[id].map((p) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={feat?.id === p.id}
                onClick={() => setOverride((o) => ({ ...o, [id]: p.id }))}
                className="inline-flex min-h-11 items-center rounded-pill border border-fg/28 px-[15px] text-[13px] font-semibold transition-colors duration-300 hover:bg-fg hover:text-bg aria-pressed:bg-fg aria-pressed:text-bg"
              >
                {p.short}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <CatalogFilterLink
            filter={id}
            href={`/produtos?linha=${id}`}
            className={buttonClass(
              "primary",
              "md",
              "dk:compact:h-11! dk:compact:px-5! dk:compact:text-xs!",
            )}
          >
            {LINES_COPY.cta(byLine[id].length)}
          </CatalogFilterLink>
          {feat && (
            <Link
              href={productHref(feat)}
              scroll={false}
              className={buttonClass(
                "ghost",
                "md",
                "dk:compact:h-11! dk:compact:px-5! dk:compact:text-xs!",
              )}
            >
              {LINES_COPY.seeCan(feat.short)}
            </Link>
          )}
        </div>
      </>
    );
  };

  return (
    <section
      ref={root}
      id="linhas-explorer"
      aria-labelledby="lx-title"
      data-atmo={encodeTheme(line.theme)}
      data-nav="linhas"
      style={themeStyle(LINES[startLine].theme)}
      className={`relative min-h-svh overflow-clip text-fg dk:h-svh ${className}`}
    >
      {/* Fundos: um por linha, empilhados; o da linha ativa sobe e é revelado por clip-path. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 isolate z-0">
        {LINE_ORDER.map((id) => (
          <div
            key={`bg-${id}`}
            aria-hidden="true"
            data-lx-bg={id}
            style={{
              ...themeStyle(LINES[id].theme),
              background: "linear-gradient(160deg, var(--bg) 20%, var(--bg2) 140%)",
            }}
            className={`absolute inset-0 ${id === startLine ? "" : "[clip-path:circle(0%)]"}`}
          />
        ))}
      </div>
      {/* Motivos e palavras-fantasma: uma camada por linha, deslizam conforme a posição. */}
      {LINE_ORDER.map((id) => (
        <div
          key={`m-${id}`}
          aria-hidden="true"
          data-pos={posOf(id)}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 data-[pos=active]:opacity-100 motion-reduce:transition-none"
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
          className="pointer-events-none absolute inset-0 z-1 grid place-items-center opacity-0 transition-[translate,opacity] duration-900 ease-out-expo data-[pos=active]:opacity-100 data-[pos=after]:translate-x-[14vw] data-[pos=before]:-translate-x-[14vw] motion-reduce:transition-none"
        >
          <span className="text-ghost font-display text-[length:min(24vw,42svh)] leading-none whitespace-nowrap uppercase dk:text-[length:min(21vw,42svh)]">
            {ghostWord(LINES[id].name)}
          </span>
        </div>
      ))}

      <div className="relative z-2 flex min-h-svh flex-col gap-5 pt-[calc(var(--top-h)+36px)] pb-[calc(92px+env(safe-area-inset-bottom))] dk:grid dk:h-full dk:min-h-0 dk:grid-cols-[1fr_1.1fr] dk:grid-rows-[auto_1fr] dk:gap-x-[3vw] dk:gap-y-0 dk:px-(--gutter) dk:pt-[calc(var(--top-h)+72px)] dk:pb-28">
        <div className="flex flex-col gap-4 px-(--gutter) dk:col-span-2 dk:flex-row dk:items-end dk:justify-between dk:gap-8 dk:px-0">
          <div className="grid gap-2">
            <Eyebrow>{LINES_COPY.eyebrow}</Eyebrow>
            <h2
              id="lx-title"
              className="font-display text-[clamp(30px,9vw,44px)] leading-[.95] font-normal uppercase dk:text-[length:min(4vw,6.5svh)]"
            >
              {LINES_COPY.title[0]} {LINES_COPY.title[1]}
            </h2>
          </div>
          <div
            ref={tabsRef}
            role="tablist"
            aria-label={LINES_COPY.tabsLabel}
            className="relative -mx-(--gutter) flex [scrollbar-width:none] gap-2.5 overflow-x-auto px-(--gutter) dk:mx-0 dk:flex-wrap dk:justify-end dk:overflow-visible dk:px-0 dk:max-[1179px]:gap-1.5 [&::-webkit-scrollbar]:hidden"
          >
            {order.map((id, i) => (
              <a
                key={id}
                id={`lx-tab-${id}`}
                role="tab"
                href={`/produtos?linha=${id}`}
                aria-selected={lineId === id}
                aria-controls={isDesktop ? "lx-panel" : `linha-${id}`}
                tabIndex={lineId === id ? 0 : -1}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  select(id);
                }}
                onKeyDown={(e) => onTabKey(e, i)}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill border border-fg/30 px-[18px] text-[12.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 aria-selected:border-fg aria-selected:bg-fg aria-selected:text-bg dk:max-[1179px]:gap-1.5 dk:max-[1179px]:px-2.5 dk:max-[1179px]:text-xs dk:max-[1179px]:tracking-[0.03em]"
              >
                <i
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ background: LINES[id].swatch }}
                />
                {LINES[id].name}
              </a>
            ))}
          </div>
        </div>

        {/* Desktop: painel único + âncora da lata (CanStage). */}
        <div className="hidden dk:contents">
          <div
            id="lx-panel"
            role="tabpanel"
            aria-labelledby={`lx-tab-${lineId}`}
            className="lx-txt grid content-center gap-5 self-center compact:gap-3"
          >
            {panelBody(lineId, false)}
          </div>

          <div className="relative grid place-items-center self-center">
            <CanAnchor
              id="linhas"
              productId={featuredOf(order[0]!)?.id}
              className="relative h-[54svh] w-[28svh]"
            >
              {LINE_ORDER.map((id) => {
                const p = featuredOf(id);
                return (
                  <div
                    key={id}
                    data-pos={posOf(id)}
                    className="invisible absolute inset-0 flex -rotate-6 justify-center opacity-0 transition-[translate,rotate,opacity,visibility] duration-400 ease-out data-[pos=active]:visible data-[pos=active]:translate-x-0 data-[pos=active]:rotate-[-6deg] data-[pos=active]:opacity-100 data-[pos=active]:delay-100 data-[pos=active]:duration-800 data-[pos=active]:ease-out-expo data-[pos=after]:translate-x-[26%] data-[pos=after]:-rotate-3 data-[pos=before]:-translate-x-[26%] data-[pos=before]:-rotate-12 motion-reduce:transition-none"
                  >
                    {p && (
                      <CanIllustration
                        product={p}
                        stamp
                        hd
                        sizes="(min-width: 900px) 32vh, 22vh"
                        eager
                        className="drop-shadow-[0_35px_43px_rgba(0,0,0,.65)]"
                      />
                    )}
                  </div>
                );
              })}
            </CanAnchor>
          </div>
        </div>

        {/* Celular: trilho horizontal com snap; o próximo painel espia à direita. */}
        <div
          ref={trackRef}
          className="relative flex snap-x snap-mandatory scroll-px-(--gutter) [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain px-(--gutter) dk:hidden [&::-webkit-scrollbar]:hidden"
        >
          {order.map((id, i) => {
            const p = featuredOf(id);
            return (
              <div
                key={id}
                id={`linha-${id}`}
                role="tabpanel"
                aria-labelledby={`lx-tab-${id}`}
                data-i={i}
                data-active={i === index}
                className="grid w-[84%] shrink-0 snap-start content-start gap-4 opacity-55 transition-opacity duration-500 data-[active=true]:opacity-100 motion-reduce:transition-none"
              >
                {i === 0 ? (
                  // Âncora do CanStage no celular: a lata do stage pousa no 1º painel.
                  <CanAnchor
                    id="linhas-m"
                    productId={p?.id}
                    className="flex h-[28svh] min-h-[180px] justify-center"
                  >
                    {p && <PanelCan product={p} />}
                  </CanAnchor>
                ) : (
                  <div className="flex h-[28svh] min-h-[180px] justify-center">
                    {p && <PanelCan product={p} />}
                  </div>
                )}
                {panelBody(id, true)}
              </div>
            );
          })}
        </div>
      </div>
      <div className="hidden dk:contents">
        <PinProgress />
      </div>
    </section>
  );
}
