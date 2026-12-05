import LegalLayout from '@/components/legal/LegalLayout';
import { Scale, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';

export const metadata = {
  title: 'Propriedade Intelectual e DMCA | Anime House',
  description:
    'Política de Direitos Autorais, natureza estritamente editorial/informativa e canal de atendimento DMCA e Lei nº 9.610/98 do portal Anime House.',
};

const TAKEDOWN_REQUIREMENTS = [
  'Identificação completa e assinatura física ou eletrônica do titular dos direitos autorais ou de seu representante legal.',
  'Descrição clara da obra protegida e dos créditos, imagens ou trechos supostamente violados.',
  'URLs exatas do Anime House onde o conteúdo informativo ou imagem questionada aparece.',
  'Dados de contato válidos (nome completo e e-mail) para resposta formal da equipe editorial.',
  'Declaração de boa-fé atestando que o uso apontado não foi autorizado pelo titular ou pela legislação vigente.',
  'Declaração de veracidade das informações prestadas na notificação.',
];

export default function DMCAPage() {
  return (
    <LegalLayout
      activeDoc="dmca"
      badge="Propriedade Intelectual & DMCA"
      accentColor="rose"
      title="Direitos"
      highlight="Autorais"
      description="O Anime House respeita integralmente a propriedade intelectual de estúdios, autores, editoras e distribuidoras, atuando em estrita conformidade com a Lei nº 9.610/1998 (Brasil) e o Digital Millennium Copyright Act (17 U.S.C. § 512)."
      updatedAt="Dezembro de 2026"
    >
      {/* Natureza Editorial */}
      <section className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 md:p-8">
        <h2 className="text-lg font-black text-white uppercase tracking-wider mb-4 flex items-center gap-3">
          <Scale className="w-5 h-5 text-rose-400" />
          Portal Estritamente Editorial e Informativo
        </h2>
        <p className="mb-4 text-slate-300">
          O <strong>Anime House</strong> é um portal cultural, jornalístico e de catalogação dedicado a notícias, fichas técnicas, calendário de estreias, guias de episódios, trilhas sonoras (OP/ED) e estatísticas públicas. Todos os metadados são consultados em APIs públicas de catalogação (como AniList, Jikan/MyAnimeList, Kitsu e TMDB).
        </p>
        <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-2xl text-xs md:text-sm text-slate-300">
          <strong>Compromisso de Conformidade:</strong> Não hospedamos, armazenamos nem comercializamos arquivos protegidos por direitos autorais. Nossos cards de exibição apontam para plataformas oficiais e licenciadas (Crunchyroll, Netflix, Prime Video, Disney+, YouTube e congêneres).
        </div>
      </section>

      {/* 1. Solicitação de Remoção */}
      <section className="space-y-5">
        <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="w-1.5 h-6 bg-rose-500 rounded-full" />
          1. Notificação de Remoção ou Ajuste de Créditos
        </h2>
        <p>
          Se você é titular de direitos autorais (ou representante autorizado) e identificar qualquer imagem promocional, texto editorial, tradução ou metadado que entenda infringir seus direitos, envie uma notificação formal contendo:
        </p>
        <ul className="grid gap-3 list-none pl-0">
          {TAKEDOWN_REQUIREMENTS.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3.5 p-4 bg-slate-900/40 border border-white/5 rounded-2xl"
            >
              <span className="w-6 h-6 shrink-0 rounded-lg bg-rose-500/15 border border-rose-500/25 text-rose-400 flex items-center justify-center text-xs font-black tabular-nums">
                {idx + 1}
              </span>
              <span className="text-sm text-slate-300">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Prazos e Contra-Notificação */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-400" />
            Prazo de Análise e Remoção
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Recebida a notificação completa, a equipe editorial analisa o pedido e realiza a remoção, ocultação ou correção dos créditos em até <strong className="text-white">24 a 48 horas úteis</strong>.
          </p>
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Contra-Notificação e Boa-Fé
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Caso um conteúdo informativo tenha sido removido por equívoco, o interessado pode enviar contra-notificação fundamentada pelo mesmo canal. Notificações abusivas sujeitam o remetente às penalidades legais (17 U.S.C. § 512(f)).
          </p>
        </div>
      </section>

      {/* 3. Uso Informativo */}
      <section className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 flex items-start gap-3.5">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-400">
          Capturas, sinopses resumidas, fichas técnicas e links para plataformas licenciadas são exibidos exclusivamente para fins de catalogação cultural, crítica e informação ao público (Art. 46 da Lei nº 9.610/98).
        </p>
      </section>
    </LegalLayout>
  );
}
