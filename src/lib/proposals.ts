// «Proposta per te» (sezione «Vicini»): l'app propone da sola un'attività RICREATIVA vicina
// (movimento, compagnia, cultura: mai controlli, screening o vaccini) dei prossimi tre giorni,
// adatta alla fascia d'età scelta e non ancora scelta dalla persona. Solo un invito gentile:
// nessun giudizio, nessun punteggio, nessuna pressione.
import { EVENTS, type EventItem } from '../data/events';
import type { AgeGroup } from '../state/SettingsContext';
import { eventDates } from './calendar';
import { distanceKm, type Coords } from './geo';

/** Oggi, domani e dopodomani */
const MAX_DAYS = 2;

type Options = {
  center: Coords;
  age: AgeGroup | null;
  radiusKm: number;
  /** true se la persona ha già scelto «Ci sono» o «Non ci sono» */
  isChosen: (eventId: string) => boolean;
  now?: Date;
};

/** Attività da proporre, dalla più vicina nel tempo e nello spazio */
export function proposalCandidates({ center, age, radiusKm, isChosen, now = new Date() }: Options): EventItem[] {
  return EVENTS.filter((e) => e.kind === 'vicini')
    .filter((e) => e.dayOffset != null && e.dayOffset <= MAX_DAYS)
    .filter((e) => !age || !e.ages || e.ages.includes(age))
    .filter((e) => !isChosen(e.id))
    // Di oggi, solo quelle che non sono ancora iniziate
    .filter((e) => e.dayOffset !== 0 || (eventDates(e, now)?.start ?? now) > now)
    .map((e) => ({ e, km: distanceKm(center, e) }))
    .filter(({ km }) => km <= radiusKm)
    .sort((a, b) => a.e.dayOffset! - b.e.dayOffset! || a.km - b.km)
    .map(({ e }) => e);
}

// Frasi d'invito: neutre, senza promesse sulla salute
const INVITES = [
  'Un’occasione per uscire di casa e stare in compagnia.',
  'Ti va di provarci? Puoi andare anche solo per curiosità.',
  'Due passi, due chiacchiere e qualche volto nuovo del quartiere.',
  'Se ti va, porta con te un’amica, un vicino o un familiare.',
] as const;

export const inviteFor = (item: EventItem) =>
  INVITES[[...item.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % INVITES.length];
