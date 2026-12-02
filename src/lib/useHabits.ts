// Diario delle buone abitudini: salvato solo sul telefono (AsyncStorage), mai inviato.
// Per la demo, al primo avvio viene creato un piccolo storico di esempio degli ultimi giorni.
import { useCallback, useEffect, useMemo, useState } from 'react';

import { BADGES, HABITS, type Badge, type HabitStats } from '../data/habits';
import { loadJSON, saveJSON } from './storage';

/** Giorno → abitudini fatte, es. { '2026-12-02': ['acqua', 'passeggiata'] } */
export type HabitLog = Record<string, string[]>;

const KEY = 'abitudini:v1';
const VALID = new Set(HABITS.map((h) => h.id));

const pad = (n: number) => String(n).padStart(2, '0');

/** Data locale in formato AAAA-MM-GG, spostata di `offset` giorni */
export function dayKey(offset = 0, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Storico di esempio: 4 giorni di fila fino a ieri, una pausa, poi altri due giorni.
// Manca apposta «Allena la mente», così durante la demo si può sbloccare un traguardo.
const SEED: Record<number, string[]> = {
  [-1]: ['passeggiata', 'acqua', 'chiacchiere', 'frutta'],
  [-2]: ['acqua', 'aria', 'frutta'],
  [-3]: ['passeggiata', 'acqua', 'sgranchirsi', 'chiacchiere', 'frutta'],
  [-4]: ['acqua', 'aria'],
  [-6]: ['passeggiata', 'chiacchiere'],
};

function seedLog(): HabitLog {
  const log: HabitLog = {};
  for (const [offset, ids] of Object.entries(SEED)) log[dayKey(Number(offset))] = ids;
  return log;
}

function sanitize(raw: unknown): HabitLog | null {
  if (!raw || typeof raw !== 'object') return null;
  const log: HabitLog = {};
  for (const [day, ids] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(ids)) continue;
    const clean = [...new Set(ids.filter((id): id is string => typeof id === 'string' && VALID.has(id)))];
    if (clean.length) log[day] = clean;
  }
  return log;
}

export function computeStats(log: HabitLog): HabitStats {
  const days = Object.keys(log).filter((d) => log[d].length > 0).sort();
  const total = days.reduce((n, d) => n + log[d].length, 0);
  const distinct = new Set(days.flatMap((d) => log[d])).size;
  const perfectDays = days.filter((d) => log[d].length >= HABITS.length).length;

  // Serie più lunga di giorni consecutivi
  let bestStreak = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    const [y, m, g] = d.split('-').map(Number);
    const t = Date.UTC(y, m - 1, g) / 86400000;
    run = prev !== null && t - prev === 1 ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    prev = t;
  }

  // Serie attuale: conta da oggi (o da ieri, se oggi non si è ancora fatto nulla)
  const has = (offset: number) => (log[dayKey(offset)]?.length ?? 0) > 0;
  let streak = 0;
  let offset = has(0) ? 0 : -1;
  while (has(offset)) {
    streak++;
    offset--;
  }

  return { total, streak, bestStreak, distinct, perfectDays };
}

export function useHabits() {
  const [log, setLog] = useState<HabitLog | null>(null);

  useEffect(() => {
    let alive = true;
    loadJSON<{ log?: unknown } | null>(KEY, null).then((saved) => {
      if (!alive) return;
      const loaded = saved ? sanitize(saved.log) : null;
      if (loaded) {
        setLog(loaded);
      } else {
        const seeded = seedLog();
        setLog(seeded);
        void saveJSON(KEY, { log: seeded });
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const today = dayKey();
  const doneToday = useMemo(() => new Set(log?.[today] ?? []), [log, today]);
  const stats = useMemo(() => computeStats(log ?? {}), [log]);
  const badges = useMemo(() => BADGES.map((b) => ({ badge: b, unlocked: b.unlocked(stats) })), [stats]);

  /** Segna (o toglie) un'abitudine di oggi. Restituisce i traguardi appena sbloccati. */
  const toggle = useCallback(
    (id: string): Badge[] => {
      if (!log) return [];
      const current = log[today] ?? [];
      const nextToday = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      const next: HabitLog = { ...log };
      if (nextToday.length) next[today] = nextToday;
      else delete next[today];

      const before = computeStats(log);
      const after = computeStats(next);
      setLog(next);
      void saveJSON(KEY, { log: next });
      return BADGES.filter((b) => !b.unlocked(before) && b.unlocked(after));
    },
    [log, today],
  );

  /** Quante abitudini nei 7 giorni fino a oggi (dal più vecchio a oggi) */
  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const offset = i - 6;
        return { offset, count: log?.[dayKey(offset)]?.length ?? 0 };
      }),
    [log],
  );

  return { ready: log !== null, doneToday, stats, badges, week, toggle };
}
