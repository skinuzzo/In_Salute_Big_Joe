// Sezione «Tu»: fascia d'età, dimensione del testo, distanza e zona.
// Nella Milestone 4 qui arriveranno tutte le impostazioni per non vedenti e ipovedenti.
import { MapPin } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { useLocate } from '../../lib/useLocate';
import { AGE_GROUPS, RADIUS_OPTIONS, useSettings } from '../../state/SettingsContext';
import { colors, textLevels } from '../../theme/theme';

export default function TuScreen() {
  const { settings, update } = useSettings();
  const { busy, message, needsSettings, locateMe, exploreDemo, openSettings } = useLocate();
  const level = settings.textLevel;

  return (
    <Screen eyebrow="La tua esplorazione" title="La tua zona," highlight="il tuo ritmo.">
      {/* Dimensione del testo: prima di tutto, perché rende leggibile il resto */}
      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          Dimensione del testo
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Ingrandisci o riduci i caratteri in tutta l’app.
        </AppText>
        <View style={styles.fontRow}>
          <Button
            label="A−"
            accessibilityLabel="Rimpicciolisci il testo"
            disabled={level <= 0}
            onPress={() => update({ textLevel: level - 1 })}
            style={styles.fontBtn}
            size="large"
          />
          <AppText
            variant="subtitle"
            align="center"
            style={styles.fontLabel}
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Dimensione attuale: ${textLevels[level].label}`}
          >
            {textLevels[level].label}
          </AppText>
          <Button
            label="A+"
            variant="primary"
            accessibilityLabel="Ingrandisci il testo"
            disabled={level >= textLevels.length - 1}
            onPress={() => update({ textLevel: level + 1 })}
            style={styles.fontBtn}
            size="large"
          />
        </View>
      </Card>

      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          La tua fascia d’età
        </AppText>
        <View style={styles.grid} accessibilityRole="radiogroup">
          {AGE_GROUPS.map((age) => (
            <Button
              key={age}
              label={age}
              variant="choice"
              toggle
              selected={settings.ageGroup === age}
              onPress={() => update({ ageGroup: settings.ageGroup === age ? null : age })}
              style={styles.gridItem}
              size="large"
            />
          ))}
        </View>
        <AppText variant="body" color={colors.muted} accessibilityLiveRegion="polite">
          {settings.ageGroup
            ? `Hai scelto ${settings.ageGroup}: gli Eventi pubblici mostrano le iniziative adatte a te. Tocca di nuovo per togliere la scelta.`
            : 'Serve solo a mostrarti le iniziative pubbliche più adatte. Resta sul tuo telefono.'}
        </AppText>
      </Card>

      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          Quanto lontano cercare
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Mostra le attività vicine entro:
        </AppText>
        <View style={styles.grid} accessibilityRole="radiogroup">
          {RADIUS_OPTIONS.map((km) => (
            <Button
              key={km}
              label={`${km} km`}
              accessibilityLabel={`${km} chilometri`}
              variant="choice"
              toggle
              selected={settings.radiusKm === km}
              onPress={() => update({ radiusKm: km })}
              style={styles.radiusItem}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          La tua zona
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Usa la posizione del telefono oppure esplora gli esempi di Roma. La posizione resta sul telefono.
        </AppText>
        <Button
          label={busy ? 'Ricerca in corso…' : settings.place.mode === 'device' ? 'Aggiorna la mia posizione' : 'Usa la mia posizione'}
          icon={<MapPin size={22} color={settings.place.mode === 'device' ? colors.white : colors.green} />}
          variant="choice"
          toggle
          selected={settings.place.mode === 'device'}
          disabled={busy}
          onPress={() => void locateMe()}
        />
        <Button
          label="Esplora gli esempi di Roma"
          variant="choice"
          toggle
          selected={settings.place.mode === 'demo'}
          disabled={busy}
          onPress={exploreDemo}
        />
        <AppText variant="body" weight="bold" color={colors.green2} accessibilityLiveRegion="polite">
          {message ??
            (settings.place.mode === 'demo'
              ? 'Stai esplorando le attività di esempio di Roma.'
              : `Stai usando la tua posizione: ${settings.place.label}.`)}
        </AppText>
        {needsSettings ? <Button label="Apri le impostazioni del telefono" onPress={openSettings} /> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fontRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fontBtn: { width: 76 },
  fontLabel: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { flexGrow: 1, flexBasis: '45%' },
  radiusItem: { flexGrow: 1, flexBasis: '28%' },
});
