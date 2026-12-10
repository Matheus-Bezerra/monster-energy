"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { NAV } from "@/data/copy";
import { LINES, LINE_ORDER } from "@/data/lines";
import { EXTERNAL, OFFICIAL } from "@/data/links";
import { useFocusTrap } from "@/hooks/useFocusTrap";

type MenuState = { open: boolean; setOpen: (v: boolean) => void; toggleId: string };
const MenuContext = createContext<MenuState | null>(null);

export function useMenu(): MenuState {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu fora do MenuProvider");
  return ctx;
}

export function MenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ open, setOpen, toggleId: "menu-toggle" }), [open]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

const big = "block py-1 font-display text-[15vw] leading-none uppercase";

/** Menu em tela cheia do mobile (dialog com foco preso, Esc e retorno do foco). */
export function MobileMenu() {
  const { open, setOpen, toggleId } = useMenu();
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(
    (returnFocus = true) => {
      setOpen(false);
      if (returnFocus) document.getElementById(toggleId)?.focus();
    },
    [setOpen, toggleId],
  );

  useFocusTrap(ref, open, () => close(true));

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => ref.current?.querySelector<HTMLElement>("a")?.focus(), 60);
    return () => {
      document.documentElement.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open]);

  const onNavigate = () => close(false);

  return (
    <div
      ref={ref}
      id="menu"
      role="dialog"
      aria-modal="true"
      aria-label={NAV.menu.label}
      inert={!open}
      className={`fixed inset-x-0 top-(--notice-h) bottom-0 z-45 flex flex-col justify-end bg-bg px-[22px] pt-[90px] pb-[calc(22px+env(safe-area-inset-bottom))] text-fg transition-[clip-path,visibility] duration-550 ease-curtain dk:hidden ${
        open
          ? "visible [clip-path:inset(0)]"
          : "invisible [transition-delay:0s,550ms] [clip-path:inset(100%_0_0_0)]"
      }`}
    >
      <nav aria-label={NAV.menu.label}>
        {NAV.menu.items.map((item) => (
          <div key={item.href}>
            <Link className={big} href={item.href} onClick={onNavigate}>
              {item.label}
            </Link>
            {"lines" in item && item.lines && (
              <div className="mt-3.5 mb-5 flex flex-wrap gap-2">
                {LINE_ORDER.map((id) => (
                  <Link
                    key={id}
                    href={`/#linha-${id}`}
                    onClick={onNavigate}
                    className="inline-flex min-h-11 items-center rounded-pill border border-fg/30 px-[15px] text-[13px] font-semibold"
                  >
                    {LINES[id].name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        <a className={big} href={OFFICIAL.home} {...EXTERNAL} onClick={onNavigate}>
          {NAV.official}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      </nav>
      <button
        type="button"
        onClick={() => close(true)}
        className="mt-2.5 h-14 rounded-pill border-[1.5px] border-fg/30 text-[13px] font-extrabold tracking-button uppercase"
      >
        {NAV.menu.close}
      </button>
    </div>
  );
}
