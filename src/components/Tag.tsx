import type { CSSProperties, ReactNode } from "react";

/** Rótulo mono com bolinha de cor (linha do produto). */
export function Tag({
  swatch,
  children,
  className = "",
}: {
  swatch?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-[11px] leading-none tracking-label uppercase opacity-80 ${className}`}
    >
      <i
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full bg-(--sw,var(--accent))"
        style={swatch ? ({ "--sw": swatch } as CSSProperties) : undefined}
      />
      {children}
    </span>
  );
}
