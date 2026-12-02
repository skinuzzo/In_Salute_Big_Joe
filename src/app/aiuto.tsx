// «Serve aiuto?»: i numeri giusti a portata di un tocco.
// 112 per le emergenze, il medico di famiglia, il 116117 per le cure non urgenti e la guardia
// medica, la farmacia e una persona di fiducia. L'app non chiama mai da sola: apre la
// schermata di chiamata del telefono solo quando la persona tocca il bottone.
// I numeri personali sono scritti dall'utente e restano solo sul telefono.
import { router } from 'expo-router';
import { ArrowLeft, Phone, Pill, Siren, Stethoscope, UserRound, Headset } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card, Notice } from '../components/Card';
import { tapFeedback } from '../lib/haptics';
import { useAutoRead } from '../lib/useAutoRead';
import { useSettings, type Contacts } from '../state/SettingsContext';
import { colors, fonts, highContrast, radius, touchMin } from '../theme/theme';

const call = (number: string) => {
  tapFeedback();
  void Linking.openURL(`tel:${number.replace(/\s/g, '')}`).catch(() => {});
};

function CallButton({ label, number, a11y }: { label: string; number: string; a11y: string }) {
  return (
    <Button
      label={label}
      variant="primary"
      size="large"
      icon={<Phone size={24} color={colors.white} />}
      onPress={() => call(number)}
      accessibilityLabel={a11y}
      accessibilityHint="Apre la schermata di chiamata del telefono"
    />
  );
}

function HelpCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card>
      <View style={styles.cardHead}>
        <View style={styles.cardIcon}>{icon}</View>
        <AppText variant="subtitle" accessibilityRole="header" style={styles.flex}>
          {title}
        </AppText>
      </View>
      {children}
    </Card>
  );
}

function Field({
  label,
  value,
  onChange,
  phone,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  phone?: boolean;
}) {
  const { textScale, settings } = useSettings();
  return (
    <View style={styles.field}>
      <AppText variant="body" weight="bold">
        {label}
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChange}
        accessibilityLabel={label}
        keyboardType={phone ? 'phone-pad' : 'default'}
        autoComplete={phone ? 'tel' : 'name'}
        placeholder={phone ? 'Es. 06 1234 5678' : 'Es. Maria'}
        placeholderTextColor={colors.muted}
        maxFontSizeMultiplier={1.6}
        style={[
          styles.input,
          { fontSize: 20 * textScale },
          settings.highContrast && { borderColor: highContrast.border },
        ]}
      />
    </View>
  );
}

