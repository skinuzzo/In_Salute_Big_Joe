// Sezione «Iscrizioni»: le attività segnate con «Ci sono».
import { router } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { MeetingMap } from '../../components/MeetingMap';
import { Screen } from '../../components/Screen';
import { eventById, eventDay, type EventItem } from '../../data/events';
import { distanceKm, formatDistance } from '../../lib/geo';
import { useRegistrations } from '../../state/RegistrationsContext';
import { useSettings } from '../../state/SettingsContext';
import { useToast } from '../../state/ToastContext';
import { colors, radius } from '../../theme/theme';

function RegistrationCard({ item }: { item: EventItem }) {
  const [open, setOpen] = useState(false);
  const { remove } = useRegistrations();
  const toast = useToast();
  const { settings } = useSettings();
  const km = distanceKm(settings.place.center, item);

  return (
    <Card>
      <AppText variant="subtitle" accessibilityRole="header">
        {item.title}
      </AppText>
      <AppText variant="body" color={colors.muted}>
        {eventDay(item)} · {item.time} · {formatDistance(km)}
      </AppText>
      <Button
        label={open ? 'Nascondi punto di ritrovo' : 'Vedi punto di ritrovo'}
        icon={<MapPin size={22} color={colors.green} />}
        expanded={open}
        onPress={() => setOpen((o) => !o)}
      />
      {open ? (
        <View style={styles.detail}>
          <AppText variant="body" weight="bold">
            {item.zone}
          </AppText>
          <AppText variant="body">{item.address}</AppText>
          <MeetingMap lat={item.lat} lng={item.lng} address={item.address} />
        </View>
      ) : null}
      <Button
        label="Rimuovi iscrizione"
        accessibilityHint="Toglie questa attività dalle tue iscrizioni"
        onPress={() => {
          remove(item.id);
          toast.show('Iscrizione rimossa.');
        }}
      />
    </Card>
  );
}

export default function IscrizioniScreen() {
  const { registeredIds, ready } = useRegistrations();
  const items = registeredIds.map(eventById).filter((e): e is EventItem => !!e);

  return (
    <Screen
      eyebrow="Le attività che hai scelto"
      title="Le mie"
      highlight="iscrizioni."
      intro="Le scelte restano sul tuo telefono: non sono prenotazioni confermate dagli organizzatori."
      readAloud={
        ready
          ? items.length
            ? `Le mie iscrizioni. Hai scelto ${items.length} attività: ${items.map((i) => i.title).join('; ')}.`
            : 'Le mie iscrizioni. Non hai ancora scelto un’attività.'
          : false
      }
    >
      {!ready ? (
        <AppText variant="body">Caricamento…</AppText>
      ) : items.length ? (
        items.map((item) => <RegistrationCard key={item.id} item={item} />)
      ) : (
        <Card>
          <AppText variant="subtitle">Non hai ancora scelto un’attività</AppText>
          <AppText variant="body" color={colors.muted}>
            Sfoglia le iniziative pubbliche o le attività vicine e tocca «Ci sono».
          </AppText>
          <Button variant="primary" label="Scopri le iniziative" onPress={() => router.navigate('/')} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  detail: { backgroundColor: colors.cream, borderRadius: radius.md, padding: 14, gap: 6 },
});
