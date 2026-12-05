import LegalLayout from '@/components/legal/LegalLayout';
import { FileText, Check, Globe, AlertCircle } from 'lucide-react';

export const metadata = {
  title: 'Termos de Uso | Anime House',
  description:
    'Termos e Condições de Uso do portal informativo, editorial e de catalogação cultural Anime House.',
};

const USER_RULES = [
  'Não utilizar robôs, crawlers ou scripts automatizados para extração massiva de dados (scraping) do portal.',
  'Não tentar comprometer a segurança, disponibilidade, APIs ou integridade técnica da aplicação.',
  'Respeitar os direitos autorais de criadores, estúdios e distribuidoras, utilizando exclusivamente os serviços oficiais licenciados.',
  'Não enviar reportes falsos ou conteúdo abusivo pelos formulários de feedback e contato.',
];

export default function TermsPage() {
  return (
    <LegalLayout
      activeDoc="termos"
      badge="Termos de Uso"
      accentColor="indigo"
      title="Termos e"
      highlight="Condições"
      description="Estes Termos regulam o acesso e o uso do portal editorial Anime House, suas ferramentas de catalogação pessoal, guias de episódios e links para plataformas oficiais."
      updatedAt="Dezembro de 2026"
    >
      {/* Natureza Editorial */}
      <section className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 md:p-8">
        <h2 className="text-lg font-black text-white uppercase tracking-wider mb-4 flex items-center gap-3">
          <FileText className="w-5 h-5 text-indigo-400" />
          1. Natureza Editorial e Catalogação
        </h2>
        <p className="mb-4">
          O <strong>Anime House</strong> é um portal estritamente <strong>informativo, editorial e de organização cultural</strong>, dedicado a notícias, calendário de lançamentos, fichas técnicas, trilhas sonoras, guias canon/filler e acompanhamento pessoal de listas.
        </p>
        <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl text-xs md:text-sm text-slate-300">
          <strong>Diretriz Editorial:</strong> Os links de exibição exibidos nas fichas direcionam para serviços licenciados e canais oficiais detentores dos direitos de transmissão. Não revendemos assinaturas nem operamos serviços de streaming próprio.
        </div>
      </section>

      {/* 2. Propriedade Intelectual */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="w-1.5 h-6 bg-indigo-500 rounded-full" />
          2. Propriedade Intelectual e Citação Informativa
        </h2>
        <p>
          Marcas, logotipos de plataformas, pôsteres, títulos e sinopses pertencem aos seus respectivos estúdios, autores e licenciadores. Sua exibição no Anime House tem finalidade estritamente informativa, jornalística e de catalogação cultural, nos termos do Art. 46 da Lei nº 9.610/1998 e dos princípios internacionais de uso informativo (<em>Fair Use</em>).
        </p>
      </section>

      {/* 3. Regras de Utilização */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="w-1.5 h-6 bg-indigo-500 rounded-full" />
          3. Conduta e Responsabilidades do Usuário
        </h2>
        <p>Ao navegar e utilizar as ferramentas do portal, você concorda em:</p>
        <ul className="grid gap-3 list-none pl-0">
          {USER_RULES.map((rule, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 p-4 bg-slate-900/40 border border-white/5 rounded-2xl text-sm"
            >
              <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Fontes Externas & Responsabilidade */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-400" />
            APIs Públicas e Terceiros
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Notas, elencos, datas de exibição e guias são consultados em APIs públicas (AniList, Jikan/MyAnimeList, Kitsu e TMDB). Alterações ou indisponibilidades nessas fontes externas não geram responsabilidade ao Anime House.
          </p>
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-indigo-400" />
            Atualizações dos Termos
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Estes Termos podem ser atualizados periodicamente para acompanhar melhorias do portal, novos recursos editoriais ou exigências legais. A continuidade do uso implica aceitação da versão vigente.
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}
