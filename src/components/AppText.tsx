// Testo dell'app: applica font, colori e la dimensione scelta dall'utente nella sezione «Tu».
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useSettings } from '../state/SettingsContext';
import { baseSizes, colors, fonts, type TextVariant } from '../theme/theme';

type Weight = 'regular' | 'medium' | 'bold';

type Props = TextProps & {
  variant?: TextVariant;
  weight?: Weight;
  color?: string;
  align?: TextStyle['textAlign'];
};

const headingVariants: TextVariant[] = ['display', 'title', 'subtitle'];

export function AppText({ variant = 'body', weight, color, align, style, ...rest }: Props) {
  const { textScale } = useSettings();
  const size = baseSizes[variant] * textScale;
  const isHeading = headingVariants.includes(variant);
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
    color: color ?? (isHeading ? colors.green : colors.green),
    textAlign: align,
  };
  if (variant === 'eyebrow') {
    Object.assign(base, {
      fontFamily: fonts.bodyBold,
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: color ?? colors.green2,
    } satisfies TextStyle);
  }
  if (isHeading) base.letterSpacing = -0.4;

  // Rispetta anche l'ingrandimento di sistema, ma con un tetto per non rompere la grafica
  return <Text maxFontSizeMultiplier={1.6} style={[base, style]} {...rest} />;
}
