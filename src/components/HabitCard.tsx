// Una buona abitudine: icona, consiglio, «L'ho fatto!» con una piccola festa, ascolto e annulla.
import { Check, Undo2, Volume2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import type { Habit } from '../data/habits';
import { speak } from '../lib/speech';
import { useReduceMotion } from '../lib/useReduceMotion';
import { colors, radius } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

const NATIVE = Platform.OS !== 'web';
const DOTS = 14;
const DOT_COLORS = [colors.coral, colors.green2, '#f2c14e', '#7fb3a3'];

/** Coriandoli che esplodono intorno all'icona (solo grafica, ignorata dai lettori di schermo) */
function Burst() {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(p, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [p]);
  return (
    <View pointerEvents="none" style={styles.burst} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: DOTS }, (_, i) => {
        const angle = (i / DOTS) * 2 * Math.PI;
        const dist = 52 + (i % 3) * 16;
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
  const pop = useRef(new Animated.Value(1)).current;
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
    <Card style={done ? styles.cardDone : undefined}>
      <View style={styles.head}>
        <View style={styles.iconArea}>
          {burst > 0 ? <Burst key={burst} /> : null}
          <Animated.View style={[styles.icon, done && styles.iconDone, { transform: [{ scale: pop }] }]}>
            <Icon size={32} color={done ? colors.white : colors.green} strokeWidth={2.1} />
          </Animated.View>
          {done ? (
            <View style={styles.check}>
              <Check size={16} color={colors.white} strokeWidth={3.4} />
            </View>
          ) : null}
        </View>
        <View style={styles.headText}>
          <AppText variant="subtitle" accessibilityRole="header">
            {habit.title}
          </AppText>
          {done ? (
            <AppText variant="small" weight="bold" color={colors.green2}>
              Fatto oggi!
            </AppText>
          ) : null}
        </View>
      </View>

      <AppText variant="body" color={colors.muted}>
        {habit.tip}
      </AppText>

      <View style={styles.actions}>
        {done ? (
          <Button
            label="Annulla"
            icon={<Undo2 size={22} color={colors.green} />}
            onPress={press}
            accessibilityLabel={`Annulla: ${habit.title}`}
            accessibilityHint="Toglie l’abitudine da quelle fatte oggi"
            style={styles.action}
          />
        ) : (
          <Button
            label="L’ho fatto!"
            variant="primary"
            size="large"
            onPress={press}
            accessibilityLabel={`L’ho fatto: ${habit.title}`}
            style={styles.action}
          />
        )}
        <Button
          label="Ascolta"
          icon={<Volume2 size={22} color={colors.green} />}
          onPress={() => speak(`${habit.title}. ${habit.tip}`)}
          accessibilityLabel={`Ascolta il consiglio: ${habit.title}`}
          style={[styles.action, done ? null : styles.listenLarge]}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  cardDone: { backgroundColor: '#f1f7ef', borderColor: '#bcd6c0' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headText: { flex: 1, gap: 2 },
  iconArea: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDone: { backgroundColor: colors.green },
  check: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.coralText,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burst: { position: 'absolute', left: 26, top: 26, width: 12, height: 12 },
  dot: { position: 'absolute', width: 12, height: 12, borderRadius: 6 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexGrow: 1, flexBasis: 130 },
  listenLarge: { minHeight: 68 },
});
