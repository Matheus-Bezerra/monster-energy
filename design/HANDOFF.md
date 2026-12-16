# Monster Energy Brasil · Experiência digital conceitual · Handoff para o Claude Code

**Natureza:** redesign conceitual independente, não solicitado, sem vínculo ou aprovação da Monster Energy. Projeto de estudo e portfólio de Matheus Bezerra.
> **Refatoração imersiva (10/12/2026):** a home está sendo refeita conforme `docs/plano-refatoracao-monster.md`, que **prevalece sobre este documento** onde divergirem. Este handoff passa a ser referência ajustável, não especificação. Seções já substituídas pelo plano: **§7** (estrutura da página), **§9** (interações e movimento da home), **§10** (responsivo da home) e **§12** (componentes e rotas da home: catálogo completo vai para `/produtos`). Continuam valendo: regras de conteúdo e dados (§2, §3, §8), direitos (§16) e pendências (§14). Ao mudar algo numa fatia, atualize aqui também, marcando o que foi substituído.

**Status:** protótipo navegável **versão 1 (10/12/2026)**. Ainda não passou pela revisão de Matheus. Os itens da seção 2 marcados "a confirmar" precisam de resposta antes (ou durante) a implementação.

## 1. Como ler este pacote

- `index.html` é o protótipo da v1 (HTML, CSS e JS em um arquivo; usa GSAP, ScrollTrigger e Flip por CDN e fontes por CDN). É a fonte de verdade de layout, tokens, dados e movimento.
- Se o protótipo contradisser este documento, siga este documento e avise.
- **Não implemente a "casca de protótipo".** Ficam de fora: a barra superior de controle (`.studio`), os botões Desktop/Mobile, a moldura de celular de 390 px, as etiquetas de anotações (`.ntag`, `data-note`), a "Ficha" (`.ficha`) e o atalho H. Eles só existem para avaliar o protótipo.
- O protótipo rola dentro de um contêiner (`#vp`), não na janela. Na implementação, a rolagem é da janela (`window`), e o ScrollTrigger usa o scroller padrão. As faixas responsivas do protótipo usam container query sobre o "dispositivo"; na implementação viram media queries ou container queries sobre a viewport.

## 2. Decisões

### Definidas no briefing
| Tema | Decisão |
|---|---|
| Linhas | Monster Energy, Monster Ultra, Juice Monster e Dragon Tea. Dragon Tea tem presença visual e navegação próprias e seus produtos aparecem no catálogo. |
| Favoritos dos fãs | É uma **seleção de produtos**, não uma linha. |
| Identidade | Parte da Original Green (fundo escuro, verde, alto contraste, tipografia forte) e muda de cor, luz, textura e atmosfera conforme a lata e a linha. |
| Aviso | "Projeto conceitual independente para estudo e portfólio. Não possui vínculo ou aprovação da Monster Energy." visível no rodapé. ~~Faixa discreta no topo~~ removida por decisão de Matheus (10/12/2026). |
| Conteúdo | Não inventar rótulos, sabores, ingredientes, dados nutricionais, promessas de efeito, parcerias, pessoas, eventos ou notícias. |

### A confirmar por Matheus
| # | Tema | Proposta da v1 |
|---|---|---|
| 1 | Frase da abertura | "Entre no universo Monster." (provisória do briefing) |
| 2 | Palavras da transição | "Pista. Onda. Palco. Rua." e a frase "Esporte, música e cultura de rua: o território onde a marca vive." (textos meus, provisórios) |
| 3 | Frases de cada linha | Textos curtos meus ("texto provisório"). Só o Dragon Tea tem base oficial (resumo das páginas de produto). |
| 4 | Fechamento | "Encontre seu próximo favorito." (provisório do briefing) |
| 5 | Detalhe do produto | Painel sobre a página na v1. Proposta: também página própria por produto (seção 12). |
| 6 | "Contato" no menu | Vira "Oficial ↗" (leva ao site oficial, onde ficam os canais reais). |
| 7 | Logotipo | A v1 usa só o nome em tipografia (Anton), sem a marca gráfica. Decidir como tratar o logo no case. |
| 8 | Latas | A v1 usa ilustrações provisórias em código. **Decidido por Matheus (10/12/2026):** na implementação, usar as fotos oficiais das latas, baixadas das páginas oficiais dos produtos. A ilustração fica como fallback. A permissão de uso continua a verificar antes de publicar (seção 16). |
| 9 | Paletas por produto | Hipóteses. Validar com as latas reais. |

