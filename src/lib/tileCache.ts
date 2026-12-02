// Tessere della mappa su telefono (iOS/Android).
// I server volontari di OpenStreetMap bloccano le app che non si identificano
// (il componente Image del telefono non sempre invia l'intestazione giusta):
// per questo scarichiamo noi le tessere, con un User-Agent corretto, e le teniamo
// in cache sul dispositivo, come chiede la policy di utilizzo di OSM.
import { Directory, File, Paths } from 'expo-file-system';

const USER_AGENT = 'InSalute/1.0 (app dimostrativa non commerciale, Long Life Hack)';
const pending = new Map<string, Promise<string | null>>();

function cacheDir(): Directory {
  const dir = new Directory(Paths.cache, 'mappa-osm');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export function tileUrl(z: number, x: number, y: number) {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

/** Restituisce l'indirizzo locale della tessera (scaricandola se serve), o null se non disponibile */
export function getTile(z: number, x: number, y: number): Promise<string | null> {
  const key = `${z}-${x}-${y}`;
  const running = pending.get(key);
  if (running) return running;

  const job = (async () => {
    try {
      const file = new File(cacheDir(), `${key}.png`);
      if (file.exists && (file.size ?? 0) > 0) return file.uri;
      const out = await File.downloadFileAsync(tileUrl(z, x, y), file, {
        headers: { 'User-Agent': USER_AGENT },
        idempotent: true,
      });
      return out.uri;
    } catch {
      return null;
    } finally {
      pending.delete(key);
    }
  })();
  pending.set(key, job);
  return job;
}
