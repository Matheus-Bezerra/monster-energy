"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { DETAIL } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { applyTheme, gsap, MQ, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { productFromPath, sheetTitleId } from "@/lib/products";
import { encodeTheme } from "@/lib/theme";
import { Icon, ICONS } from "./Button";
import { detailDir } from "./DetailNav";

/** Último elemento focado fora do painel (o roteador pode mover o foco antes de abrir). */
let lastFocused: HTMLElement | null = null;
if (typeof document !== "undefined") {
  document.addEventListener("focusin", (e) => {
    const t = e.target as HTMLElement;
    if (!t.closest?.("[role=dialog]")) lastFocused = t;
  });
}

/**
 * Painel do detalhe (rota interceptada, montado no layout do slot para
 * persistir entre produtos). Abre por cortina (desktop) ou por baixo (mobile);
 * Esc, fundo ou botão fecham com `router.back()`. Foco preso e devolvido.
 */
export function ProductSheet({ children }: { children: ReactNode }) {
  const router = useRouter();
  const product = productFromPath(usePathname());
  const theme = product?.theme ?? BASE_THEME;
  const productId = product?.id ?? "";
  const root = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const opened = useRef(false);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const el = root.current;
    if (!el || prefersReducedMotion()) {
      router.back();
      return;
    }
    const desktop = window.matchMedia(MQ.desktop).matches;
    const tl = gsap.timeline({ onComplete: () => router.back() });
    tl.to(el.querySelector(".sh-backdrop"), { opacity: 0, duration: 0.35 }, 0);
    tl.to(
      el.querySelector(".sh-panel"),
      desktop
        ? { clipPath: "inset(0 0 0 100%)", duration: 0.55, ease: "expo.inOut" }
        : { yPercent: 100, duration: 0.45, ease: "power3.in" },
      0,
    );
  };

  useFocusTrap(root, true, close);

  // Abre: trava a rolagem e foca o fechar. Oculta (o Next mantém a rota em
  // <Activity>): libera a rolagem, devolve o foco e zera o estado.
  useEffect(() => {
    const el = root.current;
    const active = document.activeElement as HTMLElement | null;
    const opener = active && active !== document.body ? active : lastFocused;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    el?.querySelector<HTMLElement>("[data-close]")?.focus();
    return () => {
      html.style.overflow = "";
      opened.current = false;
      closing.current = false;
      if (el) gsap.set(el.querySelectorAll(".sh-panel, .sh-backdrop"), { clearProps: "all" });
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  // Abertura e troca de produto.
  useGSAP(
    () => {
      const el = root.current;
      if (!el || !productId) return;
      const isFirst = !opened.current;
      opened.current = true;
      applyTheme(el, theme, isFirst ? 0 : 0.7);
      if (!isFirst) {
        const panel = el.querySelector<HTMLElement>(".sh-panel");
        panel?.scrollTo({ top: 0 });
        panel?.querySelector<HTMLElement>(".det-info")?.scrollTo({ top: 0 });
      }
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;
        if (isFirst) {
          gsap
            .timeline()
            .fromTo(".sh-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.3 })
            .fromTo(
              ".sh-panel",
              desktop ? { clipPath: "inset(0 0 0 100%)" } : { yPercent: 100 },
              desktop
                ? { clipPath: "inset(0 0 0 0%)", duration: 0.8, ease: "expo.inOut" }
                : { yPercent: 0, duration: 0.7, ease: "expo.out" },
              0,
            )
            .fromTo(
              ".det-can",
              { yPercent: 30, rotate: 22, opacity: 0 },
              { yPercent: 0, rotate: 0, opacity: 1, duration: 1, ease: "expo.out" },
              0.35,
            )
            .fromTo(
              ".det-info > *",
              { y: 24, opacity: 0 },
              { y: 0, opacity: 1, stagger: 0.04, duration: 0.6, ease: "power3.out" },
              0.4,
            )
            .fromTo(
              ".det-ghost",
              { opacity: 0, xPercent: 8 },
              { opacity: 1, xPercent: 0, duration: 1.2, ease: "expo.out" },
              0.3,
            );
        } else {
          const d = detailDir();
          gsap.fromTo(
            ".det-can",
            { xPercent: 40 * d, rotate: 16 * d, opacity: 0 },
            { xPercent: 0, rotate: 0, opacity: 1, duration: 0.8, ease: "expo.out" },
          );
          gsap.fromTo(
            ".det-info > *",
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.03, duration: 0.45, ease: "power3.out" },
          );
        }
      });
    },
    { scope: root, dependencies: [productId] },
  );

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby={productId ? sheetTitleId(productId) : undefined}
      data-atmo={encodeTheme(theme)}
      className="fixed inset-x-0 top-(--notice-h) bottom-0 z-50"
    >
      <div
        aria-hidden="true"
        onClick={close}
        className="sh-backdrop absolute inset-0 bg-black/55"
      />
      <button
        type="button"
        data-close
        aria-label={DETAIL.close}
        onClick={close}
        className="absolute top-4 right-4 z-5 grid size-[54px] place-items-center rounded-full bg-fg text-bg"
      >
        <Icon d={ICONS.close} />
      </button>
      <div className="sh-panel absolute inset-0 overflow-y-auto bg-bg text-fg dk:overflow-hidden">
        {children}
      </div>
    </div>
  );
}
