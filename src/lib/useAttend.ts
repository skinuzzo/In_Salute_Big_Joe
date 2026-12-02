// «Ci sono» / «Non ci sono» in un unico punto: scelta salvata sul telefono, calendario del
// telefono (se attivo in «Tu») e un messaggio chiaro su quello che è successo.
import { useCallback } from 'react';

import type { EventItem } from '../data/events';
import { useRegistrations } from '../state/RegistrationsContext';
import { useSettings } from '../state/SettingsContext';
import { useToast } from '../state/ToastContext';
import { addToCalendar, removeFromCalendar } from './calendar';

const MESSAGES = {
  added: 'Fatto! L’attività è nelle tue Iscrizioni e nel calendario del telefono, con un promemoria un’ora prima.',
  denied:
    'Fatto! L’attività è nelle tue Iscrizioni. Per vederla anche nel calendario, permetti a InSalute di usare il calendario nelle impostazioni del telefono.',
  plain: 'Fatto! L’attività è nelle tue Iscrizioni.',
} as const;

export function useAttend() {
  const { setChoice, remove } = useRegistrations();
  const { settings } = useSettings();
  const toast = useToast();

  /** «Ci sono» */
  const attend = useCallback(
    async (item: EventItem) => {
      setChoice(item.id, 'yes');
      if (!settings.calendar) {
        toast.show(MESSAGES.plain);
        return;
      }
      const result = await addToCalendar(item);
      toast.show(result === 'added' ? MESSAGES.added : result === 'denied' ? MESSAGES.denied : MESSAGES.plain);
    },
    [setChoice, settings.calendar, toast],
  );

  /** «Non ci sono»: se prima aveva detto «Ci sono», toglie anche dal calendario */
  const decline = useCallback(
    (item: EventItem, wasGoing: boolean) => {
      setChoice(item.id, 'no');
      void removeFromCalendar(item.id);
      if (wasGoing) toast.show('Va bene, l’attività è stata tolta dalle tue Iscrizioni.');
    },
    [setChoice, toast],
  );

  /** Rimuovi l'iscrizione (dalla sezione «Iscrizioni») */
  const unregister = useCallback(
    (eventId: string) => {
      remove(eventId);
      void removeFromCalendar(eventId);
      toast.show('Iscrizione rimossa.');
    },
    [remove, toast],
  );

  return { attend, decline, unregister };
}
