// «Proposta per te» (sezione «Vicini»): l'app propone da sola un'attività RICREATIVA vicina
// (movimento, compagnia, cultura: mai controlli, screening o vaccini) dei prossimi tre giorni,
// adatta alla fascia d'età scelta e non ancora scelta dalla persona. Diventa la prima scheda della
// sezione «Vicini», con l'etichetta «Proposta per te»: un invito gentile, senza giudizi né pressioni.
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