## 3. Fontes e dados verificados (10/12/2026)

| Fonte | Resultado |
|---|---|
| Site oficial BR (monsterenergy.com/pt-br/) | Acessado. Navegação, destaques, notícias e rodapé usados como base. |
| Catálogo BR (/pt-br/products/) | Acessado. 16 produtos em 4 linhas, filtros "Todos os Produtos, Monster Energy, Monster Ultra, Dragon Tea, Juice Monster, Os preferidos dos nossos fãs". |
| Favoritos | Original Green, Zero Sugar, Ultra White, Mango Loco, Fiesta Mango, Rio Punch. Confere com o briefing. |
| Página Original Green | 170 kcal, 156 mg de cafeína, 40 g de açúcares totais, 473 ml. Sem ingredientes. |
| Página Dragon Ice Tea Limão | 33 kcal, 137 mg de cafeína, 6 g de açúcares totais, 473 ml. Sem ingredientes. Lida de uma cópia em cache (out/2026). |
| Página Dragon Ice Tea Pêssego | Mesmos valores (33 kcal, 137 mg, 6 g) conforme a cópia consultada; volume não informado na página (473 ml informado por Matheus em 11/12/2026, igual ao da lata). |
| Página Rio Punch | Retornou erro numa consulta antiga; dados oficiais recebidos em 15/12/2026, produto ativo. |
| Universo | Atletas citados no site: Gabriel Medina, Yago Dora, Mia Brookes, Dusty Henricksen. Eventos: Fiji Pro 2026, Vivo Rio Pro 2026, X Games New Orleans 2026. Esportes: surf, skate, BMX, Moto X. **Sem conteúdo de música.** |
| Instagram | **Não consultado** (bloqueia leitura automática). Perfil correto a confirmar. |
| Fotos das latas | **Não consegui ver as imagens oficiais.** Por isso as latas são ilustrações e as cores são hipóteses. |

**Atenção às URLs de produto:** o link "Página oficial" de cada produto no protótipo é montado a partir de um padrão (`/pt-br/energy-drinks/{linha}/{slug}/`). Só confirmei os endereços do Original Green e do Dragon Ice Tea Limão. Os demais slugs são **inferidos** e podem estar errados. Validar os 16 links antes de publicar.

## 4. Arquivos do pacote

| Arquivo | O que é |
|---|---|
| `index.html` | Protótipo v1 (renomeado de `monster-prototipo-v1.html`). Precisa de internet por causa de fontes e GSAP. |
| `HANDOFF.md` | Este documento. |
| `PROMPT_CLAUDE_CODE.md` | Prompt e passo a passo para implementar em Next.js, React, Tailwind e GSAP, mais um `CLAUDE.md` sugerido. |
| `assets.md` | Materiais usados, origem e pendências de permissão. |
| `screenshots/` | Capturas de referência da v1: `estados-das-4-linhas.png` (desktop), `mobile-visao-geral.png`, `desktop-visao-geral.png`. |

## 5. Conceito

**Uma atmosfera por lata.** A página começa na Original Green (preto, verde, riscos diagonais, granulado). Cada seção "herda" uma atmosfera: ao trocar de lata nos Favoritos, ao entrar numa linha ou ao filtrar o catálogo, o fundo, o texto, o acento, o brilho e o motivo gráfico mudam. O cabeçalho, o dock mobile e a barra de progresso assumem o acento do universo em que o visitante está.

