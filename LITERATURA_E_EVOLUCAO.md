# 📚 Literatura, Direito Digital, UX/UI e Repositórios para Evolução do Anime House

Este documento reúne **livros, artigos, referências jurídicas, componentes de UX/UI e repositórios open-source do GitHub** selecionados para transformar o **Anime House** em um **portal 100% legal, informativo, rico em dados e aprovado pelo Google AdSense** — eliminando riscos de violação de direitos autorais e pirataria.

---

## 1. ⚖️ Livros e Referências Jurídicas (Para Blindar o Site e Evitar Pirataria)

Se o objetivo é **não ser um site pirata** e **não ter problemas com direitos autorais, DMCA ou reprovação no Google AdSense**, a base jurídica abaixo explica exatamente onde está a linha entre **informação/catálogo (legal)** e **facilitação de pirataria (risco)**.

### 📖 Livros Fundamentais
1. ***Direito Digital*** — **Patrícia Peck Pinheiro** (Editora Saraiva / Grupo GEN)
   - **Por que ler:** Considerada a principal referência do Direito Digital no Brasil. Aborda propriedade intelectual na internet, responsabilidade civil de provedores, validade de termos de uso, política de privacidade e adequação à **LGPD (Lei nº 13.709/2018)**.
   - **Aplicação prática no Anime House:** Estruturar corretamente `Termos de Uso`, `Política de Privacidade`, `Consentimento de Cookies (LGPD)` e regras de moderação caso o site tenha comentários ou perfis de usuário.

2. ***Direito, Tecnologia e Cultura*** — **Ronaldo Lemos** (Editora FGV)
   - **Por que ler:** Escrito por um dos idealizadores do Marco Civil da Internet, analisa o conflito entre a lei de direitos autorais tradicional e a web moderna, além de licenças abertas (*Creative Commons*) e responsabilidade de intermediários.
   - **Aplicação prática no Anime House:** Entender como operar um portal cultural e informativo usando dados públicos, citações, resenhas e links oficiais sem infringir direitos autorais.

3. ***Cultura Livre* (*Free Culture*)** e ***Code 2.0*** — **Lawrence Lessig**
   - **Por que ler:** Explica os limites entre uso legítimo de informação/cultura e violação de *copyright*, além da famosa tese *"Code is Law"* (a arquitetura do software define o que é permitido na prática).

### 📜 Legislação e Jurisprudência que Você Precisa Observar
- **Marco Civil da Internet (Lei nº 12.965/2014 — Art. 19, § 2º e Art. 31):** Embora a regra geral exija ordem judicial para remoção de conteúdo de terceiros, **direitos autorais ficaram de fora** dessa regra geral.
- **Lei de Direitos Autorais (Lei nº 9.610/1998 — Art. 104):** Na ausência de um "DMCA brasileiro" específico, o **STJ** aplica a lógica de *Notice and Takedown* (notificação extrajudicial) e responsabiliza sites que **organizam, facilitam ou lucram** com links para obras piratas (ex.: agregadores de torrents e embeds ilegais).
- **Google AdSense Program Policies (Diretrizes de Conteúdo Protegido):** O AdSense **reprova ou bane** contas em sites que contenham players de streaming não autorizado, indexação de torrents/magnets ou links para downloads piratas — mesmo que o vídeo não esteja hospedado no seu servidor.

### 🚨 Diagnóstico Atual do Repositório (O que Precisa Sair ou Mudar)
Para o **Anime House** ser 100% legal, informativo e seguro para AdSense:
- **Remover ou desativar rotas de pirataria/streaming não oficial:**
  - Scrapers de torrent/magnet: `src/app/api/nyaa/route.ts`, `src/app/api/piratebay/route.ts`, `src/app/api/tokyotoshokan/route.ts`, `src/app/api/nekobt/route.ts`, `src/app/api/animetosho/route.ts`
  - Extratores e embeds não oficiais: `src/app/api/extractor/blogger/route.ts`, `src/app/api/extractor/dooplay/route.ts`, `src/app/api/consumet/route.ts`
  - Player Webtor/Torrent e modal de torrents: `src/components/player/WebtorPlayer.tsx`, `src/components/player/TorrentModal.tsx`, `public/webtor.html`
- **O que colocar no lugar na página de episódio (`/player/[id]/[ep]` ou `/anime/[id]/episodio/[ep]`):**
  - Transformar em **Guia Oficial do Episódio**: título traduzido, sinopse, data de exibição, contagem regressiva/horário no Japão, trilha sonora (OP/ED), trailers oficiais do YouTube, **links diretos para plataformas oficiais** (Crunchyroll, Netflix, Prime Video, Disney+, HiDive — que a AniList já fornece via `externalLinks`) e guia de mangá/capítulos equivalentes.

---

## 2. 🎨 Livros e Materiais de UX/UI (Para Elevar o Nível Visual e Retenção)

