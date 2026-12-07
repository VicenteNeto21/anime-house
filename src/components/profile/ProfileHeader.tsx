'use client';

import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { Tv, Film, Star, Clock, LogOut, Settings, ExternalLink } from 'lucide-react';
import type { ProfileUser } from './types';

interface ProfileHeaderProps {
  user: ProfileUser;
  onLogout: () => void;
}

export default function ProfileHeader({ user, onLogout }: ProfileHeaderProps) {
  const stats = user.statistics?.anime;
  const totalDays = ((stats?.minutesWatched || 0) / 1440).toFixed(1);

  return (
    <>
      <div className="relative h-48 sm:h-60 w-full overflow-hidden">
        {user.bannerImage ? (
          <Image
            src={user.bannerImage}
            alt="Banner do perfil"
            fill
            priority
            className="object-cover opacity-35"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-950/60 via-slate-900 to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
      </div>

      <div className="container mx-auto px-4 lg:px-8 max-w-6xl -mt-20 relative z-10 space-y-8">
        <section className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-white/15 bg-slate-800 shrink-0">
              <Image
                src={user.avatar.large}
                alt={user.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>

            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-blue-600/15 border border-blue-500/20 text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2">
                {user.provider === 'myanimelist'
                  ? 'MyAnimeList Sincronizado'
                  : user.isGoogleOnly
                    ? 'Conta Google'
                    : 'AniList Sincronizado'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Olá, {user.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {user.isGoogleOnly
                  ? 'Conecte sua conta AniList ou MyAnimeList para sincronizar sua biblioteca automaticamente.'
                  : 'Bem-vindo de volta ao seu espaço no Anime House.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            {user.provider === 'myanimelist' ? (
              <a
                href={`https://myanimelist.net/profile/${encodeURIComponent(user.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E51A2]/25 hover:bg-[#2E51A2]/40 border border-[#2E51A2]/40 text-[11px] font-bold uppercase tracking-wider text-blue-200 transition-colors"
              >
                <span>MyAnimeList</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              !user.isGoogleOnly && (
                <a
                  href={`https://anilist.co/user/${encodeURIComponent(user.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-200 transition-colors"
                >
                  <span>AniList</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )
            )}
            <ButtonLink href="/configuracoes" variant="secondary" size="sm">
              <Settings className="w-3.5 h-3.5" />
              <span>Configurações</span>
            </ButtonLink>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-[11px] font-bold uppercase tracking-wider text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Animes na Lista', value: stats?.count || 0, icon: Tv, color: 'text-blue-400' },
            {
              label: 'Episódios Vistos',
              value: stats?.episodesWatched || 0,
              icon: Film,
              color: 'text-emerald-400',
            },
            {
              label: 'Nota Média',
              value: `${stats?.meanScore || 0}%`,
              icon: Star,
              color: 'text-amber-400',
            },
            {
              label: 'Tempo Assistido',
              value: `${totalDays} dias`,
              icon: Clock,
              color: 'text-rose-400',
            },
          ].map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.label}
                className="bg-slate-900/50 border border-white/5 rounded-2xl p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                  <IconComp className={`w-4 h-4 ${item.color}`} />
                </div>
                <div>
                  <p className="text-xl font-black text-white leading-none">{item.value}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1.5">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
