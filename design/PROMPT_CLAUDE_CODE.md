# Prompt para o Claude Code · Monster Energy Brasil (experiência conceitual)

## Passo a passo

1. Responda às decisões da seção 2 do `HANDOFF.md` ("A confirmar por Matheus") **antes** de começar, ou peça ao Claude Code que siga com as propostas da v1 e as deixe marcadas com `TODO`.
5. Aprove o plano, acompanhe fase por fase e confira cada fase no navegador, em desktop e em 390 px.

---

## Prompt

Você vai implementar a experiência digital conceitual da Monster Energy Brasil a partir de um protótipo.

Contexto: é um redesign conceitual independente, feito para o portfólio de Matheus Bezerra. Não foi solicitado pela Monster Energy e não tem vínculo nem aprovação da marca. O aviso "Projeto conceitual independente para estudo e portfólio. Não possui vínculo ou aprovação da Monster Energy." precisa ficar visível (faixa discreta no topo e rodapé). O protótipo é a **versão 1 e ainda não foi aprovada por inteiro**: trate textos, cores por produto e o formato do detalhe como propostas.

### Leia antes de qualquer coisa
- `design/HANDOFF.md`: fonte de verdade de decisões, tokens, seções, dados, interações, responsivo, pendências e direitos.
- `design/index.html`: referência de layout, CSS, dados (`P`, `LINES`, `UNI`) e movimento (bloco `build()`). Reproduza o comportamento, não o código.
- `design/assets.md`: materiais, origem e permissões.
- `design/screenshots/`: referência visual.
- **Não implemente a casca de protótipo** (seção 1 do HANDOFF): barra superior, botões Desktop/Mobile, moldura de celular, anotações, "Ficha" e o atalho H. Na implementação a rolagem é da janela, não de um contêiner.

### Stack
- Next.js (App Router, versão estável mais recente), React e TypeScript em modo estrito.
- Tailwind CSS v4. Passe os tokens do HANDOFF (as cinco variáveis de tema por universo, tipografia, forma, espaçamento) para `@theme` em `globals.css`. Nada de valores soltos espalhados nos componentes. O tema por seção/produto é aplicado por variáveis CSS (`--bg`, `--bg2`, `--fg`, `--accent`, `--on`).
- Animação: **GSAP** com `ScrollTrigger` e `Flip`, usando `@gsap/react` (`useGSAP`) para criar e limpar os efeitos. Registre os plugins uma única vez. Antes de publicar, confira os termos de licença vigentes do GSAP e me avise.
- **React Bits** só se houver um motivo claro (por exemplo, um efeito que o GSAP não resolva de forma simples). **Pergunte antes de adicionar** e confira a licença do componente. Não é necessário para a v1.
- Fontes com `next/font/google`: Anton, Archivo (400/600/800) e JetBrains Mono (500), subset latin, `display: swap`.
- Imagens com `next/image` (`sizes` corretos, largura e altura definidas, `priority` só na imagem da abertura, `alt` descritivo). A ilustração SVG (`CanIllustration`) fica como fallback.
- pnpm. ESLint (config do Next) e Prettier.
- Qualquer outra dependência: só com motivo forte, e me avise.

### Arquitetura
- Server Components por padrão. `"use client"` só onde há interação, scroll ou GSAP.
- Componentes em `src/components/`, um arquivo cada: Notice, Header, MobileDock, MobileMenu, Hero, Manifesto, FavoritesShowcase, LinesIntro, LineBand, CatalogFilters, ProductCard, ProductGrid, ProductDetail, UniverseGrid, EndMarquee, Footer, CursorDot e os pequenos (Button, Tag, Eyebrow, Placeholder).
- `CanIllustration` é o **único ponto** de renderização de lata. Ele usa `product.image` quando existir (foto oficial liberada) e, senão, a ilustração SVG provisória. Reproduza a ilustração do protótipo (função `can()`), sem logotipo, garra ou rótulo real. Para evitar repetir gradientes, prefira `<symbol>`/`<use>` ou defs compartilhadas.
- Todo o conteúdo em `src/data/`, tipado (veja o modelo `Product` no HANDOFF, seção 8): produtos, linhas e temas, favoritos (lista de ids, **não** uma linha), universo, textos provisórios, links oficiais. Nenhum nome, texto ou link fixo dentro de componente.
- Provedor de atmosfera por seção: aplica as cinco variáveis do universo e anima a troca com GSAP. Cabeçalho, dock e barra de progresso leem a seção ativa (`useActiveSection`, IntersectionObserver).
- Hooks em `src/hooks/`: `usePrefersReducedMotion`, `useActiveSection`, `useMatchMedia`.
- Rotas (proposta do HANDOFF, seção 12): `/` com a experiência completa, `/produtos`, `/produtos/[linha]/[slug]` como página do produto e uma rota interceptada para abrir o mesmo conteúdo como painel quando o usuário vem da home ou do catálogo. Filtro por `?linha=`. Se isso complicar, comece pelo painel e deixe a página própria para uma fase posterior, e me avise.

