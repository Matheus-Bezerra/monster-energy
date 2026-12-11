import { CanStage } from "@/components/CanStage";
import { DragonTeaMoment } from "@/components/DragonTeaMoment";
import { EndMarquee } from "@/components/EndMarquee";
import { FavoritesShowcase } from "@/components/FavoritesShowcase";
import { Hero } from "@/components/Hero";
import { LinesExplorer } from "@/components/LinesExplorer";
import { Manifesto } from "@/components/Manifesto";
import { ProductGrid } from "@/components/ProductGrid";
import { Xray } from "@/components/Xray";
import { UniverseGrid } from "@/components/UniverseGrid";
import { FAVORITE_IDS } from "@/data/favorites";
import { LINE_ORDER } from "@/data/lines";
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
      {/* #linhas: explorador de linhas (F7 desktop com pin; F8 celular com abas e swipe). */}
      <div id="linhas">
        <LinesExplorer products={heroLineup()} byLine={byLine} />
      </div>
      <DragonTeaMoment products={byLine.dragon} />
      <FavoritesShowcase products={favorites()} />
      <ProductGrid products={PRODUCTS} favoriteIds={FAVORITE_IDS} />
      <UniverseGrid />
      <EndMarquee products={PRODUCTS} />
      <CanStage products={heroLineup()} />
    </>
  );
}
