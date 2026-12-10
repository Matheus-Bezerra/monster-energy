"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type ComponentProps, type PointerEvent, type ReactNode } from "react";

/** Direção da última troca (para a animação no painel). */
let lastDir: 1 | -1 = 1;
export const detailDir = (): 1 | -1 => lastDir;

/**
 * Link entre produtos no detalhe. No painel (`inModal`) troca a URL sem
 * empilhar histórico, para que "voltar" feche o painel. Na página própria
 * usa navegação completa, para não abrir o painel por cima da página.
 */
export function DetailStepLink({
  href,
  step,
  inModal,
  children,
  ...rest
}: {
  href: string;
  step: 1 | -1;
  inModal: boolean;
  children: ReactNode;
} & Omit<ComponentProps<"a">, "href">) {
  if (!inModal)
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  return (
    <Link
      href={href}
      replace
      scroll={false}
      onClick={() => {
        lastDir = step;
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}

/** Área da lata: arrastar para os lados troca de produto. */
export function DetailSwipe({
  prevHref,
  nextHref,
  inModal,
  className,
  children,
}: {
  prevHref: string;
  nextHref: string;
  inModal: boolean;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const start = useRef<{ x: number; y: number } | null>(null);
  const go = (href: string, dir: 1 | -1) => {
    lastDir = dir;
    if (inModal) router.replace(href, { scroll: false });
    else window.location.assign(href);
  };
  const onDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y))
      go(dx < 0 ? nextHref : prevHref, dx < 0 ? 1 : -1);
  };
  return (
    <div onPointerDown={onDown} onPointerUp={onUp} className={className}>
      {children}
    </div>
  );
}
