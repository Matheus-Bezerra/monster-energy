import type { ReactNode } from "react";

/** Sobretítulo mono no acento. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`font-mono text-[12px] leading-[1.3] tracking-eyebrow text-accent uppercase ${className}`}
    >
      {children}
    </p>
  );
}
