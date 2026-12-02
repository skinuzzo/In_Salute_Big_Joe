// Lettura ad alta voce in italiano (sintesi vocale del dispositivo, nessun servizio esterno).
import * as Speech from 'expo-speech';

export function speak(text: string, rate = 0.9) {
  Speech.stop();
  Speech.speak(text, { language: 'it-IT', rate });
}

export function stopSpeaking() {
  Speech.stop();
}
