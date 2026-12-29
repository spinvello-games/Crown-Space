import { useRef } from 'react';
import { Text, useTick } from '@pixi/react';
import { TextStyle } from 'pixi.js';
import { getStr } from '../../../helpers';
import { isMobileDevice } from '../../../constants';
import { lang } from '../../../App';
import { colors, layout } from '../../BetBar/theme';

const { size } = layout.spin;
const MAX_WIDTH = size * 0.58;
const PULSE_TIME = 1600;
const FADE_IN_TIME = 400;

const hintStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: isMobileDevice ? 12 : 15,
  fontWeight: 'bold',
  fill: colors.onAccent,
  letterSpacing: 0.5,
});

// pulsing label under the spin icon
const HoldHint = () => {
  const textRef = useRef(null);
  const timeRef = useRef(0);
  const fitRef = useRef(null);

  useTick((_, ticker) => {
    const text = textRef.current;
    if (!text) return;

    // a long translation is made smaller to stay inside the button
    if (!fitRef.current) fitRef.current = Math.min(1, MAX_WIDTH / text.width);

    timeRef.current += ticker.deltaMS;
    const time = timeRef.current;
    // goes 0 -> 1 -> 0
    const pulse = 0.5 - 0.5 * Math.cos((time / PULSE_TIME) * Math.PI * 2);

    text.scale.set(fitRef.current * (0.94 + 0.12 * pulse));
    text.alpha = Math.min(1, time / FADE_IN_TIME) * (0.5 + 0.5 * pulse);
  });

  return (
    <Text
      ref={textRef}
      name="hold-hint"
      text={getStr('hold_for_turbo', lang)}
      style={hintStyle}
      anchor={0.5}
      y={size * 0.27}
      alpha={0}
      resolution={2}
    />
  );
};

export default HoldHint;
