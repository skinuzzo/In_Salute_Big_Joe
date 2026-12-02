// «Proposta per te»: in cima alla sezione «Vicini» l'app propone da sola un'attività
// ricreativa vicina dei prossimi giorni. Un invito gentile con due sole scelte: «Ci sono» o «Proponimi altro».
import { router } from 'expo-router';
import { RefreshCw, Sparkles } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { eventDay, type EventItem } from '../data/events';
import { formatDistance, distanceKm } from '../lib/geo';
import { inviteFor, proposalCandidates } from '../lib/proposals';
import { useAttend } from '../lib/useAttend';
import { useRegistrations } from '../state/RegistrationsContext';
import { useSettings } from '../state/SettingsContext';
import { colors, highContrast, radius } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';

export function ProposalCard() {
  const { settings } = useSettings();
  const { choiceFor } = useRegistrations();
  const { attend } = useAttend();
  const [index, setIndex] = useState(0);
  const [joined, setJoined] = useState<EventItem | null>(null);
  const { center } = settings.place;

  const candidates = useMemo(
    () =>
      proposalCandidates({
        center,
        age: settings.ageGroup,
        radiusKm: settings.radiusKm,
        isChosen: (id) => choiceFor(id) !== null,
      }),
    [center, settings.ageGroup, settings.radiusKm, choiceFor],
  );

  const frame = [styles.box, settings.highContrast && { borderColor: highContrast.border }];

  // Appena detto «Ci sono»: conferma, poi la persona decide se vedere altro
  if (joined) {
    return (
      <View style={frame} accessibilityLiveRegion="polite">
        <Head />
        <AppText variant="subtitle">Bene! Ci vediamo a «{joined.title}».</AppText>
        <AppText variant="body" color={colors.muted}>
          La trovi nelle tue Iscrizioni, con il punto di ritrovo sulla mappa.
        </AppText>
        <Button label="Vedi le tue Iscrizioni" variant="primary" onPress={() => router.navigate('/iscrizioni')} />
        {candidates.length ? (
          <Button
            label="Proponimi un’altra attività"
            icon={<RefreshCw size={22} color={colors.green} />}
            onPress={() => {
              setJoined(null);
              setIndex(0);
            }}
          />
        ) : null}
      </View>
    );
  }

  if (!candidates.length) return null;
  const item = candidates[index % candidates.length];
  const km = distanceKm(center, item);
  const when = `${eventDay(item)}, ${item.time}`;
  const where = `${item.zone}, a ${formatDistance(km)}`;

  return (
    <View style={frame}>
      <Head />
      <AppText variant="title" accessibilityRole="header">
        {item.title}
      </AppText>
      <View accessible accessibilityLabel={`${when}. ${where}.`}>
        <AppText variant="body" weight="bold">
          {when}
        </AppText>
        <AppText variant="body">{where}</AppText>
      </View>
      <AppText variant="body" color={colors.muted}>
        {inviteFor(item)}
      </AppText>
      <View style={styles.actions}>
        <Button
          label="Ci sono"
          variant="primary"
          size="large"
          style={styles.flex}
          accessibilityHint="Aggiunge l’attività alle tue iscrizioni"
          onPress={() => {
            setJoined(item);
            void attend(item);
          }}
        />
        {candidates.length > 1 ? (
          <Button
            label="Proponimi altro"
            icon={<RefreshCw size={22} color={colors.green} />}
            size="large"
            style={styles.flex}
            accessibilityHint="Mostra un’altra attività vicina"
            onPress={() => setIndex((i) => i + 1)}
          />
        ) : null}
      </View>
      <AppText variant="label" color={colors.muted}>
        Attività di esempio. «Ci sono» non è una prenotazione.
      </AppText>
    </View>
  );
}

function Head() {
  return (
    <View style={styles.head}>
      <View style={styles.icon}>
        <Sparkles size={22} color={colors.white} />
      </View>
      <AppText variant="label" weight="bold" color={colors.coralText} style={styles.eyebrow}>
        PROPOSTA PER TE
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.coral,
    padding: 16,
    gap: 10,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.coralText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { letterSpacing: 0.8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  flex: { flexGrow: 1, flexBasis: 140 },
});
