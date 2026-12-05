import LegalLayout from '@/components/legal/LegalLayout';
import { ShieldCheck, Server, Cookie, UserCheck, Megaphone } from 'lucide-react';

export const metadata = {
  title: 'Política de Privacidade & LGPD | Anime House',
  description:
    'Política de Privacidade, Cookies, Consentimento LGPD (Lei nº 13.709/2018) e publicidade via Google AdSense do portal editorial Anime House.',
};

const LGPD_RIGHTS = [
  'Confirmar a existência de tratamento de dados pessoais.',
  'Acessar dados eventualmente vinculados à sua sessão OAuth.',
  'Corrigir dados incompletos, inexatos ou desatualizados.',
  'Revogar o consentimento de cookies a qualquer momento nas configurações do navegador.',
  'Solicitar a exclusão ou desconexão da sua conta/sessão.',
];

export default function PrivacyPage() {
  return (
    <LegalLayout
      activeDoc="privacidade"
      badge="Privacidade & LGPD"
      accentColor="blue"
      title="Política de"
      highlight="Privacidade"
      description="Sua privacidade é prioridade. Explicamos de forma transparente como o portal informativo Anime House trata dados técnicos, preferências locais e cookies de publicidade em conformidade com a LGPD (Lei nº 13.709/2018)."
      updatedAt="Dezembro de 2026"
    >
      {/* Privacy by Design */}
      <section className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 md:p-8">
        <h2 className="text-lg font-black text-white uppercase tracking-wider mb-4 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-400" />
          Privacy by Design (Navegação Sem Cadastro Obrigatório)
        </h2>
        <p className="text-slate-300">
          O <strong>Anime House</strong> foi construído sob o princípio de <strong>minimização de dados</strong>. Todo o catálogo, notícias, calendário e guias podem ser acessados sem criação de conta. Dados de sessão só são solicitados quando você opta voluntariamente por conectar sua conta Google ou AniList.
        </p>
      </section>

      {/* 1. Dados Coletados */}
      <section className="space-y-5">
        <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-500 rounded-full" />
          1. Dados Tratados e Armazenamento Local
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          <div className="p-6 bg-slate-900/40 border border-white/5 rounded-2xl">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-base">
              <Server className="w-4 h-4 text-blue-400" />
              Registros Técnicos e OAuth Opcional
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Registros técnicos mínimos (IP, user-agent e logs de erro/reporte) são utilizados apenas para segurança contra abusos e estabilidade. No login opcional via Google ou AniList (OAuth 2.0), apenas nome, avatar e token de sincronização são mantidos em sessão JWT criptografada.
            </p>
          </div>

          <div className="p-6 bg-slate-900/40 border border-white/5 rounded-2xl">
            <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-base">
              <Cookie className="w-4 h-4 text-blue-400" />
              Preferências no Navegador (LocalStorage)
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Suas listas locais, favoritos, lembretes do calendário, tema e sua preferência de consentimento de cookies (<strong>Aceitar tudo</strong> ou <strong>Apenas essenciais</strong>) ficam salvos diretamente no seu próprio dispositivo.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Google AdSense & Consent Mode */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-500 rounded-full" />
          2. Publicidade e Google Consent Mode v2
        </h2>
        <p>
          Para manter o portal gratuito, exibimos anúncios via <strong>Google AdSense</strong> respeitando integralmente o <strong>Google Consent Mode v2</strong>. Cookies de publicidade personalizada só são ativados mediante o seu consentimento explícito no banner de cookies.
        </p>
        <div className="p-5 bg-blue-500/5 border border-blue-500/20 rounded-2xl text-sm text-slate-300 flex items-start gap-3">
          <Megaphone className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
          <p>
            Você pode gerenciar ou desativar anúncios personalizados a qualquer momento nas{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline font-semibold"
            >
              Configurações de Anúncios do Google
            </a>{' '}
            ou consultar a{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline font-semibold"
            >
              Política de Publicidade do Google
            </a>
            .
          </p>
        </div>
      </section>

      {/* 3. Direitos do Titular */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-500 rounded-full" />
          3. Seus Direitos pela LGPD (Art. 18)
        </h2>
        <ul className="grid gap-3 list-none pl-0">
          {LGPD_RIGHTS.map((right, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 p-4 bg-slate-900/40 border border-white/5 rounded-2xl text-sm"
            >
              <UserCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>{right}</span>
            </li>
          ))}
        </ul>
      </section>
    </LegalLayout>
  );
}
