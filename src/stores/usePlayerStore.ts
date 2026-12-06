'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AudioOption } from '@/lib/embeds';

export type ServerPreference =
  | 'auto'
  | 'embedplay'
  | 'cno'
  | 'zoko'
  | 'vidlink'
  | '1337embed'
  | 'megaplay'
  | 'vidfast'
  | 'vidsrc'
  | 'embedsu'
  | 'smashystream'
  | '2embed'
  | 'streambetter'
  | 'webtor';

export interface PlayerStoreState {
  autoPlay: boolean;
  autoSkip: boolean;
  preferredAudio: AudioOption;
  preferredServer: ServerPreference;
  quality: string;
  reducedMotion: boolean;
  isTheaterMode: boolean;
  isLightsOff: boolean;
  sidebarOpen: boolean;
  volume: number;
  setSetting: <K extends keyof PlayerPreferences>(key: K, value: PlayerPreferences[K]) => void;
  setTheaterMode: (value: boolean) => void;
  setLightsOff: (value: boolean) => void;
  setSidebarOpen: (value: boolean) => void;
  setVolume: (value: number) => void;
  resetDefaults: () => void;
}

export type PlayerPreferences = Pick<
  PlayerStoreState,
  | 'autoPlay'
  | 'autoSkip'
  | 'preferredAudio'
  | 'preferredServer'
  | 'quality'
  | 'reducedMotion'
>;

export const DEFAULT_PLAYER_PREFERENCES: PlayerPreferences = {
  autoPlay: true,
  autoSkip: false,
  preferredAudio: 'leg',
  preferredServer: 'auto',
  quality: 'Full HD (1080p)',
  reducedMotion: false,
};

export const usePlayerStore = create<PlayerStoreState>()(
  persist(
    (set) => ({
      ...DEFAULT_PLAYER_PREFERENCES,
      isTheaterMode: false,
      isLightsOff: false,
      sidebarOpen: true,
      volume: 1,
      setSetting: (key, value) => set({ [key]: value } as Partial<PlayerStoreState>),
      setTheaterMode: (isTheaterMode) => set({ isTheaterMode }),
      setLightsOff: (isLightsOff) => set({ isLightsOff }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setVolume: (volume) => set({ volume }),
      resetDefaults: () => set({ ...DEFAULT_PLAYER_PREFERENCES }),
    }),
    {
      name: 'ah_player_store',
      partialize: (state) => ({
        autoPlay: state.autoPlay,
        autoSkip: state.autoSkip,
        preferredAudio: state.preferredAudio,
        preferredServer: state.preferredServer,
        quality: state.quality,
        reducedMotion: state.reducedMotion,
        isTheaterMode: state.isTheaterMode,
        sidebarOpen: state.sidebarOpen,
        volume: state.volume,
      }),
    }
  )
);
