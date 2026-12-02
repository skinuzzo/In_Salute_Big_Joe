// Testo dell'app: applica font, colori e la dimensione scelta dall'utente nella sezione «Tu».
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useSettings } from '../state/SettingsContext';
import { baseSizes, colors, contrastColor, fonts, type TextVariant } from '../theme/theme';

type Weight = 'regular' | 'medium' | 'bold';

type Props = TextProps & {
  variant?: TextVariant;
  weight?: Weight;
  color?: string;
  align?: TextStyle['textAlign'];
};

const headingVariants: TextVariant[] = ['display', 'title', 'subtitle'];

export function AppText({ variant = 'body', weight: requested, color, align, style, ...rest }: Props) {
  const { textScale, settings } = useSettings();
  const size = baseSizes[variant] * textScale;
  const isHeading = headingVariants.includes(variant);
  // «Testo in grassetto» (sezione «Tu»): rende più spessi tutti i testi normali
  const weight = settings.boldText && !isHeading ? 'bold' : requested;
  const baseColor = color ?? (variant === 'eyebrow' ? colors.green2 : colors.green);
  const finalColor = settings.highContrast ? contrastColor(baseColor) : baseColor;
  const fontFamily = isHeading
    ? weight === 'medium'
      ? fonts.headingBold
      : fonts.heading
    : weight === 'bold'
      ? fonts.bodyBold
      : weight === 'medium'
        ? fonts.bodyMedium
        : fonts.body;

  const base: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {
    fontFamily,
    fontSize: size,
    lineHeight: Math.round(size * (isHeading ? 1.22 : 1.45)),
    color: finalColor,
    textAlign: align,
  };
  if (variant === 'eyebrow') {
    Object.assign(base, {
      fontFamily: fonts.bodyBold,
      textTransform: 'uppercase',
      letterSpacing: 1,
    } satisfies TextStyle);
  }
  if (isHeading) base.letterSpacing = -0.4;

  // Rispetta anche l'ingrandimento di sistema, ma con un tetto per non rompere la grafica
  return <Text maxFontSizeMultiplier={1.6} style={[base, style]} {...rest} />;
}
