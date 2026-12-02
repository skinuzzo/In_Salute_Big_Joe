// Elenco di attività (Pubblici o Vicini), una alla volta.
// Cambia in base alle impostazioni della sezione «Tu»: zona, distanza e fascia d'età.
import { router } from 'expo-router';
import { useMemo } from 'react';

import { EVENTS, type EventKind } from '../data/events';
import { distanceKm } from '../lib/geo';
import { useAutoRead } from '../lib/useAutoRead';
import { hasExamplesNear } from '../lib/useLocate';
import { usePager } from '../lib/usePager';
import { useRegistrations } from '../state/RegistrationsContext';
import { DEMO_PLACE, RADIUS_OPTIONS, useSettings } from '../state/SettingsContext';
import { colors } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { EventCard, eventSpeech } from './EventCard';
import { PageControls } from './PageControls';

/** heading: titolo della sezione, letto prima della scheda con la lettura automatica */
type Props = { kind: EventKind; what: string; heading: string };

export function EventFeed({ kind, what, heading }: Props) {
  const { settings, update } = useSettings();
  const { choiceFor } = useRegistrations();
  const { center } = settings.place;
  const age = settings.ageGroup;

  const list = useMemo(
    () =>
      EVENTS.filter((e) => e.kind === kind && (!age || !e.ages || e.ages.includes(age)))
        .map((e) => ({ e, km: distanceKm(center, e) }))
        .filter(({ km }) => km <= settings.radiusKm)
        // Prima l'annuncio in evidenza, poi le più vicine nel tempo (oggi, domani…), poi le più vicine a te
        .sort(
          (a, b) =>
            Number(!!b.e.featured) - Number(!!a.e.featured) ||
            (a.e.dayOffset ?? 99) - (b.e.dayOffset ?? 99) ||
            a.km - b.km,
        )
        .map(({ e }) => e),
    [kind, center, age, settings.radiusKm],
  );
  const [page, setPage] = usePager(list.length);
  const nextRadius = RADIUS_OPTIONS.find((r) => r > settings.radiusKm);
  const farAway = settings.place.mode === 'device' && !hasExamplesNear(center);

  // Lettura automatica: sezione, posizione nell'elenco e annuncio della scheda visibile
  const current = list[page];
  useAutoRead(
    farAway
      ? `${heading}. Vicino a te non ci sono ancora attività. Puoi esplorare gli esempi di Roma.`
      : current
        ? `${heading}. ${what} ${page + 1} di ${list.length}. ${eventSpeech(current, center, choiceFor(current.id) === 'yes')}`
        : `${heading}. Nessuna attività entro ${settings.radiusKm} chilometri.`,
  );

  if (farAway) {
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
