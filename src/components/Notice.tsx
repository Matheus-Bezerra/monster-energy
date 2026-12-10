import { NOTICE } from "@/data/copy";

/** Faixa discreta e sempre visível no topo com o aviso de projeto conceitual. */
export function Notice() {
  return (
    <p
      role="note"
      data-notice
      className="bg-footer px-(--gutter) py-1.5 text-center font-mono text-[10.5px] leading-[1.45] tracking-[0.04em] text-footer-fg/80"
    >
      {NOTICE}
    </p>
  );
}
