import LegalLayout from '@/components/legal/LegalLayout';
import { Rocket, Sparkles, Shield, Wrench, Layers } from 'lucide-react';

export const metadata = {
  title: 'Histórico de Versões | Anime House',
  description:
    'Acompanhe todas as novidades e melhorias do Anime House, desde a primeira versão até a atualização mais recente.',
};

interface VersionEntry {
  version: string;
  tag: string;
  title: string;
  date: string;
  summary: string;
  isCurrent?: boolean;
  icon: typeof Rocket;
  changes: string[];
}

const VERSIONS: VersionEntry[] = [
  {
    version: 'v6.1',
    tag: 'Atual',
    isCurrent: true,
    title: 'Nova Home, Especial Natal com IA e Visual Renovado',
    date: 'Dezembro 2026',
    icon: Rocket,
    summary:
      'Renovação visual completa das principais páginas do portal, novas ferramentas de descoberta e curadoria de Natal & Ano Novo com inteligência artificial.',
    changes: [
      'Nova Home em estilo moderno com destaque animado da temporada atual em português, contagem de encerramento da temporada e carrosséis deslizáveis.',
      'Continuar Assistindo aprimorado com a miniatura do episódio atual e opção rápida para remover itens do histórico.',
      'Novas informações editoriais por episódio: selo Canon/Filler/Recap, sinopse anti-spoiler revelada sob clique, horários de abertura/encerramento e reações rápidas da comunidade.',
      'Nova página Especial Natal & Ano Novo (/natal) com curadoria via inteligência artificial gratuita e consultor interativo de recomendações.',
      'Páginas de Gêneros, Calendário, Lista de Animes, Buscar Cena e Notícias totalmente repaginadas, com tabela interativa de Fillers e guia "Em que Ordem Assistir?".',
      'Sininho "Meus Animes Hoje" na barra superior, botão "Me surpreenda" no catálogo e backup completo (Exportar/Importar JSON) nas Configurações.',
    ],
  },
  {
    version: 'v6.0',
    tag: 'Performance',
    title: 'Site Mais Rápido, Novo Visual de Natal e Mais Conteúdo',
    date: 'Dezembro 2026',
    icon: Rocket,
    summary:
      'Melhorias gerais de velocidade, navegação pelo teclado, novas seções na página dos animes e visual especial de fim de ano.',
    changes: [
      'Páginas carregando muito mais rápido, com abertura imediata do guia de episódios e menos espera na tela.',
      'Nova seção "Árvore da Franquia" e clipes de animação em destaque na página de cada anime.',
      'Widget "Frase do Dia" na página inicial com citações traduzidas e cartões bonitos ao compartilhar links no WhatsApp ou Discord.',
      'Busca rápida pelo teclado (Ctrl+K) renovada, carrosséis mais suaves no celular e busca inteligente na sua lista do Perfil.',
      'Novo botão de atualização rápida (+1 episódio e nota) no Perfil e página de Configurações totalmente repaginada.',
      'Edição Especial de Natal ativa durante o mês de dezembro (até dia 25), com opção de ligar ou desligar nas Configurações.',
    ],
  },
  {
    version: 'v5.0',
    tag: 'Descoberta',
    title: 'Busca por Cena, Episódios em Português e Visual Renovado',
    date: 'Dezembro 2026',
    icon: Sparkles,
    summary:
      'Grande pacote de novidades para facilitar a descoberta de animes, deixar tudo em português e melhorar a navegação.',
    changes: [
      'Nova ferramenta "Buscar por Cena": envie um print ou aperte Ctrl+V para descobrir na hora qual é o anime, o episódio e o minuto exato da cena.',
      'Lista de episódios agora mostra miniaturas e títulos traduzidos automaticamente para o português.',
      'Página do anime reorganizada: plataformas oficiais com logos coloridas logo no topo, sinopse fácil de ler, galeria de cenas em alta definição e guia de mangá.',
      'Trilhas sonoras (aberturas e encerramentos) com botões em 1 clique para ouvir no YouTube Music, Spotify ou assistir sem créditos.',
      'Player mais inteligente: botão para reportar problemas no episódio e aviso com contagem regressiva quando o episódio ainda não saiu no Japão.',
      'Paginação redesenhada em todo o site e páginas de Privacidade, Termos e Direitos Autorais atualizadas.',
    ],
  },
  {
    version: 'v4.0',
    tag: 'Novos Servidores',
    title: 'Mais Opções de Vídeo e Carregamento Automático de Temporadas',
    date: 'Novembro 2026',
    icon: Layers,
    summary:
      'Adição de servidores mais estáveis e correção automática quando um anime tem várias temporadas.',
    changes: [
      'Novas fontes de vídeo integradas com suporte a múltiplas opções de áudio e legenda.',
      'Avanço automático para o próximo episódio ao terminar o vídeo.',
      'Ajuste automático de temporadas para animes que juntam várias partes em uma única lista.',
      'Remoção de servidores antigos que travavam ou exibiam muitos anúncios.',
    ],
  },
  {
    version: 'v3.0',
    tag: 'Novo Player',
    title: 'Player Moderno, Pular Abertura e Mais Segurança',
    date: 'Novembro 2026',
    icon: Shield,
    summary:
      'Troca completa do reprodutor de vídeo para oferecer mais conforto, velocidade e estabilidade.',
    changes: [
      'Novo reprodutor de vídeo mais leve, com troca de qualidade e recuperação rápida se a internet oscilar.',
      'Botão automático para pular abertura e encerramento nos episódios compatíveis.',
      'Controles do player reorganizados com Modo Teatro, Luzes Apagadas e atalhos de teclado.',
      'Melhorias gerais de segurança e proteção contra falhas no navegador.',
    ],
  },
  {
    version: 'v2.0',
    tag: 'Contas & Busca',
    title: 'Login com Google/AniList, Perfil e Portal de Notícias',
    date: 'Outubro 2026',
    icon: Wrench,
    summary:
      'Chegada das contas de usuário para salvar listas na nuvem, além de busca rápida e notícias.',
    changes: [
      'Login rápido com sua conta Google ou AniList para sincronizar sua lista de animes assistidos.',
      'Nova página de Perfil com estatísticas, calendário de atividade e conquistas.',
      'Busca rápida acessível de qualquer página usando o atalho Ctrl+K.',
      'Nova seção de Notícias para acompanhar novidades do mundo dos animes.',
    ],
  },
  {
    version: 'v1.0',
    tag: 'Primeira Versão',
    title: 'Lançamento do Anime House',
    date: 'Agosto 2026',
    icon: Rocket,
    summary:
      'Estreia do portal com catálogo completo, calendário semanal e visual escuro pensado para maratonas.',
    changes: [
      'Catálogo inicial com busca por gênero, Top 100 e animes da temporada.',
      'Calendário semanal mostrando os horários de lançamento já no fuso horário do Brasil.',
      'Página de detalhes do anime com sinopse, elenco, trailers e histórico do que você assistiu.',
      'Possibilidade de instalar o site como aplicativo no celular ou computador.',
    ],
  },
];

