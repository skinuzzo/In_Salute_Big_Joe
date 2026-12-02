// Interruttore grande: tutta la riga è toccabile, con stato scritto «Attivo / Spento»
// (non solo il colore) e annunciato ai lettori di schermo come «interruttore».
import { Pressable, StyleSheet, View } from 'react-native';

import { tapFeedback } from '../lib/haptics';
import { useSettings } from '../state/SettingsContext';
import { colors, highContrast, radius } from '../theme/theme';
import { AppText } from './AppText';

type Props = { label: string; description: string; value: boolean; onChange: (v: boolean) => void };

export function ToggleRow({ label, description, value, onChange }: Props) {
  const { settings } = useSettings();
  return (
    <Pressable
      onPress={() => {
        tapFeedback();
        onChange(!value);
      }}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [
        styles.row,
        value && styles.rowOn,
        settings.highContrast && styles.rowStrong,
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={styles.text}>
        <AppText variant="body" weight="bold">
          {label}
        </AppText>
        <AppText variant="small" color={colors.muted}>
          {description}
        </AppText>
      </View>
      <View style={styles.side}>
        <View style={[styles.track, value && styles.trackOn]}>
          <View style={[styles.knob, value && styles.knobOn]} />
        </View>
        <AppText variant="label" weight="bold" color={value ? colors.green : colors.muted}>
          {value ? 'Attivo' : 'Spento'}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 72,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.cream,
    borderWidth: 2,
    borderColor: colors.line,
  },
  rowOn: { backgroundColor: colors.soft, borderColor: colors.green2 },
  rowStrong: { borderColor: highContrast.border },
  text: { flex: 1, gap: 2 },
  side: { alignItems: 'center', gap: 4 },
  track: {
    width: 60,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#9aab9f',
    padding: 3,
    justifyContent: 'center',
  },
  trackOn: { backgroundColor: colors.green },
  knob: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.white },
  knobOn: { alignSelf: 'flex-end' },
});
