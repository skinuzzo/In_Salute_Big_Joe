// Scheda «giornale del quartiere»: una attività alla volta, con dati chiari e due grandi scelte.
import { router } from 'expo-router';
import { CalendarDays, ExternalLink, MapPin, Star, Users, Volume2 } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { eventDay, type EventItem } from '../data/events';
import { distanceKm, formatDistance, type Coords } from '../lib/geo';
import { speak } from '../lib/speech';
import { useAttend } from '../lib/useAttend';
import { useRegistrations } from '../state/RegistrationsContext';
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

/** Riga compatta con icona: «Quando» e «Dove» in poco spazio */
function InfoRow({ icon, text, a11y }: { icon: ReactNode; text: string; a11y: string }) {
  return (
    <View style={styles.infoRow} accessible accessibilityLabel={a11y}>
      <View style={styles.infoIcon}>{icon}</View>
      <AppText variant="body" weight="bold" style={styles.flex}>
        {text}
      </AppText>
    </View>
  );
}

export function EventCard({ item, center }: Props) {
  const { choiceFor } = useRegistrations();
  const { attend, decline } = useAttend();
  const [expanded, setExpanded] = useState(false);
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
    <Card style={styles.card}>
      <View style={styles.rule} />
      <View style={styles.masthead}>
        <AppText variant="label" weight="bold" color={colors.green2} style={styles.mastLeft}>
          {item.kind === 'pubblici' ? 'SALUTE PUBBLICA' : 'GIORNALE DEL QUARTIERE'}
        </AppText>
        {item.featured ? (
          <View style={styles.featured}>
            <Star size={14} color={colors.white} fill={colors.white} />
            <AppText variant="label" weight="bold" color={colors.white} style={styles.spaced}>
              IN EVIDENZA
            </AppText>
          </View>
        ) : null}
        <View style={styles.exampleTag}>
          <AppText variant="label" weight="bold" color={colors.coralText}>
            ESEMPIO
          </AppText>
        </View>
      </View>

      <AppText variant="subtitle" accessibilityRole="header" style={styles.title}>
        {item.title}
      </AppText>

      <EventCover item={item} />

      <View style={styles.infoBox}>
        <InfoRow
          icon={<CalendarDays size={22} color={colors.green} />}
          text={`${eventDay(item)} · ${item.time}`}
          a11y={`Quando: ${eventDay(item)}, ${item.time}`}
        />
        <InfoRow
          icon={<MapPin size={22} color={colors.green} />}
          text={`${item.zone} · ${formatDistance(km)}`}
          a11y={`Dove: ${item.zone}, a ${formatDistance(km)}`}
        />
      </View>

      {/* Descrizione in breve; «Leggi tutto» la apre per intero */}
      <Pressable
        onPress={() => setExpanded((e) => !e)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityHint={expanded ? 'Mostra meno testo' : 'Mostra tutta la descrizione'}
        style={styles.desc}
      >
        <AppText variant="body" color={colors.muted} numberOfLines={expanded ? undefined : 2}>
          {item.description}
        </AppText>
        <AppText variant="small" weight="bold" color={colors.green2}>
          {expanded ? 'Mostra meno ▲' : 'Leggi tutto ▼'}
        </AppText>
      </Pressable>

      <View style={styles.tools}>
        <Button
          label="Ascolta"
          icon={<Volume2 size={22} color={colors.green} />}
          onPress={() => speak(eventSpeech(item, center, going))}
          accessibilityLabel="Ascolta l’annuncio"
          style={styles.flex}
        />
        {item.info ? (
          <Button
            label="Sito ufficiale"
            icon={<ExternalLink size={22} color={colors.green} />}
            onPress={() => void Linking.openURL(item.info!.url).catch(() => {})}
            accessibilityLabel="Scopri di più sul sito ufficiale"
            accessibilityHint={`Apre nel browser il sito: ${item.info.source}`}
            style={styles.flex}
          />
        ) : null}
      </View>
      {item.info ? (
        <AppText variant="label" color={colors.muted}>
          Fonte: {item.info.source} (informazioni sul tema, non su questo evento di esempio)
        </AppText>
      ) : null}

      {/* Quante persone partecipano: una riga, con numero grande */}
      <View style={styles.attend} accessible accessibilityLabel={attendanceA11y} accessibilityLiveRegion="polite">
        <View style={styles.attendIcon}>
          <Users size={18} color={colors.white} strokeWidth={2.2} />
        </View>
        <View style={styles.flex}>
          <AppText variant="body" weight="bold">
            <AppText variant="subtitle">{total}</AppText> {attendanceLabel}
          </AppText>
          <AppText variant="label" color={going ? colors.coralText : colors.muted} weight={going ? 'bold' : undefined}>
            {going ? 'Ci sei anche tu! · Numeri di esempio' : 'Numeri di esempio'}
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
          style={styles.flex}
        />
        <Button
          label="Non ci sono"
          variant="choice"
          toggle
          selected={choice === 'no'}
          onPress={onNo}
          style={styles.flex}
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
  card: { gap: 8, padding: 14 },
  flex: { flex: 1 },
  rule: { height: 4, backgroundColor: colors.green, borderRadius: 2 },
  masthead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  mastLeft: { flex: 1, letterSpacing: 0.5 },
  spaced: { letterSpacing: 0.5 },
  featured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.coralText,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  exampleTag: {
    borderWidth: 1.5,
    borderColor: colors.coralText,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  title: { marginTop: 2 },
  infoBox: { backgroundColor: colors.cream, borderRadius: radius.sm, paddingVertical: 8, paddingHorizontal: 10, gap: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoIcon: { width: 26, alignItems: 'center' },
  desc: { gap: 2, minHeight: 48 },
  tools: { flexDirection: 'row', gap: 10 },
  attend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.soft,
    borderRadius: radius.md,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderLeftWidth: 5,
    borderLeftColor: colors.coral,
  },
  attendIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choices: { flexDirection: 'row', gap: 10 },
});
