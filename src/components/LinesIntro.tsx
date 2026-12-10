"use client";

import Link from "next/link";
import { useRef } from "react";
import { LINES_COPY } from "@/data/copy";
import { BASE_THEME, LINES, LINE_ORDER } from "@/data/lines";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { lineCount } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";
import { Eyebrow } from "./Eyebrow";

/** 04 · Abertura das linhas: quatro atalhos para os universos. */
export function LinesIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".line-card", {
          y: 40,
          opacity: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: ".line-nav", start: "top 85%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="linhas"
      aria-labelledby="linhas-title"
      data-atmo={encodeTheme(BASE_THEME)}
      data-nav="linhas"
      style={themeStyle(BASE_THEME)}
      className="relative bg-bg px-5 pt-24 pb-10 text-fg dk:px-(--gutter) dk:pt-[120px] dk:pb-14"
    >
      <Eyebrow className="mb-3.5">{LINES_COPY.eyebrow}</Eyebrow>
      <h2
        id="linhas-title"
        className="font-display text-(length:--text-section) leading-[.9] font-normal uppercase"
      >
        {LINES_COPY.title[0]} <br />
        {LINES_COPY.title[1]}
      </h2>
      <ul className="line-nav mt-[34px] grid grid-cols-2 gap-3 dk:grid-cols-4">
        {LINE_ORDER.map((id, i) => {
          const t = LINES[id].theme;
          return (
            <li key={id} className="line-card">
              <Link
                href={`#linha-${id}`}
                style={{
                  color: t.fg,
                  background: `linear-gradient(150deg, ${t.bg} 30%, ${t.bg2} 160%)`,
                }}
                className="flex min-h-28 flex-col justify-between overflow-hidden rounded-line p-[18px] transition-transform duration-350 hover:-translate-y-1"
              >
                <small className="font-mono text-[11px] tracking-[0.12em] uppercase opacity-80">
                  {String(i + 1).padStart(2, "0")}
                </small>
                <b className="font-display text-2xl leading-[.9] font-normal uppercase dk:text-[30px]">
                  {LINES[id].name}
                </b>
                <small className="font-mono text-[11px] tracking-[0.12em] uppercase opacity-80">
                  {LINES_COPY.count(lineCount(id))}
                </small>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
