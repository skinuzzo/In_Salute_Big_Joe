// Le buone abitudini di oggi come mazzo di carte: una carta grande alla volta, con il
// consiglio sempre visibile. Dopo «L'ho fatto!» c'è una piccola festa e il mazzo passa da solo
// alla prossima abitudine ancora da fare. I pallini sotto mostrano cosa è già fatto.
import { Check, RotateCcw, Trophy } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { HABITS } from '../data/habits';
import { useAutoRead } from '../lib/useAutoRead';
import { useReduceMotion } from '../lib/useReduceMotion';
import { colors } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { HabitCard } from './HabitCard';
import { useScreenScroll } from './Screen';

const NATIVE = Platform.OS !== 'web';
const ADVANCE_MS = 1500;
const total = HABITS.length;

type Props = { doneToday: Set<string>; onToggle: (id: string) => void };

/** Prossima abitudine non ancora fatta dopo «from» (in giro), oppure -1 */
function nextUndone(from: number, done: Set<string>) {
  for (let step = 1; step <= total; step++) {
    const i = (from + step) % total;
    if (!done.has(HABITS[i].id)) return i;
  }
  return -1;
}

/** Entrata morbida della carta (niente movimento con «Riduci le animazioni») */
function SlideIn({ dir, children }: { dir: number; children: React.ReactNode }) {
  const reduceMotion = useReduceMotion();
  const [p] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  useEffect(() => {
    if (reduceMotion) return;
    Animated.timing(p, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [p, reduceMotion]);
  return (
    <Animated.View
      style={{
        opacity: p,
        transform: [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [dir * 40, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

export function HabitDeck({ doneToday, onToggle }: Props) {
  const [index, setIndex] = useState(() => Math.max(0, nextUndone(total - 1, doneToday)));
  const [dir, setDir] = useState(1);
  const [reviewing, setReviewing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deckY = useRef(0);
  const { scrollToBodyY } = useScreenScroll();
  const done = doneToday.size;
  const allDone = done === total && !reviewing;
  const habit = HABITS[index];

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => clearTimer, []);

  const go = (i: number, d: number) => {
    clearTimer();
    setDir(d);
    setIndex((i + total) % total);
    // La nuova carta si vede dall'inizio
    scrollToBodyY(deckY.current, true);
  };

  const toggle = () => {
    const wasDone = doneToday.has(habit.id);
    onToggle(habit.id);
    if (wasDone) return;
    // Dopo la festa, passa da solo alla prossima abitudine ancora da fare
    const after = new Set(doneToday).add(habit.id);
    const next = nextUndone(index, after);
    clearTimer();
    if (next >= 0) timer.current = setTimeout(() => go(next, 1), ADVANCE_MS);
    else setReviewing(false);
  };

  useAutoRead(
    allDone
      ? 'Buone abitudini. Hai fatto tutte le buone abitudini di oggi. Bravissimo, bravissima!'
      : `Buone abitudini. Carta ${index + 1} di ${total}: ${habit.title}. ${habit.tip}`,
  );

  if (allDone) {
    return (
      <Card style={styles.complete}>
        <View style={styles.trophy}>
          <Trophy size={52} color={colors.white} strokeWidth={2} />
        </View>
        <AppText variant="title" align="center" accessibilityRole="header">
          Tutte fatte, complimenti!
        </AppText>
        <AppText variant="body" align="center" color={colors.muted}>
          Hai fatto tutte le {total} buone abitudini di oggi. Domani il mazzo ricomincia.
        </AppText>
        <Button
          label="Rivedi le carte"
          icon={<RotateCcw size={22} color={colors.green} />}
          onPress={() => {
            setReviewing(true);
            go(0, 1);
          }}
        />
      </Card>
    );
  }

  return (
    <View style={styles.deck} onLayout={(e) => (deckY.current = e.nativeEvent.layout.y)}>
      <AppText variant="body" weight="bold" color={colors.green2} align="center">
        Carta {index + 1} di {total}
      </AppText>

      <SlideIn key={habit.id} dir={dir}>
        <HabitCard habit={habit} done={doneToday.has(habit.id)} onToggle={toggle} />
      </SlideIn>

      {/* Pallini: verde con spunta = fatta, bordo arancio = la carta che stai guardando */}
      <View
        style={styles.dots}
        accessible
        accessibilityLabel={`Fatte oggi ${done} buone abitudini su ${total}. Stai guardando la carta ${index + 1}.`}
      >
        {HABITS.map((h, i) => {
          const isDone = doneToday.has(h.id);
          return (
            <View key={h.id} style={[styles.dot, isDone && styles.dotDone, i === index && styles.dotCurrent]}>
              {isDone ? <Check size={16} color={colors.white} strokeWidth={3.4} /> : null}
            </View>
          );
        })}
      </View>

      <View style={styles.nav}>
        <Button
          label="← Precedente"
          accessibilityLabel="Carta precedente"
          onPress={() => go(index - 1, -1)}
          accessibilityHint="Mostra la buona abitudine precedente"
          style={styles.navBtn}
        />
        <Button
          label="Successiva →"
          accessibilityLabel="Carta successiva"
          onPress={() => go(index + 1, 1)}
          accessibilityHint="Mostra la buona abitudine successiva"
          style={styles.navBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  deck: { gap: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 10, flexWrap: 'wrap' },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#9aab9f',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.green2, borderColor: colors.green2 },
  dotCurrent: { borderColor: colors.coralText, borderWidth: 4, transform: [{ scale: 1.15 }] },
  nav: { flexDirection: 'row', gap: 10 },
  navBtn: { flex: 1 },
  complete: { alignItems: 'stretch', paddingVertical: 28, gap: 14 },
  trophy: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.coralText,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
