import { CanIllustration } from "@/components/CanIllustration";
import { HERO } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { PRODUCTS } from "@/data/products";
import { encodeTheme, themeStyle } from "@/lib/theme";

// Fase 2: vitrine temporária das latas. As seções entram nas fases 3 a 6.
export default function Home() {
  return (
    <section
      id="inicio"
      data-atmo={encodeTheme(BASE_THEME)}
      data-nav="inicio"
      style={themeStyle(BASE_THEME)}
      className="relative min-h-svh bg-bg px-(--gutter) pt-24 text-fg"
    >
      <h1 className="font-display text-(length:--text-fav) uppercase">{HERO.titleLabel}</h1>
      <div className="mt-8 flex flex-wrap gap-4">
        {PRODUCTS.map((p) => (
          <div key={p.id} className="h-64">
            <CanIllustration product={p} stamp />
          </div>
        ))}
      </div>
    </section>
  );
}