### Fidelidade e conteúdo
- Mesma estrutura de seções, mesmos textos e comportamentos do HANDOFF (seções 5 a 13). Se o código do protótipo contradisser o HANDOFF, siga o HANDOFF e me avise.
- **Não invente conteúdo.** Sem descrições, sabores, ingredientes, dados nutricionais, promessas de efeito, atletas, parcerias, eventos, notícias, números ou depoimentos novos. Onde o dado não foi conferido, mostre "a importar da página oficial", como no protótipo, e mantenha um comentário `TODO` em `src/data/`.
- As manchetes do Universo vêm do site oficial (10/12/2026). Fotos e vídeos continuam como **placeholders identificados**.
- Os links de "Página oficial" usam slugs **inferidos**. Não os trate como verificados. Crie um script `scripts/check-official-links.mjs` que faz um `HEAD`/`GET` em cada URL e lista as que não respondem 200 (rodado por mim, fora do build).
- Mantenha as expressões "Segundo a página oficial…" nas descrições, e reescreva em palavras próprias. Não copie blocos de texto do site da Monster.

### Imagens reais das latas
Decisão de Matheus: a implementação deve usar as **fotos oficiais das latas** do site brasileiro, no lugar das ilustrações. O protótipo v1 não tem nenhuma delas (ele nem chegou a ver as fotos), então esta etapa é nova.

- Crie `scripts/download-images.mjs`, que reproduz o download. Para cada produto de `src/data/products.ts`, abra a **página oficial do produto** (`https://www.monsterenergy.com/pt-br/energy-drinks/{linha}/{slug}/`), localize a imagem principal da lata no HTML (imagem do produto na página, `og:image` só como alternativa) e baixe o arquivo na maior resolução disponível.
- **Não adivinhe URLs de imagem.** Só baixe o que a página realmente referencia. Os slugs dos produtos são inferidos (HANDOFF, seção 3): se uma página não responder 200, não tente variações; marque o produto como "sem imagem" e siga.
- Seja gentil com o servidor: um pedido por vez, intervalo de cerca de 1 s, `User-Agent` identificando o projeto. Se o site bloquear (403, 429, captcha), **pare e me avise**. Não contorne o bloqueio. Eu envio os arquivos manualmente.
- Salve em `public/img/products/{id}.{ext}` (nome em minúsculas, igual ao `id` do produto) e gere versões otimizadas em WebP/AVIF (640, 960 e 1440 px de largura, ou o máximo que a original permitir; sem ampliar). Registre cada arquivo em `public/img/CREDITS.md`: produto, URL da página, URL da imagem, data do download e dimensões.
- Preencha `product.image` (`src`, `width`, `height`, `alt`) em `src/data/products.ts`. O `alt` descreve a lata sem inventar rótulo ou sabor além do nome oficial, por exemplo "Lata de Monster Energy Original Green".
- `CanIllustration` continua como **fallback**: produto sem imagem baixada mantém a ilustração provisória, com a etiqueta "Imagem provisória" visível. Nenhum produto pode ficar sem lata.
- **Verifique o fundo das imagens.** O design depende de a lata "flutuar" sobre a atmosfera do produto. Se as fotos vierem com fundo sólido e não transparente, não remova o fundo por conta própria nem aplique tratamentos que alterem o rótulo: me mostre o resultado e proponha opções (por exemplo, enquadrar a foto num cartão ou usar a imagem como está, com o fundo harmonizado).
- Depois do download, **proponha** ajustes de paleta (`theme` e `can`) a partir das latas reais: mostre as cores atuais e as sugeridas lado a lado e só aplique depois do meu OK. Refaça a auditoria de contraste com as cores finais.
- Não modifique as fotos: sem recolorir, redesenhar, sobrepor texto ou alterar rótulos. Só recorte, redimensione e comprima.
- Entregue ao final um relatório: quais produtos tiveram imagem baixada, quais ficaram com a ilustração e por quê.

### Direitos e outros materiais
- As fotos oficiais são de uso **provisório para o protótipo de portfólio**. A permissão de uso ainda precisa ser verificada por Matheus antes de qualquer publicação (HANDOFF, seção 16). Mantenha `robots: noindex` e o aviso de conceito visíveis.
- **Fora desta etapa** (continuam como placeholders identificados): fotos e vídeos de atletas e eventos, músicas, o logotipo gráfico da marca e qualquer arte que não seja a lata. Não baixe esses materiais sem eu pedir. Se eu quiser incluí-los, informo em outra etapa.
- Mantenha o nome da marca apenas em tipografia (Anton), sem recriar o logotipo gráfico.
- Imagens enviadas por mim também ficam em `public/img/` com a origem registrada em `CREDITS.md`.

