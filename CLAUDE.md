# Monster Energy Brasil · experiência conceitual

Redesign conceitual independente (portfólio de Matheus Bezerra). Sem vínculo ou aprovação da Monster Energy.
O aviso de conceito fica sempre no rodapé. A faixa fixa do topo foi removida por decisão de Matheus (10/12/2026).

## Fonte de verdade
- docs/plano-refatoracao-monster.md (refatoração imersiva: jornada, decisões, checklist de fatias). Prevalece sobre o HANDOFF.
- design/HANDOFF.md (dados, direitos, pendências; referência ajustável, não especificação: atualizar junto quando uma fatia mudar algo)
- design/index.html (referência do protótipo v1; não copiar a "casca de protótipo")

## Stack
Next.js (App Router) · React · TypeScript estrito · Tailwind v4 (@theme) · GSAP + ScrollTrigger + Flip (@gsap/react) · pnpm.
React Bits só com motivo claro e depois de perguntar.

## Regras
- Conteúdo em src/data/, tipado. Nada de texto, link ou número fixo em componente.
- Não inventar descrições, ingredientes, dados nutricionais, promessas de efeito, atletas, eventos ou notícias.
  Dado não conferido = "a importar da página oficial" + TODO.
- Imagens: só as fotos oficiais das latas, baixadas por scripts/download-images.mjs das páginas oficiais dos produtos
  (1 pedido por vez, sem contornar bloqueio, sem adivinhar URL), com origem em public/img/CREDITS.md. Não alterar as fotos.
  Atletas, eventos, vídeos, música e logo gráfico: placeholders, não baixar sem eu pedir.
  Exceção aprovada (10/12/2026): Original Green em alta gerada por IA (ChatGPT) a partir do packshot oficial, para a hero
  e a lata-guia. Registrada em CREDITS.md como "gerada por IA". Outras imagens por IA só com aprovação explícita.
- Lata = <CanIllustration>. Usa product.image quando existir; senão, SVG provisório sem logo ou rótulo real.
- Permissão de uso das fotos ainda a verificar: manter robots noindex e o aviso de conceito.
- Tema por seção via variáveis CSS (--bg, --bg2, --fg, --accent, --on).
- Animar só transform, opacity e clip-path. Respeitar prefers-reduced-motion.
- Server Components por padrão; "use client" só onde há interação, scroll ou GSAP.
- Sem any. Sem warnings no console. Contraste AA.

## Comandos
pnpm dev · pnpm lint · pnpm tsc --noEmit · pnpm build
Para conferir uma mudança, basta `pnpm tsc --noEmit` e `pnpm lint` (e o dev já rodando). `pnpm build` só quando eu pedir.

## Git
SÓ fazer commit com minha aprovação explícita no chat. Ao terminar uma mudança, mostrar o que mudou, propor a mensagem
de commit e esperar meu "ok". Nada de commit automático.
Conventional Commits (tipo(escopo): descrição em português, imperativo, minúsculas). Branch própria, commits por fase ou menores.
NUNCA git push, nem alterar remotes ou abrir PR: o push é manual. Sem --force nem reescrever histórico.