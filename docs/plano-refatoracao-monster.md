# Plano de refatoração · Monster Energy Brasil (experiência imersiva)

> Fonte de contexto para as próximas sessões. Leia isto + `CLAUDE.md` + `design/HANDOFF.md` antes de cada fatia.
> Criado em 10/12/2026. Atualize o checklist (seção 9) ao fim de cada fatia.

**Hierarquia das fontes (decisão de Matheus, 10/12/2026):**
1. Este plano é a fonte principal da refatoração. Onde ele divergir do `design/HANDOFF.md` ou do protótipo `design/index.html`, **vale este plano**.
2. O HANDOFF e o protótipo são **referência, não especificação**: não precisam ser seguidos fielmente. Se uma fatia mudar estrutura, movimento, tokens, textos provisórios ou componentes, **atualize também o `design/HANDOFF.md`** (marcando o que foi substituído e por quê) para os dois documentos não se contradizerem.
3. Continuam obrigatórias as regras de conteúdo e direitos (`CLAUDE.md` e HANDOFF §2, §8, §16): não inventar dados, fotos só oficiais e sem alteração, aviso de conceito, noindex.

## 1. Objetivo e direção criativa

Transformar a home de uma sequência de seções/cards numa **história contada pela lata**. A Original Green abre a página, atravessa as primeiras cenas (desloca, gira, muda de escala), entrega a vez às outras linhas e volta no fechamento. Cada troca de lata ou linha muda a atmosfera (fundo, luz, textura, tipografia-fantasma, acento).

Princípios:
- **A lata é o fio condutor**, não um enfeite: ela liga uma seção à outra.
- **Uma ideia por cena.** Texto curto, legível, nunca por cima do rótulo.
- **Movimento com propósito**: só transform, opacity e clip-path; scrub suave; nada de sequestro de rolagem longo no celular.
- **Funciona sem animação**: sem JS ou com movimento reduzido, cada seção mostra sua própria lata estática e todo o conteúdo.
- **Pensado para vídeo vertical** (Reels): cenas que funcionam em 9:16 e trocas de cor marcantes.
- Regras do `CLAUDE.md` continuam valendo (dados em `src/data/`, nada inventado, aviso de conceito no rodapé (faixa do topo removida em 10/12/2026), noindex, AA, sem `any`).

## 2. Referências do vídeo

**Arquivo:** `WhatsApp Video 2026-12-10 at 11.22.24.mp4` (raiz, ignorado pelo git; não subir).
**O que é:** gravação de tela de dois Reels do Instagram (perfil jp.queirozz_) mostrando **redesigns conceituais** feitos por um criador (não são sites oficiais): um para a Growth Supplements (0–33 s) e outro para a Oakberry (44–66 s). Entre eles, trechos do perfil e do Reel de resposta.

**Limitações da análise (não presumir além disto):**
- Os sites foram filmados de um monitor, em ângulo, no escuro, com o vídeo final em 384×848 px; textos pequenos são ilegíveis.
- Os Reels são editados (cortes e provável aceleração): não dá para medir duração, easing nem afirmar se cada movimento é ligado à rolagem (scrub) ou disparado por tempo.
- Não aparecem hover, cursor, cliques, versão mobile nem o comportamento com teclado.
- Análise feita por quadros extraídos (1 por segundo e trechos a 3 por segundo).

### 2.1 Site A · Growth Supplements (conceito)
Observado:
- **Hero com troca de produto e de cor do mundo inteiro**: L-Glutamina (azul) → Whey (vermelho) → Creatina (verde). Fundo, brilho e título mudam juntos, com um flash de luz na troca. Título enorme à esquerda, produto ao centro, lista curta de benefícios à direita, miniaturas dos produtos na base.
- **Produto viaja para a próxima seção**: o pote sai do hero, gira levemente, desce e "pousa" à esquerda da seção seguinte ("Suplemento sério, direto da fábrica…") com o texto entrando à direita. É o momento mais forte do vídeo.
- **Quebra de ritmo escuro → claro**: seção branca "Escolha pelo seu objetivo" com cards de categoria em bento.
- **"Leia o que vai no seu shake"**: fundo preto, embalagem ao centro (troca de cor), números grandes anotados ao lado (5,2 g, 80 %, 1 kg…) como um raio-X do rótulo.
- Grade de catálogo com cards coloridos por produto; faixa vermelha em letreiro (marquee) inclinada; seção vermelha "Somos todos atletas" com cartões de atleta e contador 01/03/05; carrossel "Os favoritos da casa"; trio "Os três da casa" com partículas voando; rodapé com chamada final e letra gigante.

Vale adaptar: troca de atmosfera total por produto; produto que **pousa** na seção seguinte; raio-X com dados; quebra escuro/claro; marquee como separador; trio final.
Não copiar: layout de e-commerce, bento de categorias, cards de atleta (não temos mídia nem direitos).

### 2.2 Site B · Oakberry (conceito)
Observado:
- **Wordmark gigante atrás do produto** (OAKBERRY ocupa a largura), copo ao centro, frutas flutuando em volta e em profundidades diferentes.
- O copo **sai do hero inclinado** e reaparece ao lado de "Existe açaí e existe Oakberry".
- **Separador gráfico próprio da marca** (faixa de triângulos/zigue-zague) entre seções, trocando roxo ↔ claro.
- Cardápio em cards coloridos; destaque de produto com copo dentro de uma forma roxa; "novo copo" com frutas; "Pra acompanhar"/"Toppings" com ingredientes soltos e palavra gigante; lista de atributos ao lado do copo; **selo circular com texto girando**; trio final "Oakberry em casa"; rodapé com wordmark gigante.

Vale adaptar: palavra gigante atrás da lata; elementos flutuando em camadas (parallax); separador gráfico próprio; selo circular girando; wordmark no rodapé (já temos `FooterWordmark`).
Não copiar: frutas/ingredientes (Monster não tem ingredientes visuais conferidos), estética de cardápio.

### 2.3 Síntese para a Monster
| Ideia | Fonte | Tradução Monster |
|---|---|---|
| Produto que atravessa e pousa | A e B | `CanStage`: a Original Green viaja do hero ao capítulo seguinte e ao explorador de linhas |
| Atmosfera inteira troca com o produto | A | Já existe (`applyTheme`); ampliar para fundo, motivo, palavra-fantasma e luz |
| Palavra gigante atrás | B | "MONSTER"/nome da linha em Anton, contorno e preenchimento |
| Raio-X com números | A | Só dados conferidos (Original Green e Dragon Tea) com linhas-guia até a lata |
| Separador próprio | B | Borda rasgada/riscada em clip-path e faixa marquee inclinada |
| Camadas flutuando | B | Riscos, gotas de condensação e faíscas desenhadas em código (sem ingredientes) |
| Quebra escuro → claro | A | Ultra (já é a linha clara) |
| Trio final | A e B | Fechamento mantém as esteiras de latas (decisão de Matheus, 14/12/2026: sem leque) |

## 3. Diagnóstico do estado atual (main, 92ff5cd)

**Stack:** Next.js 16.5.1 (App Router, `cacheComponents`, `partialPrefetching`), React 19.3, TS estrito, Tailwind 4.3 (`@theme`, variante `dk` ≥ 900 px (era 761 até a F15-B)), GSAP 3.15 + ScrollTrigger + Flip + `@gsap/react`, fontes Anton/Archivo/JetBrains Mono via `next/font`.

**Home atual (`src/app/page.tsx`):** Hero → Manifesto (pin, fundo vira verde) → FavoritesShowcase (6 latas, tablist) → LinesIntro → 4× LineBand (leque + motivo + parallax) → ProductGrid (17 cards, Flip) → UniverseGrid → EndMarquee. Detalhe em `/produtos/[linha]/[slug]` + painel `@modal`. `/produtos` já existe.

**Bom e reaproveitável:**
- Sistema de tema por variáveis (`src/lib/theme.ts`, `applyTheme` em `src/lib/gsap.ts`, `AtmosphereProvider`, `useActiveSection` com `data-atmo`).
- `MQ` + `gsap.matchMedia()` já separando movimento/reduzido e desktop/mobile.
- `CanIllustration` como ponto único de lata (foto ou SVG).
- Dados tipados e honestos (`src/data/*`), textos em `copy.ts`.
- Hero: entrada, flutuação, cursor, surpresa (`playBurst`) — base para a nova hero.
- Motivos das linhas (riscos, anéis, manchas, 茶) em `LineBand`.
- `ProductDetail`, rotas de produto, `CatalogFilters`/`ProductGrid` (passam a viver em `/produtos`).
- Scripts: `download-images.mjs`, `contrast-audit.mjs`, `check-official-links.mjs`.

