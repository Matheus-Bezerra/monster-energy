/**
 * Textos da experiência · HANDOFF §13.
 * Decisão de Matheus (10/12/2026): manter os textos da v1 para abertura,
 * transição, frases das linhas e fechamento.
 */

export const SITE = {
  name: "Monster Energy Brasil · experiência conceitual",
  shortName: "Monster · conceito",
  description:
    "Redesign conceitual independente da experiência digital da Monster Energy Brasil. Projeto de estudo e portfólio, sem vínculo ou aprovação da marca.",
  author: "Matheus Bezerra",
  version: "v1",
} as const;

export const NOTICE =
  "Projeto conceitual independente para estudo e portfólio. Não possui vínculo ou aprovação da Monster Energy.";

export const BRAND = {
  wordmark: "Monster",
} as const;

export const NAV = {
  skip: "Pular para o conteúdo",
  label: "Principal",
  items: [
    { id: "inicio", label: "Início", href: "/#inicio" },
    { id: "linhas", label: "Linhas", href: "/#linhas" },
    { id: "produtos", label: "Produtos", href: "/produtos" },
    { id: "universo", label: "Universo", href: "/#universo" },
  ],
  official: "Oficial ↗",
  cursor: "Ver",
  cta: "Explorar latas",
  ctaHref: "/produtos",
  /** CTA no lugar de "Explorar latas" quando já estamos em /produtos. */
  homeCta: { label: "Voltar ao início", href: "/#inicio" },
  dock: { label: "Navegação rápida", openMenu: "Abrir menu" },
  menu: {
    label: "Menu",
    close: "Fechar",
    items: [
      { label: "Início", href: "/#inicio" },
      { label: "Linhas", href: "/#linhas", lines: true },
      { label: "Favoritos", href: "/#favoritos" },
      { label: "Produtos", href: "/produtos" },
      { label: "Universo", href: "/#universo" },
    ],
  },
} as const;

