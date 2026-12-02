// Anteprima nel browser (demo su localhost): l'app si mostra con le dimensioni di uno
// smartphone (390 × 844 punti), al centro della pagina, come su un telefono vero.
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

  // Finestra stretta o bassa: niente cornice, tutto lo spazio all'app
  const framed = width >= PHONE.width + BORDER * 2 + MARGIN * 2 && height >= 600;
  if (!framed) return <View style={styles.fill}>{children}</View>;

  const phoneHeight = Math.min(PHONE.height + BORDER * 2, height - MARGIN * 2);
  return (
    <View style={styles.page}>
      <View style={[styles.phone, { height: phoneHeight }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: {
    flex: 1,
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
