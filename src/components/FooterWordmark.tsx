"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/** Nome gigante em contorno no rodapé, com leve deslocamento ao rolar. */
export function FooterWordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          ref.current,
          { xPercent: 8 },
          {
            xPercent: -4,
            ease: "none",
            scrollTrigger: {
              trigger: ref.current?.parentElement,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none mb-10 font-display text-[21vw] leading-(--leading-tight-display) whitespace-nowrap text-transparent uppercase [-webkit-text-stroke:1.5px_var(--color-footer-stroke)]"
    >
      {text}
    </div>
  );
}
