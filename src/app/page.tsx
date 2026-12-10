import { CanStage } from "@/components/CanStage";
import { EndMarquee } from "@/components/EndMarquee";
import { FavoritesShowcase } from "@/components/FavoritesShowcase";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { LineBand } from "@/components/LineBand";
import { LinesIntro } from "@/components/LinesIntro";
import { Manifesto } from "@/components/Manifesto";
import { ProductGrid } from "@/components/ProductGrid";
import { Xray } from "@/components/Xray";
import { UniverseGrid } from "@/components/UniverseGrid";
import { FAVORITE_IDS } from "@/data/favorites";
import { LINES, LINE_ORDER } from "@/data/lines";
import { PRODUCTS } from "@/data/products";
import { favorites, heroLineup, productsOfLine } from "@/lib/products";

export default function Home() {
  return (
    <>
      <Intro />
      <Hero products={heroLineup()} />
      <Manifesto products={heroLineup()} />
      <Xray products={heroLineup()} />
      <LinesIntro />
      {LINE_ORDER.map((id, i) => (
        <LineBand
          key={id}
          line={LINES[id]}
          index={i}
          total={LINE_ORDER.length}
          products={productsOfLine(id)}
        />
      ))}
      <FavoritesShowcase products={favorites()} />
      <ProductGrid products={PRODUCTS} favoriteIds={FAVORITE_IDS} />
      <UniverseGrid />
      <EndMarquee products={PRODUCTS} />
      <CanStage products={heroLineup()} />
    </>
  );
}
