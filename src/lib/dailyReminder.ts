// Promemoria del giorno: una notifica locale, creata e programmata sul telefono.
// Nessun server, nessun invio di dati: il telefono mostra il messaggio all'ora scelta in «Tu».
// Il messaggio invita ad aprire InSalute: toccandolo si apre la sezione «Vicini», dove la
// «Proposta per te» mostra un'attività ricreativa vicina.
//
// Le date delle attività di esempio si spostano ogni giorno (sono relative a oggi), quindi la
// notifica non nomina un'attività precisa: la proposta vera è sempre quella che si vede nell'app.
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

const DAYS_AHEAD = 14;
const CHANNEL = 'proposta-del-giorno';
const ID_PREFIX = 'insalute-proposta-';

const MESSAGES = [
  'C’è una proposta per te vicino a casa. Tocca qui per vederla.',
  'Nel tuo quartiere c’è qualcosa da fare in compagnia. Dai un’occhiata?',
  'Una camminata, un incontro, una chiacchierata: guarda la proposta di oggi.',
  'Buongiorno! Tra i «Vicini» trovi un’attività da provare.',
  'Ti va di uscire un po’? Tocca qui per la proposta del giorno.',
] as const;

/** true se la notifica toccata è un promemoria di InSalute */
export const isReminder = (identifier: string) => identifier.startsWith(ID_PREFIX);

if (Platform.OS !== 'web') {
  // Se arriva mentre l'app è aperta, il messaggio si vede lo stesso, senza suono
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export const remindersSupported = () => Platform.OS !== 'web';

/** Chiede il permesso (solo quando la persona accende il promemoria). true se concesso */
export async function requestReminderPermission(): Promise<boolean> {
  if (!remindersSupported()) return false;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Proposta del giorno',
        importance: AndroidImportance.DEFAULT,
      });
    }
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

/** Toglie tutti i promemoria creati da InSalute */
export async function cancelDailyReminders(): Promise<void> {
  if (!remindersSupported()) return;
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      all
        .filter((n) => n.identifier.startsWith(ID_PREFIX))
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    );
  } catch {
    // niente da fare: al prossimo avvio si riprova
  }
}

/**
 * Programma i promemoria dei prossimi giorni all'ora scelta. Si richiama a ogni apertura
 * dell'app, così i promemoria non finiscono mai finché l'opzione resta accesa.
 */
export async function scheduleDailyReminders(hour: number, now = new Date()): Promise<boolean> {
  if (!remindersSupported()) return false;
  try {
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return false;
    await cancelDailyReminders();
    for (let d = 0; d <= DAYS_AHEAD; d++) {
      const when = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, hour, 0);
      if (when <= now) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `${ID_PREFIX}${d}`,
        content: {
          title: 'Una proposta per te',
          body: MESSAGES[when.getDate() % MESSAGES.length],
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: when,
          ...(Platform.OS === 'android' ? { channelId: CHANNEL } : {}),
        },
      });
    }
    return true;
  } catch {
    return false;
  }
}
