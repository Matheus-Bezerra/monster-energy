import type { ReactNode } from "react";

/**
 * Âncora de lata de uma cena. Contém a lata estática (fallback sem JS ou com
 * movimento reduzido); com movimento ligado, o CanStage (F5) lê o retângulo
 * deste elemento e conduz uma única lata entre as âncoras.
 * O tamanho vem de `className` (CSS), por cena e por breakpoint.
 */
export function CanAnchor({
  id,
  className = "",
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-can-anchor={id} className={className}>
      {children}
    </div>
  );
}
