import { CanStage } from "@/components/CanStage";
import { EndMarquee } from "@/components/EndMarquee";
import { FavoritesShowcase } from "@/components/FavoritesShowcase";
import { Hero } from "@/components/Hero";
import { LinesExplorer } from "@/components/LinesExplorer";
import { LineBand } from "@/components/LineBand";
import { LinesIntro } from "@/components/LinesIntro";
import { Manifesto } from "@/components/Manifesto";
import { ProductGrid } from "@/components/ProductGrid";
import { Xray } from "@/components/Xray";
import { UniverseGrid } from "@/components/UniverseGrid";
import { FAVORITE_IDS } from "@/data/favorites";
import { LINES, LINE_ORDER } from "@/data/lines";
import { PRODUCTS } from "@/data/products";
import type { LineId, Product } from "@/data/types";
import { favorites, heroLineup, productsOfLine } from "@/lib/products";

const byLine = Object.fromEntries(LINE_ORDER.map((id) => [id, productsOfLine(id)])) as Record<LineId, Product[]>;

export default function Home() {
  return (
    <>
      <Hero products={heroLineup()} />
      <Manifesto products={heroLineup()} />
      <Xray products={heroLineup()} />
      {/* #linhas: desktop = explorador fixado (F7); celular = LinesIntro + LineBand até a F8. */}
      <div id="linhas">
        <LinesExplorer
          className="hidden dk:block"
          products={heroLineup()}
          byLine={byLine}
        />
        <div className="dk:hidden">
          <LinesIntro />
          {LINE_ORDER.map((id, i) => (
            <LineBand
              key={id}
              line={LINES[id]}
              index={i}
              total={LINE_ORDER.length}
              products={byLine[id]}
            />
          ))}
        </div>
      </div>
      <FavoritesShowcase products={favorites()} />
      <ProductGrid products={PRODUCTS} favoriteIds={FAVORITE_IDS} />
      <UniverseGrid />
      <EndMarquee products={PRODUCTS} />
      <CanStage products={heroLineup()} />
    </>
  );
}
