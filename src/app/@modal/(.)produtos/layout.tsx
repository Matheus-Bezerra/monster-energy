import type { ReactNode } from "react";
import { ProductSheet } from "@/components/ProductSheet";

/**
 * O painel vive no layout para persistir entre produtos (anterior/próximo):
 * só o conteúdo troca, sem reabrir a cortina.
 */
export default function SheetLayout({ children }: { children: ReactNode }) {
  return <ProductSheet>{children}</ProductSheet>;
}
