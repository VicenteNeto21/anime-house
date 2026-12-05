import React from 'react';
import { ShieldCheck, Server, Cookie } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';

export const metadata = {
  title: 'Política de Privacidade | Anime House',
  description:
    'Política de Privacidade, Cookies, Consentimento LGPD (Lei nº 13.709/2018) e publicidade via Google AdSense do portal Anime House.',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-950 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: 'Política de Privacidade' }]} />

        {/* Header */}
        <div className="mb-16 border-b border-white/10 pb-12 text-left">
          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1 bg-blue-600/10 text-blue-500 text-[10px] font-black uppercase tracking-[0.2em] border border-blue-500/20 rounded-md">
              Privacidade & LGPD
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-6">
            Política de <span className="text-blue-500">Privacidade</span>
          </h1>
          <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-3xl">
            Sua privacidade é prioridade. Este documento explica como o portal informativo Anime House trata dados técnicos, preferências locais e cookies de publicidade em conformidade com a LGPD (Lei nº 13.709/2018).
          </p>
        </div>

        {/* Content Body */}
        <div className="space-y-12 text-slate-300 text-sm md:text-base leading-relaxed">
          <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-500" />
              Compromisso com o Titular (Privacy by Design)
            </h2>
            <p className="mb-4">
              O Anime House adota o princípio de <strong>Privacy by Design</strong>. A navegação pelo catálogo, notícias e guias de episódios funciona sem cadastro obrigatório, e os dados são tratados apenas quando estritamente necessários para segurança, personalização local ou consentimento explícito do usuário.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
              1. Dados Coletados e Armazenamento Local
            </h2>
            <p className="mb-6">Tratamos informações em duas frentes principais:</p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 bg-white/5 border border-white/5 rounded-2xl">
                <h4 className="text-white font-bold mb-3 flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-500" /> Dados Técnicos e Sessão Opcional
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Registros técnicos mínimos (como endereço IP, navegador e cabeçalhos de requisição) para proteção contra abusos e estabilidade. Caso você opte por fazer login (via Google ou AniList), apenas os dados básicos de sessão autorizados são utilizados para sincronizar sua lista.
                </p>
              </div>
              <div className="p-6 bg-white/5 border border-white/5 rounded-2xl">
                <h4 className="text-white font-bold mb-3 flex items-center gap-2">
                  <Cookie className="w-4 h-4 text-blue-500" /> Preferências Locais (LocalStorage)
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Armazenamos no seu próprio navegador suas listas personalizadas, favoritos, lembretes do calendário e sua escolha de consentimento de cookies (<strong>Aceitar tudo</strong> ou <strong>Apenas essenciais</strong>).
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
              2. Publicidade e Cookies (Google AdSense)
            </h2>
            <p className="mb-4">
              Para manter o portal gratuito e sustentável, exibimos anúncios por meio do <strong>Google AdSense</strong>, respeitando o <strong>Google Consent Mode v2</strong>. Fornecedores terceiros, incluindo o Google, utilizam cookies para veicular anúncios com base em visitas anteriores quando você consente com cookies de publicidade.
            </p>
            <div className="p-5 bg-blue-600/5 border-l-4 border-blue-600 text-slate-400 text-sm space-y-2">
              <p>
                Você pode gerenciar ou desativar a publicidade personalizada a qualquer momento nas{' '}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline font-medium"
                >
                  Configurações de Anúncios do Google
                </a>{' '}
                ou consultar mais detalhes na{' '}
                <a
                  href="https://policies.google.com/technologies/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline font-medium"
                >
                  Política de Publicidade do Google
                </a>
                .
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
              3. Direitos do Titular (LGPD)
            </h2>
            <p className="mb-4">
              Nos termos do Art. 18 da Lei nº 13.709/2018 (LGPD), você tem direito a: (i) confirmar a existência de tratamento; (ii) acessar seus dados; (iii) solicitar correção, anonimização ou exclusão; e (iv) revogar o consentimento de cookies a qualquer momento limpando os dados do navegador ou ajustando suas preferências.
            </p>
          </section>

          <section className="bg-slate-900 border border-white/5 p-8 rounded-3xl text-center shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-widest">
              Encarregado de Proteção de Dados (DPO)
            </h2>
            <p className="text-slate-400 mb-6 italic text-sm">
              Para questões relacionadas à privacidade ou exercício dos direitos previstos na LGPD:
            </p>
            <div className="inline-block px-8 py-4 bg-white/5 border border-blue-500/30 rounded-2xl">
              <p className="text-xl md:text-2xl font-black text-white tracking-widest">vneto750@gmail.com</p>
            </div>
            <p className="mt-6 text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
              Privacidade & Governança de Dados
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
