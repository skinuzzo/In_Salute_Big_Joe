// Lettura automatica: quando la sezione è in primo piano (o il testo cambia, es. scheda
// successiva) l'app legge ad alta voce il contenuto principale. Solo se attivata in «Tu»
// e solo se non è già attivo il lettore dello schermo del telefono.
import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';

import { useSettings } from '../state/SettingsContext';
import { speak, stopSpeaking } from './speech';
import { useScreenReader } from './useScreenReader';

export function useAutoRead(text: string | null) {
  const { settings } = useSettings();
  const focused = useIsFocused();
  const screenReader = useScreenReader();
  const active = settings.autoRead && focused && !screenReader && !!text;

  useEffect(() => {
    if (!active || !text) return;
    // Breve attesa: lascia finire il cambio di schermata
    const t = setTimeout(() => speak(text), 450);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [active, text]);
}
