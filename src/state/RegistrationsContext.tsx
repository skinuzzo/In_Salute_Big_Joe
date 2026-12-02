// Le scelte «Ci sono» / «Non ci sono», salvate solo sul dispositivo.
// Non sono prenotazioni: nessun dato viene inviato agli organizzatori.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { loadJSON, saveJSON } from '../lib/storage';

export type Choice = 'yes' | 'no';
type ChoiceRecord = { choice: Choice; at: string };
type ChoiceMap = Record<string, ChoiceRecord>;

const STORAGE_KEY = 'scelte:v1';

type RegistrationsContextValue = {
  ready: boolean;
  choiceFor: (eventId: string) => Choice | null;
  setChoice: (eventId: string, choice: Choice) => void;
  remove: (eventId: string) => void;
  /** Toglie tutte le scelte (per «Reimposta la demo») */
  clearAll: () => void;
  /** Id degli eventi con «Ci sono», dal più recente */
  registeredIds: string[];
};

const RegistrationsContext = createContext<RegistrationsContextValue | null>(null);

function sanitize(raw: unknown): ChoiceMap {
  if (!raw || typeof raw !== 'object') return {};
  const out: ChoiceMap = {};
  for (const [id, rec] of Object.entries(raw as Record<string, ChoiceRecord>)) {
    if (rec && (rec.choice === 'yes' || rec.choice === 'no') && typeof rec.at === 'string') out[id] = rec;
  }
  return out;
}

export function RegistrationsProvider({ children }: { children: ReactNode }) {
  const [choices, setChoices] = useState<ChoiceMap>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    loadJSON<unknown>(STORAGE_KEY, {}).then((raw) => {
      if (!alive) return;
      setChoices(sanitize(raw));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const commit = useCallback((fn: (prev: ChoiceMap) => ChoiceMap) => {
    setChoices((prev) => {
      const next = fn(prev);
      void saveJSON(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const setChoice = useCallback(
    (eventId: string, choice: Choice) =>
      commit((prev) => ({ ...prev, [eventId]: { choice, at: new Date().toISOString() } })),
    [commit],
  );

  const remove = useCallback(
    (eventId: string) =>
      commit((prev) => {
        const { [eventId]: _removed, ...rest } = prev;
        return rest;
      }),
    [commit],
  );

  const clearAll = useCallback(() => commit(() => ({})), [commit]);

  const value = useMemo<RegistrationsContextValue>(
    () => ({
      ready,
      choiceFor: (id) => choices[id]?.choice ?? null,
      setChoice,
      remove,
      clearAll,
      registeredIds: Object.entries(choices)
        .filter(([, r]) => r.choice === 'yes')
        .sort((a, b) => b[1].at.localeCompare(a[1].at))
        .map(([id]) => id),
    }),
    [choices, ready, setChoice, remove, clearAll],
  );

  return <RegistrationsContext.Provider value={value}>{children}</RegistrationsContext.Provider>;
}

export function useRegistrations() {
  const ctx = useContext(RegistrationsContext);
  if (!ctx) throw new Error('useRegistrations va usato dentro RegistrationsProvider');
  return ctx;
}
