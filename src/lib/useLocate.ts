// Azione «Usa la mia posizione» condivisa da Benvenuto e dalla sezione «Tu».
import { useCallback, useState } from 'react';
import { Linking } from 'react-native';

import { EVENTS } from '../data/events';
import { DEMO_PLACE, useSettings } from '../state/SettingsContext';
import { distanceKm, type Coords } from './geo';
import { locate, locateErrorText } from './location';

/** Ci sono attività di esempio entro 30 km da qui? */
export function hasExamplesNear(center: Coords) {
  return EVENTS.some((e) => distanceKm(center, e) <= 30);
}

export function useLocate() {
  const { update } = useSettings();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [needsSettings, setNeedsSettings] = useState(false);

  const locateMe = useCallback(async (): Promise<boolean> => {
    setBusy(true);
    setNeedsSettings(false);
    setMessage('Sto cercando la tua posizione…');
    const r = await locate();
    setBusy(false);
    if (r.status !== 'ok') {
      setMessage(locateErrorText(r));
      setNeedsSettings((r.status === 'denied' && !r.canAskAgain) || r.status === 'off');
      return false;
    }
    const city = r.comune?.nome;
    update({ place: { mode: 'device', center: r.coords, label: city ?? 'posizione attuale' } });
    const where = city ? `Sei a ${city}${r.comune?.sigla ? ` (${r.comune.sigla})` : ''}.` : 'Posizione trovata.';
    setMessage(
      hasExamplesNear(r.coords)
        ? `Fatto! ${where}`
        : `Fatto! ${where} Qui non ci sono ancora attività: quelle di esempio sono a Roma.`,
    );
    return true;
  }, [update]);

  const exploreDemo = useCallback(() => {
    update({ place: DEMO_PLACE });
    setNeedsSettings(false);
    setMessage('Stai esplorando le attività di esempio di Roma.');
  }, [update]);

  const openSettings = useCallback(() => {
    void Linking.openSettings().catch(() => {});
  }, []);

  return { busy, message, needsSettings, locateMe, exploreDemo, openSettings };
}
