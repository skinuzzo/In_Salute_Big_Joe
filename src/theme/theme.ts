// Tema grafico di InSalute, derivato dal prototipo grafico originale.
// Ogni colore usato per il testo rispetta almeno il contrasto WCAG AA (4,5:1).

export const colors = {
  green: '#173d34', // testo principale, bottoni primari
  green2: '#285a49', // testo secondario forte (7,4:1 su crema)
  cream: '#faf8f2', // sfondo delle schermate
  white: '#ffffff',
  coral: '#ee795d', // solo elementi grafici (logo, decorazioni): NON per testo
  coralText: '#b8462a', // corallo scurito per i testi (5:1 su crema)
  muted: '#53645a', // testo descrittivo (5,9:1 su crema)
  navInactive: '#4f6257',
  line: '#dce5da',
  soft: '#eaf1e8', // sfondo bottoni secondari
  notice: '#eff3ec',
  focus: '#ee795d',
  shadow: '#173d34',
} as const;

// Contrasto elevato (sezione «Tu»): testi quasi neri e bordi marcati
export const highContrast = {
  text: '#0b211b', // 16:1 su crema
  coralText: '#8f3219', // 7:1 su crema
  border: '#173d34',
} as const;

const HC_TEXT: Record<string, string> = {
  [colors.green]: highContrast.text,
  [colors.green2]: highContrast.text,
  [colors.muted]: highContrast.text,
  [colors.navInactive]: highContrast.text,
  [colors.coralText]: highContrast.coralText,
  '#d7e6dc': colors.white,
};

/** Colore del testo da usare quando il contrasto elevato è attivo */
export const contrastColor = (color: string) => HC_TEXT[color] ?? color;

export const fonts = {
  heading: 'Manrope_800ExtraBold',
  headingBold: 'Manrope_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

// Dimensioni di base pensate per persone over 65: il testo normale parte da 18.
export const baseSizes = {
  display: 30,
  title: 24,
  subtitle: 20,
  body: 18,
  small: 16,
  label: 14,
  eyebrow: 14,
} as const;

export type TextVariant = keyof typeof baseSizes;

export const radius = { sm: 10, md: 14, lg: 20 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

// Altezza minima di ogni elemento toccabile (più dei 48 px raccomandati)
export const touchMin = 56;

// Livelli di dimensione del testo selezionabili nella sezione «Tu»
export const textLevels = [
  { label: 'Piccolo', scale: 0.9 },
  { label: 'Normale', scale: 1 },
  { label: 'Grande', scale: 1.15 },
  { label: 'Molto grande', scale: 1.3 },
  { label: 'Massimo', scale: 1.5 },
] as const;

export const DEFAULT_TEXT_LEVEL = 1;
