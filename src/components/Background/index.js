import { Container, Sprite } from '@pixi/react';
import { manifest } from '../../resources';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import { useEffect } from 'react';
import Stars from './Stars';
import { sound as PixiSound } from '@pixi/sound';

const Background = () => {
  useEffect(() => {
    PixiSound.play('background', { loop: true, volume: 0.2 });
  }, []);
  return (
    <Container name="background-img">
      {/* covers the scene without stretching the picture */}
      <Sprite
        image={manifest.assets.mainBg}
        anchor={0.5}
        x={sceneWidth / 2}
        y={sceneHeight / 2}
        scale={Math.max(sceneWidth / 1280, sceneHeight / 720)}
      />
      <Stars />
    </Container>
  );
};

export default Background;