**Precisa ser repensado:**
- Cada seção anima a própria lata isolada: não há lata contínua entre seções.
- Muitas seções em "card + título"; ritmo repetitivo (4 LineBands iguais).
- Manifesto é só tipografia; não envolve o produto.
- Home carrega catálogo e universo inteiros (peso e comprimento).
- Navegação aponta para `/#produtos` (mudará com o catálogo em `/produtos`).

**Limitações de assets:**
- Fotos são packshots de varejo, frente apenas, **máx. 286–426 px de largura / ~716–1071 px de altura**. Servem para cards; **ficam borradas** numa hero com a lata a 70 % da altura em tela retina.
- Sem foto: nenhuma. **269ML** foi removido do catálogo (11/12/2026, sem foto oficial); a foto do **Dragon Ice Tea Pêssego** foi enviada por Matheus em 11/12/2026.
- Sem mídia de atletas/eventos/música (placeholders, por regra).

## 4. Decisões

### Tomadas (Matheus, 10/12/2026)
| Tema | Decisão |
|---|---|
| Lata | **Foto 2D + movimento** (giro no plano, inclinação, escala, brilho, sombra via GSAP). Sem WebGL/3D. Original Green em alta **recebida** (1024×1536, PNG transparente, gerada por IA a partir do packshot; exceção aprovada e registrada em `CLAUDE.md` e `CREDITS.md`). Importação na F2. |
| Escopo da home | **Home narrativa**; catálogo completo (17 cards + filtros) fica em `/produtos`, com atalho forte na home. |
| Introdução | **Entrada da própria hero (~1,4 s), toda vez que a página carrega**: faixas verdes atravessam a cena e revelam título, lata, seletor, textos e botões. Sem overlay, sem "Pular", sem travar a rolagem (decisão de Matheus, 10/12/2026: o overlay 1× por sessão foi removido). |
| Git | Branch **`refactor/experiencia-imersiva`** a partir da main; commits por fatia (Conventional Commits em pt-BR). Sem push. |
| Vídeo de referência | Fica na raiz, ignorado (`*.mp4` no `.gitignore`). |
| HANDOFF | Referência ajustável, não especificação. Este plano prevalece; o HANDOFF é atualizado junto quando algo mudar. |

### Pendentes (decidir na fatia indicada)
| # | Tema | Opções | Recomendação | Fatia |
|---|---|---|---|---|
| P1 | Fotos em alta | ✔ Original Green recebida (IA, aprovada). Encerrada em 15/12/2026 (Matheus): Ultra Watermelon, Mango Loco e Ice Tea Limão ficam com o packshot oficial; basta para o conceito | — | F2 |
| P2 | Textos novos dos capítulos | ✔ Resolvido na F5: reaproveitou "Pista. Onda. Palco. Rua." e as frases das linhas | — | F5 |
| P3 | Explorador de linhas no desktop | ✔ Resolvido na F7: opção (a), seção fixada com `snap` e abas que pulam | — | F7 |
| P4 | Rolagem suave | ✔ Resolvido na F14: rolagem nativa (Lenis/ScrollSmoother arriscam pins, scrub e medições do CanStage) | — | F14 |
| P5 | Momento Dragon Tea | ✔ Encerrada: a seção foi removida em 11/12/2026 | — | F9 |
| P6 | Universo na home | ✔ Resolvido na F12: faixa inclinada, categorias como filtro, 3 manchetes reais, vídeo e espaços reservados | — | F12 |
| P8 | Separador gráfico | ✔ Resolvido na F14: rasgo em clip-path (Favoritos→Parede) + faixa marquee inclinada em 2 pontos (Linhas→Favoritos e topo do Universo) | — | F14 |

## 5. Jornada proposta

Legenda: **[pin]** seção fixada; **[scrub]** animação presa à rolagem; **lata** = estado do `CanStage`.

| # | Cena (id) | Função | Composição e interação | Lata |
|---|---|---|---|---|
| 0 | Abertura (sobre `#inicio`) | Impacto inicial | Preto → riscos verdes rasgam a tela (desenho próprio, não o logo) → lata sobe girando com onda de choque → título entra em máscara. "Pular" visível e focável; Esc também pula. | Entra de baixo, gira até −7° |
| 1 | Hero `#inicio` | Apresentar a protagonista | Palavra gigante "MONSTER" atrás (preenchida + contorno), lata ao centro, título curto, CTA "Ver as linhas" e "Todas as latas". Cursor inclina a lata; clique = surpresa (já existe). Faíscas/gotas em 2–3 camadas de parallax. | Centro, grande |
| 2 | Capítulo Original `#original` [pin][scrub] | Contar a marca pela lata | Lata desliza para a esquerda, encolhe ~30 % e gira; à direita entram em sequência as palavras "Pista. Onda. Palco. Rua." (texto aprovado) e a frase do território. No fim (revisto em 15/12/2026), o fundo continua preto: clarão rápido, brilho e riscos rasgados no acento da lata escolhida na hero. | Esquerda, média, gira 0→15° |
| 3 | Raio-X `#raio-x` [scrub] | Dar profundidade com dados reais | Fundo preto, lata centralizada; linhas-guia desenham até os 4 dados conferidos (170 kcal, 156 mg cafeína, 40 g açúcares, 473 ml), com nota "segundo a página oficial". Inspiração: "Leia o que vai no seu shake". | Centro, de frente, sobe e desce |
| 4 | Linhas `#linhas` [pin no desktop] | Explorar as 4 linhas | Abas Original · Ultra · Juice · Dragon Tea. Ao trocar: lata atual sai girando, nova entra (direção conforme ordem), fundo/motivo/palavra-fantasma/acento interpolam; chips com as latas da linha trocam a lata em destaque; botão "Ver linha no catálogo" (`/produtos?linha=`). Ultra é o momento claro. | A Original Green "pousa" aqui e vira a primeira lata do explorador |
| 5 | ~~Dragon Tea `#dragon-tea`~~ (removida em 11/12/2026, decisão de Matheus) | Momento especial | Fundo verde-floresta "enche" de baixo como chá (clip-path em onda), ideograma 茶 se desenha, dourado. Lata gira devagar; dados conferidos de Limão/Pêssego; selo circular com texto girando ("Chá gelado · sem gás", só o que é oficial). | Própria, mais lenta |
| 6 | Favoritos `#favoritos` | Seleção dos fãs | Reaproveita `FavoritesShowcase` com composição nova: lata grande, nome-fantasma gigante, troca de atmosfera com flash curto (ref. hero Growth). | Local da seção |
| 7 | Parede de latas `#todas` | Ponte para o catálogo | 17 latas em fileira/parede colorida (ref. cards coloridos), entrada em lote; CTA "Abrir catálogo" → `/produtos`. | Local |
| 8 | Universo `#universo` | Território | Faixa marquee inclinada + 3 manchetes reais + placeholders identificados; link para o oficial. | — |
| 9 | Fechamento `#fim` | Fechar a história | Mantém as duas esteiras de latas rolando em laço contínuo (cada uma com as 16 latas, sentidos opostos), sem trecho vazio em nenhuma largura; "Encontre seu próximo favorito."; "Abrir catálogo"; "Me surpreenda ✦". | Local (latas próprias; o stage não volta) |
| — | Rodapé | — | Wordmark gigante (existe), aviso de conceito. | — |

### Como a lata atravessa (arquitetura)
- `CanStage` (client): camada fixa com **uma** imagem da Original Green. Cada cena tem um **âncora** (`<div data-can-anchor="hero">`) que já contém a lata estática (fallback). Com movimento ligado, o stage esconde as latas das âncoras e interpola posição/escala/rotação entre os retângulos das âncoras (`getBoundingClientRect`, recalculado em `ScrollTrigger.refresh` com `invalidateOnRefresh`). Mobile e desktop definem âncoras diferentes só via CSS.
- Termina no explorador de linhas: o stage "entrega" a lata à âncora da linha Energy (troca instantânea, mesma posição) e some; dali em diante cada seção anima a sua lata.
- Sem JS / movimento reduzido: o stage não monta; cada âncora mostra sua lata, as seções aparecem inteiras, sem pin.

## 6. Mobile (≤ 899 px)