**Quatro universos** (motivo gráfico de cada linha):
| Linha | Atmosfera | Motivo |
|---|---|---|
| Monster Energy | Escura, verde ácido | Riscos diagonais finos + granulado |
| Monster Ultra | **Clara**, superfícies brancas e cinza | Anéis concêntricos finos |
| Juice Monster | Roxo profundo com rosa e dourado | Manchas de cor desfocadas |
| Dragon Tea | Verde-floresta com dourado-chá | Ideograma 茶 grande + ondas |

A mudança de escuro para claro no Ultra é intencional: é o maior contraste da experiência e o momento mais "surpresa" da rolagem.

## 6. Tokens

### Tema por universo (cinco variáveis)
Cada universo e cada produto define: `--bg`, `--bg2` (cor do brilho/gradiente), `--fg`, `--accent`, `--on` (texto sobre o acento).

| Linha | bg | bg2 | fg | accent | on |
|---|---|---|---|---|---|
| Energy | `#060806` | `#173a0b` | `#eef3ea` | `#8BEA1F` | `#060806` |
| Ultra | `#dde2e6` | `#ffffff` | `#0b0d11` | `#0b0d11` | `#ffffff` |
| Juice | `#1c0630` | `#ff3d7f` | `#fff6ec` | `#ffc21a` | `#1c0630` |
| Dragon Tea | `#06170f` | `#1d5236` | `#f3efe2` | `#e6d36a` | `#06170f` |

Os temas **por produto** (17) e as cores das latas ilustradas (`body`, `ink`, `ink2`) estão no array `P` do `index.html` e devem ir para `src/data/products.ts`. Todos são **hipóteses**.

O verde da transição é `#8BEA1F` (texto `#050605`). O rodapé usa `#030403` fixo.

### Tipografia (fontes livres, OFL)
| Papel | Fonte | Uso |
|---|---|---|
| Display | **Anton** | Títulos, nomes, números. Sempre em maiúsculas. |
| Texto | **Archivo** 400/600/800 | Corpo, botões, interface. |
| Técnica | **JetBrains Mono** 500 | Rótulos, tags, contadores, notas de fonte. |

Escala usada no protótipo: título de seção `clamp(52px, 9cqi, 150px)` (Favoritos: `clamp(44px, 5.6cqi, 92px)`), título de abertura `15,6cqi` desktop e `21cqi` mobile, corpo 15–18 px, rótulos mono 10–12 px com `letter-spacing` 0,1–0,18 em. `cqi` = unidade de container; na implementação, converter para `vw`/`clamp` ou manter container queries. Entrelinha de títulos entre 0,8 e 0,9.

### Forma e espaçamento
- Botões e chips em pílula (999 px). Cards de catálogo com raio 22 px, cards de linha 20 px, painéis internos 14–16 px.
- Margem lateral `4cqi` (20 px no mobile). Seções com 96–120 px de respiro vertical no topo.
- Altura de seção cheia usa `--vh` (altura real do contêiner). Na implementação, `100svh`.

### Contraste (a auditar)
Não rodei uma auditoria de contraste. Pontos de risco conhecidos: rótulos mono pequenos com opacidade 0,6–0,7, nome-fantasma (contorno) como decoração (ok se `aria-hidden`), e o acento de cada produto sobre o seu fundo (principalmente Ultra White, Peachy Keen e Pipeline Punch). Auditar todos os 16 temas contra AA e ajustar os tokens se preciso.

## 7. Estrutura da página

> Substituída na home por `docs/plano-refatoracao-monster.md` (§5, §6 e §9 do plano). Mantida como histórico da v1.

