import { CanStage } from "@/components/CanStage";
import { CanWall } from "@/components/CanWall";
import { EndMarquee } from "@/components/EndMarquee";
import { FavoritesShowcase } from "@/components/FavoritesShowcase";
import { Hero } from "@/components/Hero";
import { LinesExplorer } from "@/components/LinesExplorer";
import { Manifesto } from "@/components/Manifesto";
import { Xray } from "@/components/Xray";
import { UniverseCompact } from "@/components/UniverseCompact";
import { SceneSeam } from "@/components/SceneSeam";
import { LINE_MARQUEE, LINE_ORDER } from "@/data/lines";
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
      <SceneSeam kind="band" terms={LINE_MARQUEE} />
      <FavoritesShowcase products={favorites()} />
      <SceneSeam kind="tear" />
      <CanWall products={PRODUCTS} byLine={byLine} />
      <UniverseCompact />
      <EndMarquee products={PRODUCTS} />
      <CanStage products={heroLineup()} />
    </>
  );
}
