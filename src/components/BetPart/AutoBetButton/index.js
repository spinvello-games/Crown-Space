import { Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { TextStyle } from 'pixi.js';
import { sound as PixiSound } from '@pixi/sound';
import { openPopup } from '../../../controllers';
import RoundButton from '../../BetBar/RoundButton';
import { colors, layout } from '../../BetBar/theme';

const countTextStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 22,
  fill: colors.accent,
  stroke: 'black',
  strokeThickness: 4,
});

const AutoBetButton = () => {
  const { autoPlayCount, autoPlayStarted } = useSelector(state => {
    return {
      autoPlayCount: state?.autoPlay?.count,
      autoPlayStarted: state?.autoPlay?.started,
    };
  });
  const { size } = layout.auto;

  return (
    <RoundButton
      {...layout.auto}
      icon="auto"
      alpha={autoPlayStarted ? 0.7 : 1}
      disabled={autoPlayStarted}
      onPress={() => {
        PixiSound.play('buttonClick');
        openPopup({ name: 'AutoPlayPopup' });
      }}
    >
      {!autoPlayStarted && !!autoPlayCount && (
        <Text
          text={autoPlayCount}
          style={countTextStyle}
          anchor={0.5}
          x={size * 0.4}
          y={-size * 0.4}
        />
      )}
    </RoundButton>
  );
};

export default AutoBetButton;
