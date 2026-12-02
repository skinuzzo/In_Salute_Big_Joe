// true se sul telefono è attivo il lettore dello schermo: in quel caso la lettura automatica
// dell'app resta in pausa, per non parlare sopra al lettore di schermo.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useScreenReader() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // Nel browser non si può sapere se c'è un lettore di schermo (React Native Web risponde
    // sempre «sì»): lì la lettura automatica resta disponibile.
    if (Platform.OS === 'web') return;
    AccessibilityInfo.isScreenReaderEnabled()
      .then(setOn)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => sub.remove();
  }, []);
  return on;
}