### Qualidade (obrigatório)
- Acessibilidade: HTML semântico, hierarquia de títulos correta, link "Pular para o conteúdo", foco visível, teclado completo, `aria-*` como no HANDOFF (seção 11), menu e painel com foco preso e fechamento por Esc, contraste AA. Audite o contraste dos 17 temas e ajuste os tokens quando falhar, registrando o que mudou.
- Movimento reduzido: com `prefers-reduced-motion: reduce`, sem parallax, seção fixada, partículas, cursor, esteira em movimento nem deslocamentos; trocas viram mudança de cor direta; o manifesto aparece inteiro.
- Performance (Lighthouse mobile): 90 ou mais em Performance e 95 ou mais em Acessibilidade, Boas práticas e SEO. LCP abaixo de 2,5 s e CLS abaixo de 0,1. A abertura precisa ser leve. Catálogo, Universo e as seções abaixo da dobra carregam de forma preguiçosa. Anime só `transform`, `opacity` e `clip-path`, e use `will-change` com cuidado.
- Responsivo: reproduza as faixas do HANDOFF (seção 10). Teste em 1440, 1024, 768 e 390 px. Latas grandes e sem cortes, toque confortável (mín. 44 px), menu e dock no alcance do polegar, `100svh` e `safe-area-inset-bottom`.
- SEO e metadados: título, descrição, `lang="pt-BR"`, Open Graph (sem logotipo da marca) e `robots: noindex` enquanto for protótipo, com `TODO` para remover.
- Segurança básica: `rel="noopener noreferrer"` em links externos, nenhum dado pessoal enviado.
- TypeScript sem `any`, sem erros de lint, sem warnings no console.

### Como trabalhar
1. Comece em **modo de plano**. Antes de escrever código, mostre o plano com a estrutura de pastas, a lista de componentes, os tokens de `@theme`, o desenho da rota do produto e a ordem das fases. Espere meu OK.
2. Fases, com commits ao final de cada uma (ou mais de um por fase, se fizer sentido), seguindo **Conventional Commits** (veja "Git" abaixo):
   - Fase 1: setup (Next, TypeScript, Tailwind v4, ESLint, Prettier, fontes, tokens, layout base, Notice, rodapé e provedor de atmosfera).
   - Fase 2: dados em `src/data/`, `CanIllustration`, componentes pequenos e **download das imagens oficiais das latas** (seção "Imagens reais das latas"), com relatório.
   - Fase 3: Header, MobileDock, MobileMenu e a abertura (Hero), com a surpresa da lata.
   - Fase 4: Manifesto fixado e Favoritos dos fãs (troca de lata, tema e transição).
   - Fase 5: Linhas (quatro universos) e Catálogo com filtro (Flip).
   - Fase 6: Detalhe do produto (painel e página própria), Universo, Encerramento.
   - Fase 7: acessibilidade, movimento reduzido, responsivo, metadados e performance.
3. Ao fim de cada fase, rode `pnpm lint`, `pnpm tsc --noEmit` e `pnpm build`. Compare com `design/screenshots/` e com o protótipo aberto no navegador (desktop e 390 px). Corrija antes de seguir.
4. Na Fase 7, rode o Lighthouse e traga os números, junto com a lista de qualquer diferença em relação ao protótipo.
5. No final, atualize o `README.md` (como rodar, estrutura, como adicionar um produto, como publicar na Vercel) e me entregue um resumo curto com o que ficou pendente.

Se faltar uma decisão que muda o resultado, pergunte antes de seguir. Se for um detalhe pequeno, escolha a opção mais segura, registre no commit e avise.

### Git
- Inicialize o repositório se ainda não existir e trabalhe numa branch (por exemplo `feat/experiencia-monster`), não direto na `main`.
- Commits no padrão **Conventional Commits** (https://www.conventionalcommits.org/pt-br/): `tipo(escopo): descrição`. Tipos em inglês (`feat`, `fix`, `refactor`, `style`, `perf`, `docs`, `chore`, `build`, `test`), escopo curto opcional e descrição em português, no imperativo, em minúsculas, até cerca de 72 caracteres, sem ponto final. Exemplos: `chore: configura next, tailwind v4 e eslint`, `feat(hero): adiciona abertura com lata e surpresa`, `feat(data): adiciona catálogo de 17 produtos`, `perf(images): gera versões webp e avif das latas`, `docs: atualiza readme`.
- Mudança que quebra compatibilidade: `!` depois do tipo ou rodapé `BREAKING CHANGE:`. Use corpo do commit só quando precisar explicar o porquê.
- Commits pequenos e coerentes, com `pnpm lint`, `pnpm tsc --noEmit` e `pnpm build` passando antes de cada commit de fim de fase.
- **Nunca faça `git push`**, não crie nem altere remotes e não abra pull requests. O push é manual, feito por mim. Também não use `--force`, `reset --hard` nem reescreva o histórico sem eu pedir.
- Não faça commit de segredos, de `.env*` nem de `node_modules`. Mantenha o `.gitignore` do Next e inclua `public/img/` na versão, já que as imagens fazem parte do projeto.

---
