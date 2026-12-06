export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-9879597043409013';

const DEFAULT_DISPLAY_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY || '7971867979';

export const ADSENSE_SLOTS = {
  homeMid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID || DEFAULT_DISPLAY_SLOT,
  homeBottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_BOTTOM || DEFAULT_DISPLAY_SLOT,
  animeDetail: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ANIME_DETAIL || DEFAULT_DISPLAY_SLOT,
  playerBelow: process.env.NEXT_PUBLIC_ADSENSE_SLOT_PLAYER_BELOW || DEFAULT_DISPLAY_SLOT,
  news: process.env.NEXT_PUBLIC_ADSENSE_SLOT_NEWS || DEFAULT_DISPLAY_SLOT,
  calendar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALENDAR || DEFAULT_DISPLAY_SLOT,
} as const;

export function isValidAdSlot(slot?: string): slot is string {
  return Boolean(slot && /^\d{6,20}$/.test(slot.trim()));
}