| # | Seção (id) | Conteúdo | Fonte |
|---|---|---|---|
| — | Cabeçalho | Início · Linhas · Produtos · Universo · Oficial ↗ + botão "Explorar latas" (em `/produtos` vira "Voltar ao início"). No mobile: dock inferior (menu · Explorar latas; a estrela de Favoritos foi removida em 11/12/2026) e menu em tela cheia. | proposta |
| 1 | `#inicio` | Original Green ilustrada, título "Entre no universo Monster.", CTAs "Abrir catálogo" e "Ver as linhas". Clique (desktop) ou toque (celular) na lata: surpresa (partículas e onomatopeia). | título provisório |
| 2 | `#manifesto` | Seção fixada: "Pista. Onda. Palco. Rua." + frase curta. No fim, o fundo continua preto e entram brilho e riscos no acento da lata escolhida (revisto em 15/12/2026). | texto provisório |
| 3 | `#favoritos` | **(F10, 11/12/2026)** Sem pin. Desktop: Faixa com 6 cartões coloridos (tema de cada lata) em trilho com scroll-snap; hover/foco ativam o cartão e trocam a atmosfera; cada cartão é link para a lata. Celular: Vitrine com lata grande, sombra de chão, nome-fantasma em contorno, informações e miniaturas. Setas e contador comuns. | catálogo oficial |
| 4 | `#linhas` + `#linha-{energy,ultra,juice,dragon}` | Quatro atalhos + um universo em tela cheia por linha, com leque de latas, chips de produtos e botão que filtra o catálogo. | frases provisórias |
| 5 | `#produtos` | Catálogo: 16 cards, filtros (Todos, 4 linhas, ★ Favoritos), contador, nota de fonte. | catálogo oficial |
| 6 | Detalhe (`#produto/{id}`) | Painel: nome, nome oficial, linha, descrição, 4 dados, ingredientes, advertências, mais da linha, anterior/próximo, link oficial. | página oficial quando houver |
| 7 | `#universo` | Grade editorial com filtro (Surf, Skate·BMX·Moto X, Vídeos, Atletas, Música). Cards com manchetes reais do site e **placeholders** de foto/vídeo. | site oficial, 10/12/2026 |
| 8 | `#fim` | Duas esteiras de latas, "Encontre seu próximo favorito.", "Abrir catálogo" e "Me surpreenda ✦" (produto aleatório). | provisório |
| 9 | Rodapé | Navegação, linhas, links oficiais, aviso de conceito, crédito. | briefing |

## 8. Modelo de dados

Todo conteúdo em `src/data/`, tipado. Um produto:

```ts
type LineId = 'energy' | 'ultra' | 'juice' | 'dragon';
type Theme = { bg: string; bg2: string; fg: string; accent: string; on: string };
type Fact = { label: string; value: string | null };   // null = "a importar"

interface Product {
  id: string;            // 'original-green'
  line: LineId;
  short: string;         // nome de exibição: 'Original Green'
  full: string;          // nome no catálogo oficial: 'Monster Energy Original Green'
  officialSlug: string;  // a VALIDAR (ver seção 3)
  favorite?: boolean;
  small?: boolean;       // 269ML (lata menor)
  can: { body: string; ink: string; ink2?: string };  // ilustração provisória
  image?: { src: string; width: number; height: number; alt: string }; // foto oficial, quando liberada
  theme: Theme;
  description?: string;  // só texto conferido na página oficial
  facts?: Fact[];        // só dados conferidos
  factsNote?: string;
  ingredients?: string;
  warning?: string;      // ex.: Rio Punch, página com erro
  verifiedAt?: string;   // '2026-12-10'
}
```

Para incluir um produto novo basta uma entrada. Nenhum componente deve ter nome, texto ou link fixo.

**Estado dos 16 produtos na v1:** Os 16 têm descrição e dados (texto colado por Matheus da página oficial em 15/12/2026). A sinalização "a importar da página oficial" continua no código para produtos novos, e nunca deve ser preenchida com texto inventado.

## 9. Interações e movimento

> Substituída na home por `docs/plano-refatoracao-monster.md` (§5, §6 e §9 do plano). Mantida como histórico da v1.

Biblioteca do protótipo: GSAP 3.12.5 + ScrollTrigger + Flip. Na implementação: pacote `gsap` e `@gsap/react` (`useGSAP`), com limpeza por contexto. **Confirmar os termos de licença vigentes do GSAP em gsap.com antes de publicar.**

