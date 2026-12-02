// Bottone grande e accessibile: area di tocco ≥ 56 px, stato annunciato ai lettori di schermo.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { tapFeedback } from '../lib/haptics';
import { useSettings } from '../state/SettingsContext';
import { colors, highContrast, radius, touchMin } from '../theme/theme';
import { AppText } from './AppText';

type Variant = 'primary' | 'secondary' | 'choice';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  selected?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  size?: 'normal' | 'large';
  /** true per i bottoni a scelta (Sì/No, fascia d'età…) */
  toggle?: boolean;
  expanded?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'secondary',
  selected = false,
  disabled = false,
  icon,
  accessibilityLabel,
  accessibilityHint,
  style,
  size = 'normal',
  toggle = false,
  expanded,
}: Props) {
  const { settings } = useSettings();
  const filled = variant === 'primary' || (variant === 'choice' && selected);
  const textColor = filled ? colors.white : colors.green;

  const handlePress = () => {
    tapFeedback();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        disabled,
        ...(toggle ? { selected } : null),
        ...(expanded !== undefined ? { expanded } : null),
      }}
      style={({ pressed }) => [
        styles.base,
        size === 'large' && styles.large,
        filled ? styles.filled : styles.soft,
        variant === 'choice' && selected && styles.selectedBorder,
        settings.highContrast && !filled && styles.strong,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon}
        <AppText variant={size === 'large' ? 'subtitle' : 'body'} weight="bold" color={textColor} align="center">
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchMin,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  large: { minHeight: 68 },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  filled: { backgroundColor: colors.green },
  soft: { backgroundColor: colors.soft, borderColor: '#cfdccb' },
  selectedBorder: { borderColor: colors.green },
  strong: { borderColor: highContrast.border, backgroundColor: colors.white },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
});
