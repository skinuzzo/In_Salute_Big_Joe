// Contenitore di ogni sezione: titolo con parte evidenziata, contenuto scorrevole.
// Offre ai componenti interni (annunci, carte) il modo di riportare la pagina
// all'inizio dell'articolo quando si passa alla scheda successiva.
import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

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
  /** Intestazione ridotta (sezioni con le schede): lascia tutto lo schermo all'annuncio */
  compact?: boolean;
  children: ReactNode;
};

type ScreenScroll = {
  /** Porta in cima allo schermo un contenuto: y = sua posizione dentro il corpo della pagina */
  scrollToBodyY: (y: number, animated?: boolean) => void;
};

const ScreenScrollContext = createContext<ScreenScroll>({ scrollToBodyY: () => {} });
export const useScreenScroll = () => useContext(ScreenScrollContext);

export function Screen({ eyebrow, title, highlight, intro, readAloud, compact = false, children }: Props) {
  useAutoRead(readAloud === false ? null : (readAloud ?? `${title} ${highlight} ${intro ?? ''}`));
  const scrollRef = useRef<ScrollViewInstance>(null);
  const bodyY = useRef(0);

  const scrollToBodyY = useCallback((y: number, animated = false) => {
    scrollRef.current?.scrollTo({ y: Math.max(0, bodyY.current + y - space.sm), animated });
  }, []);
  const ctx = useMemo(() => ({ scrollToBodyY }), [scrollToBodyY]);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={[styles.content, compact && styles.contentCompact]}
      keyboardShouldPersistTaps="handled"
    >
      {compact ? null : <AppText variant="eyebrow">{eyebrow}</AppText>}
      <AppText variant={compact ? 'title' : 'display'} accessibilityRole="header" style={styles.title}>
        {title}{' '}
        <AppText variant={compact ? 'title' : 'display'} color={colors.coralText}>
          {highlight}
        </AppText>
      </AppText>
      {intro && !compact ? (
        <AppText variant="body" color={colors.muted} style={styles.intro}>
          {intro}
        </AppText>
      ) : null}
      <View style={styles.body} onLayout={(e) => (bodyY.current = e.nativeEvent.layout.y)}>
        <ScreenScrollContext.Provider value={ctx}>{children}</ScreenScrollContext.Provider>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 18, paddingBottom: 32 },
  contentCompact: { paddingTop: 10 },
  title: { marginTop: space.xs, marginBottom: space.md },
  intro: { marginBottom: space.md },
  body: { gap: space.md },
});
