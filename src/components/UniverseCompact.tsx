"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { NEW_TAB, UNIVERSE, UNIVERSE_COMPACT as C } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { EXTERNAL } from "@/data/links";
import type { UniverseCategory } from "@/data/types";
import {
  UNIVERSE_HEADLINES,
  UNIVERSE_MARQUEE,
  UNIVERSE_RESERVED,
  UNIVERSE_TABS,
  UNIVERSE_VIDEO,
} from "@/data/universe";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { Eyebrow } from "./Eyebrow";

type Tab = "all" | UniverseCategory;

const chip =
  "inline-flex h-[46px] shrink-0 items-center rounded-pill border border-fg/25 px-[18px] text-[12.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 aria-pressed:bg-fg aria-pressed:text-bg";

/**
 * 07 · Universo compacto (F12): faixa inclinada com as categorias, filtro por categoria,
 * manchetes reais, vídeo oficial incorporado (só carrega no clique) e espaços reservados
 * identificados. Nada de mídia baixada.
 */
export function UniverseCompact() {
  const root = useRef<HTMLElement>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [n, setN] = useState(0);
  const all = tab === "all";
  const headlines = UNIVERSE_HEADLINES.filter((it) => all || it.category === tab);
  const reserved = UNIVERSE_RESERVED.filter((it) => all || it.category === tab);
  const showVideo = all || tab === "video";
  const count = headlines.length + reserved.length + (showVideo ? 1 : 0);

  // Troca de categoria: o que ficou visível entra de novo em cascata.
  useGSAP(
    () => {
      if (n === 0) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          ".uc-card, .uc-more > *",
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.06,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
      });
    },
    { scope: root, dependencies: [n] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".uc-band", {
          clipPath: "inset(0 100% 0 0)",
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: ".uc-band", start: "top 92%", once: true },
        });
        gsap.from(".uc-card", {
          y: 50,
          opacity: 0,
          stagger: 0.09,
          duration: 0.9,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: ".uc-grid", start: "top 85%", once: true },
        });
        gsap.from(".uc-more > *", {
          y: 40,
          opacity: 0,
          stagger: 0.1,
          duration: 0.9,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: ".uc-more", start: "top 88%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="universo"
      aria-labelledby="universo-title"
      data-atmo={encodeTheme(BASE_THEME)}
      data-nav="universo"
      style={themeStyle(BASE_THEME)}
      className="relative -mt-8 overflow-clip bg-bg px-4 pb-[110px] text-fg dk:-mt-14 dk:px-(--gutter) dk:pb-[100px]"
    >
      {/* Faixa inclinada decorativa: os mesmos termos aparecem como texto nas manchetes. */}
      <div
        aria-hidden="true"
        className="-mx-4 mb-12 overflow-clip pt-6 pb-4 dk:-mx-(--gutter) dk:mb-[64px] dk:pt-10 dk:pb-8"
      >
        <div className="uc-band scale-x-[1.06] -rotate-2 bg-accent py-3 text-on">
          <div className="flex w-max animate-marquee motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex shrink-0 items-center">
                {UNIVERSE_MARQUEE.map((term) => (
                  <li
                    key={term}
                    className="flex items-center font-display text-[clamp(30px,4.6vw,60px)] leading-none whitespace-nowrap uppercase"
                  >
                    <span className="px-6 dk:px-9">{term}</span>
                    <span className="text-[.6em]">✦</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow className="mb-3.5">{UNIVERSE.eyebrow}</Eyebrow>
          <h2
            id="universo-title"
            className="font-display text-(length:--text-section) leading-[.9] font-normal uppercase"
          >
            {UNIVERSE.title[0]} <br />
            {UNIVERSE.title[1]}
          </h2>
        </div>
        <p className="max-w-[40ch] text-[17px] leading-normal opacity-85">{C.lead}</p>
      </div>

      <div
        role="toolbar"
        aria-label={UNIVERSE.tabsLabel}
        className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 dk:mx-0 dk:flex-wrap dk:overflow-visible dk:px-0"
      >
        {UNIVERSE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => {
              if (t.id === tab) return;
              setTab(t.id);
              setN((x) => x + 1);
            }}
            className={chip}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        {UNIVERSE.count(count)}
      </p>

      <ul
        aria-label={C.headlinesLabel}
        className="uc-grid no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2.5 dk:mx-0 dk:grid dk:[grid-auto-rows:minmax(0,1fr)] dk:grid-cols-12 dk:overflow-visible dk:px-0 dk:pb-0"
      >
        {headlines.map((it) => (
          <li
            key={it.id}
            className={`uc-card shrink-0 basis-[84%] snap-center dk:basis-auto ${
              !all ? "dk:col-span-6" : it.big ? "dk:col-span-7 dk:row-span-2" : "dk:col-span-5"
            }`}
          >
            <a
              href={it.href}
              {...EXTERNAL}
              className={`group grid h-full overflow-hidden rounded-card border border-fg/10 bg-fg/5 transition-transform duration-450 hover:-translate-y-1.5 ${
                it.big
                  ? "min-h-[380px] grid-rows-[1fr_auto]"
                  : "min-h-[380px] grid-rows-[1fr_auto] dk:min-h-0 dk:grid-cols-[.9fr_1.1fr] dk:grid-rows-1"
              }`}
            >
              {it.image ? (
                <div className="relative min-h-[200px] overflow-hidden">
                  <Image
                    src={it.image.src}
                    alt=""
                    fill
                    sizes="(min-width: 761px) 40vw, 84vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="ph-pattern grid min-h-[160px] place-content-center gap-1 border-b border-dashed border-fg/25 p-4 text-center font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-80 dk:border-b-0"
                >
                  <span>{UNIVERSE.placeholder[0]}</span>
                  <span className="opacity-75">{UNIVERSE.placeholder[1]}</span>
                </div>
              )}
              <div className="grid content-end gap-2 p-[18px] dk:p-6">
                <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-75">
                  {it.kicker}
                </span>
                <h3
                  className={`font-display leading-[.95] font-normal uppercase ${
                    it.big
                      ? "text-[28px] dk:text-[clamp(34px,4vw,60px)]"
                      : "text-[28px] dk:text-[clamp(26px,2.4vw,36px)]"
                  }`}
                >
                  {it.title}
                </h3>
                <span className="text-[12px] font-bold tracking-[0.08em] text-accent uppercase">
                  {UNIVERSE.readHeadline}
                  <span className="sr-only">{NEW_TAB}</span>
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>

      <div className={`uc-more grid gap-3.5 dk:grid-cols-12 ${headlines.length ? "mt-6" : "mt-9"}`}>
        {showVideo && <VideoBlock wide={reserved.length === 0} />}
        {reserved.length > 0 && (
          <ul
            aria-label={C.reservedLabel}
            className={`grid gap-3.5 ${
              showVideo ? "dk:col-span-4 dk:grid-rows-2" : "dk:col-span-12 dk:grid-cols-2"
            }`}
          >
            {reserved.map((it) => (
              <li
                key={it.id}
                className={`relative grid min-h-[200px] content-end gap-1.5 overflow-hidden rounded-card p-[18px] ${
                  it.image ? "border border-fg/10" : "ph-pattern border border-dashed border-fg/25"
                }`}
              >
                {it.image && (
                  <>
                    <Image
                      src={it.image.src}
                      alt=""
                      fill
                      unoptimized={it.image.src.endsWith(".svg")}
                      sizes="(min-width: 761px) 34vw, 100vw"
                      className="object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent"
                    />
                  </>
                )}
                {!it.image?.src.endsWith(".svg") && (
                  <span className="relative font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-80">
                    {it.image ? C.photoTag : C.reservedTag}
                  </span>
                )}
                <span className="relative font-display text-[24px] leading-[.95] uppercase">
                  {it.kicker.split("· ")[1]}
                </span>
                <span className="relative text-[13px] leading-snug opacity-85">{it.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Vídeo oficial: fachada que troca por iframe (youtube-nocookie) só no clique. */
function VideoBlock({ wide }: { wide: boolean }) {
  const [playing, setPlaying] = useState(false);
  const id = UNIVERSE_VIDEO.videoId;

  return (
    <div
      className={`overflow-hidden rounded-card border border-fg/10 bg-fg/5 ${wide ? "dk:col-span-12" : "dk:col-span-8"}`}
    >
      {id && playing ? (
        <iframe
          className="aspect-video w-full"
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`}
          title={C.video.frameTitle}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : id ? (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${C.video.play}: ${UNIVERSE_VIDEO.title}`}
          className="group relative block aspect-video w-full overflow-hidden text-left"
        >
          <Image
            src={UNIVERSE_VIDEO.poster.src}
            alt=""
            fill
            sizes="(min-width: 761px) 66vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/10"
          />
          <span className="absolute top-1/2 left-1/2 grid size-[76px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-on transition-transform duration-300 group-hover:scale-110">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 size-7 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="absolute inset-x-0 bottom-0 grid max-w-[62%] gap-1.5 p-[18px] dk:p-6">
            <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-85">
              {C.video.note}
            </span>
            <span className="font-display text-[22px] leading-[.95] uppercase dk:text-[32px]">
              {UNIVERSE_VIDEO.title}
            </span>
          </span>
        </button>
      ) : (
        <div className="ph-pattern grid aspect-video place-content-center justify-items-center gap-3 p-4 text-center">
          <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-80">
            {C.video.pending}
          </span>
          <span className="font-display text-[26px] leading-[.95] uppercase dk:text-[36px]">
            {C.video.title}
          </span>
        </div>
      )}
    </div>
  );
}
