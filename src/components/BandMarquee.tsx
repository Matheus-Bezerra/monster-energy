/**
 * Faixa inclinada com termos em laço (marquee). Decorativa (`aria-hidden`): os mesmos termos
 * existem como texto na cena. Duas cópias da lista, a animação anda metade (`animate-marquee`).
 * Sem movimento (`motion-reduce`) fica parada. Cores vêm do tema do contexto (`--accent`/`--on`).
 */
export function BandMarquee({
  terms,
  className = "",
  reverse = false,
}: {
  terms: readonly string[];
  /** Classes extras na faixa (ex.: gancho para o GSAP). */
  className?: string;
  reverse?: boolean;
}) {
  return (
    <div className={`scale-x-[1.06] bg-accent py-3 text-on ${className}`}>
      <div
        className={`flex w-max motion-reduce:animate-none ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {terms.map((term) => (
              <li
                key={term}
                className="flex items-center font-display text-[clamp(30px,4.6vw,60px)] leading-none whitespace-nowrap uppercase"
              >
                <span className="px-6 dk:px-9">{term}</span>
                <span className="text-[.6em]">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
