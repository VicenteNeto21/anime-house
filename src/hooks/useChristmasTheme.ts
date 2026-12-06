'use client';

import { useEffect, useState } from 'react';
import {
  CHRISTMAS_STORAGE_KEY,
  getDaysUntilChristmas,
  isChristmasSeason,
} from '@/lib/christmas';

export interface ChristmasThemeState {
  isActive: boolean;
  daysLeft: number;
  reducedMotion: boolean;
}

export function useChristmasTheme(): ChristmasThemeState {
  const [state, setState] = useState<ChristmasThemeState>({
    isActive: false,
    daysLeft: 0,
    reducedMotion: false,
  });

  useEffect(() => {
    const sync = () => {
      if (!isChristmasSeason()) {
        setState({ isActive: false, daysLeft: 0, reducedMotion: false });
        return;
      }

      const pref = localStorage.getItem(CHRISTMAS_STORAGE_KEY);
      const motionPref = localStorage.getItem('ah_reduced_motion');
      setState({
        isActive: pref !== 'false',
        daysLeft: getDaysUntilChristmas(),
        reducedMotion: motionPref === 'true',
      });
    };

    sync();
    window.addEventListener('ah-christmas-update', sync);
    return () => window.removeEventListener('ah-christmas-update', sync);
  }, []);

  return state;
}
