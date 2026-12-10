"use client";

import Link from "next/link";
import { NAV } from "@/data/copy";
import { Icon, ICONS } from "./Button";
import { useMenu } from "./MobileMenu";

/** Dock flutuante no alcance do polegar (≤ 760 px): menu · Explorar latas · Favoritos. */
export function MobileDock() {
  const { open, setOpen, toggleId } = useMenu();
  return (
    <nav
      aria-label={NAV.dock.label}
      className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-42 flex gap-2 rounded-pill border border-fg/14 bg-bg/78 p-2 text-fg backdrop-blur-[16px] dk:hidden"
    >
      <button
        id={toggleId}
        type="button"
        aria-label={open ? NAV.menu.close : NAV.dock.openMenu}
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
        className="grid h-[52px] min-w-[52px] place-items-center rounded-pill"
      >
        <Icon d={open ? ICONS.close : ICONS.menu} />
      </button>
      <Link
        href={NAV.ctaHref}
        onClick={() => setOpen(false)}
        className="grid h-[52px] flex-1 place-items-center rounded-pill bg-accent text-[12.5px] font-extrabold tracking-button text-on uppercase"
      >
        {NAV.cta}
      </Link>
      <Link
        href="/#favoritos"
        aria-label={NAV.dock.favorites}
        onClick={() => setOpen(false)}
        className="grid h-[52px] min-w-[52px] place-items-center rounded-pill"
      >
        <Icon d={ICONS.star} />
      </Link>
    </nav>
  );
}