- **Abertura**: mesma sequência, mais curta (~1,8 s); "Pular" no canto superior respeitando a faixa de aviso.
- **Hero**: palavra gigante em 2 linhas no topo, lata central a ~55 svh, CTAs no dock (já existe).
- **Capítulo Original**: em vez de ir para a esquerda, a lata sobe e encolhe para o terço superior (~30 svh); palavras entram embaixo, uma por vez. Pin curto (≤ 150 % da altura).
- **Raio-X**: lata menor no topo; dados em lista 2×2 abaixo, linhas-guia verticais curtas.
- **Linhas**: **sem pin**; abas roláveis fixas no topo da seção + swipe horizontal (scroll-snap) entre linhas; troca de atmosfera igual.
- **Dragon Tea**: infusão vertical, texto abaixo da lata.
- **Regras**: texto nunca sobre a lata; `100svh`; `safe-area`; alvos ≥ 44 px; testar 390×844 e 360×780; teclado virtual não importa (sem formulários).

## 7. Ideias e alternativas

| Ideia | Vantagens | Limitações |
|---|---|---|
| Lata que "abre" (pssst) no clique com faíscas — já existe, levar para a abertura | Marca registrada, ótimo para Reels | Som fica de fora (direitos/autoplay) |
| Gotas de condensação desenhadas em SVG sobre a lata | Realismo sem alterar a foto (camada separada) | Cuidado para não parecer edição do rótulo |
| Reflexo/brilho passando na lata (gradiente em máscara) | Dá volume à foto 2D | Precisa de máscara do recorte (alpha já existe) |
| Palavra-fantasma que se desloca em direção oposta à lata | Profundidade barata | Contraste: decorativa e `aria-hidden` |
| Inclinação por giroscópio no celular | Interação marcante | Exige permissão no iOS; opcional |
| Embaralhar letras nos títulos (SplitText) | Energia "rua" | Leitores de tela: manter texto real; conferir licença |
| Rolagem horizontal fixada entre linhas (desktop) | Muito cinematográfico | Cansa se longa; teclado e mobile pedem alternativa |

## 8. Cuidados transversais

**Desempenho:** LCP = foto da lata da hero (AVIF/WebP, `priority`, `sizes` corretos). A abertura não pode esconder a lata com `opacity: 0` até o fim (LCP atrasa): revelar com clip-path/transform. Um único `CanStage`; seções abaixo da dobra com componentes leves; nada de WebGL; partículas limitadas e pausadas fora da tela; `will-change` só durante a animação. Metas: LCP < 2,5 s (4G), CLS < 0,1, Lighthouse mobile ≥ 90.
**Acessibilidade:** ordem DOM = ordem de leitura; abas com `role="tablist"` e setas; "Pular" e link "Pular para o conteúdo"; foco visível; lata decorativa no stage (`aria-hidden`), lata com `alt` nas âncoras; hierarquia de títulos revisada; contraste AA (`pnpm contrast`).
**Movimento reduzido:** sem abertura, sem pin, sem stage, sem parallax/partículas; trocas viram mudança direta de cor. Também se a abertura já rodou na sessão.
**Sem JS / falha de animação:** HTML completo e legível; nenhuma seção depende de GSAP para mostrar conteúdo (estados iniciais aplicados por GSAP, não por CSS).
**Mobile:** ver seção 6.

## 9. Checklist de fatias

Estados: ⬜ pendente · 🟡 em andamento · ⛔ removida · 🔵 implementado (aguarda revisão de Matheus) · ✅ aprovado por Matheus. **Só Matheus marca ✅.**

Fluxo por fatia: ler este doc e os arquivos da fatia → modo Plan com plano específico → aguardar aprovação → implementar → `pnpm lint`, `pnpm tsc --noEmit`, `pnpm build` → explicar como testar e limitações → atualizar estado aqui **e, se algo do HANDOFF mudou, atualizar o `design/HANDOFF.md`**.

| Fatia | Depende de | Estado |
|---|---|---|
| F0 Preparação | — | 🔵 |
| F1 Fundação de cenas | F0 | 🔵 |
| F2 Assets em alta | F0 (paralela a F1) | 🔵 |
| F3 Abertura | F1, F4 | 🔵 |
| F4 Hero nova | F1, F2 (Original Green) | 🔵 |
| F4a Hero com seletor · dados e estado | F4 | 🔵 |
| F4b Hero com seletor · composição estática | F4a | 🔵 |
| F4c Hero com seletor · troca animada | F4b | 🔵 |
| F4d Hero com seletor · contrato com a rolagem | F4c | 🔵 |
| F5 CanStage + capítulo Original (lê `selectedId`) | F4d | 🔵 |
| F6 Raio-X (regra: sem dados conferidos → Original Green) | F5 | 🔵 |
| F7 Explorador de linhas (desktop; abre na linha de `selectedId`) | F5 | 🔵 |
| F8 Explorador de linhas (mobile) | F7 | 🔵 |
| F9 Momento Dragon Tea (removido em 11/12/2026) | F1 (F2 ideal) | ⛔ |
| F10 Favoritos recomposto (faixa/carrossel, sem repetir o palco da hero) | F1, F4c | 🔵 |
| F11 Parede de latas + catálogo em /produtos | F1 | 🔵 |
| F12 Universo compacto | F1 | 🔵 |
| F13 Fechamento: esteiras sem espaço vazio (sem leque) | F1 | 🔵 |
| F14 Transições e polimento | F3–F13 | 🔵 |
| F15 Dados dos produtos + QA + Impeccable (A concluído; B em aberto) | F14 | ⬜ |

### F0 · Preparação
- **Objetivo:** base limpa para a refatoração.
- **Resultado:** branch `refactor/experiencia-imersiva`; commit do `.gitignore` e deste doc; medição inicial (Lighthouse mobile/desktop da home atual) anotada aqui.
- **Arquivos:** `.gitignore`, `docs/plano-refatoracao-monster.md`.
- **Pronto quando:** branch criada, vídeo ignorado, números de base registrados.
- **Feito (10/12/2026):** branch `refactor/experiencia-imersiva` criada, commit `5ea1094` (plano, `.gitignore`, `CLAUDE.md`, HANDOFF, CREDITS). O PNG da Original Green em alta segue sem versionar em `public/img/products/` até a F2 (importação).
- **Base da home atual** (Lighthouse CLI, build de produção local, headless, throttling padrão):

| | Performance | A11y | Boas práticas | LCP | CLS | TBT | FCP | Peso |
|---|---|---|---|---|---|---|---|---|
| Mobile | **38** | 100 | 96 | 5,9 s | **0,236** | 1.790 ms | 0,9 s | 1.117 KiB |
| Desktop | 99 | 100 | 96 | 0,7 s | 0 | 110 ms | 0,2 s | 427 KiB |

  Leitura: o mobile já está **abaixo** da meta (≥ 90 / LCP < 2,5 s / CLS < 0,1) antes da refatoração. Candidatos prováveis: GSAP + muitas seções carregadas de uma vez (TBT), imagens da hero e deslocamento de layout. Investigar na F3/F4 (LCP e CLS) e reduzir o peso inicial com a home narrativa (catálogo em `/produtos`, F11). Metas das fatias passam a ser medidas contra esta base.

### F1 · Fundação de cenas
- **Objetivo:** padrão comum para cenas com rolagem.
- **Resultado:** utilitários para cena (`gsap.matchMedia` com motion/desktop/mobile, fallback reduzido, marcadores de debug por `?debug`), componente de âncora de lata, `src/data/story.ts` com textos/ids das cenas, nova ordem da home com cenas vazias e ids estáveis; navegação atualizada (`NAV` em `copy.ts`, `/#produtos` → `/produtos`).
- **Arquivos:** `src/lib/gsap.ts`, `src/lib/scene.ts` (novo), `src/components/CanAnchor.tsx` (novo), `src/data/story.ts` (novo), `src/data/copy.ts`, `src/app/page.tsx`, `src/hooks/useActiveSection.ts`.
- **Pronto quando:** home navegável com a nova estrutura (conteúdo existente remanejado), sem regressão de tema no cabeçalho, build ok.
- **Feito (10/12/2026):** `story.ts` (cenas, ids, `built`), `lib/scene.ts` (`sceneMedia`, `sceneTrigger`, `?debug`), `CanAnchor`, ordem Hero → Original → Linhas → Favoritos → catálogo (temporário) → Universo → Fim, ids `original`/`linhas`, nav e CTAs para `/produtos`. **Desvio:** sem seções vazias para cenas futuras (virariam trechos em branco); elas entram na home em cada fatia. O catálogo na home mantém o id `produtos` até a F11.

