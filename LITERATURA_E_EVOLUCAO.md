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

1. **Card "Onde Assistir Oficialmente" (Streaming Aggregator Legal)**
   - Exibir com destaque (e badges oficiais) os serviços licenciados no Brasil/Global onde o anime está disponível (Crunchyroll, Netflix, Prime Video, HBO Max, YouTube Ani-One/Muse).
2. **Guia de Ordem Cronológica e Relações da Franquia (Franchise Graph)**
   - Mostrar Prequel, Sequel, Spin-off, Filme e OVA em formato de linha do tempo visual, ajudando o usuário que pergunta *"Em qual ordem assistir?"* (conteúdo de altíssimo tráfego orgânico no Google!).
3. **Guia de Fillers / Canon e Equivalência Anime ↔ Mangá**
   - Indicar em qual capítulo do mangá/light novel o anime parou e marcar episódios canon vs. filler.
4. **Seção de Aberturas e Encerramentos (OP/ED Themes)**
   - Listar nome da música, artista, episódios em que toca e preview/link oficial (Spotify / YouTube Music).
5. **Seção de Reviews, Notas Detalhadas e Gráficos de Popularidade**
   - Distribuição de notas (1 a 10), evolução de popularidade por semana e comparação de avaliações (AniList + MyAnimeList).
6. **Command Palette Global (`Ctrl+K` / `Cmd+K`)**
   - Busca rápida por anime, personagem, estúdio, dublador (*seiyuu*) e gênero sem sair da página atual.
7. **Comparador de Temporadas e Estatísticas do Usuário (`/perfil`)**
   - Tempo total assistido, gêneros favoritos, estúdios mais assistidos e gráficos visuais.

---

## 4. 🐙 Repositórios GitHub e APIs Open-Source para Integrar

Todos os repositórios abaixo são **públicos, legítimos e focados em metadados, mapeamento ou UI** (sem pirataria):

### 📊 APIs e Datasets de Metadados de Anime
1. **AniList API v2 (GraphQL Docs):** [`AniList/docs`](https://github.com/AniList/docs)
   - Documentação oficial da API GraphQL que você já utiliza, útil para expandir queries com `relations`, `rankings`, `stats.scoreDistribution`, `streamingEpisodes` e `trailer`.
2. **Jikan API (REST para MyAnimeList):** [`jikan-me/jikan`](https://github.com/jikan-me/jikan) e [`jikan-me/jikan-rest`](https://github.com/jikan-me/jikan-rest)
   - Excelente para enriquecer dados que a AniList não tem (ex.: temas musicais `opening/ending`, fórum/reviews do MAL, recomendações extras e notícias).
3. **Mapeamento Cross-Platform de IDs:** [`Fribb/anime-lists`](https://github.com/Fribb/anime-lists)
   - Mapeia automaticamente IDs entre **AniList, MyAnimeList, Kitsu, AniDB, TMDB e IMDb** em JSON leve. Resolve inconsistências entre APIs sem precisar de scraping.
4. **Dataset Offline de Referência:** [`manami-project/anime-offline-database`](https://github.com/manami-project/anime-offline-database)
   - Referência estrutural de metadados e sinônimos de títulos (útil para busca multilíngue e fallback de metadados).

### 🧱 UI, Componentes e Arquitetura Next.js
5. **Componentes Acessíveis (Radix + Tailwind):** [`shadcn-ui/ui`](https://github.com/shadcn-ui/ui)
   - Você inclusive já possui o servidor MCP do `shadcn` configurado no ambiente! Ideal para adicionar **Command Palette (`cmdk`)**, **Tabs**, **Tooltips**, **Charts** (baseado em Recharts) e **Dialogs** acessíveis.
6. **Referências Open-Source de Portais de Anime em Next.js:**
   - [`daniyal-abbassi/Next.js-animeAPI`](https://github.com/daniyal-abbassi/Next.js-animeAPI) — exemplo limpo de App Router + Server/Client split + filtros via `URLSearchParams` com Jikan API.
   - [`chirag-droid/animeflix`](https://github.com/chirag-droid/animeflix) — referência de layout limpo para catálogo usando AniList e Kitsu.
   - [`VoidX3D/Anime-Tracker`](https://github.com/VoidX3D/Anime-Tracker) — referência de UI dark/glassmorphism e recomendações com AniList + MAL.

---

## 5. 🗺️ Plano Sugerido de Execução (Para Você Avaliar)

1. **Fase 1 — Blindagem Legal & AdSense (Prioridade Máxima):**
   - Remover rotas de torrent/extractors não oficiais e o Webtor.
   - Converter a rota de episódio em **Guia Oficial do Episódio** (sinopse, trailer oficial, links de streaming licenciados e próximos episódios).
   - Revisar `dmca/page.tsx`, `termos/page.tsx` e `privacidade/page.tsx` para refletir 100% um portal informativo/editorial.
2. **Fase 2 — Enriquecimento de Dados (Sem Pirataria):**
   - Integrar **Jikan API** (OP/ED, reviews, notícias) + **`Fribb/anime-lists`** (mapeamento preciso AniList ↔ MAL ↔ TMDB).
   - Criar componente de **Ordem Cronológica / Franquia** na página do anime.
3. **Fase 3 — Evolução de UX/UI (Baseado em Refactoring UI & Laws of UX):**
   - Busca rápida global (`Ctrl+K`) com `shadcn/ui` (`Command`).
   - Gráficos de notas e estatísticas no perfil e na página do anime.
   - Polimento de responsividade mobile e contraste.

---
*Documento gerado para avaliação estratégica do projeto Anime House.*
