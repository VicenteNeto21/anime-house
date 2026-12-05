export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-9879597043409013';

export const ADSENSE_SLOTS = {
  homeMid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID || '',
  homeBottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_BOTTOM || '',
  animeDetail: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ANIME_DETAIL || '',
  playerBelow: process.env.NEXT_PUBLIC_ADSENSE_SLOT_PLAYER_BELOW || '',
  news: process.env.NEXT_PUBLIC_ADSENSE_SLOT_NEWS || '',
  calendar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALENDAR || '',
} as const;

export function isValidAdSlot(slot?: string): slot is string {
  return Boolean(slot && /^\d{6,20}$/.test(slot.trim()));
}
