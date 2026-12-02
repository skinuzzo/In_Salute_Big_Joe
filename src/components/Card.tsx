import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useSettings } from '../state/SettingsContext';
import { colors, highContrast, radius } from '../theme/theme';
import { AppText } from './AppText';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { settings } = useSettings();
  return <View style={[styles.card, style, settings.highContrast && styles.strong]}>{children}</View>;
}

/** Riquadro informativo (avvertenze, note sulle fonti) */
export function Notice({ children }: { children: string }) {
  const { settings } = useSettings();
  return (
    <View style={[styles.notice, settings.highContrast && styles.strong]}>
      <AppText variant="small" color={colors.muted}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  strong: { borderColor: highContrast.border, borderWidth: 2 },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 18,
    gap: 12,
    shadowColor: colors.shadow,
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  notice: {
    backgroundColor: colors.notice,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
  },
});
