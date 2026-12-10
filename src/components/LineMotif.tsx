import type { Line } from "@/data/types";

/** Motivo gráfico de uma linha (riscos, anéis, manchas, ideograma). Decorativo; usado pelo LineBand e pelo explorador. */
export function LineMotif({ line }: { line: Line }) {
  const { kind, colors = [], glyph } = line.motif;
  const base = "band-deco pointer-events-none absolute -inset-y-[10%] inset-x-0";
  if (kind === "slashes")
    return (
      <div
        aria-hidden="true"
        className={`${base} bg-[repeating-linear-gradient(115deg,transparent_0_60px,color-mix(in_srgb,var(--accent)_10%,transparent)_60px_63px)] [mask-image:linear-gradient(90deg,transparent,#000_60%)]`}
      />
    );
  if (kind === "rings")
    return (
      <div
        aria-hidden="true"
        className={`${base} bg-[repeating-radial-gradient(circle_at_75%_55%,transparent_0_46px,color-mix(in_srgb,var(--fg)_12%,transparent)_46px_47px)]`}
      />
    );
  if (kind === "blobs") {
    const spots = [
      "w-[44vw] h-[44vw] -left-[8%] top-[10%]",
      "w-[36vw] h-[36vw] -right-[6%] top-[40%]",
      "w-[30vw] h-[30vw] left-[40%] bottom-0",
    ];
    return (
      <div aria-hidden="true" className={base}>
        {spots.map((s, i) => (
          <i
            key={s}
            className={`absolute rounded-full opacity-75 blur-[50px] ${s}`}
            style={{ background: colors[i] }}
          />
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={base}>
      <span
        className="absolute top-1/2 -right-[2%] -translate-y-1/2 font-serif text-[52vw] leading-none"
        style={{ color: "color-mix(in srgb, var(--accent) 9%, transparent)" }}
      >
        {glyph}
      </span>
      <svg
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
        className="absolute bottom-[2%] left-0 h-[24%] w-full opacity-22"
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M0 ${40 + i * 30} q75 -26 150 0 t150 0 t150 0 t150 0 t150 0 t150 0 t150 0 t150 0`}
            fill="none"
            stroke={colors[0] ?? "currentColor"}
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
}
