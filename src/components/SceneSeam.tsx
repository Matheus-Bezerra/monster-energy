import { BASE_THEME } from "@/data/lines";
import { TEAR } from "@/data/story";
import { themeStyle } from "@/lib/theme";
import { BandMarquee } from "./BandMarquee";

/**
 * Separadores entre cenas (F14, P8). Os dois ocupam altura 0 (não mexem no layout, nos pins
 * nem nas medições do CanStage) e se sobrepõem à emenda. Decorativos (`aria-hidden`).
 *
 * - `band`: faixa inclinada em marquee cruzando a emenda (esconde a troca de tema).
 * - `tear`: borda rasgada em `clip-path`, na cor do fundo da cena seguinte, cobrindo a base da anterior.
 */
export function SceneSeam({
  kind,
  terms = [],
  reverse = false,
}: {
  kind: "band" | "tear";
  terms?: readonly string[];
  reverse?: boolean;
}) {
  if (kind === "tear") {
    return (
      <div aria-hidden="true" className="relative z-10 h-0" style={themeStyle(BASE_THEME)}>
        <div
          className="absolute inset-x-0 bottom-0 h-8 bg-bg dk:h-10"
          style={{ clipPath: `polygon(${TEAR.polygon})` }}
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 h-0"
      style={themeStyle(BASE_THEME)}
    >
      <div className="absolute inset-x-0 top-0 -translate-y-1/2 overflow-clip py-6">
        <BandMarquee terms={terms} reverse={reverse} className="rotate-2" />
      </div>
    </div>
  );
}
