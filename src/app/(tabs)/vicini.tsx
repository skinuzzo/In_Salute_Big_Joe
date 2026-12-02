// Sezione «Vicini»: il giornale del quartiere, una attività alla volta.
// Soprattutto movimento all'aperto e benessere, più qualche momento in compagnia.
// In cima la «Proposta per te»: un'attività ricreativa vicina, proposta dall'app.
import { Notice } from '../../components/Card';
import { EventFeed } from '../../components/EventFeed';
import { ProposalCard } from '../../components/ProposalCard';
import { Screen } from '../../components/Screen';

export default function ViciniScreen() {
  return (
    <Screen eyebrow="Il giornale del quartiere" title="Muoversi è più bello" highlight="vicino a te." readAloud={false}>
      <ProposalCard />
      <EventFeed kind="vicini" what="Attività" heading="Attività vicino a te" />
      <Notice>
        Attività di esempio create per la dimostrazione: luoghi reali di Roma, eventi e partecipanti inventati. Se non
        sai quale attività fisica è adatta a te, chiedi al tuo medico di famiglia.
      </Notice>
    </Screen>
  );
}
