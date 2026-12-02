// Sezione «Pubblici» (prima pagina): iniziative per la salute in stile ASL e Comune.
// Controlli gratuiti, campagne di vaccinazione, attività fisica: tutti esempi illustrativi.
import { router } from 'expo-router';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card, Notice } from '../../components/Card';
import { EventFeed } from '../../components/EventFeed';
import { Screen } from '../../components/Screen';
import { useSettings } from '../../state/SettingsContext';
import { colors } from '../../theme/theme';

export default function PubbliciScreen() {
  const { settings } = useSettings();
  const age = settings.ageGroup;

  return (
    <Screen
      eyebrow="Salute pubblica · ASL e Comune"
      title="Prendersi cura di sé,"
      highlight="insieme."
      intro="Controlli gratuiti, campagne di vaccinazione e attività per stare in movimento."
      readAloud={false}
    >
      {!age ? (
        <Card>
          <AppText variant="body">
            Vuoi vedere solo le iniziative adatte a te? Scegli la tua fascia d’età nella sezione «Tu».
          </AppText>
          <Button label="Scegli la fascia d’età" onPress={() => router.navigate('/tu')} />
        </Card>
      ) : (
        <AppText variant="body" color={colors.muted}>
          Iniziative per la fascia {age}.
        </AppText>
      )}

      <EventFeed kind="pubblici" what="Iniziativa" heading="Iniziative pubbliche per la salute" />

      <Notice>
        Iniziative illustrative, non appuntamenti ufficiali. Controlla sempre date e sedi sui canali della tua ASL o
        del tuo Comune. Per qualsiasi dubbio sulla tua salute parla con il tuo medico di famiglia o con il farmacista;
        in emergenza chiama il 112.
      </Notice>
    </Screen>
  );
}
