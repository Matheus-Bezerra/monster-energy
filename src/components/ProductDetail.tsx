import type { ReactNode } from "react";
import { DETAIL, NEW_TAB } from "@/data/copy";
import { EXTERNAL } from "@/data/links";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";
import {
  isFavorite,
  neighbor,
  productHref,
  productOfficialUrl,
  productsOfLine,
} from "@/lib/products";
import { buttonClass, Icon, ICONS } from "./Button";
import { CanIllustration } from "./CanIllustration";
import { DetailStepLink, DetailSwipe } from "./DetailNav";
import { Tag } from "./Tag";

const round =
  "grid size-14 shrink-0 place-items-center rounded-full border border-fg/30 transition-colors duration-300 hover:bg-fg hover:text-bg";

/**
 * Conteúdo do detalhe de um produto, igual na página própria e no painel.
 * Dados só onde conferidos na página oficial; o resto fica como pendente.
 */
export function ProductDetail({
  product: p,
  inModal,
  titleId,
}: {
  product: Product;
  inModal: boolean;
  titleId: string;
}) {
  const line = LINES[p.line];
  const prev = neighbor(p.id, -1);
  const next = neighbor(p.id, 1);
  const facts = p.facts ?? DETAIL.defaultFacts.map((label) => ({ label, value: null }));
  const Title = inModal ? "h2" : "h1";

  return (
    <div className="relative grid min-h-full grid-cols-1 bg-bg text-fg dk:h-full dk:grid-cols-[1.1fr_1fr]">
      <DetailSwipe
        prevHref={productHref(prev)}
        nextHref={productHref(next)}
        inModal={inModal}
        className="relative grid h-[50svh] touch-pan-y place-items-center overflow-clip bg-[radial-gradient(circle_at_50%_55%,var(--bg2),var(--bg)_72%)] dk:h-auto"
      >
        <div
          aria-hidden="true"
          className="det-ghost text-ghost pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-[30vw] leading-(--leading-tight-display) whitespace-nowrap uppercase dk:text-[16vw]"
        >
          {p.short}
        </div>
        <div className="det-can relative h-[76%] -rotate-4">
          <CanIllustration
            product={p}
            priority
            decorative
            sizes="(min-width: 761px) 30vh, 22vh"
            className="drop-shadow-[0_40px_50px_rgba(0,0,0,.5)]"
          />
        </div>
        {!p.image && (
          <span className="absolute bottom-[18px] left-[18px] rounded-pill border border-dashed border-fg/40 px-2.5 py-[7px] font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-80">
            {DETAIL.provisional}
          </span>
        )}
      </DetailSwipe>

      <div className="det-info relative grid content-start gap-[18px] px-5 pt-6 pb-0 dk:overflow-y-auto dk:px-(--gutter) dk:pt-[92px] dk:pb-10">
        <Tag swatch={p.theme.accent}>
          {line.name}
          {isFavorite(p) ? DETAIL.favoriteSuffix : ""}
        </Tag>
        <Title
          id={titleId}
          className="font-display text-[clamp(48px,5.4vw,92px)] leading-[.86] font-normal uppercase"
        >
          {p.short}
        </Title>
        <p className="font-mono text-[11px] leading-normal tracking-[0.08em] opacity-75">
          {DETAIL.officialName(p.full)}
          {p.warning ? ` — ${p.warning}` : ""}
        </p>
        <p
          className={`max-w-[46ch] text-[17px] leading-[1.55] ${p.description ? "" : "italic opacity-75"}`}
        >
          {p.description ?? DETAIL.descriptionPending}
        </p>
        <dl className="grid grid-cols-2 gap-2.5">
          {facts.map((f) => (
            <div key={f.label} className="rounded-panel bg-fg/7 px-4 py-3.5">
              <dt className="font-mono text-[10.5px] tracking-[0.12em] uppercase opacity-75">
                {f.label}
              </dt>
              {f.value ? (
                <dd className="mt-1.5 font-display text-[30px] leading-[1.1]">{f.value}</dd>
              ) : (
                <dd className="mt-2.5 font-mono text-[12px] leading-[1.4] opacity-70">
                  {DETAIL.factPending}
                </dd>
              )}
            </div>
          ))}
        </dl>
        <p className="font-mono text-[10.5px] leading-[1.6] tracking-[0.04em] opacity-70">
          {p.factsNote ?? DETAIL.factsNotePending}
        </p>
        <Block title={DETAIL.ingredientsTitle}>{p.ingredients ?? DETAIL.ingredientsPending}</Block>
        <Block title={DETAIL.warningsTitle}>{DETAIL.warningsPending}</Block>
        <div>
          <h3 className="mb-1.5 font-mono text-[11px] tracking-label text-accent uppercase">
            {DETAIL.moreTitle(line.name)}
          </h3>
          <ul className="no-scrollbar flex gap-2 overflow-x-auto pb-1.5">
            {productsOfLine(p.line).map((x) => (
              <li key={x.id} className="shrink-0">
                <DetailStepLink
                  href={productHref(x)}
                  step={1}
                  inModal={inModal}
                  aria-label={x.full}
                  aria-current={x.id === p.id ? "page" : undefined}
                  className="flex h-[110px] w-[72px] justify-center rounded-panel bg-fg/7 py-2 aria-[current=page]:outline-[1.5px] aria-[current=page]:outline-accent aria-[current=page]:outline-solid"
                >
                  <CanIllustration product={x} decorative sizes="40px" />
                </DetailStepLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="sticky bottom-0 -mx-5 flex items-center gap-2.5 bg-linear-to-b from-transparent to-bg to-30% px-5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] dk:static dk:mx-0 dk:bg-none dk:p-0">
          <DetailStepLink
            href={productHref(prev)}
            step={-1}
            inModal={inModal}
            aria-label={`${DETAIL.prev}: ${prev.short}`}
            className={round}
          >
            <Icon d={ICONS.prev} />
          </DetailStepLink>
          <a
            href={productOfficialUrl(p)}
            {...EXTERNAL}
            className={buttonClass("primary", "md", "flex-1 dk:flex-none")}
          >
            {DETAIL.official}
            <span className="sr-only">{NEW_TAB}</span>
          </a>
          <DetailStepLink
            href={productHref(next)}
            step={1}
            inModal={inModal}
            aria-label={`${DETAIL.next}: ${next.short}`}
            className={round}
          >
            <Icon d={ICONS.next} />
          </DetailStepLink>
        </div>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-1.5 font-mono text-[11px] tracking-label text-accent uppercase">{title}</h3>
      <p className="text-[14.5px] leading-normal opacity-85">{children}</p>
    </div>
  );
}
