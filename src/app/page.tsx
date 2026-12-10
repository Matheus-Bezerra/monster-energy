import { CanIllustration } from "@/components/CanIllustration";
import { Hero } from "@/components/Hero";
import { HERO } from "@/data/copy";
import { LINES } from "@/data/lines";
import { PRODUCTS } from "@/data/products";
import { getProduct } from "@/lib/products";
import { encodeTheme, themeStyle } from "@/lib/theme";

export default function Home() {
  const heroProduct = getProduct(HERO.productId) ?? PRODUCTS[0]!;
  return (
    <>
      <Hero product={heroProduct} />
      {/* Temporário (fase 3): vitrine para testar a troca de atmosfera. Seções reais nas fases 4 a 6. */}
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
