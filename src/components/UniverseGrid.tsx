"use client";

import { useRef, useState } from "react";
import { NEW_TAB, UNIVERSE } from "@/data/copy";
import { EXTERNAL } from "@/data/links";
import { BASE_THEME } from "@/data/lines";
import type { UniverseCategory, UniverseItem } from "@/data/types";
import { UNIVERSE_ITEMS, UNIVERSE_TABS } from "@/data/universe";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { Eyebrow } from "./Eyebrow";

type Tab = "all" | UniverseCategory;

const chip =
  "inline-flex h-[46px] shrink-0 items-center rounded-pill border border-fg/25 px-[18px] text-[12.5px] font-bold tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 aria-pressed:bg-fg aria-pressed:text-bg";

/**
 * 07 · Universo Monster: manchetes reais do site oficial e espaços reservados.
 * Fotos e vídeos ficam como placeholder (direito de imagem a verificar).
 */
export function UniverseGrid() {
  const root = useRef<HTMLElement>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [n, setN] = useState(0);
  const show = (it: UniverseItem) => tab === "all" || it.category === tab;
  const count = UNIVERSE_ITEMS.filter(show).length;

  useGSAP(
    () => {
      if (n === 0) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          ".ucard:not([hidden])",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: "power3.out" },
        );
      });
    },
    { scope: root, dependencies: [n] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".ucard", {
          y: 50,
          opacity: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: ".uni-grid", start: "top 85%" },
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
      className="relative bg-bg px-4 pt-24 pb-[110px] text-fg dk:px-(--gutter) dk:pt-[120px] dk:pb-[100px]"
    >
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
        <p className="max-w-[40ch] text-[17px] leading-normal opacity-85">{UNIVERSE.lead}</p>
      </div>

      <div
        role="toolbar"
        aria-label={UNIVERSE.tabsLabel}
        className="no-scrollbar -mx-4 mt-7 mb-6 flex gap-2 overflow-x-auto px-4 dk:mx-0 dk:flex-wrap dk:overflow-visible dk:px-0"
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

      <ul className="uni-grid no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2.5 dk:mx-0 dk:grid dk:grid-cols-12 dk:overflow-visible dk:px-0 dk:pb-0">
        {UNIVERSE_ITEMS.map((it) => (
          <li
            key={it.id}
            hidden={!show(it)}
            className={`ucard shrink-0 basis-[84%] snap-center dk:basis-auto ${
              it.big ? "dk:col-span-8 dk:row-span-2" : "dk:col-span-4"
            }`}
          >
            <a
              href={it.href}
              {...EXTERNAL}
              className="group grid h-full min-h-[380px] grid-rows-[1fr_auto] overflow-hidden rounded-card border border-fg/10 bg-fg/5 transition-transform duration-450 hover:-translate-y-1.5 dk:min-h-[330px]"
            >
              <div
                aria-hidden="true"
                className="ph-pattern grid min-h-[180px] place-content-center gap-1 border-b border-dashed border-fg/25 p-4 text-center font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-80"
              >
                <span>{UNIVERSE.placeholder[0]}</span>
                <span className="opacity-75">{UNIVERSE.placeholder[1]}</span>
              </div>
              <div className="grid gap-2 p-[18px]">
                <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-75">
                  {it.kicker}
                </span>
                <h3
                  className={`font-display leading-[.95] font-normal uppercase ${
                    it.big ? "text-[28px] dk:text-[clamp(34px,4vw,60px)]" : "text-[28px]"
                  }`}
                >
                  {it.title}
                </h3>
                <span className="text-[12px] font-bold tracking-[0.08em] text-accent uppercase">
                  {it.kind === "headline" ? UNIVERSE.readHeadline : UNIVERSE.readPlaceholder}
                  <span className="sr-only">{NEW_TAB}</span>
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