### F2 · Assets em alta
- **Objetivo:** lata nítida na hero e no Dragon Tea.
- **Resultado:** fluxo de importação manual (arquivos enviados por Matheus) gerando AVIF/WebP em 640/960/1440 px com alpha; registro em `public/img/CREDITS.md`; `product-images.generated.ts` atualizado. Sem alterar as fotos além de recorte/redimensionamento/compressão.
- **Arquivos:** `scripts/download-images.mjs` ou script de importação existente, `public/img/products/`, `CREDITS.md`.
- **Pronto quando:** Original Green ≥ 1400 px de altura servida na hero; pendências de Pêssego e 269ML anotadas.
- **Feito (10/12/2026):** `pnpm images:hd` (`scripts/import-hd.mjs`) gerou `original-green-hd-{296,443,591}` (591×1440, WebP/AVIF) e `src/data/hd-images.generated.ts`; `CanIllustration` ganhou `hd`, usado na hero; os cards seguem com o packshot. `download-images.mjs` agora preserva a seção de IA do `CREDITS.md`. Lighthouse mobile depois das duas fatias: perf 74 · LCP 4,1 s · CLS 0,248 (base: 38 · 5,9 s · 0,236); CLS segue pendente para F3/F4.

### F3 · Abertura
- **Objetivo:** introdução curta que vira a hero.
- **Resultado:** sequência ~2,5 s (mobile ~1,8 s), "Pular" + Esc, roda 1× por sessão, não roda com movimento reduzido; rolagem liberada assim que termina ou é pulada.
- **Arquivos:** `src/components/Intro.tsx` (novo) ou dentro de `Hero.tsx`, `src/data/story.ts`.
- **Pronto quando:** LCP não piora vs. F0; recarregar na mesma sessão não repete; foco e teclado ok.

- **Feito (10/12/2026):** `Intro.tsx` (overlay `fixed` abaixo do aviso/cabeçalho: riscos verdes desenhados em código por `clip-path`, preto recolhe em diagonal e libera a entrada da hero; ~2,2 s no desktop, ~1,6 s no celular). Ligada por script inline no `<head>` (`INTRO_BOOT_SCRIPT` em `story.ts`) que põe `data-intro` em `<html>` antes do primeiro paint: 1× por sessão (`sessionStorage`), nunca com movimento reduzido, `?intro` força o replay. Sem JS a camada não aparece; com JS quebrado some sozinha em 7 s (CSS). "Pular abertura" (botão ≥ 44 px) e Esc encerram na hora, destravam a rolagem e levam o foco ao `#conteudo`. A hero espera o evento `monster:intro-reveal` (ou `-end`) para rodar a entrada. `html { scrollbar-gutter: stable }` evita salto ao travar a rolagem. **Medição (build local, throttling real):** perf 83 · LCP 2,0 s · CLS 0,009 · A11y 100 (iguais à F4; o CLS 0,6 do modo simulado é o mesmo artefato do emulador, em layout real de 390 px o CLS é 0,007). Não testado: Safari iOS/Chrome Android (F15).
- **Substituída (10/12/2026, decisão de Matheus):** o overlay rodava só 1× por sessão, travava a rolagem e atrasava a entrada da hero ("não compensa"). `Intro.tsx`, `INTRO`/`INTRO_BOOT_SCRIPT`, `INTRO_COPY` e o CSS `.intro-ui` foram removidos. As faixas verdes agora fazem parte da entrada da hero (`.hero-slashes`, só `transform`, visíveis apenas durante a timeline), que roda em todo carregamento (~1,4 s): faixas → título em máscara → lata com `back.out` e onda de choque → seletor (bolinhas entram da direita, uma por uma, com giro e salto) → informações da lata, dica, selo, texto (máscara) e cada botão em cascata. Movimento reduzido: nada anima, composição final direta. **Sem "montado antes" (10/12/2026):** o HTML do servidor chegava com a hero pronta e só depois o GSAP escondia e animava. Agora um script inline no `<head>` (`HERO_ENTRY_SCRIPT`) põe `data-hero-pending` em `<html>` antes do primeiro paint; o CSS oculta (`visibility`) os itens da entrada, e a timeline remove o atributo depois de posicioná-los no estado inicial. Rede de segurança: reaparecem sozinhos em 2,5 s se o JS falhar. Custo: o LCP (lata) passa a esperar a hidratação. **Abertura com N (10/12/2026, opção escolhida por Matheus):** as faixas deram lugar a um N verde (desenho próprio, geométrico, sem lembrar a garra do logo) traçado em três golpes (`scaleY` dentro de formas por `clip-path`) sobre o fundo escuro da hero; a diagonal se alarga e o fundo, em duas metades cortadas na mesma diagonal (`.hero-intro-half`), se afasta e revela a cena (~0,85 s até abrir, ~2,2 s no total). Antes do JS o fundo da abertura já cobre a hero. Título entra por corte inclinado no ângulo da diagonal; brilho atravessa o botão principal ao fim. A entrada começa quando o navegador fica ocioso após a hidratação (máx. 350 ms), para não engasgar. Seletores mantidos no ritmo anterior. **N → M de garra (10/12/2026, pedido de Matheus):** o N virou o M de garra da lata (`CLAW_M` em `brand.ts`, três traços riscados de cima para baixo por `clip-path`, tranco com tremor, garras se esticam e somem, fundo abre ao meio). **Desenhado à mão (polígonos SVG), aprovado por Matheus como definitivo (10/12/2026):** não há arquivo oficial disponível; trocar só se ele enviar o SVG. "MONSTER" do fundo nasce letra por letra, do centro para as pontas. **Ajustes mobile (10/12/2026):** "MONSTER" do fundo centralizado atrás da lata (não mais atrás do título); dica "toque na lata" ao lado da lata, em linhas curtas, sem traço; seletor mobile mostra só bolinhas e nome (rótulo e linha só no desktop), o que liberou espaço para a lata (reserva 469 → 433 px, teto 40 → 46 svh; em 375×667 a lata foi de ~200 para ~245 px); bloco do seletor 8 px mais longe do dock; M da abertura limitado a 78vw. Texto e botões da hero seguem só no desktop (decisão de Matheus: não cabem). `.hero-m` e `.hero-ghost` ganharam invólucros para o posicionamento: o GSAP perdia o `translate(-50%)` do CSS ao animar o próprio elemento (M descentralizado). Indicador de dev do Next desligado (`devIndicators: false`).

### F4 · Hero nova
- **Objetivo:** Original Green protagonista.
- **Resultado:** palavra gigante atrás, camadas de parallax (riscos/faíscas/gotas em código), brilho que passa na lata, título curto, CTAs; mantém cursor e surpresa.
- **Arquivos:** `src/components/Hero.tsx`, `src/data/copy.ts`, `src/app/globals.css`.
- **Pronto quando:** composição validada em 1440, 1024, 768, 390; LCP < 2,5 s.

- **Feito (10/12/2026):** palavra gigante (`HERO.ghost`), 3 camadas de parallax (faíscas e gotas em código, pausam fora da tela), brilho em máscara (ativado depois da entrada), lata em `CanAnchor id="hero"`, hero em `sceneMedia`/`sceneTrigger`, entrada sem `opacity:0` na lata. **Lighthouse mobile (build local):** com throttling real (devtools) perf 88 · LCP 2,0 s · CLS 0,01 · TBT 410 ms; no modo simulado padrão perf ~77 · LCP 3,6 s · CLS 0,24, mas esse CLS é artefato do emulador (primeiro paint com a faixa de aviso numa linha só; num layout real de 412 px o header não se move — medido em iframe). Desktop 99 · LCP 0,9 s · CLS 0.

