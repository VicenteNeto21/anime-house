/**
 * CHRISTMAS // LIB
 *
 * Controla a Edição Especial de Natal, ativa exclusivamente
 * de 1 a 25 de dezembro.
 */

export const CHRISTMAS_STORAGE_KEY = 'ah_christmas_edition';
export const CHRISTMAS_BANNER_DISMISSED_KEY = 'ah_christmas_banner_dismissed';

export function isChristmasSeason(date = new Date()): boolean {
  const month = date.getMonth(); // 11 = Dezembro
  const day = date.getDate();
  return month === 11 && day >= 1 && day <= 25;
}

export function getDaysUntilChristmas(date = new Date()): number {
  if (date.getMonth() !== 11) return 0;
  return Math.max(0, 25 - date.getDate());
}
