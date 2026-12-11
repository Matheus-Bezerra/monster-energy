import Image from "next/image";
import { HD_IMAGES } from "@/data/hd-images.generated";
import { LINES } from "@/data/lines";
import type { Product } from "@/data/types";

/**
 * Ponto ÚNICO de renderização de lata.
 * - Com `product.image` (foto oficial baixada/importada): next/image.
 * - Sem foto: ilustração provisória em SVG (sem logotipo, garra ou rótulo real),
 *   reproduzindo a função `can()` do protótipo. Gradientes e recortes vêm de
 *   <CanDefs/>, montado uma vez no layout.
 *
 * O contêiner define a altura; a lata ocupa 100% dela com largura automática.
 */

type Props = {
  product: Product;
  /** Mostra a marca "IMG. PROVISÓRIA" dentro da ilustração. */
  stamp?: boolean;
  /** Dentro de botão/link com rótulo próprio: esconde da árvore de acessibilidade. */
  decorative?: boolean;
  /** Só a lata da abertura (LCP). */
  priority?: boolean;
  /** Usa a versão em alta (HD_IMAGES) quando existir; senão, a foto do card. */
  hd?: boolean;
  /** Carrega já (sem lazy): para latas que aparecem por troca e não podem piscar ao entrar. */
  eager?: boolean;
  sizes?: string;
  className?: string;
};

const H = 520;

export function CanIllustration({
  product,
  stamp = false,
  decorative = false,
  priority = false,
  hd = false,
  eager = false,
  sizes = "(min-width: 761px) 20vw, 40vw",
  className = "",
}: Props) {
  const image = (hd && HD_IMAGES[product.id]) || product.image;
  if (image) {
    const { src, width, height, alt, widths } = image;
    const q = widths?.length ? `?w=${widths.join(",")}` : "";
    return (
      <Image
        src={`${src}${q}`}
        width={width}
        height={height}
        alt={decorative ? "" : alt}
        sizes={sizes}
        priority={priority}
        loading={eager && !priority ? "eager" : undefined}
        className={`block h-full w-auto max-w-none object-contain ${className}`}
        draggable={false}
      />
    );
  }
  return <CanSvg product={product} stamp={stamp} decorative={decorative} className={className} />;
}

function CanSvg({
  product: p,
  stamp,
  decorative,
  className,
}: {
  product: Product;
  stamp: boolean;
  decorative: boolean;
  className: string;
}) {
  const top = p.small ? 132 : 22;
  const bt = top + 26;
  const bb = H - 34;
  const name = p.short.toUpperCase();
  const lineName = LINES[p.line].name.toUpperCase();
  const fs = name.length > 13 ? 44 : name.length > 9 ? 50 : 60;
  const avail = bb - bt - 96;
  const fitName = name.length * fs * 0.5 > avail;
  const cy = (bt + bb) / 2 + 12;
  const { body, ink } = p.can;
  const clip = p.small ? "url(#can-clip-small)" : "url(#can-clip)";

  return (
    <svg
      viewBox={`0 0 200 ${H}`}
      className={`block h-full w-auto overflow-visible ${className}`}
      {...(decorative
        ? { "aria-hidden": true, focusable: false }
        : { role: "img", "aria-label": `Ilustração provisória da lata ${p.full}` })}
    >
      <path
        d={`M20 ${bt + 2} C20 ${top + 12} 44 ${top + 4} 54 ${top} L146 ${top} C156 ${top + 4} 180 ${top + 12} 180 ${bt + 2} Z`}
        fill="url(#can-metal)"
      />
      <ellipse cx="100" cy={top} rx="46" ry="6" fill="#d5d9dd" />
      <ellipse cx="100" cy={top} rx="38" ry="3.6" fill="#a3a9af" />
      <rect x="20" y={bt} width="160" height={bb - bt} fill={body} />
      <g clipPath={clip}>
        <Motif product={p} t={bt} b={bb} />
        <text
          x="100"
          y={bt + 32}
          textAnchor="middle"
          fontWeight="800"
          fontSize="11"
          letterSpacing="2.5"
          fill={ink}
          style={{ fontFamily: "var(--font-sans)" }}
          {...(lineName.length > 13 ? { textLength: 128, lengthAdjust: "spacingAndGlyphs" } : {})}
        >
          {lineName}
        </text>
        <text
          transform={`rotate(-90 100 ${cy})`}
          x="100"
          y={cy + fs * 0.36}
          textAnchor="middle"
          fontSize={fs}
          fill={ink}
          style={{ fontFamily: "var(--font-display)" }}
          {...(fitName ? { textLength: avail, lengthAdjust: "spacingAndGlyphs" } : {})}
        >
          {name}
        </text>
        {stamp && (
          <text
            x="100"
            y={bb - 12}
            textAnchor="middle"
            fontSize="7.5"
            letterSpacing="1.4"
            fill={ink}
            opacity=".7"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            IMG. PROVISÓRIA
          </text>
        )}
      </g>
      <rect x="20" y={bt} width="160" height={bb - bt} fill="url(#can-shade)" />
      <path
        d={`M20 ${bb} C20 ${bb + 14} 38 ${bb + 22} 50 ${bb + 26} L150 ${bb + 26} C162 ${bb + 22} 180 ${bb + 14} 180 ${bb} Z`}
        fill="url(#can-metal)"
      />
    </svg>
  );
}

