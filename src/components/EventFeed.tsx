// Elenco di attività (Pubblici o Vicini), una alla volta.
// Cambia in base alle impostazioni della sezione «Tu»: zona, distanza e fascia d'età.
import { router } from 'expo-router';
import { useMemo, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { EVENTS, type EventKind } from '../data/events';
import { distanceKm } from '../lib/geo';
import { useAutoRead } from '../lib/useAutoRead';
import { hasExamplesNear } from '../lib/useLocate';
import { usePageFlip } from '../lib/usePageFlip';
import { usePager } from '../lib/usePager';
import { useRegistrations } from '../state/RegistrationsContext';
import { DEMO_PLACE, RADIUS_OPTIONS, useSettings } from '../state/SettingsContext';
import { colors, radius, space } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { EventCard, eventSpeech } from './EventCard';
import { PageControls } from './PageControls';
import { useScreenScroll } from './Screen';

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
  const { scrollToBodyY } = useScreenScroll();
  const feedY = useRef(0);
  // Cambio pagina: si gira la pagina come in un giornale e si torna all'inizio dell'articolo
  const flip = usePageFlip((next) => {
    setPage(next);
    scrollToBodyY(feedY.current);
  });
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
    <View style={styles.feed} onLayout={(e) => (feedY.current = e.nativeEvent.layout.y)}>
      <Animated.View style={flip.style}>
        <EventCard key={list[page].id} item={list[page]} center={center} />
        <Animated.View pointerEvents="none" style={[styles.shade, { opacity: flip.shade }]} />
      </Animated.View>
      <PageControls
        page={page}
        total={list.length}
        onChange={(next) => flip.flipTo(next, next > page ? 1 : -1)}
        what={what}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  feed: { gap: space.md },
  shade: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.lg, backgroundColor: colors.green },
});
