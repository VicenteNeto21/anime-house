# 🔍 Estudo Profundo: Repositórios GitHub & Bibliotecas para o Anime House

Levantamento completo de **repositórios open-source no GitHub**, **APIs especializadas em animes** e **bibliotecas modernas para Next.js 16 / React 19** (sem duplicar o que já temos instalado no `package.json`: `artplayer`, `hls.js`, `framer-motion`, `lucide-react`, `sonner`, `zod`, `next-auth`, `lru-cache`, `cheerio`).

---

## ✅ Checklist Rápido (O que já colocamos vs. Próximos)

### APIs & Repositórios de Anime
- [x] **1.6 Ani.zip API (`api.ani.zip`)** — Integrado em `src/lib/anizip.ts`, `/api/anizip`, `AnimeExtraSections.tsx` (`EpisodeList`) e sidebar do player (`EpisodeSidebar`), com **tradução automática em lote para PT-BR**.
- [x] **1.7 MangaDex API (`api.mangadex.org`)** — Integrado em `src/lib/mangadex.ts` e `AnimeAdaptationCard.tsx` (capítulos, volumes, status em PT-BR e link direto).
- [x] **1.1 AnimeThemes** — Link direto em `AnimeThemes.tsx` para assistir OP/ED em vídeo HD sem créditos *(API direta bloqueada por Cloudflare server-side, integrada via busca direta)*.
- [x] **1.2 Trace.moe** — Busca reversa por print/cena de anime em `/buscar-cena` e `/api/tracemoe` (upload, Ctrl+V e URL).
- [x] **1.3 Sinônimos e Apelidos na Busca (`SearchModal.tsx`)** — Expansão automática de apelidos (`snk`, `kny`, `jjk`, `tensura`, `bnha`, `danmachi`, `oregairu`, `fmab`, etc.) inspirada no `manami-project`.
- [x] **1.4 Shikimori API (`shikimori.one`)** — Galeria de cenas em HD com lightbox em `src/lib/shikimori.ts` e `AnimeScreenshots.tsx` (streamed via `<Suspense>`).
- [x] **1.5 Projetos & Referências Next.js (`animego`, `Next.js-animeAPI`, `Anime-Tracker`)** — Árvore da Franquia (`AnimeRelationsTree.tsx`), filtros via URL (`nuqs`), calendário semanal e sincronização AniList + MAL.
- [x] **1.8 Sakugabooru & Animechan** — Clipes *sakuga* em `/anime/[id]` (`src/lib/sakugabooru.ts`, `AnimeSakuga.tsx`) e widget **Frase do Dia** traduzida para PT-BR na Home (`src/lib/animechan.ts`, `QuoteOfTheDay.tsx`).
- [x] **1.9 Mappers Open-Source (`hianime-mapper` / `Anivexa-API`)** — Motor de *string similarity* (`src/lib/similarity.ts`) e mapper multi-fonte AniList → Episódios (`src/lib/server/episode-mapper.ts`) integrados em `/api/anizip`, `AnimeExtraSections.tsx`, `mangadex.ts` e `multiSource.ts`.
- [x] **1.10 IA Gratuita & Novos Repositórios (`Pollinations.ai`, `Seanime`, `ARM`, `AniFiller`, `TorrServer`)** — `Pollinations.ai` integrado em `/natal` (`src/lib/server/natal-ai.ts` e `/api/natal-ai`), além de referências catalogadas para ARM, datasets de filler, danmaku e motores self-hosted de torrent.

