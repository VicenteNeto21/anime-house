import React from 'react';
import { FileText, Check } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';

export const metadata = {
  title: 'Termos de Uso | Anime House',
  description:
    'Termos e Condições de Uso do portal informativo e editorial Anime House, incluindo regras de acesso, propriedade intelectual e serviços oficiais.',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-950 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: 'Termos de Uso' }]} />

        {/* Header */}
        <div className="mb-16 border-b border-white/10 pb-12 text-left">
          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1 bg-indigo-600/10 text-indigo-500 text-[10px] font-black uppercase tracking-[0.2em] border border-indigo-500/20 rounded-md">
              Termos Legais
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-6">
            Termos e <span className="text-indigo-500">Condições</span>
          </h1>
          <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-3xl">
            Bem-vindo ao Anime House. Ao acessar nosso portal informativo, você concorda com os presentes Termos e Condições de Uso. Leia-os atentamente.
          </p>
        </div>

        {/* Content Body */}
        <div className="space-y-12 text-slate-300 text-sm md:text-base leading-relaxed">
          <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <FileText className="w-5 h-5 text-indigo-500" />
              Aceitação dos Termos
            </h2>
            <p className="mb-4">
              O acesso e a utilização do <strong>Anime House</strong> estão condicionados à aceitação integral destes Termos de Uso. Caso não concorde com qualquer disposição aqui prevista, recomendamos que não utilize a plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
              1. Natureza Editorial e Informativa
            </h2>
            <p className="mb-4">
              O Anime House atua exclusivamente como um <strong>portal informativo, editorial e de catalogação cultural</strong>, reunindo notícias, fichas técnicas, calendário de estreias, guias de episódios, rankings e ferramentas de organização pessoal de listas.
            </p>
            <div className="p-6 bg-indigo-600/5 border border-indigo-600/20 rounded-2xl">
              <h4 className="text-white font-bold mb-2">Compromisso Anti-Pirataria:</h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                O Anime House NÃO hospeda, transmite, distribui nem indexa arquivos de vídeo ou downloads protegidos por direitos autorais. Quando disponibilizamos links para assistir às obras, eles direcionam exclusivamente para plataformas oficiais e licenciadas pelos respectivos detentores de direitos.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
              2. Propriedade Intelectual e Uso Informativo
            </h2>
            <p className="mb-4">
              Todas as marcas registradas, títulos, pôsteres, imagens promocionais e sinopses pertencem aos seus respectivos estúdios, autores e licenciadores. O Anime House apresenta esses metadados com finalidade estritamente informativa, jornalística, crítica e de catalogação, em observância ao Art. 46 da Lei nº 9.610/1998 e às práticas de uso informativo (*Fair Use*).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
              3. Responsabilidades do Usuário
            </h2>
            <p className="mb-4">Ao utilizar nossa plataforma, você se compromete a:</p>
            <ul className="list-none pl-0 space-y-3">
              {[
                'Não utilizar robôs, crawlers ou scripts automatizados para extração massiva de dados (scraping) do portal.',
                'Não tentar comprometer a segurança, disponibilidade ou integridade técnica do sistema.',
                'Respeitar os direitos autorais de criadores e estúdios, utilizando sempre serviços oficiais licenciados.',
                'Não utilizar o portal para fins ilícitos ou em desacordo com a legislação vigente.'
              ].map((item, index) => (
                <li key={index} className="flex gap-4 items-start">
                  <Check className="w-4 h-4 text-indigo-500 mt-1 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-indigo-600 rounded-full" />
              4. Serviços Externos e Limitação de Responsabilidade
            </h2>
            <p className="mb-4">
              Os metadados públicos (como notas, datas de exibição e elencos) são fornecidos por APIs de terceiros e podem sofrer alterações ou atrasos na origem. O Anime House não se responsabiliza por eventuais indisponibilidades temporárias, alterações de catálogo em plataformas oficiais externas ou conteúdos de sites parceiros acessados via links externos.
            </p>
          </section>

          <section className="bg-slate-900 border border-white/5 p-8 rounded-3xl text-center shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-widest">Dúvidas Jurídicas</h2>
            <p className="text-slate-400 mb-6 italic text-sm">
              Para esclarecimentos sobre estes termos ou questões de conformidade:
            </p>
            <div className="inline-block px-8 py-4 bg-white/5 border border-indigo-500/30 rounded-2xl">
              <p className="text-xl md:text-2xl font-black text-white tracking-widest">vneto750@gmail.com</p>
            </div>
            <p className="mt-6 text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
              Governança Editorial & Conformidade Legal
            </p>
          </section>

          <footer className="mt-20 pt-10 border-t border-white/5 text-center">
            <p className="text-slate-600 text-[11px] font-bold uppercase tracking-[0.3em]">
              © 2026 Anime House • Portal Editorial e Informativo
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
