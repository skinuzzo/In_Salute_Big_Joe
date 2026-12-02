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

const HEIGHT = 190;

export function EventCover({ item }: { item: EventItem }) {
  if (item.image) {
    return (
      <Image source={item.image} accessibilityLabel={item.imageAlt} style={styles.photo} resizeMode="cover" />
    );
  }
  const cover = item.cover ?? { icon: 'incontro', tint: 'verde' };
  const Icon = ICONS[cover.icon];
  const tint = TINTS[cover.tint];
  return (
    // Decorativa: il titolo dell'attività descrive già il contenuto
    <View style={[styles.illus, { backgroundColor: tint.bg }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.blob, styles.blobA, { backgroundColor: tint.blob }]} />
      <View style={[styles.blob, styles.blobB, { backgroundColor: tint.blob }]} />
      <View style={styles.dot} />
      <View style={styles.badge}>
        <Icon size={64} color={colors.green} strokeWidth={1.8} />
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
    width: 120,
    height: 120,
    borderRadius: 60,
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
