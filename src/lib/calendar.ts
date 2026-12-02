// Calendario del telefono: quando la persona sceglie «Ci sono», InSalute aggiunge l'attività
// al calendario del telefono (si può spegnere nella sezione «Tu»).
// Tutto resta sul telefono: l'app scrive solo gli eventi che crea lei e li toglie quando la
// persona cambia idea, rimuove l'iscrizione o reimposta la demo.
//
// Nota tecnica: la libreria del calendario funziona nell'app installata (build di sviluppo
// o definitiva), non in Expo Go né sul web. Lì l'app non si blocca: lo spiega con calma.
import { isRunningInExpoGo } from 'expo';
import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

import type { EventItem } from '../data/events';
import { loadJSON, saveJSON } from './storage';

const STORAGE_KEY = 'calendario:v1';
const DEFAULT_MINUTES = 90;

export type CalendarSupport = 'ok' | 'expo-go' | 'web';

export function calendarSupport(): CalendarSupport {
  if (Platform.OS === 'web') return 'web';
  if (isRunningInExpoGo()) return 'expo-go';
  return 'ok';
}

export type CalendarResult = 'added' | 'already' | 'unsupported' | 'denied' | 'no-date' | 'error';

/** Inizio e fine dell'attività: «9:00 – 13:00» oppure «10:30» (durata di 90 minuti) */
export function eventDates(item: EventItem, now = new Date()): { start: Date; end: Date } | null {
  if (item.dayOffset == null) return null;
  const times = item.time.match(/\d{1,2}[:.]\d{2}/g);
  if (!times?.length) return null;
  const at = (t: string) => {
    const [h, m] = t.split(/[:.]/).map(Number);
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + item.dayOffset!, h, m);
  };
  const start = at(times[0]);
  const end = times[1] ? at(times[1]) : new Date(start.getTime() + DEFAULT_MINUTES * 60_000);
  return { start, end: end > start ? end : new Date(start.getTime() + DEFAULT_MINUTES * 60_000) };
}

/** Attività InSalute → id dell'evento creato nel calendario del telefono */
type CalendarMap = Record<string, string>;
const loadMap = () => loadJSON<CalendarMap>(STORAGE_KEY, {});
const saveMap = (m: CalendarMap) => saveJSON(STORAGE_KEY, m);

async function writableCalendar(): Promise<Calendar.ExpoCalendar | null> {
  if (Platform.OS === 'ios') return Calendar.getDefaultCalendarSync();
  // Android non ha un calendario «predefinito»: si usa il principale tra quelli modificabili
  const all = await Calendar.getCalendars();
  return all.find((c) => c.isPrimary && c.allowsModifications) ?? all.find((c) => c.allowsModifications) ?? null;
}

export async function addToCalendar(item: EventItem): Promise<CalendarResult> {
  if (calendarSupport() !== 'ok') return 'unsupported';
  const dates = eventDates(item);
  if (!dates) return 'no-date';
  try {
    const map = await loadMap();
    if (map[item.id]) return 'already';
    const { status } = await Calendar.requestCalendarPermissions();
    if (status !== 'granted') return 'denied';
    const cal = await writableCalendar();
    if (!cal) return 'error';
    const created = await cal.createEvent({
      title: item.title,
      startDate: dates.start,
      endDate: dates.end,
      location: item.address,
      notes: `${item.description}\n\nAttività di esempio dalla demo InSalute: verifica sempre data e luogo con chi organizza.`,
      alarms: [{ relativeOffset: -60 }],
    });
    if (!created.id) return 'error';
    await saveMap({ ...map, [item.id]: created.id });
    return 'added';
  } catch {
    return 'error';
  }
}

/** Toglie dal calendario l'evento creato da InSalute per questa attività (se c'è) */
export async function removeFromCalendar(eventId: string): Promise<boolean> {
  const map = await loadMap();
  const calId = map[eventId];
  if (!calId) return false;
  const { [eventId]: _gone, ...rest } = map;
  await saveMap(rest);
  if (calendarSupport() !== 'ok') return false;
  try {
    const ev = await Calendar.ExpoCalendarEvent.get(calId);
    await ev.delete();
    return true;
  } catch {
    return false; // già cancellato a mano dalla persona: va bene così
  }
}

/** Per «Reimposta la demo»: toglie tutti gli eventi creati da InSalute */
export async function removeAllFromCalendar(): Promise<void> {
  const map = await loadMap();
  await Promise.all(Object.keys(map).map((id) => removeFromCalendar(id)));
  await saveMap({});
}
