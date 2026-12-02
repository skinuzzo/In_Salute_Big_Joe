// Salvataggio locale sul dispositivo. Nessun dato lascia il telefono.
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'insalute:';

export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Cancella tutti i dati di InSalute salvati sul telefono (per «Reimposta la demo») */
export async function removeAllData(): Promise<void> {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
    if (keys.length) await AsyncStorage.multiRemove(keys);
  } catch {
    // Se non riesce, le impostazioni vengono comunque riportate a quelle iniziali
  }
}

export async function saveJSON(key: string, value: unknown): Promise<boolean> {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