### Bibliotecas NPM
- [x] **UX & Busca:** `cmdk` (Command Palette `Ctrl+K`) • `nuqs` (filtros URL `/lista`) • `vaul` (Bottom Sheet mobile) • `embla-carousel-react` (`ContinueWatching.tsx`, `CalendarClient.tsx`, `HomeV2CarouselRow.tsx`) • `fuse.js` (busca fuzzy em `/perfil`)
- [x] **Estado & PWA:** `@tanstack/react-query` (`Providers.tsx`, `TorrentModal.tsx`, AniSkip, Termômetro) • `zustand` (`usePlayerStore.ts` + memória por anime) • `@serwist/next` (`src/app/sw.ts`, `next.config.ts`)
- [x] **Comunidade, Gráficos & SEO:** `@giscus/react` (`CommentsSection.tsx`) • `recharts` (`AnimeScoreChart.tsx`, `ProfileCharts.tsx`) • `@vercel/analytics` + `@vercel/speed-insights` • `next/og` (`opengraph-image.tsx`)
- [x] **Player & Legendas:** `@vidstack/react` (`VidstackPlayer.tsx`) • `assjs` (`AssSubtitleOverlay.tsx`) • `react-hotkeys-hook` (`Navbar.tsx` e players)
- [x] **Segurança, SEO Tipado & Testes:** `@upstash/ratelimit` (`src/lib/server/ratelimit.ts`) • `@t3-oss/env-nextjs` (`src/env.ts`) • `schema-dts` (`src/app/anime/[id]/page.tsx`) • `vitest` (`vitest.config.ts`) • `@playwright/test` (`playwright.config.ts`, `e2e/smoke.spec.ts`, `.github/workflows/ci.yml`) • `@next/bundle-analyzer` (`next.config.ts` + `npm run analyze`) — **100% do checklist concluído!**

---

## 1. 🐙 Repositórios e APIs de Anime no GitHub (Metadados & Diferenciais)

Estes projetos públicos elevam o **Anime House** muito além de um catálogo comum, trazendo recursos que nem plataformas grandes oferecem:

