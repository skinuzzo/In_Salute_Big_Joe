// Contenitore di ogni sezione: titolo con parte evidenziata, contenuto scorrevole.
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useAutoRead } from '../lib/useAutoRead';
import { colors, space } from '../theme/theme';
import { AppText } from './AppText';

type Props = {
  eyebrow: string;
  title: string;
  highlight: string;
  intro?: string;
  /** Testo per la lettura automatica; false se lo legge un componente interno */
  readAloud?: string | false;
  children: ReactNode;
};

export function Screen({ eyebrow, title, highlight, intro, readAloud, children }: Props) {
  useAutoRead(readAloud === false ? null : (readAloud ?? `${title} ${highlight} ${intro ?? ''}`));
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <AppText variant="eyebrow">{eyebrow}</AppText>
      <AppText variant="display" accessibilityRole="header" style={styles.title}>
        {title} <AppText variant="display" color={colors.coralText}>{highlight}</AppText>
      </AppText>
      {intro ? (
        <AppText variant="body" color={colors.muted} style={styles.intro}>
          {intro}
        </AppText>
      ) : null}
      <View style={styles.body}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 18, paddingBottom: 32 },
  title: { marginTop: space.xs, marginBottom: space.md },
  intro: { marginBottom: space.md },
  body: { gap: space.md },
});