1. ***The Design of Everyday Things*** — **Don Norman**
   - **Foco:** Psicologia cognitiva, *affordances*, significantes, modelos mentais e feedback visual.
   - **No Anime House:** Garantir que cada botão, filtro, card e estado de carregamento comunique claramente o que faz (ex.: diferenciação clara entre "Assistir Trailer", "Onde Assistir Oficialmente" e "Adicionar à Lista").

2. ***Don't Make Me Think (Revisited)*** — **Steve Krug**
   - **Foco:** Usabilidade prática na web. Usuários **escaneiam** páginas, não leem textos longos.
   - **No Anime House:** Hierarquia visual limpa, busca instantânea acessível de qualquer lugar (`Ctrl+K`), breadcrumbs claros e menos ruído nos cards.

3. ***Refactoring UI*** — **Adam Wathan & Steve Schoger** (criadores do Tailwind CSS)
   - **Foco:** Execução visual tática: espaçamento, tipografia, contraste, hierarquia de cores e design sem depender de "enfeites".
   - **No Anime House:** Melhorar a leitura em Dark Mode (contraste de textos secundários, redução de bordas excessivas, melhor espaçamento entre seções de catálogo e blocos de anúncio).

4. ***Laws of UX*** — **Jon Yablonski** ([lawsofux.com](https://lawsofux.com))
   - **Leis aplicáveis diretamente ao portal:**
     - *Lei de Hick:* reduzir excesso de filtros/botões simultâneos na tela inicial e nas páginas de detalhes.
     - *Lei de Jakob:* manter padrões familiares de catálogos (como AniList/MyAnimeList/IMDb) para listas, notas e temporadas.
     - *Lei de Miller:* agrupar informações técnicas (estúdio, duração, fonte, temporada, classificação) em blocos visuais curtos e escaneáveis.

5. **Leitura complementar de Performance & Web Vitals:**
   - Documentação oficial do Google: [web.dev/articles/vitals](https://web.dev/articles/vitals) (foco em **LCP**, **INP** e **CLS** — essencial para manter anúncios AdSense sem prejudicar a experiência do usuário).

---

## 3. 🧩 Novos Componentes e Dados Legais para Adicionar ao Site

Transformando o Anime House em um **Hub de Dados e Descoberta de Animes**:

1. [x] **Card "Onde Assistir Oficialmente" (Streaming Aggregator Legal)**
   - Implementado em `src/app/anime/[id]/page.tsx` (`#official-streams`, em primeiro lugar na coluna principal), exibindo links dinâmicos da AniList e fallbacks com logos vetoriais oficiais armazenadas em `public/logos/` (Crunchyroll, Netflix, Disney+, Prime Video, YouTube, Bilibili, Hulu, HBO Max, Apple TV+).
2. [x] **Guia de Ordem Cronológica e Relações da Franquia (Franchise Graph)**
   - Implementado em `src/app/anime/[id]/page.tsx` (`#seasons` — *Continuidade e Temporadas*), exibindo Sequência, Prequela, Spin-off, Paralelo e Resumo.
3. [x] **Guia de Fillers / Canon e Equivalência Anime ↔ Mangá**
   - Implementado via `AnimeFillerGuide.tsx` (`src/lib/jikan.ts`) e `AnimeAdaptationCard.tsx`, carregado com `<Suspense>` em `src/components/anime/AnimeExtraSections.tsx`.
4. [x] **Seção de Aberturas e Encerramentos (OP/ED Themes)**
   - Implementado em `src/components/anime/AnimeThemes.tsx` (`src/lib/jikan.ts`) com cópia rápida e busca direta, carregado via `<Suspense>`.
5. [x] **Seção de Reviews, Notas Detalhadas e Gráficos de Popularidade**
   - Implementado via `AnimeScoreChart.tsx` e `MultiSourceStats.tsx` (`src/lib/multiSource.ts` cruzando AniList, MAL, Kitsu e TMDB), carregado via `<Suspense>`.
6. [x] **Command Palette Global (`Ctrl+K` / `Cmd+K`)**
   - Busca rápida acessível pelo atalho `Ctrl+K` na barra de navegação.
7. [x] **Comparador de Temporadas e Estatísticas do Usuário (`/perfil`)**
   - Refatorado em módulos (`src/components/profile/ProfileHeader.tsx`, `ProfileLibrary.tsx`, `ProfileStats.tsx`, `ProfileFavorites.tsx`) com **TanStack Query** (atualização otimista de episódios `+1 ep`), `ActivityHeatmap.tsx`, `ProfileAchievements.tsx`, gráficos Recharts, busca fuzzy (`Fuse.js`) e paginação unificada via `Pagination.tsx`.

---

## 4. 🐙 Repositórios GitHub e APIs Open-Source para Integrar

Todos os repositórios abaixo são **públicos, legítimos e focados em metadados, mapeamento ou UI** (sem pirataria):

### 📊 APIs, Datasets e Ícones Open-Source Integrados / Referenciados
1. [x] **AniList API v2 (GraphQL Docs):** [`AniList/docs`](https://github.com/AniList/docs)
   - Integrada e expandida em `src/lib/api.ts` com `relations`, `stats.scoreDistribution`, `stats.statusDistribution`, `streamingEpisodes`, `trailer` e `nextAiringEpisode { episode airingAt }`.
2. [x] **Jikan API (REST para MyAnimeList):** [`jikan-me/jikan`](https://github.com/jikan-me/jikan) e [`jikan-me/jikan-rest`](https://github.com/jikan-me/jikan-rest)
   - Integrada em `src/lib/jikan.ts` para temas musicais (`opening/ending`) e guia de episódios canon/filler.
3. [x] **Mapeamento Cross-Platform de IDs:** [`Fribb/anime-lists`](https://github.com/Fribb/anime-lists)
   - Integrado em `src/lib/server/anime-mapping.ts` (~39.000 títulos), resolvendo AniList ↔ MAL ↔ TMDB ↔ IMDb ↔ Temporadas em memória sem depender de chave privada.
4. [x] **Logos Oficiais de Streaming (SVG):** [`simple-icons/simple-icons`](https://github.com/simple-icons/simple-icons) e [`selfhst/icons`](https://github.com/selfhst/icons)
   - SVGs oficiais baixados para `public/logos/` (`crunchyroll.svg`, `netflix.svg`, `youtube.svg`, `bilibili.svg`, `hbomax.svg`, `appletv.svg`, `disney-plus.svg`, `amazon-prime-video.svg`, `hulu.svg`).
5. [x] **Dataset Offline de Referência:** [`manami-project/anime-offline-database`](https://github.com/manami-project/anime-offline-database)
   - Referência estrutural aplicada na expansão de sinônimos e apelidos de títulos em `SearchModal.tsx` (ex.: `snk`, `kny`, `jjk`, `tensura`, `bnha`).

### 🧱 UI, Componentes e Arquitetura Next.js
5. **Componentes Acessíveis (Radix + Tailwind):** [`shadcn-ui/ui`](https://github.com/shadcn-ui/ui)
   - Você inclusive já possui o servidor MCP do `shadcn` configurado no ambiente! Ideal para adicionar **Command Palette (`cmdk`)**, **Tabs**, **Tooltips**, **Charts** (baseado em Recharts) e **Dialogs** acessíveis.
6. **Referências Open-Source de Portais de Anime em Next.js:**
   - [`daniyal-abbassi/Next.js-animeAPI`](https://github.com/daniyal-abbassi/Next.js-animeAPI) — exemplo limpo de App Router + Server/Client split + filtros via `URLSearchParams` com Jikan API.
   - [`chirag-droid/animeflix`](https://github.com/chirag-droid/animeflix) — referência de layout limpo para catálogo usando AniList e Kitsu.
   - [`VoidX3D/Anime-Tracker`](https://github.com/VoidX3D/Anime-Tracker) — referência de UI dark/glassmorphism e recomendações com AniList + MAL.

---

## 5. 🗺️ Plano Sugerido de Execução & Progresso

1. **Fase 1 — Blindagem Legal & AdSense (Em avaliação / parcial):**
   - [ ] Remover rotas de torrent/extractors não oficiais e o Webtor (caso o foco seja 100% editorial/AdSense).
   - [x] Seção **"Assista Oficialmente"** em destaque com logos oficiais das plataformas licenciadas (`public/logos/*.svg`).
   - [x] Banner de **Episódio Ainda Não Lançado** (`UnreleasedEpisodeBanner.tsx`) com data/hora e contagem regressiva usando `nextAiringEpisode.airingAt`.
   - [x] Botão e modal **Reportar Problema** (`ReportEpisodeModal.tsx` + `/api/report`) no player.
   - [x] Revisar `dmca/page.tsx`, `termos/page.tsx` e `privacidade/page.tsx` para refletir 100% um portal informativo/editorial (reconstruídas com `LegalLayout.tsx` + nova página `/versoes`).
2. **Fase 2 — Enriquecimento de Dados (Concluída):**
   - [x] Integração com **Jikan API** (OP/ED e guia canon/filler) + **`Fribb/anime-lists`** (mapeamento AniList ↔ MAL ↔ TMDB ↔ IMDb).
   - [x] Seção de **Continuidade e Temporadas** na página do anime (`/anime/[id]`).
3. **Fase 3 — Evolução de UX/UI & Performance (Concluída):**
   - [x] Busca rápida global (`Ctrl+K`).
   - [x] Gráficos de notas (`AnimeScoreChart`), estatísticas multi-fonte (`MultiSourceStats`) e carregamento assíncrono com `<Suspense>` (`AnimeExtraSections.tsx`).
   - [x] Paginação padronizada sem sombra em todo o site (`src/components/ui/Pagination.tsx`).
   - [x] Correção de otimização de imagens na Vercel (`unoptimized: true`) e tratamento seguro em `MyAnimeListAPI.getMalDetails`.
   - [x] Refatoração modular de `/perfil` (`src/components/profile/*`) e `/player/[id]/[ep]` (RSC + `PlayerClient.tsx`), otimização de SEO/CLS (`AdBanner.tsx`, `schema-dts`) e atualização de `/versoes` (v6.0).

---
*Documento gerado para avaliação estratégica do projeto Anime House.*
