import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/ProductDetail";
import { allProductParams, productFromParams, sheetTitleId } from "@/lib/products";

type Params = Promise<{ linha: string; slug: string }>;

export function generateStaticParams() {
  return allProductParams();
}

/** Detalhe em painel quando a navegação vem de dentro do site. */
export default function ProductModal({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <ModalContent params={params} />
    </Suspense>
  );
}

async function ModalContent({ params }: { params: Params }) {
  const { linha, slug } = await params;
  const p = productFromParams(linha, slug);
  if (!p) notFound();
  return <ProductDetail product={p} inModal titleId={sheetTitleId(p.id)} />;
}
