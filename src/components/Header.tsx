"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NAV, NEW_TAB } from "@/data/copy";
import { EXTERNAL, OFFICIAL } from "@/data/links";
import { useAtmosphere } from "./AtmosphereProvider";
import { BrandMark } from "./BrandMark";
import { ButtonLink } from "./Button";

/**
 * Cabeçalho: marca, navegação (desktop), botão de ação e barra de progresso.
 * Herda as variáveis do universo ativo pelo AtmosphereProvider.
 */
export function Header() {
  const active = useAtmosphere();
  const [solid, setSolid] = useState(false);
  const progRef = useRef<HTMLDivElement>(null);

  // A faixa de aviso pode quebrar em mais linhas: mede a altura real e
  // atualiza --notice-h (usada pelo menu, painel e espaçamentos).
  useEffect(() => {
    const notice = document.querySelector<HTMLElement>("[data-notice]");
    if (!notice) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() =>
      root.style.setProperty("--notice-h", `${Math.ceil(notice.offsetHeight)}px`),
    );
    ro.observe(notice);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--notice-h");
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setSolid(y > 40);
        if (progRef.current)
          progRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header
      data-chrome="header"
      className={`relative flex items-center gap-7 px-(--gutter) py-3.5 text-fg transition-[background-color,backdrop-filter] duration-400 dk:py-4 ${
        solid ? "bg-bg/72 backdrop-blur-[14px]" : ""
      }`}
    >
      <div
        ref={progRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-accent"
      />
      <Link href="/#inicio" aria-label="Início" className="min-h-11 content-center">
        <BrandMark />
      </Link>
      <nav aria-label={NAV.label} className="ml-auto hidden gap-1 dk:flex">
        {NAV.items.map((item) => {
          const current = active?.nav === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={current ? "location" : undefined}
              className="group relative px-3.5 py-2.5 text-[13px] font-semibold tracking-[0.06em] uppercase"
            >
              {item.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-3.5 bottom-1 h-0.5 bg-accent transition-transform duration-350 ${
                  current
                    ? "origin-left scale-x-100"
                    : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100"
                }`}
              />
            </Link>
          );
        })}
        <a
          href={OFFICIAL.home}
          {...EXTERNAL}
          className="group relative px-3.5 py-2.5 text-[13px] font-semibold tracking-[0.06em] uppercase"
        >
          {NAV.official}
          <span className="sr-only">{NEW_TAB}</span>
          <span
            aria-hidden="true"
            className="absolute inset-x-3.5 bottom-1 h-0.5 origin-right scale-x-0 bg-accent transition-transform duration-350 group-hover:origin-left group-hover:scale-x-100"
          />
        </a>
      </nav>
      <div className="hidden dk:block">
        <ButtonLink href={NAV.ctaHref} size="sm">
          {NAV.cta}
        </ButtonLink>
      </div>
    </header>
  );
}
