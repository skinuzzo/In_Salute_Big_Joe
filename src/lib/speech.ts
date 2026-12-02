// Lettura ad alta voce in italiano (sintesi vocale del dispositivo, nessun servizio esterno).
// La velocità viene dalla sezione «Tu».
import * as Speech from 'expo-speech';

let currentRate = 0.9;

export function setSpeechRate(rate: number) {
  currentRate = rate;
}

export function speak(text: string, rate = currentRate) {
  Speech.stop();
  Speech.speak(text, { language: 'it-IT', rate });
}

export function stopSpeaking() {
  Speech.stop();
}
