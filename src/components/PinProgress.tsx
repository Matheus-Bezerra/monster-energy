/**
 * Barra de progresso de uma cena fixada (decorativa). A cena anima `.pin-progress-bar`
 * (scaleX 0→1) com a rolagem, para o leitor saber onde está dentro do pin.
 * Sem movimento (reduzido ou sem JS) fica escondida: não há pin.
 */
export function PinProgress() {
  return (
    <div
      aria-hidden="true"
      className="pin-progress pointer-events-none absolute inset-x-(--gutter) bottom-[calc(92px+env(safe-area-inset-bottom))] z-2 hidden h-[3px] rounded-full bg-fg/15 dk:bottom-6"
    >
      <div className="pin-progress-bar h-full origin-left rounded-full bg-accent" />
    </div>
  );
}
