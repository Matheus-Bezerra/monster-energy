import type { ReactNode } from "react";

/**
 * Âncora de lata de uma cena. Contém a lata estática (fallback sem JS ou com
 * movimento reduzido); com movimento ligado, o CanStage (F5) lê o retângulo
 * deste elemento e conduz uma única lata entre as âncoras.
 * O tamanho vem de `className` (CSS), por cena e por breakpoint.
 * `productId`: lata que ocupa a âncora agora (a do seletor da hero muda em
 * tempo de execução); o CanStage lê `data-can-product` para saber qual imagem conduzir.
 */
export function CanAnchor({
  id,
  productId,
  className = "",
  children,
}: {
  id: string;
  productId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-can-anchor={id} data-can-product={productId} className={className}>
      {children}
    </div>
  );
}
