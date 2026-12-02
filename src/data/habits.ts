// Buone abitudini di ogni giorno: suggerimenti GENERALI per il benessere, ispirati alle
// indicazioni pubbliche dell'OMS e del Ministero della Salute (movimento, idratazione,
// alimentazione varia, relazioni sociali, mente attiva).
// Non sono indicazioni cliniche personali: niente quantità «per te», niente farmaci,
// niente giudizi. Tono simpatico e linguaggio neutro rispetto al genere.
import {
  Apple,
  Compass,
  Flame,
  Footprints,
  GlassWater,
  Medal,
  MessageCircleHeart,
  PersonStanding,
  Puzzle,
  Sprout,
  Star,
  Sun,
  Trophy,
  type LucideIcon,
} from 'lucide-react-native';

export type Habit = {
  id: string;
  title: string;
  tip: string;
  icon: LucideIcon;
};

export const HABITS: Habit[] = [
  {
    id: 'passeggiata',
    title: 'Fai una passeggiata',
    tip: 'Anche dieci minuti a passo tranquillo contano. Le scarpe comode sono le tue migliori alleate!',
    icon: Footprints,
  },
  {
    id: 'acqua',
    title: 'Bevi un bicchiere d’acqua',
    tip: 'Tieni un bicchiere o una bottiglia a portata di mano: un sorso ogni tanto, anche quando non hai sete.',
    icon: GlassWater,
  },
  {
    id: 'chiacchiere',
    title: 'Fai due chiacchiere',
    tip: 'Una telefonata a una persona cara o due parole con chi abita vicino: la compagnia mette di buon umore.',
    icon: MessageCircleHeart,
  },
  {
    id: 'aria',
    title: 'Prendi aria e luce',
    tip: 'Apri la finestra, esci sul balcone o fai un giro in cortile. Un po’ di luce del giorno fa sempre piacere.',
    icon: Sun,
  },
  {
    id: 'sgranchirsi',
    title: 'Sgranchisci braccia e gambe',
    tip: 'Da seduti: ruota piano le spalle, apri e chiudi le mani, solleva le punte dei piedi. Senza sforzo: se senti fastidio, fermati.',
    icon: PersonStanding,
  },
  {
    id: 'mente',
    title: 'Allena la mente',
    tip: 'Un cruciverba, una pagina di un libro, una poesia o una canzone da ricordare a memoria.',
    icon: Puzzle,
  },
  {
    id: 'frutta',
    title: 'Un po’ di frutta o verdura',
    tip: 'Una mela, un’arancia, un’insalata: più colori metti nel piatto, più allegra è la tavola!',
    icon: Apple,
  },
];

/** Messaggi di festa quando si completa un'abitudine (scelti a caso) */
export const CHEERS = [
  'Ottimo lavoro!',
  'Così si fa!',
  'Un punto per te!',
  'Che bello, continua così!',
  'Un gesto di cura per te!',
  'Applausi!',
  'Bella mossa!',
];

/** Frase di incoraggiamento in base a quante abitudini sono state fatte oggi */
export function dayMessage(done: number, total: number): string {
  if (done === 0) return 'Ogni giornata comincia con un piccolo passo. Quale scegli?';
  if (done >= total) return 'Giornata perfetta! Ti meriti un bell’applauso.';
  if (done === total - 1) return 'Ne manca solo una: ce la fai!';
  if (done >= 3) return 'Che bella giornata stai costruendo!';
  return 'Bel lavoro, hai cominciato!';
}

export type HabitStats = {
  total: number;
  streak: number;
  bestStreak: number;
  distinct: number;
  perfectDays: number;
};

export type Badge = {
  id: string;
  title: string;
  how: string;
  icon: LucideIcon;
  unlocked: (s: HabitStats) => boolean;
};

export const BADGES: Badge[] = [
  { id: 'primo-passo', title: 'Primo passo', how: 'Completa la tua prima buona abitudine', icon: Sprout, unlocked: (s) => s.total >= 1 },
  { id: 'tre-giorni', title: 'Tre giorni di fila', how: 'Almeno una buona abitudine per 3 giorni di seguito', icon: Flame, unlocked: (s) => s.bestStreak >= 3 },
  { id: 'esploratore', title: 'Tutte provate', how: 'Prova tutte le buone abitudini almeno una volta', icon: Compass, unlocked: (s) => s.distinct >= HABITS.length },
  { id: 'giornata-perfetta', title: 'Giornata perfetta', how: 'Completa tutte le buone abitudini in un giorno', icon: Star, unlocked: (s) => s.perfectDays >= 1 },
  { id: 'settimana-oro', title: 'Settimana d’oro', how: 'Almeno una buona abitudine per 7 giorni di seguito', icon: Trophy, unlocked: (s) => s.bestStreak >= 7 },
  { id: 'cinquanta', title: '50 buone abitudini', how: 'Arriva a 50 buone abitudini in tutto', icon: Medal, unlocked: (s) => s.total >= 50 },
];
