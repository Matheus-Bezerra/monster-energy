/** Espaço reservado identificado para foto/vídeo oficial (direitos a verificar). */
export function Placeholder({
  lines,
  className = "",
}: {
  lines: readonly string[];
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={lines.join(", ")}
      className={`ph-pattern grid place-items-center border border-dashed border-fg/30 p-4 text-center font-mono text-[10.5px] leading-normal tracking-[0.12em] text-fg/70 uppercase ${className}`}
    >
      <span>
        {lines.map((l, i) => (
          <span key={l} className="block">
            {l}
            {i < lines.length - 1 && <span className="sr-only">, </span>}
          </span>
        ))}
      </span>
    </div>
  );
}
