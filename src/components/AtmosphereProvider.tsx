"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { BASE_THEME } from "@/data/lines";
import { useActiveSection, type ActiveSection } from "@/hooks/useActiveSection";
import { applyTheme } from "@/lib/gsap";
import { themeStyle } from "@/lib/theme";

const AtmosphereContext = createContext<ActiveSection | null>(null);

/** Seção ativa (id, item de navegação e tema) para cabeçalho, dock e cursor. */
export function useAtmosphere(): ActiveSection | null {
  return useContext(AtmosphereContext);
}

/**
 * Envolve a "moldura" fixa (cabeçalho, dock, menu, progresso, cursor) e
 * interpola nela as cinco variáveis do universo em que o visitante está.
 * `display: contents` mantém o layout; as variáveis CSS herdam normalmente.
 */
export function AtmosphereProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useActiveSection();
  const first = useRef(true);

  useEffect(() => {
    if (!active) return;
    applyTheme(ref.current, active.theme, first.current ? 0 : 0.6);
    first.current = false;
  }, [active]);

  return (
    <AtmosphereContext.Provider value={active}>
      <div ref={ref} className="contents" style={themeStyle(BASE_THEME)}>
        {children}
      </div>
    </AtmosphereContext.Provider>
  );
}
