import { Container, Sprite } from '@pixi/react';
import {
  isMobileDevice,
  reelmovmentSpeed,
  sceneHeight,
  sceneWidth,
} from '../../constants';
import { manifest } from '../../resources';
import { useSelector } from 'react-redux';
import { setReelsMovementSpeed } from '../../controllers/dispatcherFunctions';
import { sound as PixiSound } from '@pixi/sound';

const SpeedModes = ({ x, y }) => {
  const speed = useSelector(state => state?.reelsMovementSpeed || 10);
  const rulesOpened = useSelector(state => state?.rulesOpened);

  const onClick = () => {
    PixiSound.play('buttonClick');
    const nextSpeedMode =
      speed === reelmovmentSpeed.SLOW
        ? reelmovmentSpeed.MEDIUM
        : speed === reelmovmentSpeed.MEDIUM
          ? reelmovmentSpeed.FAST
          : reelmovmentSpeed.SLOW;
    setReelsMovementSpeed(nextSpeedMode);
  };

  return (
    <Container
      name="speed-modes"
      x={x ?? (isMobileDevice ? sceneWidth / 2 : sceneWidth / 2 + 20)}
      y={y ?? (isMobileDevice ? -20 : sceneHeight - 130)}
      alpha={rulesOpened ? 0.5 : 1}
      scale={isMobileDevice ? 0.6 : 1.2}
      pointerdown={onClick}
      interactive={!rulesOpened}
    >
      <Sprite image={manifest.assets.speedModesBg} anchor={0.5} />
      <Sprite
        image={
          speed >= reelmovmentSpeed.SLOW
            ? manifest.assets.slowSpeedSelected
            : manifest.assets.slowSpeedNotSelected
        }
        anchor={0.5}
        x={-25}
      />
      <Sprite
        image={
          speed >= reelmovmentSpeed.MEDIUM
            ? manifest.assets.slowSpeedSelected
            : manifest.assets.slowSpeedNotSelected
        }
        anchor={0.5}
      />
      <Sprite
        image={
          speed === reelmovmentSpeed.FAST
            ? manifest.assets.slowSpeedSelected
            : manifest.assets.slowSpeedNotSelected
        }
        anchor={0.5}
        x={25}
      />
    </Container>
  );
};

export default SpeedModes;
