// Impostazioni personali, salvate solo sul dispositivo.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { ROME_DEMO_CENTER, type Coords } from '../lib/geo';
import { loadJSON, saveJSON } from '../lib/storage';
import { DEFAULT_TEXT_LEVEL, textLevels } from '../theme/theme';

export const AGE_GROUPS = ['18–30', '31–50', '51–65', 'Over 65'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const RADIUS_OPTIONS = [2, 5, 10, 20, 30] as const;

export type PlaceSetting = {
  mode: 'demo' | 'device';
  center: Coords;
  label: string; // es. «Roma (demo)»
};

export type Settings = {
  /** true dopo la schermata di benvenuto */
  onboarded: boolean;
  textLevel: number;
  ageGroup: AgeGroup | null;
  radiusKm: number;
  place: PlaceSetting;
};

export const DEMO_PLACE: PlaceSetting = { mode: 'demo', center: ROME_DEMO_CENTER, label: 'Roma' };

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  textLevel: DEFAULT_TEXT_LEVEL,
  ageGroup: null,
  radiusKm: 10,
  place: DEMO_PLACE,
};

const STORAGE_KEY = 'impostazioni:v1';

// Accetta solo valori validi: un dato salvato corrotto non deve mai bloccare l'app
function sanitize(raw: Partial<Settings> | null): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  const textLevel =
    Number.isInteger(s.textLevel) && s.textLevel >= 0 && s.textLevel < textLevels.length
      ? s.textLevel
      : DEFAULT_SETTINGS.textLevel;
  const ageGroup = AGE_GROUPS.includes(s.ageGroup as AgeGroup) ? (s.ageGroup as AgeGroup) : null;
  const radiusKm = (RADIUS_OPTIONS as readonly number[]).includes(s.radiusKm)
    ? s.radiusKm
    : DEFAULT_SETTINGS.radiusKm;
  const p = s.place;
  const place =
    p &&
    (p.mode === 'demo' || p.mode === 'device') &&
    typeof p.label === 'string' &&
    Number.isFinite(p.center?.lat) &&
    Number.isFinite(p.center?.lng)
      ? p
      : DEFAULT_SETTINGS.place;
  return { onboarded: s.onboarded === true, textLevel, ageGroup, radiusKm, place };
}

type SettingsContextValue = {
  settings: Settings;
  ready: boolean;
  update: (patch: Partial<Settings>) => void;
  textScale: number;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    loadJSON<Partial<Settings> | null>(STORAGE_KEY, null).then((raw) => {
      if (!alive) return;
      setSettings(sanitize(raw));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = sanitize({ ...prev, ...patch });
      void saveJSON(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ settings, ready, update, textScale: textLevels[settings.textLevel].scale }),
    [settings, ready, update],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings va usato dentro SettingsProvider');
  return ctx;
}
