'use client';

import { useQueryStates, parseAsString } from 'nuqs';
import { AniListAPI } from '@/lib/api';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Search,
  LayoutGrid,
  List,
  X,
  ArrowUpDown,
  Tag,
  Sparkles,
  Calendar,
  CheckCircle2,
  Radio,
  Mic,
  Trophy,
  RotateCcw,
  Dices,
} from 'lucide-react';
import SegmentedControl from '@/components/ui/SegmentedControl';
import Dropdown from '@/components/ui/Dropdown';

interface ListFiltersProps {
  genres: string[];
}

export default function ListFilters({ genres }: ListFiltersProps) {
  const router = useRouter();
  const [isSpinningRandom, setIsSpinningRandom] = useState(false);
  const [filters, setFilters] = useQueryStates(
    {
      genre: parseAsString.withDefault(''),
      sort: parseAsString.withDefault('TRENDING_DESC'),
      year: parseAsString.withDefault(''),
      season: parseAsString.withDefault(''),
      view: parseAsString.withDefault('grid'),
      search: parseAsString.withDefault(''),
      status: parseAsString.withDefault(''),
      dubbed: parseAsString.withDefault(''),
      page: parseAsString.withDefault('1'),
    },
    { shallow: false, scroll: false }
  );

  const {
    genre: currentGenre,
    sort: currentSort,
    year: currentYear,
    season: currentSeason,
    view: currentView,
    search: currentSearch,
    status: currentStatus,
    dubbed: currentDubbed,
  } = filters;

  const [searchTerm, setSearchTerm] = useState(currentSearch);

  const updateFilters = useCallback(
    (key: string, value: string) => {
      void setFilters({
        [key]: value || null,
        page: '1',
      });
    },
    [setFilters]
  );

  // Debounce for search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== currentSearch) {
        updateFilters('search', searchTerm);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, currentSearch, updateFilters]);

  const hasActiveFilters = Boolean(
    currentGenre ||
      currentYear ||
      currentSeason ||
      currentSearch ||
      currentStatus ||
      currentDubbed ||
      currentSort !== 'TRENDING_DESC'
  );

  const clearAllFilters = () => {
    setSearchTerm('');
    void setFilters({
      genre: null,
      sort: null,
      year: null,
      season: null,
      search: null,
      status: null,
      dubbed: null,
      page: null,
      view: currentView === 'list' ? 'list' : null,
    });
  };

  const handleSurpriseMe = async () => {
    if (isSpinningRandom) return;
    setIsSpinningRandom(true);
    try {
      const randomPage = Math.floor(Math.random() * 3) + 1;
      const effectiveYear = currentYear ? parseInt(currentYear, 10) : undefined;
      let { media } = await AniListAPI.browse({
        genre: currentGenre || undefined,
        sort: currentSort || 'SCORE_DESC',
        year: effectiveYear,
        season: (currentSeason || undefined) as any,
        status: (currentStatus || undefined) as any,
        search: currentSearch || undefined,
        page: randomPage,
        perPage: 20,
      });

      if (!media || media.length === 0) {
        const fallback = await AniListAPI.browse({
          genre: currentGenre || undefined,
          sort: 'SCORE_DESC',
          page: 1,
          perPage: 20,
        });
        media = fallback.media;
      }

      if (media && media.length > 0) {
        const picked = media[Math.floor(Math.random() * media.length)];
        toast.success(`Sorteado: ${picked.title}`);
        router.push(`/anime/${picked.id}`);
      } else {
        toast.error('Nenhum anime encontrado com esses filtros para sortear.');
      }
    } catch {
      toast.error('Não foi possível sortear um anime agora.');
    } finally {
      setIsSpinningRandom(false);
    }
  };

  const sortOptions = [
    { label: 'Tendência', value: 'TRENDING_DESC' },
    { label: 'Populares', value: 'POPULARITY_DESC' },
    { label: 'Melhor Avaliados', value: 'SCORE_DESC' },
    { label: 'Lançamentos', value: 'START_DATE_DESC' },
    { label: 'Antigos', value: 'START_DATE_ASC' },
  ];

  const genreOptions = [
    { label: 'Todos', value: '' },
    ...genres.map((g) => ({
      label: AniListAPI.maps.genres[g] || g,
      value: g,
    })),
  ];

  const seasonOptions = [
    { label: 'Todas', value: '' },
    { label: 'Inverno', value: 'WINTER' },
    { label: 'Primavera', value: 'SPRING' },
    { label: 'Verão', value: 'SUMMER' },
    { label: 'Outono', value: 'FALL' },
  ];

  const yearOptions = [
    { label: 'Todos', value: '' },
    ...Array.from({ length: 36 }, (_, i) => {
      const y = (2025 - i).toString();
      return { label: y, value: y };
    }),
  ];

  const quickTags = [
    { label: 'Finalizados', key: 'status', value: 'FINISHED', icon: CheckCircle2 },
    { label: 'Em Lançamento', key: 'status', value: 'RELEASING', icon: Radio },
    { label: 'Dublados', key: 'dubbed', value: 'true', icon: Mic },
    { label: 'Top 100', key: 'sort', value: 'SCORE_DESC', icon: Trophy },
  ];

  return (
    <div className="flex flex-col gap-5 w-full lg:w-auto">
      {/* Search & View Toggle Row */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-96 bg-slate-900 border border-white/10 hover:border-white/20 focus-within:border-blue-500 rounded-xl px-4 transition-colors group">
          <Search className="w-4 h-4 shrink-0 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
          <input
            type="text"
            placeholder="Pesquisar anime por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-none py-3 text-base sm:text-sm font-medium text-white focus:outline-none placeholder:text-slate-500"
            aria-label="Pesquisar anime por nome"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                updateFilters('search', '');
              }}
              className="shrink-0 w-9 h-9 flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Limpar pesquisa"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <SegmentedControl
          value={currentView === 'list' ? 'list' : 'grid'}
          onChange={(val) => updateFilters('view', val)}
          className="self-end md:self-auto"
          options={[
            { value: 'grid', label: 'Grade', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
            { value: 'list', label: 'Lista', icon: <List className="w-3.5 h-3.5" /> },
          ]}
        />
      </div>

      {/* Custom Dropdowns Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Dropdown
          label="Ordenar"
          value={currentSort}
          options={sortOptions}
          onChange={(val) => updateFilters('sort', val)}
          icon={<ArrowUpDown className="w-3.5 h-3.5" />}
        />

        <Dropdown
          label="Gênero"
          value={currentGenre}
          options={genreOptions}
          onChange={(val) => updateFilters('genre', val)}
          icon={<Tag className="w-3.5 h-3.5" />}
        />

        <Dropdown
          label="Temporada"
          value={currentSeason}
          options={seasonOptions}
          onChange={(val) => updateFilters('season', val)}
          icon={<Sparkles className="w-3.5 h-3.5" />}
        />

        <Dropdown
          label="Ano"
          value={currentYear}
          options={yearOptions}
          onChange={(val) => updateFilters('year', val)}
          icon={<Calendar className="w-3.5 h-3.5" />}
        />
      </div>

      {/* Quick Filters */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 -mx-1 px-1 sm:flex-wrap sm:overflow-visible sm:pb-0 sm:mx-0 sm:px-0">
        {quickTags.map((tag) => {
          const isActive = filters[tag.key as keyof typeof filters] === tag.value;
          const IconComp = tag.icon;
          return (
            <button
              key={tag.label}
              type="button"
              onClick={() => updateFilters(tag.key, isActive ? '' : tag.value)}
              className={`inline-flex items-center gap-1.5 shrink-0 min-h-[38px] px-3.5 py-2 rounded-full text-[10px] font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
              }`}
            >
              <IconComp className="w-3 h-3" />
              {tag.label}
            </button>
          );
        })}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1.5 shrink-0 min-h-[38px] px-3.5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer sm:ml-1"
          >
            <RotateCcw className="w-3 h-3" />
            Limpar filtros
          </button>
        )}

        <button
          type="button"
          onClick={handleSurpriseMe}
          disabled={isSpinningRandom}
          className="inline-flex items-center gap-1.5 shrink-0 min-h-[38px] px-3.5 py-2 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/40 text-indigo-300 hover:text-white transition-colors cursor-pointer ml-auto disabled:opacity-60"
          title="Sortear um anime aleatório respeitando os filtros atuais"
        >
          <Dices className={`w-3.5 h-3.5 ${isSpinningRandom ? 'animate-spin' : ''}`} />
          {isSpinningRandom ? 'Sorteando...' : 'Me surpreenda'}
        </button>
      </div>
    </div>
  );
}