### ✅ 1.1 AnimeThemes (Aberturas e Encerramentos em Vídeo/Áudio HD) — **Implementado (Link Direto)**
- **GitHub:** [`AnimeThemes/animethemes-api-docs`](https://github.com/AnimeThemes/animethemes-api-docs) • [`AnimeThemes/animethemes-server`](https://github.com/AnimeThemes/animethemes-server)
- **O que é:** API REST e GraphQL aberta com banco completo de aberturas (OP) e encerramentos (ED) de animes, incluindo **vídeos WebM sem créditos (*creditless*)** e faixas de áudio oficiais.
- **Como usar no Anime House:** Hoje mostramos os nomes das músicas via Jikan (`AnimeThemes.tsx`). Integrando a API do AnimeThemes, podemos permitir **tocar a OP/ED direto na página do anime** em um mini-player oficial!
- **Prioridade:** 🔥 Alto Impacto (retenção e diferenciação).

### ✅ 1.2 Trace.moe (Busca Reversa por Print / Cena de Anime) — **Implementado**
- **GitHub:** [`soruly/trace.moe`](https://github.com/soruly/trace.moe)
- **O que é:** Motor open-source de reconhecimento visual de cenas de anime. Você envia um print ou URL de imagem e ele retorna o anime exato, o número do episódio e o segundo da cena.
- **Como usar no Anime House:** Criar uma ferramenta **"Descobrir Anime por Imagem"** na busca (`Ctrl+K` ou página `/buscar-cena`). Atrai tráfego orgânico gigantesco do Google e redes sociais.
- **Prioridade:** 🔥 Alto Impacto (SEO e viralização).

### ✅ 1.3 Manami Anime Offline Database (Sinônimos e Busca Multilíngue) — **Implementado (Expansão na Busca)**
- **GitHub:** [`manami-project/anime-offline-database`](https://github.com/manami-project/anime-offline-database)
- **O que é:** Dataset JSON atualizado semanalmente com dezenas de milhares de animes, **todos os sinônimos/títulos alternativos** e mapeamento entre AniList, MAL, Kitsu, AniDB e LiveChart.
- **Como usar no Anime House:** Complementar o `Fribb/anime-lists` para melhorar buscas quando o usuário digita o nome abreviado ou em japonês/inglês (ex: *"Boku no Hero"*, *"Kimetsu"*, *"TenSura"*).
- **Prioridade:** ⚡ Média / Qualidade de Busca.

### ✅ 1.4 Shikimori API & Kitsu JSON:API — **Implementado (Galeria HD)**
- **GitHub / Docs:** [`SevereCloud/shikimori`](https://github.com/SevereCloud/shikimori) • [`hummingbird-me/kitsu-server`](https://github.com/hummingbird-me/kitsu-server)
- **O que é:** Bases comunitárias ricas em screenshots de episódios, franquias relacionadas e estatísticas alternativas.
- **Como usar no Anime House:** Enriquecer galerias de imagens e thumbnails de episódios quando a AniList não retornar `streamingEpisodes`.
- **Prioridade:** 📊 Complementar.

### ✅ 1.5 Awesome Lists & Projetos Next.js de Referência no GitHub — **Implementado (Árvore de Relações + Arquitetura)**
- [`soruly/awesome-acg`](https://github.com/soruly/awesome-acg) — maior lista curada de ferramentas, datasets e APIs de Anime/Mangá/Games.
- [`anshumanv/awesome-anime-sources`](https://github.com/anshumanv/awesome-anime-sources) — diretório focado em fontes de rastreamento e bancos de dados.
- [`lawrenceli0228/animego`](https://github.com/lawrenceli0228/animego) — referência de arquitetura com Next.js RSC, árvore de relações e calendário semanal.
- [`daniyal-abbassi/Next.js-animeAPI`](https://github.com/daniyal-abbassi/Next.js-animeAPI) — padrão limpo de filtros via `URLSearchParams` e divisão Server/Client no App Router.
- [`VoidX3D/Anime-Tracker`](https://github.com/VoidX3D/Anime-Tracker) — referência de sincronização AniList + MAL e UI dark/glassmorphism.

### ✅ 1.6 Ani.zip API (Mapeamento Episódio-a-Episódio) — **Implementado**
- **Endpoint / Referência:** `https://api.ani.zip/mappings?anilist_id={ID}`
- **O que é:** API pública gratuita muito usada em trackers modernos para cruzar **AniList, MAL, TVDB e TMDB** trazendo **lista detalhada de episódios** (títulos traduzidos, thumbnails, sinopse e datas).
- **Como foi usado no Anime House:** Integrado em [`src/lib/anizip.ts`](file:///c:/Users/FIT/Desktop/anime-house/src/lib/anizip.ts), [`/api/anizip`](file:///c:/Users/FIT/Desktop/anime-house/src/app/api/anizip/route.ts), [`AnimeExtraSections.tsx`](file:///c:/Users/FIT/Desktop/anime-house/src/components/anime/AnimeExtraSections.tsx) e na sidebar do player, com **tradução automática em lote para Português (PT-BR)** e thumbnails para cada episódio.
- **Status:** `[x]` Concluído.

### ✅ 1.7 MangaDex API (Equivalência Anime ↔ Mangá) — **Implementado**
- **Docs & Wrapper:** [`api.mangadex.org/docs`](https://api.mangadex.org/docs/) • [`md-y/mangadex-full-api`](https://github.com/md-y/mangadex-full-api)
- **O que é:** API REST oficial do MangaDex (limite ~5 req/s) com capítulos, volumes, capas e links em PT-BR/EN.
- **Como foi usado no Anime House:** Integrado em [`src/lib/mangadex.ts`](file:///c:/Users/FIT/Desktop/anime-house/src/lib/mangadex.ts) e [`AnimeAdaptationCard.tsx`](file:///c:/Users/FIT/Desktop/anime-house/src/components/anime/AnimeAdaptationCard.tsx), exibindo capítulos, volumes, status traduzido e link direto para o MangaDex ao lado do AniList.
- **Status:** `[x]` Concluído.

### ✅ 1.8 Sakugabooru API & Animechan (Conteúdo Editorial Rico) — **Implementado**
- **Sakugabooru (`/posts.json`):** Permite exibir cenas de destaque de animação (*sakuga*) e creditar os animadores-chave (*key animators*) na página de Produção/Staff.
- **Animechan ([`animechan.io`](https://animechan.io/)):** API REST de frases icônicas de personagens com título do anime e autor — ótima para um widget **"Frase do Dia"** na Home ou na página do anime.
- **Prioridade:** 🎨 Engajamento Editorial.

### ✅ 1.9 Mappers Open-Source no GitHub (Referência Técnica) — **Implementado**
- [`animemandir/hianime-mapper`](https://github.com/animemandir/hianime-mapper), [`walterwhite-69/Anivexa-API`](https://github.com/walterwhite-69/Anivexa-API), [`shafat-96/anime-mapper`](https://github.com/shafat-96/anime-mapper), [`ghoshRitesh12/aniwatch-api`](https://github.com/ghoshRitesh12/aniwatch-api), [`anibridge/anibridge-mappings`](https://github.com/anibridge/anibridge-mappings) e [`Goldenfreddy0703/Otaku-Mappings`](https://github.com/Goldenfreddy0703/Otaku-Mappings): referências de *string similarity*, mapeamento de temporadas/episódios e agregação AniList → listas de episódios.
- **Como foi usado no Anime House:** Criado motor de similaridade (`src/lib/similarity.ts` com Sørensen-Dice + Levenshtein + normalização de temporadas) e mapper multi-fonte AniList → Episódios (`src/lib/server/episode-mapper.ts` com cascata **Ani.zip → TMDB PT-BR → Jikan/MAL paginado → Kitsu paginado → `@consumet/extensions` Hianime**) integrados em `/api/anizip`, `AnimeExtraSections.tsx`, `mangadex.ts` e `multiSource.ts`.

### 🆕 1.10 Novos Repositórios Descobertos no GitHub (IA Gratuita, Portais Next.js, ARM, Fillers & Self-Hosted)
- **IA Gratuita sem Chave (`Pollinations.ai` & Diretórios):**
  - `Pollinations.ai` (`text.pollinations.ai`) — ✅ **Implementado** em `src/lib/server/natal-ai.ts` e `/api/natal-ai` para curadoria automática e consultor interativo em `/natal`.
  - [`IdoY12/awesome-free-ai-apis`](https://github.com/IdoY12/awesome-free-ai-apis) e [`ClawLabsAI/free-ai-models`](https://github.com/ClawLabsAI/free-ai-models): listas atualizadas de APIs LLM gratuitas (fallback de IA sem custo).
- **Portais Next.js / TypeScript de Referência:**
  - [`5rahim/seanime`](https://github.com/5rahim/seanime) — Servidor/app completo de animes e mangás com integração profunda AniList/MAL.
  - [`DevanAbinaya/Ani-Moopa`](https://github.com/DevanAbinaya/Ani-Moopa) — Portal Next.js + Tailwind + AniList + PWA.
  - [`Samyc2002/AnimeTracker`](https://github.com/Samyc2002/AnimeTracker) e [`aniplaynow/airin`](https://github.com/aniplaynow/airin) — Referências de fallback multi-provedor, agenda semanal e rastreamento por episódio.
  - [`aniteams/AniTeams`](https://github.com/aniteams/AniTeams) e [`CarlosEspinosa88/itti-digital-animes`](https://github.com/CarlosEspinosa88/itti-digital-animes) — Referências em Next.js + Tailwind + AniList para listagens sazonais e filtros rápidos.
- **SDKs Unificados & Wrappers de Anime (TypeScript):**
  - [`hexxt-git/anime-sdk`](https://github.com/hexxt-git/anime-sdk) — SDK unificado para AniList, Kitsu e MAL/Jikan com cache embutido e controle de rate-limit.
  - [`firrthecreator/myanimelist-wrapper`](https://github.com/firrthecreator/myanimelist-wrapper) — Wrapper zero-dependência e type-safe para Jikan/MAL com cache e *request batching*.
- **ARM, Fillers, AniSkip & Danmaku:**
  - [`kawaiioverflow/arm`](https://github.com/kawaiioverflow/arm) (`arm.haglund.dev/api/v2/anilist`) — ✅ **Implementado** como fallback automático em `src/lib/server/anime-mapping.ts` quando um anime recente ainda não entrou no `Fribb/anime-lists`.
  - [`nattadasu/animeApi`](https://github.com/nattadasu/animeApi) — Referência de mapeamento relacional entre MAL, AniList, Annict e Syoboi.
  - [`AniraTeam/AniFiller`](https://github.com/AniraTeam/AniFiller) e [`mesalilac/animefillerlist-api`](https://github.com/mesalilac/animefillerlist-api) — Datasets estruturados de Canon/Filler para complementar a Jikan API no `AnimeFillerGuide.tsx`.
  - [`aniskip/aniskip-api`](https://github.com/aniskip/aniskip-api) — API oficial que alimenta nossos horários de Abertura/Encerramento.
  - [`zsxsoft/danmu-server`](https://github.com/zsxsoft/danmu-server) — Referência para comentários sincronizados por segundo (*Danmaku*) via WebSocket no player.
- **Motores Self-Hosted de Torrent (para quando reativarmos o Torrent):**
  - [`webtor-io/self-hosted`](https://github.com/webtor-io/self-hosted) — Container Docker oficial do Webtor (Go + FFmpeg) para eliminar bloqueios do servidor público `webtor.io`.
  - [`YouROK/TorrServer`](https://github.com/YouROK/TorrServer), [`aculix/bitplay`](https://github.com/aculix/bitplay) e [`stremio-native/stream-server`](https://github.com/stremio-native/stream-server) — Servidores leves em Go/Rust que convertem `magnet:` em HTTP/HLS com suporte a `.mkv`, HEVC e legendas.

---

## 2. 📦 Novas Bibliotecas NPM para Agregar ao Site

Todas as bibliotecas abaixo são leves, compatíveis com **Next.js 16 + React 19 + Tailwind CSS v4**, e resolvem dores reais do projeto atual:

### ✅ 2.1 UX, Busca & Navegação — **Implementado**
| Biblioteca | Pacote NPM / GitHub | Para que serve no Anime House | Status |
| :--- | :--- | :--- | :--- |
| **cmdk** | [`pacocoursey/cmdk`](https://github.com/pacocoursey/cmdk) | Transformar o `Ctrl+K` em uma **Command Palette real**: navegar por páginas, buscar animes, pular para gêneros, ativar modo claro/escuro e abrir favoritos pelo teclado. | ✅ Implementado |
| **nuqs** | [`47ng/nuqs`](https://github.com/47ng/nuqs) | Gerenciar filtros da `/lista` (gênero, ano, temporada, ordenação, página) com `useQueryState` **type-safe** na URL, eliminando bugs de sincronização entre Server/Client Components. | ✅ Implementado |
| **Vaul** | [`emilkowalski/vaul`](https://github.com/emilkowalski/vaul) | Substituir modais apertados no celular (como busca de torrent, reporte de episódio e filtros) por **Bottom Sheets nativos** com gesto de arrastar para fechar. | ✅ Implementado |
| **Embla Carousel** | [`davidjerleke/embla-carousel`](https://github.com/davidjerleke/embla-carousel) | Carrosséis ultra-leves (0 CLS) para o **Continuar Assistindo** e **Calendário**, com swipe nativo no celular. | ✅ Implementado |
| **Fuse.js** | [`krisk/fuse`](https://github.com/krisk/fuse) | Busca *fuzzy* (tolera erros de digitação) instantânea nas listas locais do usuário (`/perfil`) sem bater na API. | ✅ Implementado |

### ✅ 2.2 Estado, Cache & Performance — **Implementado**
| Biblioteca | Pacote NPM / GitHub | Para que serve no Anime House | Status |
| :--- | :--- | :--- | :--- |
| **TanStack Query** | [`TanStack/query`](https://github.com/TanStack/query) | Cache client-side inteligente com *stale-while-revalidate* para buscas no modal de torrent e AniSkip sem refetch repetido. | ✅ Implementado |
| **Zustand** | [`pmndrs/zustand`](https://github.com/pmndrs/zustand) | Estado global enxuto com persistência automática (`persist` middleware) para preferências do player (volume, servidor preferido, modo teatro, qualidade). | ✅ Implementado |
| **Serwist (`@serwist/next`)** | [`serwist/serwist`](https://github.com/serwist/serwist) | Sucessor moderno do `next-pwa` para Next.js App Router. Transforma o `manifest.json` em **PWA completo com Service Worker** e cache offline de interface. | ✅ Implementado |
| **BProgress** | `bprogress` (`@bprogress/next`) | Barra de progresso fina no topo da tela para transições de rota no Next.js App Router, dando feedback instantâneo ao clicar em links. | ✅ Implementado |
| **ThumbHash** | `thumbhash` / `nextjs-thumbhash` | Gera placeholders ultracompactos (~24–28 bytes) para `next/image`, reduzindo layout shift e acelerando o carregamento visual dos pôsteres. | 📋 Planejado *(Velocidade)* |
| **BlurHash** | [`woltapp/blurhash`](https://github.com/woltapp/blurhash) | Placeholders desfocados em string para capas de anime (decodificar em resolução baixa, ex.: `32x32`, para não pesar na thread principal). | 📋 Planejado *(Alternativa)* |

### ✅ 2.3 Comunidade, Gráficos & SEO — **Implementado**
| Biblioteca | Pacote NPM / GitHub | Para que serve no Anime House | Status |
| :--- | :--- | :--- | :--- |
| **Giscus (`@giscus/react`)** | [`giscus/giscus`](https://github.com/giscus/giscus) | Sistema de **comentários por anime/episódio usando GitHub Discussions**, com suporte a Dark Mode e reações. | ✅ Integrado *(desativado até configurar env)* |
| **Recharts** | [`recharts/recharts`](https://github.com/recharts/recharts) | Gráficos interativos responsivos no **Perfil (`/perfil`)** e na distribuição de notas do anime. | ✅ Implementado |
| **Vercel Analytics / Speed Insights** | `@vercel/analytics` + `@vercel/speed-insights` | Monitoramento real de **Core Web Vitals (LCP, INP, CLS)** e páginas mais acessadas em produção na Vercel. | ✅ Implementado |
| **Open Graph Dinâmico (`next/og`)** | Nativo do Next.js (`ImageResponse`) | Cards OG dinâmicos em `/anime/[id]/opengraph-image.tsx` com pôster + nota + gêneros ao compartilhar no WhatsApp, Discord ou X. | ✅ Implementado |

### ✅ 2.4 Player, Legendas ASS/SRT & Atalhos — **Implementado**
| Biblioteca | Pacote NPM / GitHub | Para que serve no Anime House | Status |
| :--- | :--- | :--- | :--- |
| **Vidstack** | [`vidstack/player`](https://github.com/vidstack/player) (`@vidstack/react`) | Player moderno acessível (`VidstackPlayer.tsx`) com suporte nativo a capítulos AniSkip, Picture-in-Picture e layout responsivo. | ✅ Implementado |
| **ASS.js** | [`weizhenye/ASS`](https://github.com/weizhenye/ASS) (`assjs`) | Renderizador de legendas **`.ass` / `.ssa`** (`AssSubtitleOverlay.tsx`) por cima de `<video>` HTML5 no ArtPlayer e Vidstack. | ✅ Implementado |
| **React Hotkeys Hook** | [`JohannesKlauss/react-hotkeys-hook`](https://github.com/JohannesKlauss/react-hotkeys-hook) | Gerenciamento declarativo dos atalhos do player (`N`, `P`, `L`, `T`, `B`, `Esc`) e da busca (`Ctrl+K`). | ✅ Implementado |

### ✅ 2.5 Segurança Serverless, Variáveis de Ambiente & SEO Tipado — **Implementado**
| Biblioteca | Pacote NPM / GitHub | Para que serve no Anime House | Status |
| :--- | :--- | :--- | :--- |
| **Upstash Ratelimit** | [`upstash/ratelimit`](https://github.com/upstash/ratelimit-js) (`@upstash/ratelimit` + `@upstash/redis`) | Rate limiting distribuído via HTTP para rotas da API (`/api/report`, `/api/tmdb/search`, `/api/translate`) com fallback em memória. | ✅ Implementado |
| **T3 Env** | [`t3-oss/t3-env`](https://github.com/t3-oss/t3-env) (`@t3-oss/env-nextjs`) | Validação estrita com `zod` das variáveis de `.env.local` / Vercel em `src/env.ts`. | ✅ Implementado |
| **schema-dts** | [`google/schema-dts`](https://github.com/google/schema-dts) | Tipagem oficial do **Schema.org** no `jsonLd` (`TVSeries`, `Movie`) em `/anime/[id]`. | ✅ Implementado |

### 🧪 2.6 Testes Automatizados & Auditoria de Performance
| Biblioteca | Pacote NPM / GitHub | Para que serve no Anime House | Prioridade |
| :--- | :--- | :--- | :--- |
| **Vitest** | [`vitest-dev/vitest`](https://github.com/vitest-dev/vitest) | Testes unitários rápidos para funções críticas (`magnet.ts`, `embeds.ts`, `similarity.ts`). | ✅ Implementado |
| **Playwright** | [`microsoft/playwright`](https://github.com/microsoft/playwright) (`@playwright/test`) | Testes E2E em navegador real (`e2e/smoke.spec.ts` + `.github/workflows/ci.yml`) cobrindo Home, Lista, Natal, `/anime/[id]` e Player. | ✅ Implementado |
| **Bundle Analyzer** | `@next/bundle-analyzer` | Gera mapa visual do peso de cada dependência no bundle client-side (`npm run analyze`) para manter o carregamento leve. | ✅ Implementado |

---

## 3. 🎯 Plano Recomendado de Adoção (Por Etapas)

Para evoluir o site sem quebrar nada e sem inflar o bundle:

### 🥇 Etapa 1 — Diferenciais Visíveis & Engajamento (Maior Retorno)
1. **Comentários nos Animes/Episódios com `@giscus/react`** (atende diretamente o maior pedido da comunidade visto no estudo do Reclame Aqui).
2. **Command Palette (`cmdk`)** aprimorando a busca `Ctrl+K` já existente.
3. **Cards Open Graph dinâmicos (`next/og`)** em `/anime/[id]` para compartilhamento rico no WhatsApp/Discord.

### 🥈 Etapa 2 — Experiência Mobile & Filtros Sólidos
4. **Bottom Sheets no Mobile com `vaul`** para filtros de `/lista`, modal de reporte e seletor de servidor no player.
5. **Filtros URL-safe com `nuqs`** na página `/lista`.
6. **PWA Offline-First com `@serwist/next`** + **Carrosséis com `embla-carousel-react`**.

### 🥉 Etapa 3 — Recursos Exclusivos de Anime
7. **Player de Aberturas/Encerramentos (OP/ED)** consumindo a API oficial do **AnimeThemes**.
8. **Busca Reversa por Cena (Print)** integrada à API do **Trace.moe**.
9. **Dashboard de Estatísticas no Perfil** com **Recharts** + cache reativo com **TanStack Query**.

---

## 4. 📚 Biblioteca de Estudos: Arquitetura, Algoritmos, Alcance & Receita

Referências selecionadas de **livros e artigos técnicos** para evoluir o código do Anime House, crescer o tráfego orgânico e aumentar a receita sustentável sem comprometer a velocidade do site.

### 🏗️ 4.1 Boas Práticas, Arquitetura & Carreira
| Obra / Autor | Foco Principal | Aplicação Direta no Anime House |
| :--- | :--- | :--- |
| ***A Philosophy of Software Design*** *(John Ousterhout)* | Redução de complexidade e módulos profundos com interfaces simples. | Manter `src/lib/` desacoplado da UI (ex.: `episode-mapper.ts`, `embeds.ts`, `ratelimit.ts`). |
| ***Clean Code*** *(Robert C. Martin)* | Legibilidade, funções pequenas, nomes claros e tratamento de erros. | Padronização de componentes, validações e rotas `/api/*`. |
| ***Refactoring (2ª ed.)*** *(Martin Fowler)* | Melhorar design de código existente sem quebrar comportamento. | Refatoração modular aplicada em `/perfil` (`src/components/profile/*`) e `/player/[id]/[ep]` (RSC + `PlayerClient.tsx`). |
| ***The Pragmatic Programmer (2ª ed.)*** *(Hunt & Thomas)* | DRY, ortogonalidade, automação e mentalidade de engenharia. | Reaproveitamento de helpers (`similarity.ts`, `anizip.ts`) em vez de duplicar lógica. |
| ***Fundamentals of Software Architecture*** *(Richards & Ford)* | Trade-offs estruturais, fronteiras entre módulos e governança. | Separação clara entre Server Components (RSC), Client Islands e rotas Serverless. |
| ***Designing Data-Intensive Applications (2ª ed.)*** *(Martin Kleppmann)* | Sistemas distribuídos, consistência, caches e processamento confiável. | Estratégia de cache em camadas (ISR + Redis/Upstash + TanStack Query + Serwist PWA). |
| ***System Design Interview Vol. 1 & 2*** *(Alex Xu)* | Padrões visuais práticos: Rate Limiter, notificações, crawlers e escala. | Arquitetura do nosso `@upstash/ratelimit` e agregação de APIs externas com fallback. |
| ***Domain-Driven Design*** *(Eric Evans)* | Modelar o código em torno do domínio real do negócio. | Tipagem unificada de mídia, episódios, mapeamentos e histórico. |

### 🧮 4.2 Algoritmos & Fundamentos
| Obra / Referência | Foco Principal | Aplicação Direta no Anime House |
| :--- | :--- | :--- |
| ***Grokking Algorithms (2ª ed.)*** *(Aditya Bhargava)* | Busca, ordenação, grafos, tabelas hash e programação dinâmica ilustrados. | Base para `similarity.ts` (Levenshtein + Sørensen-Dice), ordenação e árvore de relações (`AnimeRelationsTree.tsx`). |
| ***Introduction to Algorithms (CLRS)*** *(Cormen et al.)* | Referência completa de estruturas de dados e análise assintótica. | Otimização de buscas em listas grandes (`Fribb/anime-lists` ~39k itens, `Fuse.js`, `lru-cache`). |

### 📈 4.3 Alcance Orgânico, SEO Técnico & Busca por IA (GEO/AEO)
| Obra / Artigo | Foco Principal | Aplicação Direta no Anime House |
| :--- | :--- | :--- |
| ***Product-Led SEO*** *(Eli Schwartz)* | Construir crescimento orgânico escalável na própria arquitetura do produto. | Páginas programáticas ricas e indexáveis (`/anime/[id]`, `/generos`, `/lista`, `/calendario`). |
| ***CITED: How to Get Your Business Recommended by AI*** *(Chris McCarron)* | GEO/AEO: como fazer o portal ser citado por ChatGPT, Perplexity e Google AI Overviews. | Dados estruturados (`schema-dts` `TVSeries`/`Movie`), resumos objetivos e metadados consistentes. |
| ***The Art of SEO (4ª ed.)*** *(Enge, Spencer & Stricchiola)* | Rastreamento, indexação, arquitetura de links internos e canonicals. | `/sitemap.xml`, `robots.txt`, `opengraph-image.tsx` e `Breadcrumbs`. |
| ***Using Generative AI for SEO*** *(Eric Enge & Adrián Ridner)* | Escalar planejamento editorial e palavras-chave sem perder qualidade. | Enriquecer guias de episódios, notícias e descrições em PT-BR. |

### 💰 4.4 Receita (AdSense / Mídia), Retenção & Performance Web
| Obra / Guia Oficial | Foco Principal | Aplicação Direta no Anime House |
| :--- | :--- | :--- |
| ***Hooked*** *(Nir Eyal)* | Loop de hábito (gatilho → ação → recompensa variável → investimento). | Retenção recorrente via `ContinueWatching`, `Calendário`, `Frase do Dia` e listas no `/perfil` (aumenta pageviews/RPM). |
| ***Killing Marketing*** *(Joe Pulizzi & Robert Rose)* | Transformar portal de conteúdo em ativo de mídia com receita diversificada. | Não depender só de cliques baratos: combinar AdSense bem posicionado, SEO forte e audiência fiel. |
| ***web.dev — Core Web Vitals*** ([web.dev/articles/vitals](https://web.dev/articles/vitals)) | Métricas de campo reais: **LCP < 2.5s**, **INP < 200ms**, **CLS < 0.1**. | Reservar espaço fixo em `AdBanner` (CLS = 0), lazy-load de scripts de terceiros e RSC para manter RPM alto sem punição no Google. |
| ***Patterns.dev*** ([patterns.dev](https://www.patterns.dev)) | Padrões modernos de React/Next.js (Server Components, Islands, Streaming `<Suspense>`). | Streaming progressivo em `/anime/[id]` (`Suspense` para `SakugaSection`, `Screenshots`, `EpisodesSection`) sem travar o carregamento inicial. |

---
*Documento de estudo atualizado com referências técnicas, algoritmos, alcance orgânico e monetização do Anime House.*
