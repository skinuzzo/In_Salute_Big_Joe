// Intestazione: logo, zona esplorata e accesso rapido alle impostazioni della posizione.
import { router } from 'expo-router';
import { LocateFixed, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSettings } from '../state/SettingsContext';
import { colors, fonts, radius, touchMin } from '../theme/theme';
import { AppText } from './AppText';
import { LogoMark } from './LogoMark';

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const { settings, textScale } = useSettings();
  const placeText =
    settings.place.mode === 'demo'
      ? `Esplorando ${settings.place.label} (esempi)`
      : `Vicino a te · ${settings.place.label}`;

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <View style={styles.row}>
        <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="InSalute">
          <LogoMark size={40} />
          <Text style={[styles.wordmark, { fontSize: 26 * Math.min(textScale, 1.15) }]} maxFontSizeMultiplier={1.3}>
            InSalute<Text style={styles.dot}>.</Text>
          </Text>
        </View>
        <Pressable
          onPress={() => router.navigate('/tu')}
          accessibilityRole="button"
          accessibilityLabel="Impostazioni della posizione"
          accessibilityHint="Apre la sezione Tu, dove puoi scegliere la zona e la distanza"
          style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.75 }]}
        >
          <LocateFixed size={26} color={colors.green} strokeWidth={2.2} />
        </Pressable>
      </View>
      <View style={styles.placeLine} accessible accessibilityLabel={`${placeText}, entro ${settings.radiusKm} chilometri`}>
        <MapPin size={18} color={colors.green2} strokeWidth={2.4} />
        <AppText variant="small" weight="bold" color={colors.green2} style={styles.placeText} numberOfLines={2}>
          {placeText} · entro {settings.radiusKm} km
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.white,
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  wordmark: { fontFamily: fonts.heading, color: colors.green, letterSpacing: -1 },
  dot: { color: colors.coral },
  iconBtn: {
    width: touchMin,
    height: touchMin,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  placeText: { flexShrink: 1 },
});
