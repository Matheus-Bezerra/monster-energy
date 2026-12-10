import Link from "next/link";
import { BRAND, FOOTER, NOTICE } from "@/data/copy";
import { LINES, LINE_ORDER } from "@/data/lines";
import { EXTERNAL, OFFICIAL } from "@/data/links";
import { FooterWordmark } from "./FooterWordmark";

const heading = "mb-3.5 font-mono text-[11px] tracking-label text-signal uppercase";
const item =
  "inline-flex min-h-11 items-center text-[15px] text-footer-fg/85 transition-colors hover:text-signal hover:opacity-100";

/** Rodapé · navegação, linhas, links oficiais, aviso de conceito e crédito. */
export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-footer-line bg-footer px-(--gutter) pt-14 pb-[calc(110px+env(safe-area-inset-bottom))] text-footer-fg dk:pt-[70px] dk:pb-[30px]">
      <FooterWordmark text={BRAND.wordmark} />
      <div className="grid grid-cols-2 gap-[30px] dk:grid-cols-[1fr_1fr_1fr_1.4fr]">
        <nav aria-labelledby="foot-explore">
          <h2 id="foot-explore" className={heading}>
            {FOOTER.explore.title}
          </h2>
          <ul className="grid gap-0.5">
            {FOOTER.explore.items.map((l) => (
              <li key={l.href}>
                <Link className={item} href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="foot-lines">
          <h2 id="foot-lines" className={heading}>
            {FOOTER.lines}
          </h2>
          <ul className="grid gap-0.5">
            {LINE_ORDER.map((id) => (
              <li key={id}>
                <Link className={item} href={`/produtos?linha=${id}`}>
                  {LINES[id].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="foot-official">
          <h2 id="foot-official" className={heading}>
            {FOOTER.official.title}
          </h2>
          <ul className="grid gap-0.5">
            {FOOTER.official.items.map((l) => (
              <li key={l.label}>
                <a className={item} href={OFFICIAL[l.key]} {...EXTERNAL}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div
          role="note"
          className="col-span-full rounded-panel border border-footer-stroke p-[18px] text-sm leading-[1.55] dk:col-span-1"
        >
          <strong className="mb-2 block font-mono text-[11px] font-medium tracking-[0.12em] text-signal uppercase">
            {FOOTER.noticeTitle}
          </strong>
          {NOTICE}
        </div>
      </div>
      <div className="mt-11 flex flex-wrap justify-between gap-4 border-t border-footer-line pt-5 font-mono text-[11px] tracking-[0.06em] text-footer-fg/70">
        <span>{FOOTER.credit}</span>
        <span>{FOOTER.rights}</span>
      </div>
    </footer>
  );
}