export default function AiutoScreen() {
  const insets = useSafeAreaInsets();
  const { settings, update } = useSettings();
  const c = settings.contacts;
  const setContact = (patch: Partial<Contacts>) => update({ contacts: { ...c, ...patch } });

  useAutoRead(
    'Serve aiuto? In caso di emergenza chiama il 112. Qui trovi anche il tuo medico di famiglia, il 116117 per le cure non urgenti, la tua farmacia e una persona di fiducia.',
  );

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={back}
          accessibilityRole="button"
          accessibilityLabel="Torna indietro"
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.75 }]}
        >
          <ArrowLeft size={26} color={colors.green} strokeWidth={2.4} />
          <AppText variant="body" weight="bold">
            Torna indietro
          </AppText>
        </Pressable>

        <AppText variant="display" accessibilityRole="header">
          Serve <AppText variant="display" color={colors.coralText}>aiuto?</AppText>
        </AppText>
        <AppText variant="body" color={colors.muted}>
          Tocca un bottone: il telefono apre la chiamata. InSalute non chiama mai nessuno da sola.
        </AppText>

        {/* Emergenza: sempre in cima, ben distinta */}
        <View style={styles.emergency}>
          <View style={styles.cardHead}>
            <Siren size={34} color={colors.white} strokeWidth={2.2} />
            <AppText variant="title" color={colors.white} accessibilityRole="header" style={styles.flex}>
              Emergenza: 112
            </AppText>
          </View>
          <AppText variant="body" color={colors.white}>
            Numero unico di emergenza: gratuito, attivo giorno e notte, anche senza credito.
          </AppText>
          <Pressable
            onPress={() => call('112')}
            accessibilityRole="button"
            accessibilityLabel="Chiama il 112, numero unico di emergenza"
            accessibilityHint="Apre la schermata di chiamata del telefono"
            style={({ pressed }) => [styles.emergencyBtn, pressed && { opacity: 0.85 }]}
          >
            <Phone size={28} color={colors.coralText} strokeWidth={2.6} />
            <AppText variant="title" color={colors.coralText}>
              Chiama il 112
            </AppText>
          </Pressable>
        </View>

        <HelpCard icon={<Stethoscope size={28} color={colors.green} />} title="Il tuo medico di famiglia">
          <AppText variant="body" color={colors.muted}>
            Per ogni dubbio sulla tua salute e sulle cure.
          </AppText>
          {c.medico ? (
            <CallButton label={`Chiama ${c.medico}`} number={c.medico} a11y={`Chiama il tuo medico, ${c.medico}`} />
          ) : (
            <AppText variant="body" weight="bold" color={colors.green2}>
              Scrivi il numero qui sotto, in «I tuoi numeri».
            </AppText>
          )}
        </HelpCard>

        <HelpCard icon={<Headset size={28} color={colors.green} />} title="Cure non urgenti e guardia medica: 116117">
          <AppText variant="body" color={colors.muted}>
            Numero gratuito per consigli sanitari non urgenti e, di notte e nei festivi, per parlare con la guardia
            medica. Nel Lazio è attivo in tutta la regione; nelle altre regioni verifica sul sito della tua ASL.
          </AppText>
          <CallButton label="Chiama il 116117" number="116117" a11y="Chiama il 116117, cure mediche non urgenti" />
        </HelpCard>

        <HelpCard icon={<Pill size={28} color={colors.green} />} title="La tua farmacia">
          <AppText variant="body" color={colors.muted}>
            Il farmacista può rispondere ai tuoi dubbi sui farmaci. Le farmacie di turno sono indicate sulla porta di
            ogni farmacia e sul sito del tuo Comune o della tua ASL.
          </AppText>
          {c.farmacia ? (
            <CallButton label={`Chiama ${c.farmacia}`} number={c.farmacia} a11y={`Chiama la tua farmacia, ${c.farmacia}`} />
          ) : (
            <AppText variant="body" weight="bold" color={colors.green2}>
              Scrivi il numero qui sotto, in «I tuoi numeri».
            </AppText>
          )}
        </HelpCard>

        <HelpCard icon={<UserRound size={28} color={colors.green} />} title="Una persona di fiducia">
          <AppText variant="body" color={colors.muted}>
            Un familiare, un’amica, un vicino: qualcuno da chiamare quando ti serve una mano.
          </AppText>
          {c.fiduciaTel ? (
            <CallButton
              label={`Chiama ${c.fiduciaNome || c.fiduciaTel}`}
              number={c.fiduciaTel}
              a11y={`Chiama ${c.fiduciaNome || 'la tua persona di fiducia'}, ${c.fiduciaTel}`}
            />
          ) : (
            <AppText variant="body" weight="bold" color={colors.green2}>
              Scrivi nome e numero qui sotto, in «I tuoi numeri».
            </AppText>
          )}
        </HelpCard>

        <Card>
          <AppText variant="subtitle" accessibilityRole="header">
            I tuoi numeri
          </AppText>
          <AppText variant="body" color={colors.muted}>
            Restano solo su questo telefono. Puoi farti aiutare da un familiare a scriverli.
          </AppText>
          <Field label="Telefono del medico di famiglia" value={c.medico} onChange={(v) => setContact({ medico: v })} phone />
          <Field label="Telefono della tua farmacia" value={c.farmacia} onChange={(v) => setContact({ farmacia: v })} phone />
          <Field
            label="Nome della persona di fiducia"
            value={c.fiduciaNome}
            onChange={(v) => setContact({ fiduciaNome: v })}
          />
          <Field
            label="Telefono della persona di fiducia"
            value={c.fiduciaTel}
            onChange={(v) => setContact({ fiduciaTel: v })}
            phone
          />
        </Card>

        <Notice>
          InSalute non fa diagnosi e non sostituisce il medico o il farmacista. In caso di emergenza chiama sempre il 112.
        </Notice>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flex: 1, backgroundColor: colors.cream },
  content: { paddingHorizontal: 18, gap: 14 },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    minHeight: touchMin,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
  },
  emergency: { backgroundColor: colors.coralText, borderRadius: radius.lg, padding: 18, gap: 12 },
  emergencyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 72,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { gap: 6 },
  input: {
    minHeight: touchMin,
    borderWidth: 2,
    borderColor: '#b9c9bb',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    backgroundColor: colors.white,
    color: colors.green,
    fontFamily: fonts.body,
  },
});
