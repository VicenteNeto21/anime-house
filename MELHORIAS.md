# 🚀 Plano de Melhorias - Anime House (Roadmap)

Este documento detalha as oportunidades de melhoria arquitetural, de interface e de código para o projeto **Anime House**. As melhorias estão divididas por categorias para facilitar a priorização e implementação.

---


## 🟡 Melhorias de UX/UI
- [ ] **Hero Banner na Homepage:** Criar um carrossel ou banner de destaque no topo da página inicial para exibir animes em alta, engajando o usuário logo na entrada.
- [ ] **Otimização do Player Mobile:** Melhorar a responsividade do player de vídeo. Controles essenciais, como volume e barra de progresso, precisam ser mais acessíveis em telas de toque pequenas.
- [ ] **Tema Claro (Light Mode):** Implementar um toggle para alternar entre Dark e Light Mode usando as classes do Tailwind CSS e salvando a preferência do usuário.

## 🟢 Performance e Dívida Técnica
- [ ] **Remoção de Font Awesome via CDN:** O carregamento via CDN bloqueia a renderização e reduz a pontuação do Lighthouse.
  - *Ação:* Migrar completamente para os pacotes `@fortawesome/react-fontawesome` já instalados no `package.json` ou usar ícones `lucide-react`.
- [x] **Gerenciamento de Memória (Player):** Revisar os hooks (`useEffect`) no componente de Player. Adicionar funções de *cleanup* (retorno no useEffect) para destruir instâncias do player ou listeners ao desmontar o componente, prevenindo vazamentos de memória (memory leaks).
## 🔵 Novas Funcionalidades e Engenharia
- [x] **Sistema de Comentários:** Integrado com `@giscus/react` (`CommentsSection.tsx`, baseado em GitHub Discussions com suporte a Dark Mode; desativado até configuração das variáveis de ambiente).
- [ ] **Testes Automatizados:** Garantir a estabilidade da plataforma a longo prazo.
  - *Unitários:* Configurar Jest + React Testing Library para testar componentes isolados (ex: cards, botões).
  - *End-to-End (E2E):* Utilizar Playwright ou Cypress para testar os fluxos mais críticos, como a busca e o carregamento do player de vídeo.
- [ ] **Integração Contínua (CI/CD):** Criar um workflow no GitHub Actions para rodar testes, verificação de tipos (`tsc`) e linting (`eslint`) automaticamente em cada Pull Request, prevenindo que código quebrado vá para produção.
- [ ] **Internacionalização (i18n):** Preparar o app para múltiplos idiomas (ex: PT-BR, EN, ES) caso haja planos de expandir o alcance do projeto.

---

