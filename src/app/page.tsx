import { CanIllustration } from "@/components/CanIllustration";
import { FavoritesShowcase } from "@/components/FavoritesShowcase";
import { Hero } from "@/components/Hero";
import { Manifesto } from "@/components/Manifesto";
import { HERO } from "@/data/copy";
import { LINES } from "@/data/lines";
import { PRODUCTS } from "@/data/products";
import { favorites, getProduct } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";

export default function Home() {
  const heroProduct = getProduct(HERO.productId) ?? PRODUCTS[0]!;
  return (
    <>
      <Hero product={heroProduct} />
      <Manifesto />
      <FavoritesShowcase products={favorites()} />
      {/* Temporário: substituído por Linhas e Catálogo na fase 5. */}
      <section
        id="produtos"
        data-atmo={encodeTheme(LINES.ultra.theme)}
        data-nav="produtos"
        style={themeStyle(LINES.ultra.theme)}
        className="relative min-h-svh bg-bg px-(--gutter) pt-32 text-fg"
      >
        <div className="flex flex-wrap gap-4">
          {PRODUCTS.map((p) => (
            <div key={p.id} className="h-64">
              <CanIllustration product={p} stamp />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
