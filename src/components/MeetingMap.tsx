// Mappa semplice del punto di ritrovo, costruita con le tessere di OpenStreetMap (open data).
// Nessuna libreria di mappe commerciale: funziona uguale su ogni telefono e nel browser.
// Pensata per chi ha poca dimestichezza: niente trascinamenti, solo «+» e «−» grandi.
import { MapPin, Minus, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';

import { getTile } from '../lib/tileCache';

import { colors, radius } from '../theme/theme';
import { AppText } from './AppText';
import { Button } from './Button';

const TILE = 256;
const HEIGHT = 230;
const MIN_ZOOM = 13;
const MAX_ZOOM = 18;

function project(lat: number, lng: number, z: number) {
  const n = 2 ** z * TILE;
  const rad = (lat * Math.PI) / 180;
  return {
    x: ((lng + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
  };
}

type TileProps = { z: number; x: number; y: number; left: number; top: number; onResult: (ok: boolean) => void };

// Una tessera: sul telefono viene scaricata e messa in cache (vedi lib/tileCache)
function MapTile({ z, x, y, left, top, onResult }: TileProps) {
  const [uri, setUri] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    getTile(z, x, y).then((u) => {
      if (!alive) return;
      setUri(u);
      if (!u) onResult(false);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [z, x, y]);
  if (!uri) return null;
  return (
    <Image
      source={{ uri }}
      style={[styles.tile, { left, top }]}
      onLoad={() => onResult(true)}
      onError={() => onResult(false)}
    />
  );
}

type Props = { lat: number; lng: number; address: string };

export function MeetingMap({ lat, lng, address }: Props) {
  const [zoom, setZoom] = useState(16);
  const [width, setWidth] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [errors, setErrors] = useState(0);
  // Messaggio solo se non si è caricata nemmeno una tessera (es. senza connessione)
  const failed = errors > 0 && loaded === 0;

  const tiles: { key: string; z: number; x: number; y: number; left: number; top: number }[] = [];
  const onResult = (ok: boolean) => (ok ? setLoaded((n) => n + 1) : setErrors((n) => n + 1));
  if (width > 0) {
    const c = project(lat, lng, zoom);
    const left = c.x - width / 2;
    const top = c.y - HEIGHT / 2;
    const max = 2 ** zoom;
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + width) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + HEIGHT) / TILE); ty++) {
        if (ty < 0 || ty >= max) continue;
        const wx = ((tx % max) + max) % max;
        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          z: zoom,
          x: wx,
          y: ty,
          left: tx * TILE - left,
          top: ty * TILE - top,
        });
      }
    }
  }

  const openBigMap = () =>
    void Linking.openURL(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`).catch(() => {});

  return (
    <View style={styles.wrap}>
      <View
        style={styles.map}
        onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
      >
        {/* Le tessere stanno in un livello separato e senza elementi toccabili:
            così il riquadro non può «scorrere» di lato (succedeva nel browser).
            Il livello è un'unica immagine per i lettori di schermo; i bottoni restano raggiungibili. */}
        <View
          style={styles.tiles}
          pointerEvents="none"
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Mappa del punto di ritrovo: ${address}`}
        >
          {tiles.map(({ key, ...t }) => (
            <MapTile key={key} {...t} onResult={onResult} />
          ))}
          {failed ? (
            <View style={styles.offline}>
              <AppText variant="small" weight="bold" align="center">
                Mappa non disponibile: serve la connessione a internet.
              </AppText>
            </View>
          ) : null}
        </View>
        {/* Segnaposto: la punta indica esattamente il punto di ritrovo */}
        <View pointerEvents="none" style={styles.marker}>
          <MapPin size={48} color={colors.green} fill={colors.coral} strokeWidth={2} />
        </View>
        <View style={styles.zoom}>
          <Pressable
            onPress={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))}
            disabled={zoom >= MAX_ZOOM}
            accessibilityRole="button"
            accessibilityLabel="Avvicina la mappa"
            style={[styles.zoomBtn, zoom >= MAX_ZOOM && styles.zoomOff]}
          >
            <Plus size={28} color={colors.green} strokeWidth={2.6} />
          </Pressable>
          <Pressable
            onPress={() => setZoom((z) => Math.max(MIN_ZOOM, z - 1))}
            disabled={zoom <= MIN_ZOOM}
            accessibilityRole="button"
            accessibilityLabel="Allontana la mappa"
            style={[styles.zoomBtn, zoom <= MIN_ZOOM && styles.zoomOff]}
          >
            <Minus size={28} color={colors.green} strokeWidth={2.6} />
          </Pressable>
        </View>
        <View style={styles.attribution}>
          <AppText variant="label" color={colors.green} style={styles.attributionText}>
            © OpenStreetMap
          </AppText>
        </View>
      </View>
      <Button label="Apri la mappa grande" onPress={openBigMap} accessibilityHint="Apre la mappa su OpenStreetMap" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  map: {
    height: HEIGHT,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#e8e6df',
    borderWidth: 1,
    borderColor: colors.line,
  },
  tiles: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  tile: { position: 'absolute', width: TILE, height: TILE },
  marker: { position: 'absolute', left: '50%', top: '50%', marginLeft: -24, marginTop: -46 },
  zoom: { position: 'absolute', right: 8, top: 8, gap: 8 },
  zoomBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  zoomOff: { opacity: 0.45 },
  attribution: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderTopLeftRadius: 6,
  },
  attributionText: { fontSize: 12, lineHeight: 16 },
  offline: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors.cream,
  },
});
