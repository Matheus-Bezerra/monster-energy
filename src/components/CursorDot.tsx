"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * Ponto no acento que segue o mouse e vira círculo "VER" sobre latas
 * (elementos com [data-cursor]). Só com mouse e movimento ligado.
 */
export function CursorDot({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${MQ.motion} and (hover: hover) and (pointer: fine)`, () => {
      const qx = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
      const qy = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        qx(e.clientX);
        qy(e.clientY);
        el.style.opacity = "1";
        const target = e.target instanceof Element ? e.target : null;
        el.dataset.big = target?.closest("[data-cursor]") ? "true" : "false";
      };
      const leave = () => {
        el.style.opacity = "0";
      };
      const reset = () => {
        el.dataset.big = "false";
      };
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", reset, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("scroll", reset);
        document.documentElement.removeEventListener("pointerleave", leave);
        el.style.opacity = "0";
      };
    });
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-big="false"
      className="pointer-events-none fixed top-0 left-0 z-90 -mt-1.5 -ml-1.5 grid size-3 place-items-center rounded-full bg-accent text-[0px] font-extrabold tracking-[0.1em] text-on opacity-0 transition-[width,height,margin,font-size] duration-300 data-[big=true]:-mt-[39px] data-[big=true]:-ml-[39px] data-[big=true]:size-[78px] data-[big=true]:text-[11px] motion-reduce:hidden"
    >
      {label}
    </div>
  );
}
