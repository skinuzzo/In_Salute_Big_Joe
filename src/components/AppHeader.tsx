// Intestazione: logo, bottone «Aiuto» sempre visibile e zona esplorata (tocca per cambiarla).
import { router } from 'expo-router';
import { ChevronRight, MapPin, Phone } from 'lucide-react-native';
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
    <View style={[styles.header, settings.highContrast && styles.headerStrong, { paddingTop: insets.top + 10 }]}>
      <View style={styles.row}>
        <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="InSalute">
          <LogoMark size={40} />
          <Text style={[styles.wordmark, { fontSize: 26 * Math.min(textScale, 1.15) }]} maxFontSizeMultiplier={1.3}>
            InSalute<Text style={styles.dot}>.</Text>
          </Text>
        </View>
        {/* «Serve aiuto?»: 112, medico, guardia medica, farmacia. Sempre a un tocco. */}
        <Pressable
          onPress={() => router.push('/aiuto')}
          accessibilityRole="button"
          accessibilityLabel="Serve aiuto?"
          accessibilityHint="Apre i numeri di emergenza, del medico e della farmacia"
          style={({ pressed }) => [styles.helpBtn, pressed && { opacity: 0.85 }]}
        >
          <Phone size={22} color={colors.white} strokeWidth={2.6} />
          <Text style={[styles.helpText, { fontSize: 18 * Math.min(textScale, 1.2) }]} maxFontSizeMultiplier={1.2}>
            Aiuto
          </Text>
        </Pressable>
      </View>
      <Pressable
        onPress={() => router.navigate('/tu')}
        accessibilityRole="button"
        accessibilityLabel={`${placeText}, entro ${settings.radiusKm} chilometri`}
        accessibilityHint="Apre la sezione Tu, dove puoi cambiare zona e distanza"
        hitSlop={{ top: 4, bottom: 4 }}
        style={({ pressed }) => [styles.placeLine, pressed && { opacity: 0.7 }]}
      >
        <MapPin size={18} color={colors.green2} strokeWidth={2.4} />
        <AppText variant="small" weight="bold" color={colors.green2} style={styles.placeText} numberOfLines={2}>
          {placeText} · entro {settings.radiusKm} km
        </AppText>
        <ChevronRight size={20} color={colors.green2} strokeWidth={2.4} />
      </Pressable>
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
  headerStrong: { borderBottomWidth: 2, borderBottomColor: colors.green },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  wordmark: { fontFamily: fonts.heading, color: colors.green, letterSpacing: -1 },
  dot: { color: colors.coral },
  helpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: touchMin,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.coralText,
  },
  helpText: { fontFamily: fonts.bodyBold, color: colors.white },
  placeLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, minHeight: 48 },
  placeText: { flexShrink: 1 },
});
