// Voltare pagina come in un giornale: la scheda si solleva e gira attorno al bordo
// (a sinistra andando avanti, a destra tornando indietro), con un'ombra che si allunga;
// poi la nuova pagina si posa morbida sul tavolo.
// Con «Riduci le animazioni» (o l'opzione del telefono) il cambio di pagina è immediato.
import { useRef, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { useReduceMotion } from './useReduceMotion';

const NATIVE = Platform.OS !== 'web';
const OUT_MS = 300;
const IN_MS = 380;

export function usePageFlip(onSwap: (next: number) => void) {
  const reduceMotion = useReduceMotion();
  const [out] = useState(() => new Animated.Value(0));
  const [land] = useState(() => new Animated.Value(1));
  const [dir, setDir] = useState(1);
  const busy = useRef(false);

  /** Gira la pagina verso «next»: d = 1 avanti, -1 indietro */
  const flipTo = (next: number, d: 1 | -1) => {
    if (busy.current) return;
    if (reduceMotion) {
      onSwap(next);
      return;
    }
    busy.current = true;
    setDir(d);
    Animated.timing(out, {
      toValue: 1,
      duration: OUT_MS,
      easing: Easing.in(Easing.quad),
      useNativeDriver: NATIVE,
    }).start(() => {
      onSwap(next);
      out.setValue(0);
      land.setValue(0);
      Animated.timing(land, {
        toValue: 1,
        duration: IN_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: NATIVE,
      }).start(() => {
        busy.current = false;
      });
    });
  };

  const style = {
    transformOrigin: dir > 0 ? 'left center' : 'right center',
    opacity: Animated.multiply(
      out.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 0.85, 0] }),
      land.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }),
    ),
    transform: [
      { perspective: 1400 },
      { rotateY: out.interpolate({ inputRange: [0, 1], outputRange: ['0deg', dir > 0 ? '-85deg' : '85deg'] }) },
      { translateX: land.interpolate({ inputRange: [0, 1], outputRange: [dir * 24, 0] }) },
      { translateY: land.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) },
      { rotateZ: land.interpolate({ inputRange: [0, 1], outputRange: [`${dir * 1.2}deg`, '0deg'] }) },
    ],
  };

  /** Ombra sulla pagina che gira (si scurisce mentre si solleva) */
  const shade = out.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] });

  return { flipTo, style, shade };
}
