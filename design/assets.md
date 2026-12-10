# Materiais · Monster Energy Brasil (protótipo v1)

## Imagens
**Nenhuma imagem de terceiros foi usada.** Todas as latas do protótipo são ilustrações em SVG geradas por código (função `can()` em `index.html`). Elas:
- não reproduzem rótulos, logotipos, garra, arte de embalagem ou fotos reais;
- carregam a marca "IMG. PROVISÓRIA" e o aviso "Imagem provisória" no detalhe;
- usam cores que são **hipóteses**, definidas por mim sem ver as latas reais.

Não consegui acessar as imagens oficiais das latas durante a pesquisa. Por isso não há fotos nem referências de cor confirmadas.

## Fotos oficiais das latas (implementação)
**Decisão de Matheus (10/12/2026):** na implementação, trazer as fotos oficiais das latas das páginas oficiais dos produtos do site brasileiro, por meio de `scripts/download-images.mjs` (descrito em `PROMPT_CLAUDE_CODE.md`). Só entram as fotos das latas; atletas, eventos, vídeos, música e logotipo gráfico ficam como placeholders.

| Item | O que fazer |
|---|---|
| Origem | Registrar de onde vem cada arquivo (página do produto, URL da imagem, data) em `public/img/CREDITS.md`. |
| Permissão | **Ainda a verificar** por Matheus antes de publicar. O aviso de conceito não autoriza material de terceiros. Manter `noindex`. |
| Alterações | Nenhuma além de recorte, redimensionamento e compressão. |
| Falhas | Produto sem página ou sem imagem (ex.: Rio Punch, cuja página deu erro) mantém a ilustração provisória. Se o site bloquear o download, enviar os arquivos manualmente. |
| Troca | Preencher `product.image` em `src/data/products.ts`. `CanIllustration` passa a usar a foto e a ilustração sai. |
| Cores | Rever os temas por produto a partir das latas reais. |
| Formato | Fundo transparente (PNG/WebP/AVIF) para a lata "flutuar"; versões de 640, 960 e 1440 px. |

## Referências de conteúdo (consultadas em 10/12/2026)
| Referência | Uso |
|---|---|
| https://www.monsterenergy.com/pt-br/ | Navegação, notícias em destaque, atletas e eventos citados, rodapé |
| https://www.monsterenergy.com/pt-br/products/ | Nomes dos 17 produtos, filtros, seleção "Os preferidos dos nossos fãs" |
| Página do Original Green | Dados exibidos: 170 kcal, 156 mg de cafeína, 40 g de açúcares, 473 ml |
| Páginas Dragon Ice Tea Limão e Pêssego | Resumo do sabor e dados (33 kcal, 137 mg, 6 g) a partir de cópia em cache de out/2026 |
| Página do Rio Punch | Erro na consulta |
| Instagram oficial | **Não consultado** (bloqueio de leitura automática). Perfil a confirmar. |

## Fontes tipográficas (licença OFL, livres)
- Anton: https://fonts.google.com/specimen/Anton
- Archivo: https://fonts.google.com/specimen/Archivo
- JetBrains Mono: https://fonts.google.com/specimen/JetBrains+Mono

No protótipo vêm de `cdn.jsdelivr.net/npm/@fontsource/...`. Na implementação, usar `next/font/google`.

## Bibliotecas
- GSAP 3.12.5 (+ ScrollTrigger e Flip), carregado por `cdnjs.cloudflare.com` no protótipo. Conferir os termos de licença vigentes antes de publicar.

## Para verificar antes de publicar
- Imagens de latas, logotipo e qualquer arte de embalagem (marcas registradas).
- Fotos e vídeos de atletas e de eventos (direito de imagem; pode haver terceiros envolvidos).
- Música: não há conteúdo no site brasileiro consultado; não usar sem origem e licença.
- As fotos oficiais das latas (permissão de uso) e os 17 links de "Página oficial" (slugs inferidos, exceto Original Green e Dragon Ice Tea Limão).
