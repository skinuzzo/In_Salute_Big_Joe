// Marchio InSalute: segnaposto («vicino a te») con un cuore («stare bene»).
// Stessa geometria di scripts/genera-icone.mjs.
import Svg, { G, Path, Rect } from 'react-native-svg';

import { colors } from '../theme/theme';

const PIN = 'M512 860 C420 760 262 620 262 440 A250 250 0 1 1 762 440 C762 620 604 760 512 860 Z';
const HEART =
  'M512 560 C470 530 382 470 382 400 C382 355 416 322 458 322 C484 322 503 336 512 356 ' +
  'C521 336 540 322 566 322 C608 322 642 355 642 400 C642 470 554 530 512 560 Z';

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024">
      <Rect width={1024} height={1024} rx={230} fill={colors.green} />
      <G transform="translate(0 -13) translate(92.16 92.16) scale(0.82)">
        <Path d={PIN} fill={colors.cream} />
        <G transform="translate(512 441) scale(1.12) translate(-512 -441)">
          <Path d={HEART} fill={colors.coral} />
        </G>
      </G>
    </Svg>
  );
}