### Demonstrado no protótipo
| Elemento | Comportamento |
|---|---|
| Abertura | Título em máscara sobe por linha. A lata entra de cima com rotação e `back.out`, seguida de onda de choque. Flutuação contínua. A lata acompanha o cursor (até ±20 px de deslocamento e ±12° de giro). Ao rolar, a lata sobe, gira e encolhe e os títulos deslizam em sentidos opostos (scrub 0,6). |
| Surpresa | Clique ou Enter/Espaço na lata: tremor, onomatopeia ("Pssst!", "Crack!", "Bora!") e 26 partículas. Só com movimento ligado. |
| Transição | `#manifesto` fixado (`pin`, +170%). As quatro palavras surgem em sequência (scrub 0,5); no fim (revisto em 15/12/2026) o fundo não muda: clarão rápido, brilho e riscos rasgados (`clip-path`) no acento da lata escolhida; acento escuro demais cai na cor da linha. |
| Troca de lata (Favoritos) | **Substituído na F10 (11/12/2026):** a antiga cai e some (0,35 s), a nova sobe de baixo com tranco (`back.out(1.4)`, 0,7 s), a sombra de chão pulsa e o nome-fantasma desliza no sentido oposto. O fundo da lata nova é revelado por `clip-path: circle()` a partir da lata/cartão ativo, com lampejo curto no acento; as cores do texto trocam no meio do corte (`applyTheme` 0,3 s). Durante a troca só o último pedido é guardado. |
| Cabeçalho por universo | IntersectionObserver define o tema do cabeçalho, do dock, da barra de progresso e do cursor conforme a seção. |
| Linhas | As latas do leque sobem em cascata; título, leque e motivo têm parallax em scrub; abertura em leque com sobreposição calculada pela quantidade de latas (`--n`). |
| Catálogo | Filtro com **Flip** (cards se reorganizam, entram e saem). Card: preenchimento de cor por baixo no hover, lata inclina e sobe, inclinação 3D com o mouse (±5°). Entrada em lote ao rolar (`ScrollTrigger.batch`). |
| Detalhe | Desktop: painel entra por `clip-path` da direita. Mobile: sobe de baixo. Lata entra girando; itens em cascata. Anterior/próximo trocam a lata com direção. Link próprio em `#produto/{id}`. |
| Universo | Filtro com reentrada em cascata. Mobile: carrossel horizontal com `scroll-snap`. |
| Esteira | Duas esteiras em sentidos opostos (CSS, 40 s e 46 s), pausam no hover. |
| Cursor | Ponto verde que segue o mouse e vira círculo "VER" sobre latas. Só com mouse, desligado em toque. |

### Proposta (não está no protótipo)
- Lata em 3D (WebGL, ou sequência de fotos oficiais em 360°) quando houver material.
- Transição compartilhada card → detalhe (a lata "voa" até o painel).
- Gotas de condensação e reflexos ao trocar de lata.
- Cortina de textura entre linhas (rolagem horizontal fixada).
- Inclinação por giroscópio e vibração leve no celular.
- Embaralhamento de letras em títulos.

### Movimento reduzido
Vale tanto para `prefers-reduced-motion: reduce` quanto para o botão da barra do protótipo. Sem parallax, seção fixada, partículas, cursor, esteira em movimento nem deslocamentos; a troca de lata e de tema vira mudança de cor direta. O manifesto aparece inteiro. Todo o conteúdo continua acessível por botões e teclado.

## 10. Responsivo

> Substituída na home por `docs/plano-refatoracao-monster.md` (§5, §6 e §9 do plano). Mantida como histórico da v1.

O protótipo muda de layout em **900 px** (F15-B, 15/12/2026: antes 760 px; tablet em retrato usa o layout de celular, tablet em paisagem o de desktop).

