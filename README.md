<div align="center">

# 🏠 Anime House

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=next.js" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <br/>
  <img src="https://img.shields.io/badge/AniList-GraphQL-02A9FF?style=for-the-badge&logo=graphql&logoColor=white" alt="AniList" />
  <img src="https://img.shields.io/badge/TanStack_Query-5-FF4154?style=for-the-badge&logo=react-query&logoColor=white" alt="TanStack Query" />
  <img src="https://img.shields.io/badge/Upstash-Redis-00E9A3?style=for-the-badge&logo=redis&logoColor=black" alt="Upstash Redis" />
  <img src="https://img.shields.io/badge/PWA-Serwist-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Serwist" />
</p>

Portal moderno de **streaming, descoberta e rastreamento de animes**, construído com **Next.js 16 App Router (RSC)**, **React 19**, **Tailwind CSS v4** e integração multi-fonte com **AniList, TMDB, Jikan/MAL, Kitsu, Ani.zip, MangaDex e Trace.moe**.

</div>

---

## ✨ Funcionalidades Principais

### 📺 Player Inteligente (RSC + Client Island)
- **Botão "Melhor Player":** Testa disponibilidade via `/api/embedplay/status` e alterna automaticamente entre os servidores (`EmbedPlay`, `Cno.to`, `StreamBetter`, `ZokoAnime`, `VidLink`, `1337embed`, `MegaPlay`, `ArtPlayer HLS`, entre outros) sem repetir fontes já testadas no episódio.
- **Memória de Servidor por Anime:** Lembra o último servidor que funcionou para cada anime (`usePlayerStore` com Zustand) ao avançar para os próximos episódios.
- **Selo Canon / Filler / Recap + Sinopse Anti-Spoiler:** Identificação automática via Jikan e sinopse do episódio em PT-BR (TMDB / Ani.zip) oculta por padrão sob clique.
- **Tempos AniSkip Visíveis + Skip no ArtPlayer:** Exibição dos horários de **Abertura (OP)**, **Encerramento (ED)** e **Resumo** abaixo do player para qualquer servidor.
- **Reações Rápidas por Episódio:** Votação em 1 clique (`🔥 Épico`, `😭 Emocionante`, `🤯 Plot Twist`, `😂 Engraçado`) persistida em **Upstash Redis** (`/api/reactions`) com atualização otimista.
- **Continue no Mangá:** Card automático no último episódio disponível conectando à adaptação no **MangaDex** e **AniList**.
- **Atalhos & Conforto:** `N` (próximo), `P` (anterior), `L` (luzes apagadas), `T` (modo teatro), `B` (sidebar de episódios), banner dispensável do **Cloudflare 1.1.1.1**, contador de próximo episódio e modal **Reportar Problema**.
- **Modo Torrent (Em manutenção):** Ocultado em produção por padrão (`NEXT_PUBLIC_ENABLE_TORRENT`) e mantido em desenvolvimento (`WebtorPlayer` + `TorrentModal`).

### 🔍 Descoberta, Catálogo e Dados Multi-Fonte
- **Busca Global `Ctrl+K` (`cmdk`):** Command Palette com atalhos rápidos, histórico e expansão de sinônimos/apelidos (`snk`, `kny`, `jjk`, `tensura`, `bnha`, etc.).
- **Busca Reversa por Cena (`/buscar-cena`):** Identifique anime, episódio e minuto exato enviando um print, `Ctrl+V` ou URL via **Trace.moe**.
- **Página de Detalhes Rica (`/anime/[id]`):** Streaming com `<Suspense>` para **Árvore da Franquia**, **Onde Assistir Oficialmente** (logos SVG em `public/logos/`), **Guia Canon/Filler**, **Trilhas Musicais (OP/ED)**, **Cenas *Sakuga* (Sakugabooru)**, **Galeria HD (Shikimori)**, **Gráfico de Notas (Recharts)** e **Material Original (MangaDex)**.
- **Filtros URL-safe (`/lista`) & Calendário (`/calendario`):** Filtros sincronizados na URL via `nuqs`, carrosséis `embla-carousel-react` com zero CLS, **Top 100**, **Temporada Atual**, **Notícias** e **Frase do Dia** traduzida (Animechan).

### 👤 Perfil Modular & Comunidade
- **Perfil (`/perfil`):** Arquitetura modular (`ProfileHeader`, `ProfileLibrary`, `ProfileStats`, `ProfileFavorites`) com **TanStack Query** e atualização otimista instantânea (`+1 ep`), busca *fuzzy* local (`Fuse.js`), *Activity Heatmap*, conquistas e gráficos com **Recharts**.
- **Sincronização AniList:** Login OAuth2 via **NextAuth** e atualização automática de progresso ao assistir.
- **Comentários:** Integração opcional com **Giscus (`@giscus/react`)** por episódio/anime.

