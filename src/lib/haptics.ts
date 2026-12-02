// Vibrazione leggera al tocco (solo sul telefono). Si può spegnere nella sezione «Tu».
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let enabled = true;

export function setHapticsEnabled(on: boolean) {
  enabled = on;
}

const active = () => enabled && Platform.OS !== 'web';

/** Tocco su un bottone o una scheda */
export function tapFeedback() {
  if (active()) void Haptics.selectionAsync().catch(() => {});
}

/** Qualcosa è andato a buon fine (es. «L'ho fatto!») */
export function successFeedback() {
  if (active()) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