| Faixa | Mudanças |
|---|---|
| ≥ 900 px | Menu horizontal com botão de ação. Favoritos em faixa de cartões (F10). Catálogo em grade de 4 colunas (4×4; 8 colunas a partir de 1880 px), sem lata sozinha na última linha (F15-B). Linhas em 2 colunas (texto e leque). Universo em grade de 12 colunas (card grande ocupa 8). |
| ≤ 899 px | Dock inferior flutuante e menu em tela cheia. Abertura com título no topo e lata central. Favoritos em vitrine: 1 coluna com lata, informações centralizadas e miniaturas roláveis (F10). Linhas em 1 coluna com o leque acima do texto. Filtros em linha rolável. Catálogo em 2 colunas (4 a partir de 640 px). Detalhe em tela cheia com barra de ações fixa na base. Universo em carrossel. Rodapé em 2 colunas. |

Testar em 1440, 1024, 768 e 390 px. Alvos de toque de pelo menos 44 px (botões principais com 54–56 px). Usar `100svh`, `safe-area-inset-bottom` no dock e na barra do detalhe.

## 11. Acessibilidade

- Menu mobile (`role="dialog"`, `aria-modal`), painel de detalhe com foco preso, Esc para fechar e retorno do foco ao elemento de origem.
- Favoritos: no celular (Vitrine), miniaturas em `tablist` com setas e Home/End; informações com `aria-live`. No desktop (Faixa), lista de links (← → movem o foco).
- Filtros como `toolbar` com `aria-pressed`; contadores com `aria-live`.
- Latas ilustradas com `role="img"` e `aria-label`; nomes-fantasma e decorações com `aria-hidden`.
- A esteira repete as latas com `aria-hidden` e `tabindex="-1"`.
- Falta no protótipo e deve ser feito: link "Pular para o conteúdo", hierarquia de títulos revisada (a home usa vários `h2`/`h3` decorativos), auditoria de contraste, ordem de foco no leque e na esteira, `aria-current` mais robusto, texto alternativo final quando houver fotos reais.

## 12. Implementação sugerida

> Substituída na home por `docs/plano-refatoracao-monster.md` (§5, §6 e §9 do plano). Mantida como histórico da v1.

- **Stack:** Next.js (App Router), React, TypeScript estrito, Tailwind CSS v4 (tokens em `@theme`), GSAP + ScrollTrigger + Flip com `@gsap/react`. Fontes com `next/font/google`. Deploy na Vercel.
- **React Bits:** não é necessário para a v1. Só considerar para um efeito pontual (por exemplo texto ou fundo animado) se houver motivo claro, **perguntar antes de adicionar**, e conferir a licença do componente.
- **Rotas (proposta):** `/` (home completa), `/produtos` (catálogo), `/produtos/[linha]/[slug]` (página do produto, com SEO e compartilhamento) e a rota interceptada (`@modal`) para abrir o mesmo conteúdo como painel quando o usuário vem da home ou do catálogo. Filtro do catálogo em `?linha=`.
- **Atmosfera:** um provedor de tema por seção que aplica as cinco variáveis do universo e anima a troca com GSAP; o cabeçalho lê a seção ativa (IntersectionObserver).
- **Componentes:** Header (pílula flutuante; a faixa Notice foi removida), MobileDock, MobileMenu, Hero, Manifesto, FavoritesShowcase (F10: contêiner + FavoritesStage e FavoritesStrip), LinesExplorer (F7 desktop com pin; F8 celular sem pin, com abas e trilho com swipe; substituiu LinesIntro e LineBand, removidos), CatalogFilters, ProductCard, ProductGrid, ProductDetail, UniverseCompact, EndMarquee, Footer, CanIllustration (placeholder em SVG, trocável por imagem oficial via `product.image`), CursorDot.
- **Latas:** `CanIllustration` é o ponto único de troca. Quando houver fotos liberadas, `product.image` passa a ter prioridade e a ilustração sai.
- **Dados:** `src/data/` (produtos, linhas, universo, textos provisórios), tipados. Pendências marcadas com `TODO` nos dados.
- **Performance:** a abertura deve carregar rápido no 4G. As latas em SVG são leves, mas o protótipo repete muitos SVGs com gradientes; na versão final, usar `<symbol>`/`<use>` ou imagens otimizadas, e carregar o catálogo e o Universo de forma preguiçosa. Metas: Lighthouse mobile 90+ em Performance e 95+ nos demais; LCP < 2,5 s e CLS < 0,1.
- **Metadados:** `lang="pt-BR"`, título, descrição, Open Graph, `robots: noindex` enquanto for protótipo (com `TODO` para remover).