export default function VersionsPage() {
  return (
    <LegalLayout
      activeDoc="versoes"
      badge="Novidades do Site"
      accentColor="emerald"
      title="Versões do"
      highlight="Anime House"
      description="Veja de forma simples tudo o que mudou e evoluiu no Anime House, desde a primeira versão até hoje."
      updatedAt="Dezembro de 2026"
    >
      <div className="relative space-y-6">
        {VERSIONS.map((entry) => {
          const Icon = entry.icon;
          return (
            <article
              key={entry.version}
              className={`rounded-3xl p-6 md:p-8 border transition-colors ${
                entry.isCurrent
                  ? 'bg-slate-900/80 border-emerald-500/40'
                  : 'bg-slate-900/40 border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                      entry.isCurrent
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : 'bg-slate-800/80 border-white/10 text-slate-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-white tracking-tight">
                        {entry.version}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                          entry.isCurrent
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-white/5 text-slate-400 border-white/10'
                        }`}
                      >
                        {entry.tag}
                      </span>
                    </div>
                    <h2 className="text-base md:text-lg font-bold text-slate-100 mt-0.5">
                      {entry.title}
                    </h2>
                  </div>
                </div>

                <span className="text-xs font-semibold text-slate-500">{entry.date}</span>
              </div>

              <p className="text-sm text-slate-400 mb-5">{entry.summary}</p>

              <ul className="space-y-2.5 list-none pl-0">
                {entry.changes.map((change, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-xs md:text-sm text-slate-300"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${
                        entry.isCurrent ? 'bg-emerald-400' : 'bg-slate-500'
                      }`}
                    />
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </LegalLayout>
  );
}
