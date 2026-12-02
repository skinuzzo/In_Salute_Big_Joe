// Schermata di benvenuto (solo al primo avvio): spiega l'app in tre righe e chiede,
// con parole semplici, se usare la posizione del telefono.
import { router } from 'expo-router';
import { HeartHandshake, MapPin, ShieldCheck, Volume2, type LucideIcon } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { LogoMark } from '../components/LogoMark';
import { speak, stopSpeaking } from '../lib/speech';
import { useLocate } from '../lib/useLocate';
import { useSettings } from '../state/SettingsContext';
import { colors, radius, textLevels } from '../theme/theme';

const POINTS: { icon: LucideIcon; text: string }[] = [
  { icon: MapPin, text: 'Scopri controlli gratuiti, iniziative per la salute e attività vicino a casa.' },
  { icon: HeartHandshake, text: 'Coltiva piccole buone abitudini, un passo alla volta.' },
  { icon: ShieldCheck, text: 'Le tue scelte restano sul tuo telefono. Niente pubblicità.' },
];

export default function BenvenutoScreen() {
  const insets = useSafeAreaInsets();
  const { settings, update } = useSettings();
  const { busy, message, needsSettings, locateMe, exploreDemo, openSettings } = useLocate();
  const level = settings.textLevel;

  const readPage = () =>
    speak(
      `Ti diamo il benvenuto in InSalute. ${POINTS.map((p) => p.text).join(' ')} Dove ti trovi? Puoi usare la posizione del telefono, oppure esplorare gli esempi di Roma. InSalute non sostituisce il medico o il farmacista. In caso di emergenza chiama il 112.`,
    );

  const finish = () => {
    stopSpeaking();
    update({ onboarded: true });
    router.replace('/');
  };

  const onLocate = async () => {
    if (await locateMe()) setTimeout(finish, 1500); // il tempo di leggere la conferma
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
    >
      {/* Ingrandire il testo è la prima cosa che serve a chi vede poco */}
      <View style={styles.fontRow}>
        <AppText variant="small" weight="bold" color={colors.green2}>
          Testo:
        </AppText>
        <Button
          label="A−"
          accessibilityLabel="Rimpicciolisci il testo"
          disabled={level <= 0}
          onPress={() => update({ textLevel: level - 1 })}
          style={styles.fontBtn}
        />
        <Button
          label="A+"
          accessibilityLabel="Ingrandisci il testo"
          disabled={level >= textLevels.length - 1}
          onPress={() => update({ textLevel: level + 1 })}
          style={styles.fontBtn}
        />
      </View>

      <View style={styles.hero}>
        <LogoMark size={88} />
        <AppText variant="display" accessibilityRole="header" align="center">
          Ti diamo il benvenuto in <AppText variant="display" color={colors.coralText}>InSalute.</AppText>
        </AppText>
      </View>

      <View style={styles.points}>
        {POINTS.map(({ icon: Icon, text }) => (
          <View key={text} style={styles.point}>
            <View style={styles.pointIcon}>
              <Icon size={26} color={colors.green} strokeWidth={2.2} />
            </View>
            <AppText variant="body" style={styles.pointText}>
              {text}
            </AppText>
          </View>
        ))}
      </View>

      <Button
        label="Ascolta questa pagina"
        icon={<Volume2 size={24} color={colors.green} />}
        onPress={readPage}
        accessibilityHint="Legge ad alta voce il contenuto di questa pagina"
      />

      <View style={styles.box}>
        <AppText variant="subtitle">Dove ti trovi?</AppText>
        <AppText variant="body" color={colors.muted}>
          Per mostrarti le attività vicine possiamo usare la posizione del telefono. Serve solo a calcolare le distanze:
          resta sul telefono e non la mandiamo a nessuno.
        </AppText>
        <Button
          label={busy ? 'Ricerca in corso…' : 'Usa la mia posizione'}
          variant="primary"
          size="large"
          icon={<MapPin size={24} color={colors.white} />}
          disabled={busy}
          onPress={onLocate}
        />
        <Button
          label="Esplora gli esempi di Roma"
          size="large"
          disabled={busy}
          onPress={() => {
            exploreDemo();
            finish();
          }}
        />
        {message ? (
          <AppText variant="body" weight="bold" color={colors.green2} accessibilityLiveRegion="polite">
            {message}
          </AppText>
        ) : null}
        {needsSettings ? <Button label="Apri le impostazioni del telefono" onPress={openSettings} /> : null}
      </View>

      <AppText variant="small" color={colors.muted} align="center">
        InSalute non sostituisce il medico o il farmacista. In caso di emergenza chiama il 112.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.cream },
  content: { paddingHorizontal: 20, gap: 20, maxWidth: 560, width: '100%', alignSelf: 'center' },
  fontRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  fontBtn: { minWidth: 64 },
  hero: { alignItems: 'center', gap: 14 },
  points: { gap: 12 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pointIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: { flex: 1 },
  box: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 18,
    gap: 12,
  },
});
