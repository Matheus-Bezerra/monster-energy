import { HERO } from "@/data/copy";
import { BASE_THEME } from "@/data/lines";
import { encodeTheme, themeStyle } from "@/lib/theme";

// Fase 1: casca. As seções entram nas fases 3 a 6.
export default function Home() {
  return (
    <section
      id="inicio"
      data-atmo={encodeTheme(BASE_THEME)}
      data-nav="inicio"
      style={themeStyle(BASE_THEME)}
      className="relative grid min-h-svh place-items-center bg-bg text-fg"
    >
      <div className="grain" />
      <h1 className="text-center font-display text-(length:--text-hero) leading-(--leading-tight-display) uppercase dk:text-(length:--text-hero-dk)">
        {HERO.titleLabel}
      </h1>
    </section>
  );
}