### F4a–F4d · Hero com seletor de latas (inserida em 10/12/2026, antes da F5)
- **Origem:** nova referência (site conceitual "Brisa": lata central, seletor de sabores na hero, atmosfera inteira trocando com o produto). Decisões de Matheus: seleção **atravessa a rolagem até o Raio-X** (sem dados conferidos → Original Green como lata-guia, com flash); **4 latas, uma por linha** (Original Green, Ultra Watermelon, Mango Loco, Ice Tea Limão); **Favoritos (F10) recompostos** como outra coisa; **textos só com dados reais** (nome oficial, frase da linha, fatos conferidos).
- **Estado:** `src/lib/selection.ts` (`selectedId`, `useSelectedId`) e `src/data/hero-lineup.ts`. Consumidores: Hero (F4b–c), CanStage (F5), Linhas (F7). (O Fechamento deixou de ler `selectedId` em 14/12/2026, ver F13.)
- **F4a:** dados e estado, sem mudança visual. **F4b:** layout desktop/mobile com seletor (troca simples, sem animação; miniaturas são links para a página do produto sem JS). **F4c:** troca animada (tema, lata, onda, motivo, info, pré-carga, teclado, swipe). **F4d:** parallax de scroll coerente e âncora lendo `selectedId`; atualizar HANDOFF.
- **F4a feito (10/12/2026):** `hero-lineup.ts`, `selection.ts`, `heroLineup()` em `lib/products.ts`. Auditoria de resolução (foto do card, largura × altura): Original Green 286×716 (HD 591×1440), Ultra Watermelon 358×901, Mango Loco 286×714, Ice Tea Limão 400×934. Numa lata de ~76svh (≈ 680 px) só a Original Green fica nítida em tela 2×; as outras ficam suaves (aceito até chegarem as fotos em alta).
- **F4b feito (10/12/2026):** `Hero` recebe `products` (lista da F4a) e lê `useSelectedId`. Desktop: título à esquerda (menor), lata ao centro, seletor à direita (4 miniaturas redondas, contador, nome, linha, até 2 fatos conferidos com "Segundo a página oficial", "Ver lata"). Mobile: lata menor, miniaturas + nome + linha acima do dock; o parágrafo de apoio e os CTAs da hero ficam só no desktop (o dock já tem o CTA). Troca ainda **sem animação** (tema e lata mudam direto, `data-atmo` atualizado, cabeçalho segue). Miniaturas são `<a href>` para a página da lata (sem JS navegam; com JS selecionam; ctrl/cmd-clique abre normalmente). **Desvio do plano:** lista de links com `aria-current`, não tablist; setas de teclado entram na F4c. `HERO.productId` removido; `HERO.eyebrow` virou "Catálogo Brasil". Verificado em ~440 px e em iframe 1440×900; lint, tsc e build ok. Pendente: conferir 1024/768/360 e Lighthouse na F4c.
- **F4c feito (10/12/2026):** hover (só mouse, 70 ms de intenção), clique, setas/Home/End e swipe horizontal na lata (celular) trocam a lata. A anterior sai e a nova entra em **órbita** (arco de 0,8π, escala/rotação por profundidade, 1,15 s, direção conforme a ordem); durante a órbita só o último pedido é guardado. Tema interpola em 0,9 s (`applyTheme`, fora do contexto do `useGSAP`), onda de choque, pulso do brilho, bloco de info em stagger. Reduzido: troca instantânea. **Não feito:** crossfade do motivo da linha (exige extrair `Motif` do `LineBand`; fica para a F14 ou F7). **Pedidos junto:** faixa de aviso do topo removida (aviso só no rodapé; `CLAUDE.md`, HANDOFF e este plano atualizados; `--notice-h` virou `--top-h`) e cabeçalho em pílula de vidro flutuante.
- **F4d feito (10/12/2026):** `CanAnchor` ganhou `productId` (`data-can-product`), usado pela âncora da hero; ao rolar, seletor/título/CTAs somem com `autoAlpha` (deixam de receber hover); removido o pulso do brilho na troca (brigava com o parallax de scroll); helpers `hasFacts` e `xrayProductFor` em `lib/products.ts` (regra do Raio-X); HANDOFF atualizado. Corrigido `<p>` dentro de `<dl>` (a11y). **Contrato para a F5:** o CanStage lê `useSelectedId()` + o retângulo da âncora `hero`; a troca só acontece com a hero visível. **Lighthouse (build local, throttling real):** mobile perf 80 · LCP 2,4 s · CLS 0 · TBT 530 ms · A11y 100; desktop perf 98 · LCP 0,2 s · CLS 0 · A11y 97 (restantes: `label-content-name-mismatch` em links do cabeçalho/cards, anteriores a esta fatia). Base F0: mobile 38 · 5,9 s · 0,236. TBT mobile sobe de 410 para 530 ms com o seletor: atenção na F15.
- **Dados do Raio-X (10/12/2026):** Ultra Watermelon (10 kcal · 147 mg · 0 g) e Mango Loco (237 kcal · 147 mg · 57 g) conferidos por Matheus colando o texto das páginas oficiais (o site bloqueia leitura automática, 403). As 4 latas do seletor agora têm dados: o Raio-X (F6) adapta lata, cores e números a todas, e o fallback para a Original Green fica só como rede de segurança. Volume (473 ml) informado por Matheus em 11/12/2026; pendente só a porção de referência.
- **Assets (opcional):** só a Original Green tem versão em alta. Para nitidez em retina: Ultra Watermelon, Mango Loco e Ice Tea Limão com ≥ 1400 px de altura e fundo transparente (IA só com aprovação).

### F5 · CanStage + capítulo Original
- **Objetivo:** a lata atravessa hero → capítulo.
- **Resultado:** `CanStage` interpolando entre âncoras; capítulo fixado com as palavras do manifesto e flash verde; fallback por âncoras.
- **Arquivos:** `src/components/CanStage.tsx` (novo), `src/components/Manifesto.tsx` (vira capítulo), `src/app/page.tsx`.
- **Pronto quando:** sem salto ao redimensionar/girar o celular; reduzido e sem JS mostram tudo; texto nunca cobre a lata.
- **Feito (10/12/2026):** `CanStage.tsx` (camada fixa `z-39`, uma lata da `selectedId`; fase A na rolagem da hero com crossfade de 4 % e viagem até a âncora `original`; fase B no pin do capítulo com giro 0→15° e saída para cima nos últimos 20 %, decisão de Matheus). Medidas no desktop 1920×929: a lata coincide com a âncora no início do pin e some ao fim. `Manifesto` virou o capítulo (âncora, palavras empilhadas, flash verde); `CHAPTER` em `story.ts`; o Hero perdeu o tween de rolagem da lata (`data-can-frame` marca o quadro). Lint, tsc e build ok; console sem mensagens. **Não testado:** mobile real (390/360), movimento reduzido e sem JS no navegador, Lighthouse, Safari/Android. O Raio-X (F6) devolve o stage à lata no fim do capítulo. **Revisto em 15/12/2026 (decisão de Matheus):** o fundo deixou de virar verde-sinal chapado (brigava com a lata e deixava a seleção de texto escura); fica preto, e o clímax usa clarão, brilho e riscos (`clip-path`) no acento da lata escolhida (`darkThemeFor`, com a cor da linha como reserva para acentos escuros: Ultra White e Peachy Keen). `SIGNAL_THEME` ficou sem uso na seção.

### F6 · Raio-X
- **Objetivo:** dados reais com encenação.
- **Resultado:** dados de `products.ts` (só conferidos) com linhas-guia animadas e nota de fonte.
- **Arquivos:** `src/components/CanXray.tsx` (novo), `src/data/products.ts` (leitura).
- **Pronto quando:** nenhum número fora dos dados; leitura linear para leitor de tela.
- **Feito (10/12/2026):** `Xray.tsx` (`#raio-x`, fixada: 130 % desktop, 110 % mobile; `XRAY` em `story.ts`, textos em `copy.ts`). Mostra só fatos com valor da lata do `selectedId` (`xrayProductFor`), acento da lata sobre fundo escuro (contraste ≥ 8:1 nas 4 latas), nota com a data de `verifiedAt`. Desktop: lata ao centro, 2 dados de cada lado com linha-guia até a lata; mobile: lata no topo e lista 2×2 com tique vertical. Sem contagem animada (nenhum número é interpolado). O `CanStage` ganhou as fases: capítulo (giro) → viagem até a âncora `raio-x` enquanto o capítulo sai → sobe e desce → sai para cima aos 80 % do pin (a F7 a recebe). **Mudança:** a saída para cima da F5 passou do fim do capítulo para o fim do Raio-X. Testado em 1920×929 e iframe 390×844. **Não testado:** movimento reduzido no navegador, 360×780, Safari/Android, Lighthouse. **Revisão mobile (10/12/2026, feedback de Matheus):** (1) a lata do stage ficava ~58 px fora do centro: o `translate` de CSS era descartado pelo GSAP ao reiniciar; agora o centramento é por `x/y = centro − metade do tamanho`, sem classes de translate; (2) capítulo e Raio-X refeitos para caber entre cabeçalho e dock em 360×640 (altura em `svh`, `justify-center`, `pb` do dock); (3) hero mobile: título menor e lata com altura calculada (`--hero-can-h`) para não cobrir título nem miniaturas; `heroPose` agora usa a razão de alturas; (4) `PinProgress` (barra) nas cenas fixadas; (5) Raio-X: anéis de varredura, colchetes, ponto e pulso na ponta da linha, número que conta até o valor exato (texto final sempre o do dado; leitor de tela lê o valor inteiro), dados todos visíveis antes de a lata sair. **Correção do Raio-X intermitente (10/12/2026):** depois de trocar a lata na hero o Raio-X quebrava (seção fixada no lugar errado, números velhos). Causas: `useGSAP` com `dependencies` não reverte a animação anterior (precisa de `revertOnUpdate: true`) e o contador escrevia `textContent` em nó gerenciado pelo React. Agora o pin é criado uma vez, só o conteúdo é refeito (`revertOnUpdate`), e o número que conta é um elemento à parte (`.xray-num-live`) enquanto o dado exato fica em `.xray-num-final`. Testado 6 trocas seguidas no dev (:3100): pin estável, textos iguais aos dados. **Correção da hero ao voltar (10/12/2026):** ao recarregar a página já rolada (restauração de scroll) ou rolar e voltar, seletor, dica e brilho ficavam invisíveis; o tween de rolagem gravava como início o estado ainda meio-animado pela entrada. Agora o fade da rolagem usa `fromTo` com estado de partida explícito e `immediateRender:false` (Hero e CanStage). **Correção da correção (10/12/2026):** o `fromTo` explícito não bastava: o ScrollTrigger reverte o tween a cada refresh e devolvia o estado inicial da entrada (seletor invisível já na abertura, também no desktop). Agora cada animação tem o próprio elemento: entrada nos itens (`.hero-pick` etc.), fade da rolagem no invólucro `.hero-ui` e, no brilho, `.hero-glow` (entrada) / `.hero-glow-in` (rolagem). Entrada da interface antecipada (começa em 0,4 s, 0,6 s por item). **Regra para as próximas cenas: nunca dois tweens no mesmo elemento e propriedade (entrada + rolagem); use elementos diferentes.** Ressalva: o stage mostra a lata do `selectedId`; se um dia um id sem dados entrar no seletor, o Raio-X mostra a Original Green mas o stage não troca (hoje inalcançável).