## ✅ Já Implementado / Resolvido
- [x] **Indicador de Link Ativo:** A navbar muda a cor do link ativo dinamicamente com base na rota atual.
- [x] **Seção de Personagens Duplicada:** Bug na página de detalhes corrigido.
- [x] **Link "Temporada" Hardcoded:** A navbar agora detecta o ano e a estação atual (Winter, Spring, Summer, Fall) dinamicamente.
- [x] **Configurações Inoperantes:** Os toggles de configurações agora funcionam e persistem corretamente no localStorage.
- [x] **Página 404 Personalizada:** Criada uma página 404 (Not Found) temática.
- [x] **Progressive Web App (PWA):** O arquivo `manifest.json` e as meta-tags já estão configurados para permitir a instalação do site no celular/desktop.
- [x] **Componente Next.js Image:** O componente `<Image />` já está sendo utilizado amplamente por toda a aplicação (Cards, Player, Sidebar, Hero, etc), garantindo otimização de imagens (WebP) e lazy loading nativo.
- [x] **Autenticação Real (NextAuth):** A integração com provedores sociais (Google) e a API da AniList via OAuth2 já está totalmente operacional.
- [x] **SEO e Open Graph Dinâmicos:** As rotas principais, como a página de detalhes de cada anime, já utilizam `generateMetadata` para criar tags exclusivas de compartilhamento social.
- [x] **Loading Skeletons:** Componentes de skeleton nativos adicionados nas listagens de episódios recentes e na rota `/lista` utilizando `loading.tsx` nativo do Next.js.
- [x] **Limpeza de Servidores do Player:** Remoção e desativação de opções de servidores de vídeo instáveis ou offline (Fembed, Vidsrc, DooPlay, etc.) focando na fonte de maior estabilidade e atualizando a rota do SuperFlix VIP.
- [x] **Console Debug Temático (Easter Egg):** Substituição do logger padrão do navegador por um customizado, contendo cores em neon e mensagens divertidas no formato anime (Ex: 'BAKA! Ocorreu um erro') para facilitar e descontrair a leitura dos logs de debug.
- [x] **Arquitetura Definitiva do Webtor Player (Anti-Crash):** O player foi completamente refatorado para usar **Navegação Nativa Imutável**. O React não destrói mais o Iframe, evitando o "Sad Face Crash" do Chrome causado por interrupções do WebRTC. O player roda em um arquivo estático externo (`public/webtor.html`), garantindo isolamento total (Sandbox real) e zerando definitivamente a chance de erros vazarem para o Next.js.
- [x] **Expansão de Scrapers (NekoBT):** Integração segura (via JWT) da API privada do NekoBT ao buscador de torrents, trazendo os melhores releases Multi-Áudio e Legendados do cenário PT-BR para se juntarem aos resultados do Nyaa e AnimeTosho.
- [x] **Overhaul Visual do Modal de Torrents:** Criação de um sistema inteligente de *Parsing* que escaneia o título dos torrents e APIs para extrair Áudio, Legendas, Data e Uploader, renderizando metadados riquíssimos com bandeiras de países (🇧🇷, 🇺🇸, 🇯🇵) na tela de seleção.
- [x] **Aceleração e Estabilidade de Magnet Links (Webtor):** O sistema intercepta links Magnet e injeta dinamicamente até **90 trackers** públicos via `/api/trackers`, transmitindo o magnet com segurança via `sessionStorage` (`ah_webtor_magnet`) para `public/webtor.html` (evitando limite de URL) e aceitando aspas no `dn=` em `src/lib/security/magnet.ts`.
- [x] **Player Moderno (ArtPlayer + HLS.js) & AniSkip:** Substituição do player legado pelo **ArtPlayer 5** (`ArtVideoPlayer.tsx`) com recuperação automática de erro de stream, Wake Lock API e marcadores de abertura/encerramento via AniSkip.
- [x] **Provedores VIP & Limpeza de Fontes:** Integração do **StreamBetter** (com listener seguro `postMessage` e fallback automático de temporadas) e **EmbedPlay Oficial**, além da remoção dos provedores obsoletos **SuperFlix** e **Vidsrc**.
- [x] **Mapeamento Open-Source AniList → TMDB/IMDB (`Fribb/anime-lists`):** Resolução instantânea em memória (`src/lib/server/anime-mapping.ts`) para ~39.000 títulos sem depender de chave privada do TMDB.
- [x] **Página de Detalhes (`/anime/[id]`) com Streaming `<Suspense>` & Logos Oficiais:** Seção **Assista Oficialmente** em primeiro lugar com SVGs oficiais do GitHub (`simple-icons` e `selfhst/icons` em `public/logos/`), sinopse sanitizada no topo, recomendações reutilizando `AnimeCard` e carregamento não-bloqueante de estatísticas multi-fonte, temas musicais (OP/ED) e guia canon/filler (`AnimeExtraSections.tsx`).
- [x] **Paginação Unificada Sem Sombra (`Pagination.tsx`):** Componente único com janela inteligente e reticências (`...`), padronizado em Home (`RecentSection`), Lista (`/lista`), Notícias (`/noticias`) e Perfil (`/perfil`).
- [x] **Qualidade & Prevenção de Falhas (Estudo Reclame Aqui):**
  - Botão e modal **Reportar Problema** no player (`ReportEpisodeModal.tsx` + `/api/report`).
  - Banner **Episódio Ainda Não Lançado** (`UnreleasedEpisodeBanner.tsx`) com data/hora e contagem regressiva via `nextAiringEpisode.airingAt`.
  - Correção de `MyAnimeListAPI.getMalDetails` (guarda de `MAL_CLIENT_ID`, timeout de 4s e fallback silencioso).
  - Correção do erro `402` de imagens na Vercel (`unoptimized: true` em `next.config.ts`).
- [x] **Refatoração Arquitetural (Player RSC + Perfil Modular):**
  - `/player/[id]/[ep]` convertido para Server Component (RSC) + `PlayerClient.tsx`, com **StreamBetter** como provedor padrão e novos provedores (`Cno.to`, `ZokoAnime`, `VidLink`, `1337embed`, `MegaPlay`).
  - `/perfil` quebrado em módulos (`ProfileHeader`, `ProfileLibrary`, `ProfileStats`, `ProfileFavorites`) com **TanStack Query** e atualização otimista (`+1 ep`).
- [x] **Agregador Multi-Fonte, Busca por Cena & Novas Bibliotecas (v6.0):**
  - Mapper multi-fonte (`episode-mapper.ts`: Ani.zip → TMDB PT-BR → Jikan → Kitsu → Consumet) e busca reversa por cena (`/buscar-cena` via Trace.moe).
  - UX/Estado/Segurança: `cmdk`, `nuqs`, `vaul`, `embla-carousel-react`, `fuse.js`, `zustand`, `@serwist/next` (PWA), `@vidstack/react`, `assjs`, `@upstash/ratelimit`, `@t3-oss/env-nextjs` e `schema-dts`.
  - Página `/versoes` atualizada para a **v6.0** (leitura simples focada nas melhorias do site) e botão de login Google marcado como *em breve* em produção.
