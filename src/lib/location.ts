// Posizione del telefono. Viene usata solo sul dispositivo per calcolare le distanze
// e riconoscere il comune: non viene salvata in modo preciso né inviata a nessuno.
import * as Location from 'expo-location';

import { findComune, type Comune } from './comuni';
import type { Coords } from './geo';

export type LocateResult =
  | { status: 'ok'; coords: Coords; comune: Comune | null }
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'off' } // servizi di localizzazione spenti
  | { status: 'error' };

const TIMEOUT_MS = 15000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
}

// Arrotonda a circa 100 m: basta per le distanze e protegge la privacy anche sul telefono
const roundCoords = (c: Coords): Coords => ({
  lat: Math.round(c.lat * 1000) / 1000,
  lng: Math.round(c.lng * 1000) / 1000,
});

export async function locate(): Promise<LocateResult> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') return { status: 'denied', canAskAgain: perm.canAskAgain };

    const enabled = await Location.hasServicesEnabledAsync().catch(() => true);
    if (!enabled) return { status: 'off' };

    let pos = await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      TIMEOUT_MS,
    ).catch(() => null);
    if (!pos) pos = await Location.getLastKnownPositionAsync().catch(() => null);
    if (!pos) return { status: 'error' };

    const coords = roundCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    return { status: 'ok', coords, comune: findComune(coords) };
  } catch {
    return { status: 'error' };
  }
}

/** Testo semplice da mostrare quando la posizione non è disponibile */
export function locateErrorText(r: Exclude<LocateResult, { status: 'ok' }>): string {
  switch (r.status) {
    case 'denied':
      return r.canAskAgain
        ? 'Non hai dato il permesso di usare la posizione. Nessun problema: puoi esplorare gli esempi di Roma.'
        : 'Il permesso per la posizione è spento. Se vuoi usarla, attivalo nelle impostazioni del telefono.';
    case 'off':
      return 'La localizzazione del telefono è spenta. Puoi accenderla nelle impostazioni, oppure esplorare gli esempi di Roma.';
    default:
      return 'Non è stato possibile trovare la tua posizione. Riprova all’aperto o esplora gli esempi di Roma.';
  }
}