### F7 · Explorador de linhas (desktop)
- **Objetivo:** substituir LinesIntro + 4 LineBands por uma cena interativa.
- **Resultado:** abas, troca de lata com direção, atmosfera e motivo interpolados, chips de produtos, link para `/produtos?linha=`; pin com snap (conforme P3).
- **Arquivos:** `src/components/LinesExplorer.tsx` (novo, reaproveitando motivos de `LineBand.tsx`), `src/data/lines.ts`.
- **Pronto quando:** teclado (setas nas abas) e rolagem levam ao mesmo estado; Ultra legível (AA).
- **Feito (10/12/2026):** `LinesExplorer.tsx` (`#linhas-explorer`, pin de 300 % com snap em 4 posições; `LINES_EXPLORER` em `story.ts`). Posições em ordem **cíclica a partir da linha da lata escolhida na hero**; abas na ordem fixa. Estado único `index`: a rolagem o define no pin, a aba/setas/Home/End rolam até o ponto de snap; sem pin (movimento reduzido) a aba troca direto. Troca por CSS (`data-pos`: lata, motivo e palavra-fantasma deslizam), tema por `applyTheme`, texto em stagger (GSAP). Chips trocam a lata em destaque da linha; CTA `/produtos?linha=`. `Motif` extraído para `LineMotif.tsx`. **CanStage:** a Fase D no desktop não some mais (lata sai por cima) e a nova Fase E a faz pousar na âncora `linhas`; `data-can-landed` em `<html>` libera a lata do explorador. No celular segue `LinesIntro` + 4 `LineBand` (F8 os substitui); wrapper `<div id="linhas">` na `page.tsx`; no desktop `#linha-*` é tratado por clique/hash (scroll até a posição). Testado no dev (1470×802): pouso, snap, teclado, aba, `#linha-ultra`, sem ids duplicados, console limpo. **Não testado:** movimento reduzido no navegador, 1024/768, mobile real, Safari/Android, Lighthouse. Sem JS no desktop só a primeira linha aparece (abas viram links para `/produtos?linha=`).

### F8 · Explorador de linhas (mobile)
- **Objetivo:** mesma cena sem pin.
- **Resultado:** abas + swipe com scroll-snap, atmosfera por linha.
- **Arquivos:** `LinesExplorer.tsx`.
- **Pronto quando:** testado em 390 e 360 px, sem conflito com rolagem vertical.
- **Feito (11/12/2026):** o `LinesExplorer` agora serve as duas larguras (opção A). Celular: sem pin; abas no topo (linha rolável, aba ativa centralizada) e trilho horizontal com `scroll-snap` e `overscroll-x-contain`; painéis de 84 % da largura, então o próximo espia à direita (painéis fora de foco a 55 % de opacidade). Um `IntersectionObserver` (limiar 0,6) define o `index`; aba, setas/Home/End e `#linha-*` rolam o trilho (`goTo`). Cada painel tem a própria lata estática (no desktop a lata do stage pousa na âncora `linhas`). O tema interpola igual ao desktop. A cena usa `min-h-svh` (cresce se o texto pedir, sem pin). `#linha-{id}` agora é o id do painel móvel, e o clique em `/#linha-x` (menu) também é tratado. `PinProgress` só no desktop. **Abas na mesma ordem dos painéis (pedido de Matheus, 11/12/2026):** as abas (desktop e celular), o contador "01 / 04" e as setas seguem a ordem cíclica a partir da linha da lata escolhida na hero (a F7 mantinha as abas na ordem fixa). **Pouso no celular (pedido de Matheus, 11/12/2026):** o `CanStage` agora também leva a lata até o explorador no celular: âncora `linhas-m` no 1º painel (que é sempre a linha da lata escolhida na hero) e a Fase E roda nas duas larguras; `data-can-landed` liga com folga de 4 px (`onEnter`/`onLeaveBack`, pois em progresso 0 o ScrollTrigger não chama `onUpdate`). Ao entrar na cena por rolagem normal o trilho volta ao 1º painel (não volta se a entrada veio de aba/`#linha-*`, por 1,5 s). **Correção da lata duplicada no pouso (11/12/2026, feedback de Matheus):** (1) o `data-can-landed` agora é ligado pelo CanStage a partir do progresso da própria fase E (`onUpdate`, ≥ 1), e não mais pela rolagem crua nas duas larguras — o scrub atrasa 0,6 s e a lata do explorador aparecia com o stage ainda a caminho; (2) a regra CSS que esconde as latas do explorador desliga a `transition` (a de 0,9 s em `visibility` mantinha a lata do explorador visível por quase 1 s ao subir); (3) sombras do explorador alinhadas às do stage. Medido a cada quadro em 4 trajetos (descer/subir, rápido/curto) no desktop (1200 px) e no celular (390 px): nenhum quadro com duas latas e nenhum sem lata. **Polimento da troca de linha (11/12/2026, feedback de Matheus):** (1) o pin do desktop caiu de 300 % para 180 % (~60 % da altura por linha, ainda com snap); (2) o fundo não interpola mais as cores (passava por cinzas e piscava, pior entre claro/escuro, como Ultra e Dragon Tea): cada linha tem uma camada de fundo e a da linha ativa sobe e é revelada por `clip-path: circle()` a partir da lata (desktop 72 % 50 %, celular 50 % 28 %), com as cores de texto/acento trocando no meio do corte (`applyTheme` 0,3 s); (3) lata antiga sai em 0,3 s antes de a nova entrar (atraso de 0,15 s, 0,7 s), sem as duas visíveis na mesma posição; movimento reduzido: troca direta. **Latas "tombando" (11/12/2026, feedback de Matheus):** causa real: no Tailwind 4 `translate-*` e `rotate-*` são as propriedades CSS `translate`/`rotate`, que `transition-[transform,…]` não cobre — as latas e as palavras-fantasma do explorador saltavam de estado (giro de −24°/+14°, deslocamento de 45 %). Agora `transition-[translate,rotate,opacity,visibility]` / `[translate,opacity]`, deslocamento de 26 % e giros pequenos (−12° a −3°, ativa em −6°). **Regra: ao animar `translate`/`rotate`/`scale` por classe, listar essas propriedades (não `transform`) na transição.** Também: o `sizes` da lata do explorador é igual ao do stage (mesmo arquivo de imagem, sem recarregar no pouso) e `CanIllustration` ganhou `eager` (as latas do explorador não são lazy); o texto novo espera 0,27 s (troca das cores) para entrar. **Saída do Raio-X mais curta (11/12/2026, pedido de Matheus):** a lata não sobe mais quase uma tela para depois descer até o explorador; a saída é só um impulso de 10 % da altura (escala 0,92, giro 10°) e a Fase E parte dessa pose (`exitPose` no `CanStage`). Celular medido: sobe ~57 px e segue direto ao painel. **Pouso no celular sem salto (11/12/2026):** no celular a seção não é fixada e continua subindo depois do pouso; com o scrub de 0,6 s a lata chegava tarde e saltava ~67 px ao passar do stage para a lata do painel. A Fase E agora usa `scrub: true` no celular (desktop segue 0,6, o pin segura a seção). Medido com rolagem lenta: salto de 67 px → 1 px. **Removidos:** `LinesIntro.tsx`, `LineBand.tsx`, `LINES_COPY.count`/`fanItem` e `lineCount`. Testado em iframe 390 px no dev: `#linha-ultra`, clique na aba, seta com volta, rolagem manual do trilho sincronizando aba e tema, desktop sem regressão, console limpo. **Não testado:** 360×780, swipe com toque real, movimento reduzido no navegador, Safari iOS/Chrome Android, Lighthouse, sem JS (F15).

