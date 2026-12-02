// Sezione «Tu»: tutte le impostazioni, a partire da quelle per chi vede poco o non vede.
// Leggere meglio · Ascoltare · Tocco e movimento · Lettore dello schermo · Aiuto · Zona ed età.
// Tutto resta sul telefono.
import { router } from 'expo-router';
import { Bell, CalendarPlus, MapPin, Phone, RotateCcw, Volume2 } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card, Notice } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { ToggleRow } from '../../components/ToggleRow';
import { calendarSupport, removeAllFromCalendar } from '../../lib/calendar';
import { cancelDailyReminders, remindersSupported, requestReminderPermission, scheduleDailyReminders } from '../../lib/dailyReminder';
import { speak, stopSpeaking } from '../../lib/speech';
import { removeAllData } from '../../lib/storage';
import { useLocate } from '../../lib/useLocate';
import { useScreenReader } from '../../lib/useScreenReader';
import { useRegistrations } from '../../state/RegistrationsContext';
import {
  AGE_GROUPS,
  DEFAULT_SETTINGS,
  PROPOSAL_HOURS,
  RADIUS_OPTIONS,
  SPEECH_RATES,
  useSettings,
} from '../../state/SettingsContext';
import { colors, radius, textLevels } from '../../theme/theme';

function SectionTitle({ children }: { children: string }) {
  return (
    <AppText variant="title" accessibilityRole="header" style={styles.section}>
      {children}
    </AppText>
  );
}

