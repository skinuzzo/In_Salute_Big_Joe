// Niente animazioni se sono disattivate nel telefono («Riduci movimento») o nella sezione «Tu».
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useSettings } from '../state/SettingsContext';

export function useReduceMotion() {
  const { settings } = useSettings();
  const [system, setSystem] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setSystem)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystem);
    return () => sub.remove();
  }, []);
  return system || settings.reduceMotion;
}
