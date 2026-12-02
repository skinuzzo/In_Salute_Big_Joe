// Immagine di copertina di un'attività: la foto, se c'è, altrimenti un'illustrazione
// nella palette InSalute (nessun marchio, funziona anche senza connessione).
import {
  Armchair,
  Bike,
  BookOpen,
  Brain,
  Droplet,
  Eye,
  Footprints,
  HeartHandshake,
  HeartPulse,
  House,
  Library,
  Music,
  PersonStanding,
  Smartphone,
  Spade,
  Syringe,
  Trees,
  Waves,
  type LucideIcon,
} from 'lucide-react-native';
import { Image, StyleSheet, View } from 'react-native';

import type { CoverIcon, CoverTint, EventItem } from '../data/events';
import { colors, radius } from '../theme/theme';

const ICONS: Record<CoverIcon, LucideIcon> = {
  libro: BookOpen,
  passi: Footprints,
  incontro: HeartHandshake,
  biblioteca: Library,
  musica: Music,
  movimento: PersonStanding,
  telefono: Smartphone,
  carte: Spade,
  alberi: Trees,
  vaccino: Syringe,
  cuore: HeartPulse,
  goccia: Droplet,
  occhio: Eye,
  sedia: Armchair,
  bici: Bike,
  mente: Brain,
  onde: Waves,
  casa: House,
};

const TINTS: Record<CoverTint, { bg: string; blob: string }> = {
  verde: { bg: '#e3eee0', blob: '#cfe2ca' },
  pesca: { bg: '#fbe6dd', blob: '#f6cfbf' },
  sabbia: { bg: '#f4ecdc', blob: '#e9dbbd' },
  cielo: { bg: '#e1edf0', blob: '#c8dfe5' },
};

const HEIGHT = 130;

/** size: miniatura quadrata (negli annunci); senza size, copertina larga */
export function EventCover({ item, size }: { item: EventItem; size?: number }) {
  const box = size ? { width: size, height: size } : null;
  if (item.image) {
    return (
      <Image source={item.image} accessibilityLabel={item.imageAlt} style={[styles.photo, box]} resizeMode="cover" />
    );
  }
  const cover = item.cover ?? { icon: 'incontro', tint: 'verde' };
  const Icon = ICONS[cover.icon];
  const tint = TINTS[cover.tint];
  return (
    // Decorativa: il titolo dell'attività descrive già il contenuto
    <View style={[styles.illus, box, { backgroundColor: tint.bg }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.blob, styles.blobA, { backgroundColor: tint.blob }]} />
      <View style={[styles.blob, styles.blobB, { backgroundColor: tint.blob }]} />
      {size ? null : <View style={styles.dot} />}
      <View style={[styles.badge, size ? { width: size * 0.66, height: size * 0.66, borderRadius: size * 0.33 } : null]}>
        <Icon size={size ? size * 0.36 : 48} color={colors.green} strokeWidth={1.8} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: HEIGHT, borderRadius: radius.sm, backgroundColor: colors.soft },
  illus: {
    width: '100%',
    height: HEIGHT,
    borderRadius: radius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blob: { position: 'absolute', borderRadius: 999 },
  blobA: { width: 220, height: 220, left: -60, top: -90 },
  blobB: { width: 160, height: 160, right: -40, bottom: -70 },
  dot: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.coral,
    right: '30%',
    top: 34,
  },
  badge: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});
