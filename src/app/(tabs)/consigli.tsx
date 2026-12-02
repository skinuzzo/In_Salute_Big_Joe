// Sezione «Consigli» (Milestone 3): piccole buone abitudini di ogni giorno, con un tono simpatico
// e qualche gratificazione (festa, serie di giorni, traguardi). Tutto resta sul telefono.
import { useFocusEffect } from 'expo-router';
import { Flame, Lock } from 'lucide-react-native';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Notice } from '../../components/Card';
import { HabitCard } from '../../components/HabitCard';
import { Screen } from '../../components/Screen';
import { CHEERS, HABITS, dayMessage } from '../../data/habits';
import { successFeedback } from '../../lib/haptics';
import { stopSpeaking } from '../../lib/speech';
import { useHabits } from '../../lib/useHabits';
import { useSettings } from '../../state/SettingsContext';
import { useToast } from '../../state/ToastContext';
import { colors, radius } from '../../theme/theme';

const ON_GREEN = '#d7e6dc'; // testo secondario su verde (contrasto > 9:1)
const DAY_INITIALS = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];
const DAY_NAMES = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export default function ConsigliScreen() {
  const { ready, doneToday, stats, badges, week, toggle } = useHabits();
  const { textScale } = useSettings();
  const toast = useToast();

  // Interrompe la voce quando si cambia sezione
  useFocusEffect(useCallback(() => stopSpeaking, []));

  const total = HABITS.length;
  const done = doneToday.size;
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const onToggle = (id: string) => {
    const wasDone = doneToday.has(id);
    const newBadges = toggle(id);
    if (wasDone) {
      toast.show('Va bene, l’abbiamo tolta da quelle di oggi.');
      return;
    }
    successFeedback();
    const badgeText = newBadges.length
      ? ` Nuovo traguardo: ${newBadges.map((b) => `«${b.title}»`).join(' e ')}!`
      : '';
    toast.show(`${pick(CHEERS)}${badgeText}`);
  };

  return (
    <Screen
      eyebrow="Un piccolo passo al giorno"
      title="Buone abitudini,"
      highlight="un sorriso alla volta."
      intro="Scegli quello che ti va, quando ti va. Ogni gesto conta!"
      readAloud={
        ready
          ? `Buone abitudini. Oggi hai fatto ${done} buone abitudini su ${total}. ${dayMessage(done, total)}`
          : false
      }
    >
      {/* Riepilogo di oggi */}
      <View
        style={styles.summary}
        accessible
        accessibilityLabel={`Oggi hai fatto ${done} buone abitudini su ${total}. ${dayMessage(done, total)} ${
          stats.streak > 0 ? `Serie attuale: ${stats.streak} giorni di fila.` : ''
        }`}
      >
        <AppText variant="eyebrow" color={ON_GREEN}>
          Oggi
        </AppText>
        <View style={styles.countRow}>
          <AppText variant="display" color={colors.white} style={{ fontSize: 44 * textScale, lineHeight: 50 * textScale }}>
            {done} di {total}
          </AppText>
          <AppText variant="body" weight="bold" color={ON_GREEN} style={styles.flexShrink}>
            buone abitudini
          </AppText>
        </View>
        <View style={styles.segments}>
          {HABITS.map((h, i) => (
            <View key={h.id} style={[styles.segment, i < done && styles.segmentOn]} />
          ))}
        </View>
        <AppText variant="body" weight="bold" color={colors.white}>
          {dayMessage(done, total)}
        </AppText>
        <View style={styles.streak}>
          <Flame size={26} color={colors.coral} fill={stats.streak > 0 ? colors.coral : 'transparent'} />
          <AppText variant="body" weight="bold" color={colors.white} style={styles.flexShrink}>
            {stats.streak > 0
              ? stats.streak === 1
                ? 'Serie iniziata: 1 giorno'
                : `${stats.streak} giorni di fila`
              : 'Inizia oggi una nuova serie'}
          </AppText>
        </View>
      </View>

      {/* La settimana */}
      <View style={styles.weekCard}>
        <AppText variant="subtitle">La tua settimana</AppText>
        <View style={styles.week}>
          {week.map(({ offset, count }) => {
            const d = new Date();
            d.setDate(d.getDate() + offset);
            const isToday = offset === 0;
            return (
              <View
                key={offset}
                style={styles.day}
                accessible
                accessibilityLabel={`${isToday ? 'Oggi, ' : ''}${DAY_NAMES[d.getDay()]}: ${count} ${
                  count === 1 ? 'buona abitudine' : 'buone abitudini'
                }`}
              >
                <AppText variant="label" weight="bold" color={isToday ? colors.coralText : colors.green2}>
                  {isToday ? 'Oggi' : DAY_INITIALS[d.getDay()]}
                </AppText>
                <View style={[styles.dayDot, count > 0 && styles.dayDotOn, isToday && styles.dayDotToday]}>
                  <AppText variant="small" weight="bold" color={count > 0 ? colors.white : colors.muted}>
                    {count}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
        <AppText variant="label" color={colors.muted}>
          I giorni precedenti sono un esempio per la dimostrazione.
        </AppText>
      </View>

      <AppText variant="title" accessibilityRole="header" style={styles.section}>
        Le buone abitudini di oggi
      </AppText>
      {ready
        ? HABITS.map((h) => (
            <HabitCard key={h.id} habit={h} done={doneToday.has(h.id)} onToggle={() => onToggle(h.id)} />
          ))
        : null}

      {/* Traguardi */}
      <View style={styles.sectionRow}>
        <AppText variant="title" accessibilityRole="header" style={styles.flexShrink}>
          I tuoi traguardi
        </AppText>
        <AppText variant="body" weight="bold" color={colors.coralText}>
          {unlockedCount} di {badges.length}
        </AppText>
      </View>
      <View style={styles.badges}>
        {badges.map(({ badge, unlocked }) => {
          const Icon = badge.icon;
          return (
            <View
              key={badge.id}
              style={[styles.badge, unlocked && styles.badgeOn]}
              accessible
              accessibilityLabel={`Traguardo ${badge.title}: ${unlocked ? 'ottenuto' : 'da ottenere'}. ${badge.how}.`}
            >
              <View style={[styles.badgeIcon, unlocked && styles.badgeIconOn]}>
                {unlocked ? (
                  <Icon size={30} color={colors.white} strokeWidth={2.2} />
                ) : (
                  <Lock size={24} color={colors.muted} strokeWidth={2.2} />
                )}
              </View>
              <AppText variant="body" weight="bold" align="center">
                {badge.title}
              </AppText>
              <AppText variant="label" color={colors.muted} align="center">
                {badge.how}
              </AppText>
              <AppText variant="label" weight="bold" color={unlocked ? colors.coralText : colors.muted} align="center">
                {unlocked ? 'Ottenuto!' : 'Da ottenere'}
              </AppText>
            </View>
          );
        })}
      </View>

      <Notice>
        Suggerimenti generali per il benessere di tutti i giorni, ispirati alle indicazioni pubbliche dell’OMS e del
        Ministero della Salute. Non sono indicazioni mediche: se il tuo medico ti ha dato indicazioni diverse (per
        esempio su quanto bere o come muoverti), segui le sue. Per qualsiasi dubbio parla con il tuo medico di famiglia o
        con il farmacista; in emergenza chiama il 112.
      </Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { backgroundColor: colors.green, borderRadius: radius.lg, padding: 20, gap: 10 },
  countRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 10 },
  flexShrink: { flexShrink: 1 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.22)' },
  segmentOn: { backgroundColor: colors.coral },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  weekCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 18,
    gap: 12,
  },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6, minWidth: 40 },
  dayDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotOn: { backgroundColor: colors.green2, borderColor: colors.green2 },
  dayDotToday: { borderColor: colors.coral, borderWidth: 3 },
  section: { marginTop: 8 },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginTop: 8 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge: {
    flexGrow: 1,
    flexBasis: '45%',
    alignItems: 'center',
    gap: 6,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  badgeOn: { backgroundColor: '#fdf1ec', borderColor: '#f3c6b6' },
  badgeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconOn: { backgroundColor: colors.coralText },
});