### 🛡️ Segurança, SEO & PWA
- **PWA Offline-First:** Service Worker com `@serwist/next` e `manifest.json`.
- **Segurança Serverless:** Validação estrita de variáveis de ambiente com **`@t3-oss/env-nextjs` + Zod** (`src/env.ts`) e *Rate Limiting* distribuído com **`@upstash/ratelimit`**.
- **SEO & Core Web Vitals:** Dados estruturados tipados com **`schema-dts`**, Open Graph dinâmico (`next/og`), `sitemap.ts`, `robots.ts`, Vercel Analytics e Speed Insights.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Framework & UI** | Next.js 16.5 (App Router / RSC), React 19, TypeScript 5, Tailwind CSS v4, Framer Motion, Lucide Icons |
| **UX & Navegação** | `cmdk`, `nuqs`, `vaul`, `embla-carousel-react`, `fuse.js`, `sonner`, `react-hotkeys-hook` |
| **Estado, Cache & Dados** | `@tanstack/react-query` v5, `zustand`, `lru-cache`, `recharts` |
| **Players & Mídia** | `artplayer`, `hls.js`, `@vidstack/react`, `assjs`, `@webtor/player-sdk-js` *(dev)* |
| **APIs & Mappers** | AniList GraphQL, `Fribb/anime-lists`, Ani.zip, TMDB, Jikan/MAL, Kitsu, MangaDex, Trace.moe, AniSkip, Sakugabooru, Animechan, `@consumet/extensions` |
| **Infra, Segurança & PWA** | NextAuth v4, Upstash Redis & Ratelimit, `@t3-oss/env-nextjs`, `@serwist/next`, `schema-dts`, `pino` |

---

## 📁 Estrutura Principal

```text
src/
├── app/
│   ├── anime/[id]/          # Página do anime + opengraph-image + Suspense sections
│   ├── player/[id]/[ep]/    # Player SSR (RSC) com metadata, AniSkip e sinopse
│   ├── perfil/              # Biblioteca, estatísticas, heatmap e favoritos
│   ├── lista/               # Catálogo com filtros URL-safe (nuqs)
│   ├── buscar-cena/         # Busca reversa por imagem (Trace.moe)
│   ├── calendario/          # Grade semanal de lançamentos
│   ├── versoes/             # Changelog editorial do portal (v6.0)
│   └── api/                 # Rotas serverless (anizip, reactions, trackers, report, auth...)
├── components/
│   ├── player/              # PlayerClient, PlayerControlsBar, CloudflareDnsBanner, EpisodeReactions...
│   ├── profile/             # ProfileHeader, ProfileLibrary, ProfileStats, ProfileFavorites
│   ├── anime/               # AnimeExtraSections, AnimeAdaptationCard, AnimeSakuga, AnimeThemes...
│   └── ui/                  # SearchModal (cmdk), Pagination, Breadcrumbs...
├── lib/
│   ├── server/              # anime-mapping, episode-mapper, episode-synopsis, ratelimit
│   └── ...                  # api (AniList/TMDB), embeds, jikan, mangadex, anizip, similarity
├── stores/
│   └── usePlayerStore.ts    # Preferências do player + memória de servidor por anime
└── env.ts                   # Schema de validação de variáveis (T3 Env + Zod)
```

---

## 📦 Como Rodar Localmente

### 1. Clonar e Instalar
```bash
git clone https://github.com/VicenteNeto21/anime-house.git
cd anime-house
npm install
```

### 2. Variáveis de Ambiente (`.env.local`)
Crie o arquivo `.env.local` na raiz (validado em `src/env.ts`). Principais variáveis:

| Variável | Escopo | Descrição |
| :--- | :--- | :--- |
| `NEXTAUTH_SECRET` | Server | Chave secreta usada pelo NextAuth |
| `NEXTAUTH_URL` | Server | URL base da aplicação (ex.: `http://localhost:3000`) |
| `ANILIST_CLIENT_ID` | Server | Client ID do app OAuth na AniList |
| `ANILIST_CLIENT_SECRET` | Server | Client Secret do app OAuth na AniList |
| `TMDB_API_KEY` | Server | Chave da API do TMDB (títulos, sinopses e imagens em PT-BR) |
| `MAL_CLIENT_ID` | Server | Client ID da API do MyAnimeList *(opcional)* |
| `UPSTASH_REDIS_REST_URL` | Server | URL REST do Upstash Redis *(rate limit e reações)* |
| `UPSTASH_REDIS_REST_TOKEN` | Server | Token REST do Upstash Redis |
| `NEXT_PUBLIC_SITE_URL` | Client | URL pública do site para SEO/OG *(opcional em dev)* |
| `NEXT_PUBLIC_GISCUS_*` | Client | `REPO`, `REPO_ID`, `CATEGORY`, `CATEGORY_ID` para comentários *(opcional)* |
| `NEXT_PUBLIC_ENABLE_TORRENT` | Client | Defina `true` para habilitar o modo Torrent fora de `development` *(opcional)* |

### 3. Executar
```bash
npm run dev       # Desenvolvimento (http://localhost:3000)
npx tsc --noEmit  # Verificação de tipos TypeScript
npm run lint      # Linter (ESLint)
npm run build     # Build de produção
```

---

## 🚀 Deploy (Vercel)

1. Conecte o repositório na [Vercel](https://vercel.com).
2. Configure as variáveis de ambiente acima no painel do projeto (atualizando `NEXTAUTH_URL` e `NEXT_PUBLIC_SITE_URL` para o domínio de produção).
3. Cadastre a URL de callback na página de Developer da **AniList**.

---

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/minha-melhoria`)
3. Faça o commit das alterações
4. Envie para o repositório (`git push origin feature/minha-melhoria`)
5. Abra um Pull Request

---

<div align="center">
  <p>Feito com ❤️ para a comunidade otaku.</p>
</div>
