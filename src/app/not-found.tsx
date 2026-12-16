import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { STATES } from "@/data/copy";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Rota inexistente (inclui produto ou linha que não existe). */
export default function NotFound() {
  const c = STATES.notFound;
  return (
    <section className="grid min-h-svh content-center justify-items-start gap-6 bg-bg px-(--gutter) pt-[calc(var(--top-h)+64px)] pb-[calc(120px+env(safe-area-inset-bottom))] text-fg dk:px-[8vw]">
      <h1 className="max-w-[14ch] font-display text-[clamp(40px,11vw,112px)] leading-[.95] font-normal text-balance uppercase">
        {c.title}
      </h1>
      <p className="max-w-[46ch] text-[17px] leading-[1.55] text-pretty text-fg/80">{c.lead}</p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href={c.cta.href}>{c.cta.label}</ButtonLink>
        <ButtonLink href={c.home.href} variant="ghost">
          {c.home.label}
        </ButtonLink>
      </div>
    </section>
  );
}
