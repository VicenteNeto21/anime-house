import Link from 'next/link';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages?: number;
  hasNextPage?: boolean;
  baseUrl?: string;
  scroll?: boolean;
  onPageChange?: (page: number) => void;
  className?: string;
}

type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const items: PageItem[] = [1];
  const windowStart = Math.max(2, current - 1);
  const windowEnd = Math.min(total - 1, current + 1);

  if (windowStart > 2) {
    items.push('ellipsis-start');
  }

  for (let p = windowStart; p <= windowEnd; p++) {
    items.push(p);
  }

  if (windowEnd < total - 1) {
    items.push('ellipsis-end');
  }

  items.push(total);
  return items;
}

function buildPageHref(baseUrl: string, page: number): string {
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}page=${page}`;
}

export default function Pagination({
  currentPage,
  totalPages,
  hasNextPage = false,
  baseUrl = '/',
  scroll = true,
  onPageChange,
  className = '',
}: PaginationProps) {
  const safeCurrent = Math.max(1, Number.isFinite(currentPage) ? currentPage : 1);
  const effectiveTotal = Math.max(
    safeCurrent + (hasNextPage ? 1 : 0),
    totalPages || 1
  );

  if (effectiveTotal <= 1 && !hasNextPage && safeCurrent <= 1) {
    return null;
  }

  const items = getPageItems(safeCurrent, effectiveTotal);
  const canGoPrev = safeCurrent > 1;
  const canGoNext = hasNextPage || (totalPages ? safeCurrent < totalPages : false);

  const navBtnBase =
    'h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition-colors';
  const navBtnActive =
    'bg-slate-900/90 border-white/10 text-slate-300 hover:bg-slate-800 hover:text-white hover:border-white/20 cursor-pointer';
  const navBtnDisabled =
    'bg-slate-900/40 border-white/5 text-slate-600 cursor-not-allowed pointer-events-none';

  const renderNavItem = (
    targetPage: number,
    enabled: boolean,
    label: string,
    children: React.ReactNode
  ) => {
    if (!enabled) {
      return (
        <span aria-disabled="true" className={`${navBtnBase} ${navBtnDisabled}`}>
          {children}
        </span>
      );
    }

    if (onPageChange) {
      return (
        <button
          type="button"
          onClick={() => onPageChange(targetPage)}
          aria-label={label}
          className={`${navBtnBase} ${navBtnActive}`}
        >
          {children}
        </button>
      );
    }

    return (
      <Link
        href={buildPageHref(baseUrl, targetPage)}
        scroll={scroll}
        aria-label={label}
        className={`${navBtnBase} ${navBtnActive}`}
      >
        {children}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Paginação"
      className={`flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 ${className}`}
    >
      {/* Anterior */}
      {renderNavItem(
        safeCurrent - 1,
        canGoPrev,
        'Página anterior',
        <>
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Anterior</span>
        </>
      )}

      {/* Números das páginas */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {items.map((item) => {
          if (item === 'ellipsis-start' || item === 'ellipsis-end') {
            return (
              <span
                key={item}
                aria-hidden="true"
                className="w-6 sm:w-9 h-9 sm:h-10 flex items-center justify-center text-slate-500 select-none"
              >
                <MoreHorizontal className="w-4 h-4" />
              </span>
            );
          }

          const isActive = item === safeCurrent;
          const pageClasses = `min-w-8 sm:min-w-10 h-9 sm:h-10 px-2 sm:px-3 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums border transition-colors ${
            isActive
              ? 'bg-blue-600 border-blue-500 text-white'
              : 'bg-slate-900/90 border-white/10 text-slate-400 hover:bg-slate-800 hover:text-white hover:border-white/20 cursor-pointer'
          }`;

          if (onPageChange) {
            return (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-label={`Página ${item}`}
                aria-current={isActive ? 'page' : undefined}
                className={pageClasses}
              >
                {item}
              </button>
            );
          }

          return (
            <Link
              key={item}
              href={buildPageHref(baseUrl, item)}
              scroll={scroll}
              aria-label={`Página ${item}`}
              aria-current={isActive ? 'page' : undefined}
              className={pageClasses}
            >
              {item}
            </Link>
          );
        })}
      </div>

      {/* Próxima */}
      {renderNavItem(
        safeCurrent + 1,
        canGoNext,
        'Próxima página',
        <>
          <span className="hidden sm:inline">Próxima</span>
          <ChevronRight className="w-4 h-4" />
        </>
      )}
    </nav>
  );
}
