import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/ProductDetail";
import { DETAIL } from "@/data/copy";
import { LINES } from "@/data/lines";
import { allProductParams, productFromParams } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";

type Params = Promise<{ linha: string; slug: string }>;

export function generateStaticParams() {
  return allProductParams();
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { linha, slug } = await params;
  const p = productFromParams(linha, slug);
  if (!p) return {};
  return {
    title: `${p.short} · ${LINES[p.line].name}`,
    description: p.description ?? DETAIL.officialName(p.full),
  };
}

/** Página própria do produto (link direto, recarga, compartilhamento). */
export default function ProductPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-bg" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: Params }) {
  const { linha, slug } = await params;
  const p = productFromParams(linha, slug);
  if (!p) notFound();
  return (
    <section
      id="produto"
      data-atmo={encodeTheme(p.theme)}
      data-nav="produtos"
      style={themeStyle(p.theme)}
      className="min-h-svh bg-bg pt-[calc(var(--notice-h)+64px)] text-fg dk:h-svh dk:min-h-[640px] dk:pt-(--notice-h)"
    >
      <ProductDetail product={p} inModal={false} titleId="produto-title" />
    </section>
  );
}
