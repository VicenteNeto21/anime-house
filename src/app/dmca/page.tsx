import React from 'react';
import { Scale } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';

export const metadata = {
  title: 'Propriedade Intelectual e DMCA | Anime House',
  description:
    'Diretrizes de propriedade intelectual, uso editorial de metadados e canal de atendimento DMCA / Lei nº 9.610/98 do portal Anime House.',
};

export default function DMCAPage() {
  return (
    <main className="min-h-screen bg-slate-950 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: 'Propriedade Intelectual & DMCA' }]} />

        {/* Header */}
        <div className="mb-16 border-b border-white/10 pb-12 text-left">
          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1 bg-red-600/10 text-red-500 text-[10px] font-black uppercase tracking-[0.2em] border border-red-500/20 rounded-md">
              Propriedade Intelectual
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-6">
            Política de <span className="text-red-600">Direitos Autorais</span>
          </h1>
          <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-3xl">
            O Anime House respeita integralmente os direitos autorais e a propriedade intelectual de estúdios, autores e distribuidoras, em conformidade com a Lei nº 9.610/1998 (Brasil) e o Digital Millennium Copyright Act (DMCA).
          </p>
        </div>

        {/* Content Body */}
        <div className="space-y-12 text-slate-300 text-sm md:text-base leading-relaxed">
          <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <Scale className="w-5 h-5 text-red-600" />
              Natureza Editorial e Informativa
            </h2>
            <p className="mb-4">
              O <strong>Anime House</strong> é um portal estritamente <strong>editorial, jornalístico e informativo</strong>, dedicado a notícias, fichas técnicas, calendário de lançamentos e guia de episódios de obras da cultura pop japonesa. Os metadados exibidos são obtidos por meio de APIs públicas de catalogação (como AniList e TMDB).
            </p>
            <p className="text-slate-400 italic">
              Não hospedamos, armazenamos, transmitimos, incorporamos nem indexamos arquivos de vídeo, downloads ou transmissões não autorizadas. Eventuais links externos e trailers apontam exclusivamente para canais oficiais e serviços de streaming devidamente licenciados (como Crunchyroll, Netflix, Prime Video e Disney+).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-red-600 rounded-full" />
              1. Solicitação de Remoção ou Correção de Créditos
            </h2>
            <p className="mb-6">
              Caso você seja titular de direitos autorais (ou representante legal) e identifique qualquer imagem, texto editorial, tradução ou metadado publicado em nosso portal que entenda violar seus direitos, envie uma notificação formal (conforme 17 U.S.C. § 512(c)(3) e legislação brasileira aplicável) contendo:
            </p>
            <ul className="grid gap-4 list-none pl-0">
              {[
                'Identificação e assinatura física ou eletrônica do titular dos direitos ou de seu representante legal;',
                'Descrição clara da obra protegida e dos créditos ou direitos supostamente violados;',
                'URLs específicas do Anime House onde o conteúdo informativo ou imagem aparece;',
                'Dados completos de contato (nome, e-mail e telefone) para retorno;',
                'Declaração de boa-fé de que o uso questionado não é autorizado pelo titular ou pela lei;',
                'Declaração de veracidade das informações prestadas.'
              ].map((item, index) => (
                <li key={index} className="flex gap-4 p-4 bg-white/5 border border-white/5 rounded-xl">
                  <span className="flex-shrink-0 w-6 h-6 bg-red-600/20 text-red-500 rounded-full flex items-center justify-center font-black text-[10px]">
                    {index + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-red-600 rounded-full" />
              2. Análise e Prazos de Atendimento
            </h2>
            <p className="mb-4">
              Ao receber uma notificação válida e completa, a equipe editorial do Anime House analisará o pedido e providenciará a remoção, ajuste ou atribuição devida em até <strong>24 a 48 horas úteis</strong>.
            </p>
            <p>
              Notificações manifestamente infundadas ou de má-fé podem sujeitar o remetente às responsabilidades previstas na legislação aplicável (incluindo a Seção 512(f) do DMCA e o Código Civil brasileiro).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-red-600 rounded-full" />
              3. Contra-Notificação
            </h2>
            <p className="mb-4">
              Caso um conteúdo editorial tenha sido removido por equívoco ou identificação incorreta, o responsável poderá enviar uma contra-notificação fundamentada para o mesmo canal de atendimento, solicitando a reavaliação da publicação.
            </p>
          </section>

          <section className="bg-slate-900 border border-white/5 p-8 rounded-3xl text-center shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-widest">
              Canal de Atendimento de Direitos Autorais
            </h2>
            <p className="text-slate-400 mb-6 italic text-sm">
              Envie sua solicitação formal para o e-mail abaixo utilizando o assunto: <br className="hidden md:block" />
              <span className="text-white font-mono font-bold">[LEGAL-NOTICE] Direitos Autorais - Anime House</span>
            </p>
            <div className="inline-block px-8 py-4 bg-white/5 border border-red-500/30 rounded-2xl">
              <p className="text-xl md:text-2xl font-black text-white tracking-widest">vneto750@gmail.com</p>
            </div>
            <p className="mt-6 text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
              Compliance Editorial & Propriedade Intelectual
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
