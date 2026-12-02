// Elenco di attività (Pubblici o Vicini), una alla volta.
// Cambia in base alle impostazioni della sezione «Tu»: zona, distanza e fascia d'età.
import { router } from 'expo-router';
import { useMemo } from 'react';

import { EVENTS, type EventKind } from '../data/events';
import { distanceKm } from '../lib/geo';
import { hasExamplesNear } from '../lib/useLocate';
import { usePager } from '../lib/usePager';
import { DEMO_PLACE, RADIUS_OPTIONS, useSettings } from '../state/SettingsContext';
import { colors } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { EventCard } from './EventCard';
import { PageControls } from './PageControls';

type Props = { kind: EventKind; what: string };

export function EventFeed({ kind, what }: Props) {
  const { settings, update } = useSettings();
  const { center } = settings.place;
  const age = settings.ageGroup;

  const list = useMemo(
    () =>
      EVENTS.filter((e) => e.kind === kind && (!age || !e.ages || e.ages.includes(age)))
        .map((e) => ({ e, km: distanceKm(center, e) }))
        .filter(({ km }) => km <= settings.radiusKm)
        // Prima le più vicine nel tempo (oggi, domani…), poi le più vicine a te
        .sort((a, b) => (a.e.dayOffset ?? 99) - (b.e.dayOffset ?? 99) || a.km - b.km)
        .map(({ e }) => e),
    [kind, center, age, settings.radiusKm],
  );
  const [page, setPage] = usePager(list.length);
  const nextRadius = RADIUS_OPTIONS.find((r) => r > settings.radiusKm);

  if (settings.place.mode === 'device' && !hasExamplesNear(center)) {
    return (
      <Card>
        <AppText variant="subtitle">Vicino a te non ci sono ancora attività</AppText>
        <AppText variant="body" color={colors.muted}>
          InSalute è una dimostrazione: le attività di esempio sono ambientate a Roma. Puoi esplorarle in qualsiasi
          momento.
        </AppText>
        <Button variant="primary" label="Esplora gli esempi di Roma" onPress={() => update({ place: DEMO_PLACE })} />
      </Card>
    );
  }

  if (!list.length) {
    return (
      <Card>
        <AppText variant="subtitle">Nessuna attività entro {settings.radiusKm} km</AppText>
        <AppText variant="body" color={colors.muted}>
          {nextRadius
            ? 'Prova ad allargare la distanza: ci sono altre attività un po’ più lontano.'
            : 'Prova a cambiare zona o fascia d’età nella sezione «Tu».'}
        </AppText>
        {nextRadius ? (
          <Button
            variant="primary"
            label={`Cerca entro ${nextRadius} km`}
            onPress={() => update({ radiusKm: nextRadius })}
          />
        ) : (
          <Button label="Apri le impostazioni" onPress={() => router.navigate('/tu')} />
        )}
      </Card>
    );
  }

  return (
    <>
      <EventCard key={list[page].id} item={list[page]} center={center} />
      <PageControls page={page} total={list.length} onChange={setPage} what={what} />
    </>
  );
}