## 13. Textos provisórios usados no protótipo

- Abertura: "Entre no universo Monster." / "Quatro linhas, todas as latas do catálogo brasileiro. Escolha a sua e entre no universo dela."
- Transição: "Pista. Onda. Palco. Rua." / "Esporte, música e cultura de rua: o território onde a marca vive."
- Linhas: Energy "O ponto de partida: preto, verde e alto contraste." · Ultra "Luz, superfícies claras e linhas finas, guiadas pelas latas da linha." · Juice "Cor saturada, formas orgânicas e ritmo de festa." · Dragon Tea "Chá gelado e sem gás, com referência às antigas tradições chinesas do chá." (resumo das páginas oficiais)
- Catálogo: "Todas as latas" · "Nomes conforme o catálogo oficial brasileiro. Imagens provisórias até a liberação das fotos oficiais."
- Universo: "Esporte, música, eventos" · "Área editorial alimentada pelo conteúdo oficial: notícias, atletas, vídeos e eventos."
- Fechamento: "Encontre seu próximo favorito."
- Descrições de produto: só as conferidas, sempre com a expressão "Segundo a página oficial". Reescrever em palavras próprias, sem copiar o texto oficial.

## 14. Pendências

- [ ] Baixar as fotos oficiais das latas (script na implementação) e conferir quais produtos ficaram sem imagem (por exemplo, páginas com erro como a do Rio Punch).
- [ ] Verificar o fundo das fotos (transparente ou sólido) e decidir o enquadramento, já que o design depende da lata "flutuando".
- [ ] Permissão de uso das fotos oficiais, antes de qualquer publicação.
- [ ] Paletas reais por lata e por linha.
- [x] Descrições oficiais dos produtos (16 de 16, 15/12/2026).
- [ ] Dados nutricionais: porção de referência dos valores exibidos, ingredientes e advertências obrigatórias do rótulo.
- [ ] Validar os 16 links de "Página oficial" (slugs inferidos).
- [x] Rio Punch: dados da página oficial recebidos em 15/12/2026 (produto ativo).
- [x] 269ML: removido do catálogo em 11/12/2026 (sem foto oficial; decisão de Matheus). Catálogo com 16 produtos.
- [ ] Perfil oficial correto no Instagram e conteúdos de referência.
- [ ] Universo: conteúdo de música (não há no site BR consultado) e mídia de atletas e eventos.
- [ ] Confirmar os textos provisórios (seção 13).
- [ ] Decidir o tratamento do logotipo no case.
- [ ] Auditar contraste dos 16 temas.
- [ ] Reconferir catálogo, favoritos e disponibilidade na data da publicação.

## 15. Fora do escopo desta fase
Compra, carrinho, login, backend, busca por localização, formulários, conteúdo de redes sociais ao vivo e vídeo. O link "Oficial ↗" cobre contato e informações.

## 16. Materiais, fontes e direitos

