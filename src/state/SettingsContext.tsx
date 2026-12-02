// Impostazioni personali, salvate solo sul dispositivo.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { ROME_DEMO_CENTER, type Coords } from '../lib/geo';
import { setHapticsEnabled } from '../lib/haptics';
import { setSpeechRate } from '../lib/speech';
import { loadJSON, saveJSON } from '../lib/storage';
import { DEFAULT_TEXT_LEVEL, textLevels } from '../theme/theme';

export const AGE_GROUPS = ['18–30', '31–50', '51–65', 'Over 65'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const RADIUS_OPTIONS = [2, 5, 10, 20, 30] as const;

/** Velocità della voce per la lettura ad alta voce */
export const SPEECH_RATES = [
  { id: 'lenta', label: 'Lenta', rate: 0.7 },
  { id: 'normale', label: 'Normale', rate: 0.9 },
  { id: 'veloce', label: 'Veloce', rate: 1.1 },
] as const;
export type SpeechRateId = (typeof SPEECH_RATES)[number]['id'];

/** Numeri utili per «Serve aiuto?»: scritti dall'utente, restano solo sul telefono */
export type Contacts = {
  medico: string;
  farmacia: string;
  fiduciaNome: string;
  fiduciaTel: string;
};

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
  // Accessibilità (sezione «Tu»)
  boldText: boolean;
  highContrast: boolean;
  autoRead: boolean;
  speechRate: SpeechRateId;
  haptics: boolean;
  reduceMotion: boolean;
  contacts: Contacts;
  /** «Ci sono» aggiunge l'attività al calendario del telefono */
  calendar: boolean;
  /** Proposta del giorno: notifica locale creata sul telefono, nessun server */
  dailyProposal: boolean;
  /** Ora della proposta del giorno (0–23) */
  proposalHour: number;
};

export const PROPOSAL_HOURS = [8, 9, 10, 16] as const;

export const DEMO_PLACE: PlaceSetting = { mode: 'demo', center: ROME_DEMO_CENTER, label: 'Roma' };

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  textLevel: DEFAULT_TEXT_LEVEL,
  ageGroup: null,
  radiusKm: 10,
  place: DEMO_PLACE,
  boldText: false,
  highContrast: false,
  autoRead: false,
  speechRate: 'normale',
  haptics: true,
  reduceMotion: false,
  contacts: { medico: '', farmacia: '', fiduciaNome: '', fiduciaTel: '' },
  calendar: true,
  dailyProposal: false,
  proposalHour: 9,
};

const phone = (v: unknown) => (typeof v === 'string' ? v.replace(/[^\d+ ]/g, '').slice(0, 20) : '');
const name = (v: unknown) => (typeof v === 'string' ? v.replace(/[\n\r]/g, '').slice(0, 40) : '');
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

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
  const c = (s.contacts ?? {}) as Partial<Contacts>;
  const d = DEFAULT_SETTINGS;
  return {
    onboarded: s.onboarded === true,
    textLevel,
    ageGroup,
    radiusKm,
    place,
    boldText: bool(s.boldText, d.boldText),
    highContrast: bool(s.highContrast, d.highContrast),
    autoRead: bool(s.autoRead, d.autoRead),
    speechRate: SPEECH_RATES.some((r) => r.id === s.speechRate) ? s.speechRate : d.speechRate,
    haptics: bool(s.haptics, d.haptics),
    reduceMotion: bool(s.reduceMotion, d.reduceMotion),
    contacts: {
      medico: phone(c.medico),
      farmacia: phone(c.farmacia),
      fiduciaNome: name(c.fiduciaNome),
      fiduciaTel: phone(c.fiduciaTel),
    },
    calendar: bool(s.calendar, d.calendar),
    dailyProposal: bool(s.dailyProposal, d.dailyProposal),
    proposalHour: (PROPOSAL_HOURS as readonly number[]).includes(s.proposalHour) ? s.proposalHour : d.proposalHour,
  };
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

  // Voce e vibrazione leggono queste impostazioni anche fuori dai componenti
  useEffect(() => {
    setSpeechRate(SPEECH_RATES.find((r) => r.id === settings.speechRate)?.rate ?? 0.9);
    setHapticsEnabled(settings.haptics);
  }, [settings.speechRate, settings.haptics]);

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
