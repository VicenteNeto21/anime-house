'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession, getProviders } from 'next-auth/react';
import { toast } from 'sonner';
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  Configuration:
    'Configuração de autenticação incompleta no servidor. Verifique NEXTAUTH_SECRET, NEXTAUTH_URL e as chaves OAuth no Vercel.',
  AccessDenied: 'Acesso negado. Você cancelou ou não autorizou o login.',
  OAuthSignin:
    'Não foi possível iniciar o login OAuth. Verifique se o Client ID e a URL de callback estão corretos.',
  OAuthCallback:
    'Falha ao concluir o retorno do OAuth. Confira se a Redirect URI cadastrada no Google, AniList ou MyAnimeList corresponde ao domínio atual.',
  OAuthCreateAccount: 'Não foi possível criar sua sessão de conta.',
  Callback: 'Erro durante o redirecionamento de autenticação.',
  Default: 'Ocorreu um erro inesperado ao entrar. Tente novamente.',
};

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();

  const [loadingProvider, setLoadingProvider] = useState<'google' | 'anilist' | 'myanimelist' | null>(null);
  const [malConfigured, setMalConfigured] = useState<boolean | null>(null);
  const isGoogleDisabledInProd = process.env.NODE_ENV === 'production';

  const errorCode = searchParams.get('error');
  const callbackUrl = searchParams.get('callbackUrl') || '/perfil';
  const errorMessage = errorCode
    ? AUTH_ERROR_MESSAGES[errorCode] || AUTH_ERROR_MESSAGES.Default
    : null;

  useEffect(() => {
    getProviders()
      .then((provs) => {
        setMalConfigured(Boolean(provs?.myanimelist));
      })
      .catch(() => {
        setMalConfigured(false);
      });
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleSignIn = async (provider: 'google' | 'anilist' | 'myanimelist') => {
    if (provider === 'myanimelist' && malConfigured === false) {
      toast.error(
        'MyAnimeList ainda não configurado no servidor. Adicione MAL_CLIENT_ID e MAL_CLIENT_SECRET nas variáveis de ambiente.'
      );
      return;
    }
    setLoadingProvider(provider);
    try {
      await signIn(provider, { callbackUrl });
    } catch {
      setLoadingProvider(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-24 relative overflow-hidden">
      {/* Fundo sutil sem imagens externas quebráveis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.12),_transparent_55%)]"
      />

      <div className="w-full max-w-4xl relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Coluna Esquerda: Identidade e Benefícios */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-white/10 rounded-3xl p-8 flex flex-col justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-1.5 mb-8 group">
              <span className="font-display text-2xl font-black uppercase text-white">ANIME</span>
              <span className="font-display text-2xl font-black uppercase text-blue-500 group-hover:text-blue-400 transition-colors">
                HOUSE
              </span>
            </Link>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600/10 border border-blue-500/20 text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-4">
              <Sparkles className="w-3 h-3" />
              Acesso Sem Senha
            </span>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight mb-3">
              Sincronize sua biblioteca e estatísticas.
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Entre com sua conta AniList, MyAnimeList ou Google para salvar listas, favoritos, lembretes do calendário e acompanhar seu DNA de animes.
            </p>
          </div>

          <ul className="space-y-3 mt-8 pt-6 border-t border-white/5 list-none pl-0">
            {[
              { icon: RefreshCw, text: 'Sincronização em tempo real com AniList ou MyAnimeList' },
              { icon: CheckCircle2, text: 'Listas, notas e estatísticas no seu perfil' },
              { icon: ShieldCheck, text: 'Autenticação oficial OAuth 2.0 sem senhas armazenadas' },
            ].map((item, idx) => {
              const IconComp = item.icon;
              return (
                <li key={idx} className="flex items-start gap-3 text-xs text-slate-300">
                  <IconComp className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Coluna Direita: Card de Login Limpo */}
        <div className="lg:col-span-3 bg-slate-900/70 border border-white/10 rounded-3xl p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">
              Entrar no Anime House
            </h2>
            <p className="text-sm text-slate-400">
              Escolha um provedor oficial para continuar.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-start gap-3 text-xs text-red-200 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-300 mb-0.5">Não foi possível entrar ({errorCode})</p>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}

          <div className="space-y-3.5">
            <button
              type="button"
              disabled={loadingProvider !== null || isGoogleDisabledInProd}
              onClick={() => !isGoogleDisabledInProd && handleSignIn('google')}
              className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isGoogleDisabledInProd
                  ? 'bg-slate-800/70 border border-white/10 text-slate-400 cursor-not-allowed'
                  : 'bg-white hover:bg-slate-100 text-slate-950 cursor-pointer disabled:opacity-60 disabled:cursor-wait'
              }`}
            >
              <span className="flex items-center gap-3.5">
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>
                  {loadingProvider === 'google' ? 'Conectando ao Google...' : 'Continuar com Google'}
                </span>
              </span>
              {isGoogleDisabledInProd ? (
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-black uppercase tracking-wider text-slate-300">
                  Em breve
                </span>
              ) : loadingProvider === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
              ) : (
                <ArrowRight className="w-4 h-4 text-slate-500" />
              )}
            </button>

            <button
              type="button"
              disabled={loadingProvider !== null}
              onClick={() => handleSignIn('anilist')}
              className="w-full flex items-center justify-between px-6 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <span className="flex items-center gap-3.5">
                <Image
                  src="https://anilist.co/img/icons/icon.svg"
                  alt="AniList"
                  width={20}
                  height={20}
                  className="w-5 h-5 shrink-0"
                />
                <span>
                  {loadingProvider === 'anilist' ? 'Conectando ao AniList...' : 'Entrar com AniList'}
                </span>
              </span>
              {loadingProvider === 'anilist' ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <ArrowRight className="w-4 h-4 text-blue-200" />
              )}
            </button>

            <button
              type="button"
              disabled={loadingProvider !== null}
              onClick={() => handleSignIn('myanimelist')}
              className="w-full flex items-center justify-between px-6 py-4 rounded-2xl bg-[#2E51A2] hover:bg-[#3a62c2] text-white font-bold text-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <span className="flex items-center gap-3.5">
                <Image
                  src="https://cdn.myanimelist.net/images/favicon.ico"
                  alt="MyAnimeList"
                  width={20}
                  height={20}
                  unoptimized
                  className="w-5 h-5 shrink-0 rounded-sm"
                />
                <span>
                  {loadingProvider === 'myanimelist'
                    ? 'Conectando ao MyAnimeList...'
                    : 'Entrar com MyAnimeList'}
                </span>
              </span>
              {loadingProvider === 'myanimelist' ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <ArrowRight className="w-4 h-4 text-blue-200" />
              )}
            </button>
          </div>

          <p className="mt-8 text-xs text-slate-400 leading-relaxed">
            Ao continuar, você concorda com nossos{' '}
            <Link href="/termos" className="text-blue-400 hover:underline font-semibold">
              Termos de Uso
            </Link>{' '}
            e{' '}
            <Link href="/privacidade" className="text-blue-400 hover:underline font-semibold">
              Política de Privacidade
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
