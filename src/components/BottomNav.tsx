// Barra di navigazione in basso: 5 sezioni, icone grandi ed etichette leggibili.
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Bookmark, Compass, Heart, Stethoscope, UserRound, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tapFeedback } from '../lib/haptics';
import { useSettings } from '../state/SettingsContext';
import { colors, radius } from '../theme/theme';
import { AppText } from './AppText';

export const NAV_ITEMS: Record<string, { label: string; icon: LucideIcon; hint: string }> = {
  index: { label: 'Pubblici', icon: Stethoscope, hint: 'Iniziative pubbliche per la salute' },
  vicini: { label: 'Vicini', icon: Compass, hint: 'Attività di quartiere vicino a te' },
  consigli: { label: 'Consigli', icon: Heart, hint: 'Piccole buone abitudini di ogni giorno' },
  iscrizioni: { label: 'Iscrizioni', icon: Bookmark, hint: 'Le attività che hai scelto' },
  tu: { label: 'Tu', icon: UserRound, hint: 'Impostazioni: testo, lettura, posizione' },
};

export function BottomNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { textScale, settings } = useSettings();
  // Cinque etichette devono stare sempre in una riga: crescono solo se c'è spazio
  const labelScale = Math.min(textScale, 1);

  return (
    <View
      style={[styles.bar, settings.highContrast && styles.barStrong, { paddingBottom: Math.max(insets.bottom, 8) }]}
      accessibilityRole="tablist"
    >
      {state.routes.map((route, index) => {
        const item = NAV_ITEMS[route.name];
        if (!item) return null;
        const focused = state.index === index;
        const Icon = item.icon;
        const onPress = () => {
          tapFeedback();
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.label}
            accessibilityHint={item.hint}
            style={({ pressed }) => [
              styles.item,
              focused && styles.itemActive,
              focused && settings.highContrast && styles.itemStrong,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Icon
              size={26}
              color={focused || settings.highContrast ? colors.green : colors.navInactive}
              strokeWidth={focused ? 2.6 : 2.1}
            />
            <AppText
              variant="label"
              weight="bold"
              color={focused ? colors.green : colors.navInactive}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              style={{ fontSize: 14 * labelScale, lineHeight: 18 * labelScale }}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 6,
    paddingHorizontal: 4,
  },
  item: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: radius.md,
    marginHorizontal: 2,
  },
  itemActive: { backgroundColor: colors.soft },
  itemStrong: { borderWidth: 2, borderColor: colors.green },
  barStrong: { borderTopWidth: 2, borderTopColor: colors.green },
});
