import { Graphics } from '@pixi/react';
import { useSelector } from 'react-redux';
import { sound as PixiSound } from '@pixi/sound';
import { reelmovmentSpeed } from '../../../constants';
import { setReelsMovementSpeed } from '../../../controllers/dispatcherFunctions';
import RoundButton from '../../BetBar/RoundButton';
import { colors, layout } from '../../BetBar/theme';

const speeds = [
  reelmovmentSpeed.SLOW,
  reelmovmentSpeed.MEDIUM,
  reelmovmentSpeed.FAST,
];

// cycles the three reel speeds, the dots show the current one
const TurboButton = () => {
  const speed = useSelector(state => state.reelsMovementSpeed);
  const level = Math.max(0, speeds.indexOf(speed));

  return (
    <RoundButton
      {...layout.turbo}
      icon="turbo"
      kind={level ? 'ring' : 'ghost'}
      onPress={() => {
        PixiSound.play('buttonClick');
        setReelsMovementSpeed(speeds[(level + 1) % speeds.length]);
      }}
    >
      <Graphics
        y={layout.turbo.size * 0.34}
        draw={g => {
          g.clear();
          speeds.forEach((_, i) => {
            g.beginFill(i <= level ? colors.accent : '#5a5580');
            g.drawCircle((i - 1) * 9, 0, 2.6);
            g.endFill();
          });
        }}
      />
    </RoundButton>
  );
};

export default TurboButton;
