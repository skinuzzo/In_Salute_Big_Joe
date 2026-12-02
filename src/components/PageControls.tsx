// «← Precedente · Pagina 1 di 4 · Successiva →»: una scheda alla volta, senza scorrimenti difficili.
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';

/** showCount: false se la posizione («3 di 12») è già scritta nella scheda */
type Props = { page: number; total: number; onChange: (page: number) => void; what: string; showCount?: boolean };

export function PageControls({ page, total, onChange, what, showCount = true }: Props) {
  if (total <= 1) return null;
  return (
    <View style={styles.wrap}>
      {showCount ? (
        <AppText
          variant="body"
          weight="bold"
          align="center"
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${what} ${page + 1} di ${total}`}
        >
          {what} {page + 1} di {total}
        </AppText>
      ) : null}
      <View style={styles.row}>
        <Button
          label="← Precedente"
          accessibilityLabel={`${what} precedente`}
          onPress={() => onChange(page - 1)}
          disabled={page <= 0}
          style={styles.btn}
        />
        <Button
          label="Successiva →"
          accessibilityLabel={`${what} successiva`}
          onPress={() => onChange(page + 1)}
          disabled={page >= total - 1}
          style={styles.btn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1 },
});
