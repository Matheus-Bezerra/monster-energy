import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductGrid";
import { CATALOG } from "@/data/copy";
import { FAVORITE_IDS } from "@/data/favorites";
import { PRODUCTS } from "@/data/products";

export const metadata: Metadata = {
  title: `${CATALOG.title.join(" ")} · ${CATALOG.eyebrow}`,
  description: CATALOG.lead,
};

/** Catálogo em página própria. Filtro em `?linha=` (lido no cliente). */
export default function ProdutosPage() {
  return (
    <div className="pt-(--notice-h)">
      <ProductGrid products={PRODUCTS} favoriteIds={FAVORITE_IDS} headingLevel={1} />
    </div>
  );
}
