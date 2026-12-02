// Scheda «giornale»: un annuncio alla volta, pensato per stare tutto in uno schermo di telefono
// senza scorrere. Miniatura accanto al titolo, data e luogo in breve, descrizione apribile,
// e le due grandi scelte «Ci sono» / «Non ci sono».
import { router } from 'expo-router';
import { CalendarDays, Clock, ExternalLink, MapPin, Sparkles, Star, Users, Volume2 } from 'lucide-react-native';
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

type Props = {
  item: EventItem;
  center: Coords;
  /** «3 di 12»: posizione nell'elenco, mostrata nella testata */
  counter?: string;
  /** Annuncio scelto dall'app come «Proposta per te» */
  proposal?: boolean;
};

const THUMB = 92;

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

/** Riga breve con icona */
function Info({
  icon,
  text,
  a11y,
  small,
  style,
}: {
  icon: ReactNode;
  text: string;
  a11y: string;
  small?: boolean;
  style?: object;
}) {
  return (
    <View style={[styles.info, style]} accessible accessibilityLabel={a11y}>
      {icon}
      <AppText variant={small ? 'small' : 'body'} weight="bold" style={styles.shrink} numberOfLines={1}>
        {text}
      </AppText>
    </View>
  );
}

function Pill({ icon, text, a11y }: { icon: ReactNode; text: string; a11y?: string }) {
  return (
    <View style={styles.pill} accessible accessibilityLabel={a11y ?? text}>
      {icon}
      <AppText variant="label" weight="bold" color={colors.white} style={styles.spaced} numberOfLines={1}>
        {text}
      </AppText>
    </View>
  );
}

export function EventCard({ item, center, counter, proposal }: Props) {
  const { choiceFor } = useRegistrations();
  const { attend, decline } = useAttend();
  const [expanded, setExpanded] = useState(false);
  const choice = choiceFor(item.id);
  const going = choice === 'yes';
  // Le persone simulate, più l'utente se ha scelto «Ci sono»
  const total = item.baseAttendance + (going ? 1 : 0);
  const km = distanceKm(center, item);

  const attendanceA11y = `${total} ${total === 1 ? 'persona ha' : 'persone hanno'} detto «Ci sono»${
    going ? ', compresa la tua scelta' : ''
  }. Numeri di esempio.`;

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
      {/* Testata: sezione, posizione nell'elenco, «esempio» */}
      <View style={styles.masthead}>
        <AppText variant="label" weight="bold" color={colors.green2} style={styles.mastLeft} numberOfLines={1}>
          {item.kind === 'pubblici' ? 'SALUTE PUBBLICA' : 'DAL QUARTIERE'}
          {counter ? ` · ${counter}` : ''}
        </AppText>
        <View style={styles.exampleTag}>
          <AppText variant="label" weight="bold" color={colors.coralText}>
            ESEMPIO
          </AppText>
        </View>
      </View>

      {/* Miniatura accanto al titolo */}
      <View style={styles.headRow}>
        <EventCover item={item} size={THUMB} />
        <View style={styles.headText}>
          {proposal ? (
            <Pill icon={<Sparkles size={14} color={colors.white} />} text="PER TE" a11y="Proposta per te" />
          ) : item.featured ? (
            <Pill icon={<Star size={14} color={colors.white} fill={colors.white} />} text="IN EVIDENZA" />
          ) : null}
          <AppText variant="subtitle" accessibilityRole="header" numberOfLines={3}>
            {item.title}
          </AppText>
        </View>
        <Pressable
          onPress={() => speak(eventSpeech(item, center, going))}
          accessibilityRole="button"
          accessibilityLabel="Ascolta l’annuncio"
          hitSlop={6}
          style={({ pressed }) => [styles.listen, pressed && { opacity: 0.75 }]}
        >
          <Volume2 size={24} color={colors.green} />
        </Pressable>
      </View>

      <View style={styles.infoBox}>
        <Info
          icon={<CalendarDays size={20} color={colors.green} />}
          text={eventDay(item)}
          a11y={`Quando: ${eventDay(item)}, ${item.time}`}
        />
        <Info icon={<Clock size={16} color={colors.green} />} text={item.time} a11y={`Orario: ${item.time}`} small />
        <View style={styles.infoRow}>
          <View style={[styles.info, styles.shrink]} accessible accessibilityLabel={`Dove: ${item.zone}, a ${formatDistance(km)}`}>
            <MapPin size={16} color={colors.green} />
            <AppText variant="small" weight="bold" style={styles.shrink} numberOfLines={1}>
              {item.zone}
            </AppText>
            <AppText variant="small" weight="bold" color={colors.green2} numberOfLines={1} style={styles.noShrink}>
              · {formatDistance(km)}
            </AppText>
          </View>
        </View>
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
        {expanded && item.info ? (
          <AppText variant="small" color={colors.muted} style={styles.source}>
            «Sito ufficiale» apre una pagina di: {item.info.source}. Sono informazioni sul tema, non su questo
            evento di esempio.
          </AppText>
        ) : null}
      </Pressable>

      {/* «Leggi tutto» e «Sito ufficiale» sulla stessa riga */}
      <View style={styles.links}>
        <Pressable
          onPress={() => setExpanded((e) => !e)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityLabel={expanded ? 'Mostra meno' : 'Leggi tutta la descrizione'}
          style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}
        >
          <AppText variant="small" weight="bold" color={colors.green2}>
            {expanded ? 'Mostra meno ▲' : 'Leggi tutto ▼'}
          </AppText>
        </Pressable>
        {item.info ? (
          <Pressable
            onPress={() => void Linking.openURL(item.info!.url).catch(() => {})}
            accessibilityRole="link"
            accessibilityLabel="Scopri di più sul sito ufficiale"
            accessibilityHint={`Apre nel browser il sito: ${item.info.source}. Informazioni sul tema, non su questo evento di esempio.`}
            style={({ pressed }) => [styles.link, styles.linkOfficial, pressed && { opacity: 0.7 }]}
          >
            <ExternalLink size={18} color={colors.green} />
            <AppText variant="small" weight="bold">
              Sito ufficiale
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {/* Partecipanti in una riga, poi le due scelte */}
      <View style={styles.attend} accessible accessibilityLabel={attendanceA11y} accessibilityLiveRegion="polite">
        <Users size={20} color={colors.coralText} strokeWidth={2.4} />
        <AppText variant="small" weight="bold" style={styles.shrink}>
          {total} hanno detto «Ci sono»{going ? ', anche tu!' : ''}
          <AppText variant="label" color={colors.muted}> · esempio</AppText>
        </AppText>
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
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 7, padding: 12, borderTopWidth: 4, borderTopColor: colors.green },
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  noShrink: { flexShrink: 0 },
  masthead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mastLeft: { flex: 1, letterSpacing: 0.5 },
  spaced: { letterSpacing: 0.5 },
  exampleTag: {
    borderWidth: 1.5,
    borderColor: colors.coralText,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headText: { flex: 1, gap: 4, alignItems: 'flex-start' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.coralText,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  infoBox: { backgroundColor: colors.cream, borderRadius: radius.sm, paddingVertical: 6, paddingHorizontal: 10, gap: 2 },
  infoRow: { flexDirection: 'row', gap: 10 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  desc: { gap: 0 },
  source: { marginTop: 4 },
  listen: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  links: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  link: { minHeight: 48, justifyContent: 'center' },
  linkOfficial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  attend: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  choices: { flexDirection: 'row', gap: 10 },
});
