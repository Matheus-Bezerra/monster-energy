"use client";

import { useEffect, useState } from "react";
import { decodeTheme } from "@/lib/theme";
import type { Theme } from "@/data/types";

export type ActiveSection = {
  id: string;
  /** Item de navegação correspondente (data-nav). */
  nav: string | null;
  theme: Theme;
};

const SELECTOR = "[data-atmo]";

function read(el: Element): ActiveSection | null {
  const theme = decodeTheme(el.getAttribute("data-atmo"));
  if (!theme) return null;
  return { id: el.id, nav: el.getAttribute("data-nav"), theme };
}

const same = (a: ActiveSection | null, b: ActiveSection | null) =>
  a?.id === b?.id && a?.nav === b?.nav && JSON.stringify(a?.theme) === JSON.stringify(b?.theme);

/**
 * Seção ativa = a que cruza a faixa do topo da janela (rootMargin -94% embaixo),
 * como no protótipo. Observa elementos com `data-atmo` e reage quando o tema
 * de uma seção muda (ex.: troca de lata nos Favoritos, filtro do catálogo).
 */
export function useActiveSection(): ActiveSection | null {
  const [active, setActive] = useState<ActiveSection | null>(null);

  useEffect(() => {
    const visible = new Set<Element>();
    const pick = () => {
      let best: Element | null = null;
      let bestTop = -Infinity;
      const band = window.innerHeight * 0.06;
      visible.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (top <= band && top > bestTop) {
          bestTop = top;
          best = el;
        }
      });
      const next = best ? read(best) : null;
      if (next) setActive((prev) => (same(prev, next) ? prev : next));
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        }
        pick();
      },
      { rootMargin: "0px 0px -94% 0px" },
    );

    const observed = new Set<Element>();
    const scan = () => {
      const now = new Set(document.querySelectorAll(SELECTOR));
      now.forEach((el) => {
        if (!observed.has(el)) {
          io.observe(el);
          observed.add(el);
        }
      });
      observed.forEach((el) => {
        if (!now.has(el)) {
          io.unobserve(el);
          observed.delete(el);
          visible.delete(el);
        }
      });
    };

    scan();
    const mo = new MutationObserver((records) => {
      let structural = false;
      for (const r of records) if (r.type === "childList") structural = true;
      if (structural) scan();
      pick();
    });
    mo.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-atmo"],
    });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return active;
}