- **Nenhuma imagem de terceiros foi usada na v1.** As latas são ilustrações em SVG feitas para o protótipo, sem logotipo, garra, rótulo real ou arte de embalagem. Os nomes de produto vêm do catálogo oficial.
- **Decisão de Matheus para a implementação (10/12/2026):** usar as fotos oficiais das latas, baixadas das páginas oficiais dos produtos do site brasileiro, com origem registrada em `public/img/CREDITS.md`. As fotos não podem ser alteradas (só recorte, redimensionamento e compressão). É uso provisório para o protótipo de portfólio: a permissão **ainda precisa ser verificada** antes de publicar, e o site fica `noindex` enquanto isso. Atletas, eventos, vídeos, música e logotipo gráfico continuam fora desta etapa.
- **Fontes** (Anton, Archivo, JetBrains Mono): licença OFL, livres para uso.
- **GSAP:** conferir os termos vigentes.
- **Marca, logotipo, fotos de latas, fotos de atletas e eventos, vídeos e músicas:** pertencem a seus titulares. O aviso de projeto conceitual **não autoriza** o uso de material de terceiros. Matheus precisa decidir e registrar a origem de cada material antes de qualquer publicação. Em especial, **fotos de atletas e de eventos** envolvem direito de imagem e podem envolver terceiros.
- Não sugerir, em nenhum texto ou postagem, que a marca, atletas ou eventos aprovaram o projeto. Nas postagens (Instagram e LinkedIn), manter a identificação de projeto independente.

## Ajustes da refatoração imersiva (F1/F2, 10/12/2026)
- **Substitui a navegação do §protótipo:** "Produtos", "Explorar latas", CTA da hero e "Abrir catálogo" apontam para `/produtos` (antes `/#produtos`). A home passa a ser narrativa (ver `docs/plano-refatoracao-monster.md`).
- **F5 (10/12/2026):** `Manifesto` virou o capítulo Original (`#original`): lata à esquerda (âncora `original`) e palavras empilhadas à direita (desktop); lata no terço superior (mobile). Pin de 170 % (desktop) e 150 % (mobile), flash verde antes da troca de tema (substitui a descrição de §6/#manifesto). `CanStage` (lata fixa única) conduz a lata da hero até o capítulo e a faz sair para cima no fim; sem JS ou com movimento reduzido, cada âncora mostra a própria lata.
- **F6 (10/12/2026):** nova cena `#raio-x` (`Xray`) entre o capítulo e as linhas: dados conferidos com linhas-guia até a lata, fundo escuro com acento da lata; o CanStage leva a lata do capítulo ao Raio-X e só sai no fim dele.
- **Ordem das seções da home:** Hero → Original (ex-Manifesto) → Raio-X → Linhas → Favoritos → Parede de latas (`#todas`, F11; catálogo completo só em `/produtos`) → Universo → Fim.
- **Lata da hero:** versão em alta (`HD_IMAGES`, gerada por IA a partir do packshot, aprovada) em vez do packshot de varejo; cards e catálogo seguem com o packshot.
- **Hero (F4):** substitui a abertura do protótipo. Palavra gigante "MONSTER" (decorativa) atrás da lata, camadas de parallax (riscos, faíscas, gotas desenhadas em código), brilho que passa na lata (máscara com a própria foto) e lata que entra só com transform (sem `opacity:0`, por causa do LCP). Título, CTAs, cursor e surpresa mantidos.
- **Abertura (F3):** sem overlay (removido em 10/12/2026). Riscos verdes atravessam a hero na entrada (~1,4 s), em todo carregamento; seletor, textos e botões entram em cascata. Desligada com movimento reduzido.
- **Hero com seletor (F4a–F4d, substitui a "lata única" da F4):** 4 latas (uma por linha: Original Green, Ultra Watermelon, Mango Loco, Ice Tea Limão) escolhidas por hover, clique, teclado ou swipe; a anterior sai em órbita e a nova entra pelo lado oposto; tema, cabeçalho e bloco de informações acompanham. Só dados reais (nome oficial, frase da linha, até 2 fatos conferidos). O estado vive em `src/lib/selection.ts` (`selectedId`).
- **Contrato com a rolagem:** `CanAnchor` expõe `data-can-product` (lata que ocupa a âncora); o CanStage (F5) conduz a lata escolhida da hero ao capítulo. O Raio-X usa `xrayProductFor(id)`: a escolhida se tiver dados conferidos, senão a Original Green. O explorador de linhas (F7) abre na linha da escolhida e o fechamento (F13) a coloca no centro do leque.
- **Aviso de conceito:** só no rodapé (a faixa do topo foi removida por decisão de Matheus em 10/12/2026). Cabeçalho vira pílula de vidro flutuante.
