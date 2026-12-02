// Sezione «Pubblici» (prima pagina): iniziative per la salute in stile ASL e Comune.
// Controlli gratuiti, campagne di vaccinazione, attività fisica: tutti esempi illustrativi.
// La fascia d'età si sceglie in «Tu»: se è impostata, l'elenco mostra solo le iniziative adatte.
import { Notice } from '../../components/Card';
import { EventFeed } from '../../components/EventFeed';
import { Screen } from '../../components/Screen';

export default function PubbliciScreen() {
  return (
    <Screen
      eyebrow="Salute pubblica · ASL e Comune"
      title="Prendersi cura di sé,"
      highlight="insieme."
      intro="Controlli gratuiti, campagne di vaccinazione e attività per stare in movimento."
      readAloud={false}
    >
      <EventFeed kind="pubblici" what="Iniziativa" heading="Iniziative pubbliche per la salute" />

      <Notice>
        Iniziative illustrative, non appuntamenti ufficiali. Controlla sempre date e sedi sui canali della tua ASL o
        del tuo Comune. Per qualsiasi dubbio sulla tua salute parla con il tuo medico di famiglia o con il farmacista;
        in emergenza chiama il 112.
      </Notice>
    </Screen>
  );
}