### F9 · Momento Dragon Tea
- **Resultado:** cena "infusão" + ideograma + selo girando; dados conferidos; lata própria.
- **Arquivos:** `src/components/DragonTeaMoment.tsx` (novo), `src/data/lines.ts`/`story.ts`.
- **Pronto quando:** reduzido mostra estado final; contraste AA no dourado.
- **Feito (11/12/2026):** `DragonTeaMoment.tsx` (`#dragon-tea`, `data-nav="linhas"`, tema da linha Dragon) entre o explorador e os Favoritos; `DRAGON` em `copy.ts` e `DRAGON_TEA` em `story.ts`; cena marcada `built`. Decisões de Matheus: infusão + ideograma (P5), Limão + Pêssego (a foto do Pêssego chegou depois, em 11/12/2026) com chips que trocam a lata e os dados, selo "Chá gelado · sem gás · 473 ml" (o Pêssego também tem 473 ml, informado por Matheus em 11/12/2026). Infusão: camada de chá com `clip-path: polygon` em onda (nível sobe, onda se acalma no topo). Ideograma 茶: contorno revelado por `clip-path` de cima para baixo e depois o preenchimento (só clip-path/opacity, sem `stroke-dashoffset`). Lata própria balança em `rotation`; selo gira devagar (36 s/volta) só com a cena na tela. Desktop: pin de 80 % (a infusão começa com a cena entrando, a 55 % da tela; encurtado em 11/12/2026 a pedido de Matheus); celular: sem pin, infusão presa à entrada. Dados: os do catálogo (cópia de out/2026) com nota "a reconfirmar" na cena. Título "Chá gelado, sem gás" marcado como texto provisório (TODO). Testado no dev (desktop 1920 e iframe 390): infusão, glyph, troca de sabor, sem overflow lateral, console limpo. **Não testado:** movimento reduzido no navegador, 360 px, Safari/Android, Lighthouse, sem JS. **Pendente:** foto do Limão em alta (P1). Pêssego com foto (enviada em 11/12/2026) e 269ML removido do catálogo (16 produtos).
- **Removida (11/12/2026, decisão de Matheus):** a seção exclusiva do Dragon Tea saiu da home. Apagados `DragonTeaMoment.tsx`, `DRAGON` (`copy.ts`), `DRAGON_TEA` e a cena `dragon-tea` (`story.ts`). A linha Dragon Tea continua no explorador de linhas, no catálogo e nas páginas de produto; os dados de Limão e Pêssego seguem em `products.ts`. O componente pode ser recuperado do commit `efd8ed8`.

### F10 · Favoritos recomposto
- **Resultado:** `FavoritesShowcase` com nova composição e flash de troca; comportamento de tablist mantido.
- **Pronto quando:** sem regressão de teclado/arraste.
- **Feito (11/12/2026):** decisões de Matheus: **Faixa no desktop e Vitrine no celular** (primeiro houve um alternador visível com os dois modos; Matheus preferiu a mistura e o alternador saiu), **sem pin**. As duas composições vão no HTML e o CSS (`dk:`) mostra uma só (funciona sem JS e sem salto na hidratação). `FavoritesShowcase` é o contêiner: estado comum `index/dir/n/src`, fila que guarda só o último pedido durante a troca animada (só no celular), setas e contador comuns, fundo por lata revelado por `clip-path: circle()` a partir da lata/cartão visível + lampejo curto no acento; cores por `applyTheme` no meio do corte. `FavoritesStrip` (desktop): 6 cartões com o tema da própria lata, lata saindo do topo, tag/número/nome embaixo (texto nunca sobre a lata); ativo por hover (70 ms, só mouse) e foco; setas/teclado (← →) rolam o trilho só quando a troca vem da navegação; arraste com mouse (cancela o clique); cada cartão abre a lata. `FavoritesStage` (celular): lata com sombra de chão, nome-fantasma em contorno, informações, miniaturas em tablist (grade de colunas iguais, `grid-flow-col auto-cols-fr`: a primeira na borda esquerda e a última alinhada à seta da direita, qualquer que seja a quantidade; sem rolagem); troca: a antiga cai, a nova sobe com `back.out`, fantasma no sentido oposto; swipe e toque na lata mantidos. A lista-índice com hover da Vitrine no desktop foi descartada junto com o alternador. **Desvios do plano da fatia:** cartões inativos não ficam a 70 % de opacidade (contraste do texto); só a lata fica a 80 % e o cartão encolhe (`scale .93`); sem `aria-current` nos cartões. **Cuidado registrado:** `drop-shadow` grande nas latas dentro do trilho com `overflow` aparecia como faixa retangular sobre fundo claro (Ultra White); desfoque reduzido. Testado no dev (desktop 1470×802 e iframe 390×844): hover e setas na Faixa, troca animada na Vitrine, atmosfera do cabeçalho, sem rolagem lateral, console sem erros do app. **Não testado:** fila com toques muito rápidos medida quadro a quadro, movimento reduzido no navegador, 360 px, toque real, Safari/Android, Lighthouse, sem JS.

### F11 · Parede de latas + catálogo em /produtos
- **Resultado:** cena com as 16 latas e CTA; `ProductGrid` só em `/produtos`; links `/#produtos` atualizados em todo o site (Header, Dock, Menu, Footer, detalhe).
- **Arquivos:** `src/components/CanWall.tsx` (novo), `src/app/produtos/page.tsx`, `src/data/copy.ts`.
- **Pronto quando:** nenhum link quebrado; `?linha=` funciona.
- **Feito (11/12/2026):** `CanWall.tsx` (`#todas`, `data-nav="produtos"`) entre Favoritos e Universo; `ProductGrid` saiu da home (segue em `/produtos`, com `?linha=`). Links para `/produtos` já estavam atualizados. **Decisão de Matheus: composição "Faixas"** (a "Grade" e o alternador foram removidos): uma faixa por linha, com tema e palavra-fantasma da linha, cada uma com o próprio `data-atmo` (o cabeçalho acompanha por rolagem). **Movimento:** a faixa abre por `clip-path`, o título sobe numa máscara, as latas caem em cascata (`back.out`), a palavra-fantasma tem parallax por scrub; hover/foco levanta a lata, acende um brilho no acento e colore o nome. **Celular:** trilho horizontal com `scroll-snap` centralizado, máscara de bordas, dica "Deslize →", escala/opacidade das latas conforme a distância ao centro (rAF, só `scale`/`opacity`) e arraste com mouse. **Ajustes (11/12/2026, pedido de Matheus):** sem selo ★ Favorito na parede; navegação (cabeçalho, menu e rodapé) na ordem da página, Início · Linhas · Produtos · Universo, e a seção Favoritos passa a contar como parte de "Linhas" (`data-nav="linhas"`). **Catálogo `/produtos` (11/12/2026, pedido de Matheus):** link visível "← Voltar ao início" no topo, e o CTA do cabeçalho/dock vira "Voltar ao início" nessa rota; abertura animada (título em máscara, texto e filtros em cascata, palavra "Catálogo" com parallax); cards entram com giro leve; chips com hover/press; contador troca com `animate-tick`; brilho que atravessa o card no hover. **Bug corrigido:** a faixa (item de `grid`) crescia até a largura do conteúdo (868 px numa tela de 485), então o trilho não rolava; agora `grid-cols-[minmax(0,1fr)]` + `min-w-0`. Testado no dev em ~485 px: entrada, rolagem lateral, efeito de centro, sem rolagem da página, console do app limpo. **Não testado:** desktop largo, movimento reduzido, 360 px, toque real, Safari/Android, Lighthouse, sem JS.

