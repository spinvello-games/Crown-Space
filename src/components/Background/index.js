import { Container, Sprite } from '@pixi/react';
import { manifest } from '../../resources';
import { sceneHeight, sceneWidth } from '../../constants';
import { isMobile } from 'pixi.js';
import { useEffect } from 'react';
import { sound as PixiSound } from '@pixi/sound';

const Background = () => {
  useEffect(() => {
    PixiSound.play('background', { loop: true, volume: 0.2 });
  }, []);
  return (
    <Container name="background-img">
      {!isMobile && (
        <Sprite
          width={sceneWidth}
          height={sceneHeight}
          image={manifest.assets.mainBg}
        />
      )}
    </Container>
  );
};

export default Background;
