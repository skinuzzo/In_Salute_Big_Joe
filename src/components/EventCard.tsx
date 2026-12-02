// Scheda «giornale del quartiere»: una attività alla volta, con dati chiari e due grandi scelte.
import { router } from 'expo-router';
import { ExternalLink, Star, Users, Volume2 } from 'lucide-react-native';
import { Linking, StyleSheet, View } from 'react-native';

import { eventDay, type EventItem } from '../data/events';
import { distanceKm, formatDistance, type Coords } from '../lib/geo';
import { speak } from '../lib/speech';
import { useAttend } from '../lib/useAttend';
import { useRegistrations } from '../state/RegistrationsContext';
import { useSettings } from '../state/SettingsContext';
import { colors, radius } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { EventCover } from './EventCover';

type Props = { item: EventItem; center: Coords };

/** «9:00 – 13:00» → «dalle 9:00 alle 13:00», «10:30» → «alle 10:30» */
function spokenTime(time: string) {
  if (!/^\d/.test(time)) return time;
  const [from, to] = time.split('–').map((t) => t.trim());
  return to ? `dalle ${from} alle ${to}` : `alle ${from}`;
}

/** Testo dell'annuncio da leggere ad alta voce */
export function eventSpeech(item: EventItem, center: Coords, going: boolean): string {
  const people = item.baseAttendance + (going ? 1 : 0);
  return [
    item.featured ? 'In evidenza.' : '',
    `${item.title}.`,
    `${eventDay(item)}, ${spokenTime(item.time)}.`,
    `${item.zone}, a ${formatDistance(distanceKm(center, item))}.`,
    item.description,
    `${people} persone hanno detto «Ci sono»${going ? ', compresa la tua scelta' : ''}.`,
    'È un’attività di esempio.',
    item.info ? `Puoi saperne di più sul tema sul sito ufficiale: ${item.info.source}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaCell} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="label" weight="bold" color={colors.green2} style={styles.metaLabel}>
        {label.toUpperCase()}
      </AppText>
      <AppText variant="body">{value}</AppText>
    </View>
  );
}

export function EventCard({ item, center }: Props) {
  const { choiceFor } = useRegistrations();
  const { attend, decline } = useAttend();
  const { textScale } = useSettings();
  const choice = choiceFor(item.id);
  const going = choice === 'yes';
  // Le persone simulate, più l'utente se ha scelto «Ci sono»
  const total = item.baseAttendance + (going ? 1 : 0);
  const km = distanceKm(center, item);

  const attendanceLabel = `${total === 1 ? 'persona ha' : 'persone hanno'} detto «Ci sono»`;
  const attendanceA11y = `${total} ${attendanceLabel}${going ? ', compresa la tua scelta' : ''}. Numeri di esempio.`;

  const onYes = () => {
    if (going) {
      router.navigate('/iscrizioni');
      return;
    }
    void attend(item);
  };

  const onNo = () => decline(item, going);

  return (
    <Card>
      <View style={styles.rule} />
      <View style={styles.masthead}>
        <AppText variant="label" weight="bold" color={colors.green2} style={styles.mastLeft}>
          {item.kind === 'pubblici' ? 'SALUTE PUBBLICA · INIZIATIVE GRATUITE' : 'VICINI · GIORNALE DEL QUARTIERE'}
        </AppText>
        <View style={styles.exampleTag}>
          <AppText variant="label" weight="bold" color={colors.coralText}>
            ESEMPIO
          </AppText>
        </View>
      </View>

      {item.featured ? (
        <View style={styles.featured}>
          <Star size={18} color={colors.white} fill={colors.white} />
          <AppText variant="label" weight="bold" color={colors.white} style={styles.metaLabel}>
            IN EVIDENZA
          </AppText>
        </View>
      ) : null}

      <AppText variant="title" accessibilityRole="header">
        {item.title}
      </AppText>

      <EventCover item={item} />

      <View style={styles.metaGrid}>
        <Meta label="Quando" value={eventDay(item)} />
        <Meta label="Orario" value={item.time} />
        <Meta label="Dove" value={item.zone} />
        <Meta label="Distanza" value={formatDistance(km)} />
      </View>

      <AppText variant="body" color={colors.muted}>
        {item.description}
      </AppText>

      <Button
        label="Ascolta l’annuncio"
        icon={<Volume2 size={22} color={colors.green} />}
        onPress={() => speak(eventSpeech(item, center, going))}
      />

      {/* Pagina ufficiale sul tema: l'evento è di esempio, il sito è vero */}
      {item.info ? (
        <View style={styles.info}>
          <Button
            label="Scopri di più sul sito ufficiale"
            icon={<ExternalLink size={22} color={colors.green} />}
            onPress={() => void Linking.openURL(item.info!.url).catch(() => {})}
            accessibilityHint={`Apre nel browser il sito: ${item.info.source}`}
          />
          <AppText variant="small" color={colors.muted}>
            Fonte: {item.info.source}. Informazioni sul tema, non su questo evento di esempio.
          </AppText>
        </View>
      ) : null}

      {/* Quante persone partecipano: ben visibile, con numero grande */}
      <View style={styles.attend} accessible accessibilityLabel={attendanceA11y} accessibilityLiveRegion="polite">
        <View style={styles.attendIcon}>
          <Users size={30} color={colors.white} strokeWidth={2.2} />
        </View>
        <View style={styles.attendText}>
          <View style={styles.attendRow}>
            <AppText
              variant="display"
              style={{ fontSize: 40 * textScale, lineHeight: 46 * textScale }}
            >
              {total}
            </AppText>
            <AppText variant="body" weight="bold" style={styles.attendLabel}>
              {attendanceLabel}
            </AppText>
          </View>
          {going ? (
            <AppText variant="body" weight="bold" color={colors.coralText}>
              Ci sei anche tu!
            </AppText>
          ) : null}
          <AppText variant="label" color={colors.muted}>
            Numeri di esempio
          </AppText>
        </View>
      </View>

      <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel="Parteciperai?">
        <Button
          label="Ci sono"
          variant="choice"
          toggle
          selected={going}
          onPress={onYes}
          accessibilityHint={going ? 'Apre le tue iscrizioni' : 'Aggiunge l’attività alle tue iscrizioni'}
          style={styles.choice}
          size="large"
        />
        <Button
          label="Non ci sono"
          variant="choice"
          toggle
          selected={choice === 'no'}
          onPress={onNo}
          style={styles.choice}
          size="large"
        />
      </View>

      {choice ? (
        <AppText variant="small" weight="bold" color={colors.green2} accessibilityLiveRegion="polite">
          {going
            ? 'È nelle tue Iscrizioni. Tocca «Ci sono» per vedere il punto di ritrovo.'
            : 'Hai scelto «Non ci sono». Puoi cambiare idea quando vuoi.'}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  rule: { height: 4, backgroundColor: colors.green, borderRadius: 2 },
  masthead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  mastLeft: { flex: 1, letterSpacing: 0.5 },
  exampleTag: {
    borderWidth: 1.5,
    borderColor: colors.coralText,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  featured: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: colors.coralText,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  info: { gap: 6 },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaCell: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.cream,
    borderRadius: radius.sm,
    padding: 10,
  },
  metaLabel: { letterSpacing: 0.5 },
  attend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.soft,
    borderRadius: radius.md,
    padding: 14,
    borderLeftWidth: 5,
    borderLeftColor: colors.coral,
  },
  attendIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attendText: { flex: 1 },
  attendRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 8 },
  attendLabel: { flexShrink: 1 },
  choices: { flexDirection: 'row', gap: 10 },
  choice: { flex: 1 },
});