export const HERO = {
  title: ["Entre no", "universo", "Monster."],
  /** Palavra gigante decorativa atrás da lata (2 linhas no celular, 1 no desktop). */
  ghost: ["MON", "STER"],
  titleLabel: "Entre no universo Monster.",
  eyebrow: "Catálogo Brasil",
  lead: "Quatro linhas, todas as latas do catálogo brasileiro. Escolha a sua e entre no universo dela.",
  ctaPrimary: { label: "Abrir catálogo", href: "/produtos" },
  ctaSecondary: { label: "Ver as linhas", href: "#linhas" },
  /** Botão discreto da abertura (some quando a abertura termina). */
  skipIntro: "Esc para pular",
  /** Dica ao lado da lata: celular (toque) e desktop (ponteiro). */
  hint: { touch: "Toque na lata", pointer: "Clique na lata" },
  side: ["Role ↓"],
  canLabel: "Ative para uma surpresa.",
  pops: ["Pssst!", "Crack!", "Bora!"],
  /** Seletor de latas (F4b). */
  picker: {
    label: "Escolha a lata",
    group: "Latas da primeira tela",
    index: (i: number, total: number) =>
      `${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
    detail: "Ver lata",
    live: (name: string) => `Lata selecionada: ${name}.`,
    chip: (name: string) => `Escolher ${name}`,
    factsSource: "Segundo a página oficial",
  },
} as const;

export const MANIFESTO = {
  eyebrow: "O universo",
  words: ["Pista.", "Onda.", "Palco.", "Rua."],
  sub: "Esporte, música e cultura de rua: o território onde a marca vive.",
} as const;

export const XRAY = {
  eyebrow: "Raio-X",
  title: "Os números da lata",
  /** Nota de fonte: só o que a página oficial exibe. */
  source: (date: string) => `Segundo a página oficial do produto, consultada em ${date}.`,
  /** Lista de dados conferidos, para leitores de tela. */
  listLabel: (name: string) => `Dados conferidos de ${name}`,
} as const;

export const FAVORITES = {
  eyebrow: (n: number) => `Seleção da marca · ${n} latas`,
  title: "Favoritos dos fãs",
  tablist: "Escolha uma lata",
  thumbs: "Escolha uma lata (miniaturas)",
  prev: "Lata anterior",
  next: "Próxima lata",
  detail: "Ver detalhes",
  line: "Ver a linha",
  roledescription: "vitrine",
  stripLabel: "Favoritos em faixa",
} as const;

export const LINES_COPY = {
  eyebrow: "4 linhas · catálogo Brasil",
  title: ["Explore", "as linhas"],
  index: (i: number, total: number) =>
    `${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")} · Linha`,
  cta: (n: number) => `Ver as ${n} latas`,
  /** Explorador (F7). */
  tabsLabel: "Linhas",
  chipsLabel: (name: string) => `Latas da linha ${name}`,
  seeCan: (full: string) => `Ver ${full}`,
} as const;

export const CATALOG = {
  eyebrow: "Catálogo Brasil",
  title: ["Todas", "as latas"],
  lead: "Nomes conforme o catálogo oficial brasileiro.",
  leadPending: "Latas sem foto aparecem com ilustração provisória.",
  back: "← Voltar ao início",
  /** Palavra gigante decorativa atrás do título. */
  ghost: "Catálogo",
  filtersLabel: "Filtrar por linha",
  all: "Todos",
  favorites: "★ Favoritos dos fãs",
  favoriteBadge: "★ Favorito",
  count: (n: number) => `${n} ${n === 1 ? "produto" : "produtos"}`,
  countFav: "seleção “Os preferidos dos nossos fãs”",
  cardLabel: (full: string, line: string) => `${full}, ${line}. Ver detalhes`,
  note: "Disponibilidade pode variar por região. Fonte: monsterenergy.com/pt-br/products, consultado em 10/12/2026.",
} as const;

/** Parede de latas (F11): ponte da home para o catálogo em /produtos. */
export const WALL = {
  eyebrow: (n: number) => `Catálogo Brasil · ${n} latas`,
  title: ["Todas", "as latas"],
  /** Texto por dispositivo: celular (toque) e desktop (mouse ou foco). */
  lead: {
    touch: "Uma faixa por linha. Toque numa lata para destacá-la. Para filtrar e comparar, abra o catálogo.",
    pointer:
      "Uma faixa por linha. Passe o mouse ou o foco numa lata para destacá-la. Para filtrar e comparar, abra o catálogo.",
  },
  stripsLabel: (line: string) => `Latas da linha ${line}`,
  /** Dica de deslize no celular. */
  swipe: "Deslize",
  cta: { label: "Abrir catálogo", href: "/produtos" },
} as const;

/** Sufixo lido por leitores de tela em links externos. */
export const NEW_TAB = " (abre em nova aba)";

export const DETAIL = {
  close: "Fechar detalhes",
  back: "Voltar ao catálogo",
  officialName: (full: string) => `Nome no catálogo oficial: ${full}`,
  favoriteSuffix: " · ★ Favorito dos fãs",
  descriptionPending: "Descrição oficial a importar da página do produto.",
  factPending: "a importar da página oficial",
  factsNotePending:
    "Sem dados conferidos neste protótipo. Importar somente da página oficial do produto.",
  ingredientsTitle: "Ingredientes",
  ingredientsPending: "A importar da página oficial ou do rótulo.",
  warningsTitle: "Advertências do rótulo",
  warningsPending: "A importar do rótulo ou da página oficial antes de publicar.",
  moreTitle: (line: string) => `Mais da linha ${line}`,
  prev: "Produto anterior",
  next: "Próximo produto",
  official: "Página oficial ↗",
  provisional: "Imagem provisória",
  defaultFacts: ["Calorias", "Cafeína", "Açúcares totais", "Volume"],
} as const;

export const UNIVERSE = {
  eyebrow: "Universo Monster",
  title: ["Esporte,", "música, eventos"],
  lead: "Área editorial alimentada pelo conteúdo oficial: notícias, atletas, vídeos e eventos.",
  tabsLabel: "Filtrar universo",
  placeholder: ["Foto / vídeo oficial", "direitos de imagem a verificar"],
  readHeadline: "Ler no site oficial ↗",
  count: (n: number) => `${n} ${n === 1 ? "item" : "itens"}`,
} as const;

/** Universo compacto (F12): faixa inclinada, categorias, manchetes, vídeo e espaços reservados. */
export const UNIVERSE_COMPACT = {
  marqueeLabel: "Categorias do Universo Monster",
  lead: "Manchetes e fotos do site oficial, mais um vídeo do canal oficial. Atletas e música seguem como espaço reservado.",
  headlinesLabel: "Manchetes do site oficial",
  reservedLabel: "Espaços reservados",
  reservedTag: "Espaço reservado · direitos a verificar",
  photoTag: "Foto do site oficial · seção Atletas",
  video: {
    title: "Vídeo do canal oficial",
    play: "Reproduzir vídeo",
    pending: "Espaço reservado · vídeo do canal oficial",
    note: "Incorporado do YouTube, só carrega ao clicar.",
    frameTitle: "Vídeo do canal oficial da Monster Energy",
  },
} as const;

export const END = {
  title: "Encontre seu próximo favorito.",
  cta: { label: "Abrir catálogo", href: "/produtos" },
  surprise: "Me surpreenda ✦",
} as const;

/** Página de estado: rota inexistente. */
export const STATES = {
  notFound: {
    title: "Essa lata não está aqui.",
    lead: "O endereço não existe ou mudou de lugar. O catálogo tem todas as latas.",
    cta: { label: "Abrir catálogo", href: "/produtos" },
    home: { label: "Voltar ao início", href: "/#inicio" },
  },
} as const;

export const FOOTER = {
  explore: {
    title: "Explorar",
    items: [
      { label: "Início", href: "/#inicio" },
      { label: "Linhas", href: "/#linhas" },
      { label: "Favoritos dos fãs", href: "/#favoritos" },
      { label: "Produtos", href: "/produtos" },
      { label: "Universo Monster", href: "/#universo" },
    ],
  },
  lines: "Linhas",
  official: {
    title: "Oficial",
    items: [
      { label: "Site oficial ↗", key: "home" },
      { label: "Catálogo oficial ↗", key: "products" },
      { label: "Contato (site oficial) ↗", key: "contact" },
    ],
  },
  noticeTitle: "Aviso",
  credit: "Conceito e design: Matheus Bezerra · Protótipo v1",
  rights: "Marcas e nomes de produtos pertencem aos respectivos titulares.",
} as const;