export default function TuScreen() {
  const { settings, update } = useSettings();
  const { busy, message, needsSettings, locateMe, exploreDemo, openSettings } = useLocate();
  const screenReader = useScreenReader();
  const level = settings.textLevel;
  const isWeb = Platform.OS === 'web';
  const { clearAll } = useRegistrations();
  const [confirmReset, setConfirmReset] = useState(false);
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);
  const calSupport = calendarSupport();

  // Proposta del giorno: il permesso per le notifiche si chiede solo quando la persona la accende
  const toggleProposal = async (on: boolean) => {
    setReminderMsg(null);
    if (!on) {
      update({ dailyProposal: false });
      await cancelDailyReminders();
      return;
    }
    if (!remindersSupported()) {
      setReminderMsg('Il promemoria funziona sul telefono, non in questa anteprima sul computer.');
      return;
    }
    if (!(await requestReminderPermission())) {
      setReminderMsg('Per ricevere il promemoria, permetti le notifiche a InSalute nelle impostazioni del telefono.');
      return;
    }
    update({ dailyProposal: true });
    await scheduleDailyReminders(settings.proposalHour);
  };

  // Riporta l'app come al primo avvio. Con onboarded = false si torna alla schermata di
  // benvenuto; le buone abitudini ripartono con lo storico di esempio.
  const resetDemo = async () => {
    stopSpeaking();
    // Prima si tolgono gli eventi del calendario e i promemoria creati dall'app
    await removeAllFromCalendar();
    await cancelDailyReminders();
    await removeAllData();
    clearAll();
    update(DEFAULT_SETTINGS);
  };

  const openAccessibility = () =>
    void Linking.sendIntent('android.settings.ACCESSIBILITY_SETTINGS').catch(() => Linking.openSettings());

  return (
    <Screen
      eyebrow="Le tue impostazioni"
      title="Su misura"
      highlight="per te."
      intro="Rendi l’app più facile da leggere, ascoltare e usare. Puoi cambiare tutto quando vuoi."
    >
      <SectionTitle>Leggere meglio</SectionTitle>
      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          Dimensione del testo
        </AppText>
        <View style={styles.fontRow}>
          <Button
            label="A−"
            accessibilityLabel="Rimpicciolisci il testo"
            disabled={level <= 0}
            onPress={() => update({ textLevel: level - 1 })}
            style={styles.fontBtn}
            size="large"
          />
          <AppText
            variant="subtitle"
            align="center"
            style={styles.flex}
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Dimensione attuale: ${textLevels[level].label}`}
          >
            {textLevels[level].label}
          </AppText>
          <Button
            label="A+"
            variant="primary"
            accessibilityLabel="Ingrandisci il testo"
            disabled={level >= textLevels.length - 1}
            onPress={() => update({ textLevel: level + 1 })}
            style={styles.fontBtn}
            size="large"
          />
        </View>
        {/* Anteprima: si vede subito l'effetto di tutte le scelte di questa sezione */}
        <View style={styles.preview} accessible accessibilityLabel="Anteprima del testo">
          <AppText variant="label" weight="bold" color={colors.green2}>
            ANTEPRIMA
          </AppText>
          <AppText variant="body">Domani alle 10:00, passeggiata lenta a Villa Borghese.</AppText>
          <AppText variant="small" color={colors.muted}>
            11 persone hanno detto «Ci sono».
          </AppText>
        </View>
        <ToggleRow
          label="Testo in grassetto"
          description="Lettere più spesse, più facili da distinguere."
          value={settings.boldText}
          onChange={(v) => update({ boldText: v })}
        />
        <ToggleRow
          label="Contrasto elevato"
          description="Testi più scuri e bordi più marcati."
          value={settings.highContrast}
          onChange={(v) => update({ highContrast: v })}
        />
      </Card>

      <SectionTitle>Ascoltare</SectionTitle>
      <Card>
        <ToggleRow
          label="Lettura automatica"
          description="Quando apri una sezione o cambi scheda, l’app legge ad alta voce il contenuto principale."
          value={settings.autoRead}
          onChange={(v) => {
            update({ autoRead: v });
            if (v && !screenReader) speak('Lettura automatica attiva.');
          }}
        />
        {screenReader && settings.autoRead ? (
          <AppText variant="small" weight="bold" color={colors.green2}>
            Sul telefono è attivo il lettore dello schermo: la lettura automatica resta in pausa per non parlarci
            sopra.
          </AppText>
        ) : null}
        <AppText variant="body" weight="bold">
          Velocità della voce
        </AppText>
        <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Velocità della voce">
          {SPEECH_RATES.map((r) => (
            <Button
              key={r.id}
              label={r.label}
              variant="choice"
              toggle
              selected={settings.speechRate === r.id}
              onPress={() => {
                update({ speechRate: r.id });
                speak(`Voce ${r.label.toLowerCase()}.`, r.rate);
              }}
              style={styles.rateItem}
            />
          ))}
        </View>
        <Button
          label="Prova la voce"
          icon={<Volume2 size={22} color={colors.green} />}
          onPress={() => speak('Ciao! Sono la voce di InSalute. Posso leggerti le attività e i consigli di ogni giorno.')}
        />
        <AppText variant="small" color={colors.muted}>
          Nelle attività e nei consigli trovi anche il bottone «Ascolta». La voce è quella del telefono: nessun dato
          viene inviato.
        </AppText>
      </Card>

      <SectionTitle>Tocco e movimento</SectionTitle>
      <Card>
        <ToggleRow
          label="Vibrazione al tocco"
          description={
            isWeb ? 'Una leggera vibrazione conferma ogni tocco (solo sul telefono).' : 'Una leggera vibrazione conferma ogni tocco.'
          }
          value={settings.haptics}
          onChange={(v) => update({ haptics: v })}
        />
        <ToggleRow
          label="Riduci le animazioni"
          description="Niente coriandoli e niente effetti in movimento."
          value={settings.reduceMotion}
          onChange={(v) => update({ reduceMotion: v })}
        />
      </Card>

      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          Lettore dello schermo
        </AppText>
        <AppText variant="body" color={colors.muted}>
          InSalute funziona con il lettore dello schermo del telefono, che legge ad alta voce tutto ciò che tocchi.
        </AppText>
        <AppText variant="body">
          Per attivarlo apri le{' '}
          <AppText variant="body" weight="bold">
            Impostazioni › Accessibilità
          </AppText>{' '}
          del telefono e cerca la voce dedicata al lettore dello schermo. Se serve, fatti aiutare da un familiare o da una
          persona di fiducia.
        </AppText>
        {Platform.OS === 'android' ? (
          <Button label="Apri le impostazioni di accessibilità" onPress={openAccessibility} />
        ) : null}
        {screenReader ? (
          <AppText variant="small" weight="bold" color={colors.green2}>
            Il lettore dello schermo è attivo.
          </AppText>
        ) : null}
      </Card>

      <SectionTitle>Aiuto</SectionTitle>
      <Card>
        <AppText variant="body" color={colors.muted}>
          Il bottone «Aiuto», in alto in ogni pagina, apre il 112, il 116117 e i tuoi numeri: medico di famiglia,
          farmacia e una persona di fiducia.
        </AppText>
        <Button
          label="Apri «Serve aiuto?»"
          variant="primary"
          icon={<Phone size={22} color={colors.white} />}
          onPress={() => router.push('/aiuto')}
        />
      </Card>

      <SectionTitle>Attività per te</SectionTitle>
      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          La tua fascia d’età
        </AppText>
        <View style={styles.grid} accessibilityRole="radiogroup">
          {AGE_GROUPS.map((age) => (
            <Button
              key={age}
              label={age}
              variant="choice"
              toggle
              selected={settings.ageGroup === age}
              onPress={() => update({ ageGroup: settings.ageGroup === age ? null : age })}
              style={styles.gridItem}
              size="large"
            />
          ))}
        </View>
        <AppText variant="body" color={colors.muted} accessibilityLiveRegion="polite">
          {settings.ageGroup
            ? `Hai scelto ${settings.ageGroup}: le attività mostrate sono quelle adatte a te. Tocca di nuovo per togliere la scelta.`
            : 'Serve solo a mostrarti le attività più adatte. Resta sul tuo telefono.'}
        </AppText>
      </Card>

      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          Quanto lontano cercare
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Mostra le iniziative e le attività entro:
        </AppText>
        <View style={styles.grid} accessibilityRole="radiogroup">
          {RADIUS_OPTIONS.map((km) => (
            <Button
              key={km}
              label={`${km} km`}
              accessibilityLabel={`${km} chilometri`}
              variant="choice"
              toggle
              selected={settings.radiusKm === km}
              onPress={() => update({ radiusKm: km })}
              style={styles.radiusItem}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          La tua zona
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Usa la posizione del telefono oppure esplora gli esempi di Roma. La posizione resta sul telefono.
        </AppText>
        <Button
          label={busy ? 'Ricerca in corso…' : settings.place.mode === 'device' ? 'Aggiorna la mia posizione' : 'Usa la mia posizione'}
          icon={<MapPin size={22} color={settings.place.mode === 'device' ? colors.white : colors.green} />}
          variant="choice"
          toggle
          selected={settings.place.mode === 'device'}
          disabled={busy}
          onPress={() => void locateMe()}
        />
        <Button
          label="Esplora gli esempi di Roma"
          variant="choice"
          toggle
          selected={settings.place.mode === 'demo'}
          disabled={busy}
          onPress={exploreDemo}
        />
        <AppText variant="body" weight="bold" color={colors.green2} accessibilityLiveRegion="polite">
          {message ??
            (settings.place.mode === 'demo'
              ? 'Stai esplorando le attività di esempio di Roma.'
              : `Stai usando la tua posizione: ${settings.place.label}.`)}
        </AppText>
        {needsSettings ? <Button label="Apri le impostazioni del telefono" onPress={openSettings} /> : null}
      </Card>

      <SectionTitle>Calendario e promemoria</SectionTitle>
      <Card>
        <ToggleRow
          label="Aggiungi al calendario del telefono"
          description={
            calSupport === 'ok'
              ? 'Quando dici «Ci sono», l’attività va nel calendario con un promemoria un’ora prima. Se cambi idea, viene tolta.'
              : calSupport === 'expo-go'
                ? 'Quando dici «Ci sono», l’attività va nel calendario. Funziona nell’app installata, non in questa anteprima.'
                : 'Quando dici «Ci sono», l’attività va nel calendario (solo sul telefono).'
          }
          value={settings.calendar}
          onChange={(v) => update({ calendar: v })}
        />
        <View style={styles.note}>
          <CalendarPlus size={22} color={colors.green2} />
          <AppText variant="small" color={colors.muted} style={styles.flex}>
            InSalute scrive nel calendario solo le attività che scegli tu, e non legge i tuoi altri appuntamenti.
          </AppText>
        </View>
        <ToggleRow
          label="Proposta del giorno"
          description={`Ogni giorno alle ${settings.proposalHour}:00 il telefono ti ricorda di guardare l’attività proposta per te.`}
          value={settings.dailyProposal}
          onChange={(v) => void toggleProposal(v)}
        />
        {reminderMsg ? (
          <AppText variant="body" weight="bold" color={colors.coralText} accessibilityLiveRegion="polite">
            {reminderMsg}
          </AppText>
        ) : null}
        {reminderMsg && remindersSupported() ? (
          <Button label="Apri le impostazioni del telefono" onPress={() => void Linking.openSettings()} />
        ) : null}
        {settings.dailyProposal ? (
          <>
            <AppText variant="body" weight="bold">
              A che ora?
            </AppText>
            <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Ora della proposta del giorno">
              {PROPOSAL_HOURS.map((h) => (
                <Button
                  key={h}
                  label={`${h}:00`}
                  accessibilityLabel={`alle ${h}`}
                  variant="choice"
                  toggle
                  selected={settings.proposalHour === h}
                  onPress={() => update({ proposalHour: h })}
                  style={styles.hourItem}
                />
              ))}
            </View>
          </>
        ) : null}
        <View style={styles.note}>
          <Bell size={22} color={colors.green2} />
          <AppText variant="small" color={colors.muted} style={styles.flex}>
            Il promemoria è creato sul telefono: nessun dato viene inviato e puoi spegnerlo quando vuoi.
          </AppText>
        </View>
      </Card>

      <SectionTitle>Demo</SectionTitle>
      <Card>
        <AppText variant="subtitle" accessibilityRole="header">
          Reimposta la demo
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Riporta l’app come al primo avvio: cancella impostazioni, iscrizioni, buone abitudini e numeri salvati su
          questo telefono, e toglie dal calendario le attività aggiunte da InSalute.
        </AppText>
        {confirmReset ? (
          <View style={styles.confirm} accessibilityLiveRegion="polite">
            <AppText variant="body" weight="bold" color={colors.coralText}>
              Vuoi davvero cancellare tutto? Non si può annullare.
            </AppText>
            <Button
              label="Sì, reimposta tutto"
              variant="primary"
              icon={<RotateCcw size={22} color={colors.white} />}
              onPress={() => void resetDemo()}
            />
            <Button label="No, lascia tutto com’è" onPress={() => setConfirmReset(false)} />
          </View>
        ) : (
          <Button
            label="Reimposta la demo"
            icon={<RotateCcw size={22} color={colors.green} />}
            onPress={() => setConfirmReset(true)}
            accessibilityHint="Chiede conferma prima di cancellare"
          />
        )}
      </Card>

      <Notice>
        Tutte le impostazioni, le scelte e i numeri restano solo su questo telefono: nessun account, nessun invio di dati.
      </Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 8 },
  flex: { flex: 1 },
  fontRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fontBtn: { width: 76 },
  preview: {
    backgroundColor: colors.cream,
    borderRadius: radius.md,
    padding: 14,
    gap: 4,
    borderLeftWidth: 4,
    borderLeftColor: colors.coral,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { flexGrow: 1, flexBasis: '45%' },
  radiusItem: { flexGrow: 1, flexBasis: '28%' },
  rateItem: { flexGrow: 1, flexBasis: '28%' },
  hourItem: { flexGrow: 1, flexBasis: '20%' },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  confirm: { gap: 10, padding: 14, borderRadius: radius.md, backgroundColor: '#fdf1ec', borderWidth: 2, borderColor: '#f3c6b6' },
});
