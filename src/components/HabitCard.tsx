// Una buona abitudine come «carta» grande: icona, titolo, consiglio sempre visibile,
// «L'ho fatto!» con una piccola festa, poi «Ascolta» e «Annulla».
import { Check, Undo2, Volume2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import type { Habit } from '../data/habits';
import { speak } from '../lib/speech';
import { useReduceMotion } from '../lib/useReduceMotion';
import { colors } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

const NATIVE = Platform.OS !== 'web';
const DOTS = 16;
const DOT_COLORS = [colors.coral, colors.green2, '#f2c14e', '#7fb3a3'];
const ICON = 104;

/** Coriandoli che esplodono intorno all'icona (solo grafica, ignorata dai lettori di schermo) */
function Burst() {
  const [p] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(p, { toValue: 1, duration: 850, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [p]);
  return (
    <View pointerEvents="none" style={styles.burst} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: DOTS }, (_, i) => {
        const angle = (i / DOTS) * 2 * Math.PI;
        const dist = 78 + (i % 3) * 18;
        return (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: DOT_COLORS[i % DOT_COLORS.length],
                opacity: p.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
                transform: [
                  { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * dist] }) },
                  { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * dist] }) },
                  { scale: p.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.3, 0.7] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

type Props = { habit: Habit; done: boolean; onToggle: () => void };

export function HabitCard({ habit, done, onToggle }: Props) {
  const reduceMotion = useReduceMotion();
  const [burst, setBurst] = useState(0);
  const [pop] = useState(() => new Animated.Value(1));
  const Icon = habit.icon;

  const press = () => {
    if (!done && !reduceMotion) {
      setBurst((n) => n + 1);
      pop.setValue(0.7);
      Animated.spring(pop, { toValue: 1, friction: 3, tension: 160, useNativeDriver: NATIVE }).start();
    }
    onToggle();
  };

  return (
    <Card style={[styles.card, done && styles.cardDone]}>
      <View style={styles.iconArea}>
        {burst > 0 ? <Burst key={burst} /> : null}
        <Animated.View style={[styles.icon, done && styles.iconDone, { transform: [{ scale: pop }] }]}>
          <Icon size={52} color={done ? colors.white : colors.green} strokeWidth={2} />
        </Animated.View>
        {done ? (
          <View style={styles.check}>
            <Check size={20} color={colors.white} strokeWidth={3.4} />
          </View>
        ) : null}
      </View>

      <AppText variant="title" accessibilityRole="header" align="center">
        {habit.title}
      </AppText>
      {done ? (
        <AppText variant="body" weight="bold" color={colors.green2} align="center" accessibilityLiveRegion="polite">
          Fatto oggi!
        </AppText>
      ) : null}

      <AppText variant="body" align="center" style={styles.tip}>
        {habit.tip}
      </AppText>

      {done ? null : (
        <Button
          label="L’ho fatto!"
          variant="primary"
          size="large"
          onPress={press}
          accessibilityLabel={`L’ho fatto: ${habit.title}`}
        />
      )}
      <View style={styles.actions}>
        <Button
          label="Ascolta"
          icon={<Volume2 size={22} color={colors.green} />}
          onPress={() => speak(`${habit.title}. ${habit.tip}`)}
          accessibilityLabel={`Ascolta il consiglio: ${habit.title}`}
          style={styles.action}
        />
        {done ? (
          <Button
            label="Annulla"
            icon={<Undo2 size={22} color={colors.green} />}
            onPress={press}
            accessibilityLabel={`Annulla: ${habit.title}`}
            accessibilityHint="Toglie l’abitudine da quelle fatte oggi"
            style={styles.action}
          />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'stretch', paddingVertical: 24, minHeight: 440 },
  cardDone: { backgroundColor: '#f1f7ef', borderColor: '#bcd6c0' },
  iconArea: { alignSelf: 'center', width: ICON, height: ICON, alignItems: 'center', justifyContent: 'center' },
  icon: {
    width: ICON,
    height: ICON,
    borderRadius: ICON / 2,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDone: { backgroundColor: colors.green },
  check: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.coralText,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burst: { position: 'absolute', left: ICON / 2 - 6, top: ICON / 2 - 6, width: 12, height: 12 },
  dot: { position: 'absolute', width: 12, height: 12, borderRadius: 6 },
  tip: { flexGrow: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexGrow: 1, flexBasis: 130 },
});