### F12 · Universo compacto
- **Resultado:** marquee inclinada + 3 manchetes reais + placeholders; dados em `universe.ts`.
- **Pronto quando:** placeholders identificados; nada de mídia baixada.
- **Feito (14/12/2026):** `UniverseCompact.tsx` substitui o `UniverseGrid` (removido). Mistura decidida por Matheus após teste A/B: faixa inclinada (−2°) com as categorias, **categorias mantidas como filtro** (Todos, Surf, Skate · BMX · Moto X, Vídeos, Atletas, Música), 3 manchetes reais (Yago Dora em destaque), bloco de vídeo oficial e espaços reservados (Atletas, Música) filtráveis. **Sem botão para o site oficial** (a pedido). Vídeo: embed `youtube-nocookie` que só carrega no clique (World Drift Day, do canal global @MonsterEnergy, escolhido por Matheus). **Fotos das 3 manchetes baixadas** da página de notícias do site oficial a pedido de Matheus (1 pedido por vez, URLs lidas da página; origem em `CREDITS.md`; permissão de uso a verificar) e links dos cartões apontando para cada matéria. Capa do vídeo: miniatura oficial do YouTube (clique em qualquer ponto toca). Atletas: foto de destaque da página oficial de atletas. Música: **ilustração gerada por IA** (SVG em código, sem logo), aprovada por Matheus em 14/12/2026, porque o site brasileiro não tem conteúdo de música. Origens em `CREDITS.md`. Dados derivados de `universe.ts`. Testado no dev (desktop 1905): filtros, sem overflow, console limpo. **Não testado:** celular/360 px, movimento reduzido, Safari.

### F13 · Fechamento
- **Decisão de Matheus (14/12/2026):** **manter** a seção final como está (duas esteiras de latas rolando para o lado, título, "Abrir catálogo" e "Me surpreenda ✦"). O leque de 4 latas com `selectedId` no centro foi descartado (testado e desfeito). A fatia vira só uma **correção**.
- **Problema:** cada fileira tem metade do catálogo (8 latas) em 2 cópias e a animação anda 50 %. Em telas largas (~1900 px+) as 2 cópias não cobrem a tela e, ao longo do laço, sobra espaço vazio num dos lados.
- **Resultado:** `EndMarquee` com as **16 latas em cada fileira** (a segunda em ordem invertida, sentido oposto) e a lista repetida **4×** (cada metade do laço fica maior que a tela até ~3100 px; medido no desktop: 3134 px de meia volta). Mesmo visual, mesma velocidade das latas (as durações crescem proporcionalmente: `--animate-marquee-long` 160 s e `-reverse` 184 s; as esteiras do Universo seguem com `--animate-marquee`). Cópias além da primeira ficam fora da árvore de acessibilidade e fora da ordem de tabulação; pausa no hover e `motion-reduce` mantidos.
- **Arquivos:** `src/components/EndMarquee.tsx`, `src/app/globals.css`.
- **Pronto quando:** em 1440, 1920 e 2560 px (e 390 px) nenhuma fileira mostra espaço vazio em qualquer ponto do laço; nada mais na seção muda; console limpo.

### F14 · Transições e polimento
- **Resultado:** separadores (P8), ajuste de tempos e easing entre cenas, decisão P4, cursor nas novas cenas.
- **Feito (15/12/2026):** `SceneSeam.tsx` (separadores de altura 0, `aria-hidden`, z-10 abaixo do CanStage: não mexem em layout, pins nem medições): `band` (faixa inclinada, nomes reais das linhas em `LINE_MARQUEE`) entre Linhas e Favoritos; `tear` (borda rasgada, polígono em `TEAR` no `story.ts`, cor do fundo base) no fim dos Favoritos. `BandMarquee.tsx` extraído da faixa do Universo (que passou a usá-lo). `data-cursor` nos links da Parede de latas. P4: rolagem nativa; P8: rasgo + marquee. Testado no dev (desktop): emendas ok, sem overflow lateral, console limpo. **Não testado:** celular, movimento reduzido, sem JS (F15-B). **Adiado:** crossfade do motivo da linha na hero (a hero não usa `LineMotif`; exigiria recompor a cena) e padronização de tempos em constante `MOTION` (durações atuais já coerentes: expo.out 0,9–1,2 s na entrada, power3.out 0,6 s em trocas); decidir na F15-C.

### F15 · Dados dos produtos, QA e Impeccable
Última fatia do plano. Dois blocos, nesta ordem (cada um pode virar commits próprios).

**A · Informações que faltam nos produtos**
- **Situação:** **Concluído em 15/12/2026:** os 16 produtos têm descrição e dados, colados por Matheus da página oficial (o site bloqueia leitura automática). Sem TODO de dado em `products.ts`; a porção de referência não é informada pela página.
- **Como:** ler a página oficial de cada produto, **1 pedido por vez, sem contornar bloqueio e sem adivinhar URL** (regra do `CLAUDE.md`; `scripts/check-official-links.mjs` confere os links). Descrição reescrita em palavras próprias, dados só conferidos (calorias, cafeína, açúcares, volume, ingredientes, avisos), `verifiedAt` e fonte preenchidos. **Nada inventado**: o que a página não trouxer continua "a importar" + TODO. Se o site bloquear (403/429/captcha), para e avisa; Matheus decide (envio manual).
- **Arquivos:** `src/data/products.ts` (só dados), HANDOFF §8 (contagem de produtos completos).
- **Pronto quando:** todo produto com dado conferido mostra o dado; os que ficarem sem continuam sinalizados; nenhuma cópia de texto oficial literal; Raio-X e fichas sem regressão.

**B · QA + Impeccable (bloco único, decidido em 15/12/2026)**
Os antigos blocos B (QA) e C (Impeccable) foram unidos: o Impeccable também cobre acessibilidade (a11y), responsividade, contraste e usabilidade, então usamos a skill ao máximo e o QA manual cobre só o que ela não faz. Ordem:
1. **Audit e critique do Impeccable** na home e em `/produtos` (a11y, responsividade, tema, hierarquia, usabilidade). Os achados vêm listados por prioridade e **Matheus decide antes de qualquer correção**.
2. **Correções aprovadas** (polish do Impeccable). Respeitam as regras do projeto: animar só `transform`/`opacity`/`clip-path`, tema por variáveis, sem texto fixo em componente, sem imagens novas. Mudanças que fujam do plano ou toquem o conceito visual aprovado esperam decisão.
3. **Verificação do que a skill não cobre**, depois das correções, para que as medições valham para a versão final: teclado, foco e leitor de tela de verdade; movimento reduzido no navegador; página sem JS; Lighthouse vs. F0; `pnpm contrast` (16 temas); larguras 1440/1024/768/390/360 (e 2560 para as esteiras do fechamento); Safari iOS e Chrome Android reais (Matheus abre nos aparelhos); console sem warnings.
- **Pendências herdadas do que foi marcado "não testado" nas fatias F3–F13** entram na etapa 3 como itens da lista.
- **Pronto quando:** achados críticos e altos resolvidos ou decididos por Matheus; Lighthouse e `pnpm contrast` registrados; plano e HANDOFF atualizados.

## 10. Assets

**Disponíveis:** fotos (packshots de varejo, frente) de 15 latas em `public/img/products/` (AVIF/WebP, ~286–426 px de largura, alpha); SVG provisório para Pêssego e 269ML; fontes Anton/Archivo/JetBrains Mono; motivos em código (riscos, anéis, manchas, 茶, grão); logo oficial liberado por Matheus (ver memória/decisões v1).

**Necessários / desejáveis:**
| Asset | Prioridade | Origem |
|---|---|---|
| Original Green em alta (≥ 1400 px de altura, fundo transparente ou branco) | Alta (F4) | ✔ Recebida: gerada por IA, aprovada (ver CREDITS.md); importar na F2 |
| Dragon Ice Tea Limão e Pêssego em alta | Média (F9) | Matheus envia |
| 1 lata em alta por linha (Ultra, Juice) | Média (F7) | Matheus envia |
| 269ML (foto) | Baixa | Matheus envia |
| Texturas: riscos rasgados, faíscas, gotas, grão | — | Desenho próprio em SVG/CSS |
| Separadores (borda rasgada, marquee) | — | Código |
| Atletas, eventos, vídeo, música | Fora de escopo | Placeholders (regra) |

## 11. Pendências e próximos passos

1. **Decisões abertas:** P1 encerrada (15/12/2026, decisão de Matheus): as 3 latas restantes ficam com o packshot oficial.
2. **F14:** implementada (🔵); restam o crossfade do motivo na hero e a constante `MOTION`, adiados.
3. **F15-B:** QA + Impeccable em bloco único (audit, correções aprovadas, verificação manual).
4. Pendências herdadas do `design/HANDOFF.md` §14 continuam válidas (permissão das fotos, descrições oficiais, links, contraste dos 16 temas).
