// Anteprima nel browser (demo su localhost): l'app si mostra con le dimensioni di uno
// smartphone (390 × 844 punti), al centro della pagina, come su un telefono vero.
// Se la finestra è più bassa del telefono, la sagoma si rimpicciolisce in proporzione
// (non si accorcia): dentro, l'app resta sempre 390 × 844.
// Se la finestra è già piccola (per esempio un telefono che apre la pagina) occupa tutto lo schermo.
// Sul telefono (iOS e Android) questo componente non aggiunge nulla.
import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors } from '../theme/theme';

export const PHONE = { width: 390, height: 844 } as const;
const MARGIN = 24;
const BORDER = 10;

export function WebPhoneFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web') return <>{children}</>;

  // Finestra stretta (per esempio un telefono che apre la pagina): niente cornice
  const framed = width >= PHONE.width + BORDER * 2 + MARGIN * 2 && height >= 480;
  if (!framed) return <View style={styles.fill}>{children}</View>;

  const outerH = PHONE.height + BORDER * 2;
  const scale = Math.min(1, (height - MARGIN * 2) / outerH, (width - MARGIN * 2) / (PHONE.width + BORDER * 2));
  return (
    <View style={styles.page}>
      <View style={[styles.phone, { height: outerH, transform: [{ scale }] }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dfe7dd',
  },
  phone: {
    width: PHONE.width + BORDER * 2,
    overflow: 'hidden',
    borderRadius: 40,
    borderWidth: BORDER,
    borderColor: colors.green,
    backgroundColor: colors.cream,
    boxShadow: '0 24px 60px rgba(23, 61, 52, 0.28)',
  },
});