function Motif({ product: p, t, b }: { product: Product; t: number; b: number }) {
  const { ink, ink2 = ink } = p.can;
  const h = b - t;
  const m = t + h / 2;
  switch (p.line) {
    case "energy":
      return (
        <>
          <polygon
            points={`20,${t + h * 0.16} 180,${t + h * 0.34} 180,${t + h * 0.47} 20,${t + h * 0.29}`}
            fill={ink}
            opacity=".16"
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={i % 2 ? 118 : 26}
              y={t + h * 0.64 + i * 13}
              width={26 + i * 8}
              height="3"
              fill={ink}
              opacity=".55"
            />
          ))}
        </>
      );
    case "ultra":
      return (
        <>
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle
              key={i}
              cx="100"
              cy={m}
              r={i * 24}
              fill="none"
              stroke={ink}
              strokeWidth="1.2"
              opacity={(0.7 - i * 0.07).toFixed(2)}
            />
          ))}
        </>
      );
    case "juice":
      return (
        <>
          <circle cx="36" cy={t + h * 0.2} r="48" fill={ink2} opacity=".6" />
          <circle cx="172" cy={t + h * 0.55} r="60" fill={ink} opacity=".38" />
          <circle cx="58" cy={t + h * 0.88} r="42" fill={ink2} opacity=".5" />
        </>
      );
    case "dragon":
      return (
        <>
          <circle
            cx="100"
            cy={t + h * 0.8}
            r="54"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            opacity=".6"
          />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M20 ${t + h * 0.1 + i * 12} q20 -8 40 0 t40 0 t40 0 t40 0`}
              fill="none"
              stroke={ink}
              strokeWidth="1.5"
              opacity=".45"
            />
          ))}
        </>
      );
  }
}

/** Defs compartilhadas pelas ilustrações (montar uma vez, no layout). */
export function CanDefs() {
  const clip = (id: string, top: number) => (
    <clipPath id={id} clipPathUnits="userSpaceOnUse">
      <rect x="20" y={top + 26} width="160" height={H - 34 - (top + 26)} />
    </clipPath>
  );
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="can-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".6" />
          <stop offset=".12" stopColor="#000" stopOpacity=".12" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".04" />
          <stop offset=".78" stopColor="#000" stopOpacity=".1" />
          <stop offset="1" stopColor="#000" stopOpacity=".62" />
        </linearGradient>
        <linearGradient id="can-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#5d6268" />
          <stop offset=".3" stopColor="#eef1f3" />
          <stop offset=".55" stopColor="#9aa0a6" />
          <stop offset=".72" stopColor="#f4f6f7" />
          <stop offset="1" stopColor="#555a60" />
        </linearGradient>
        {clip("can-clip", 22)}
        {clip("can-clip-small", 132)}
      </defs>
    </svg>
  );
}
