import { Container, Sprite } from '@pixi/react';
import { manifest } from '../../resources';
import { useEffect, useRef } from 'react';
import Stars from './Stars';
import { sound as PixiSound } from '@pixi/sound';
import { useView } from '../../services/viewport';
import { BitmapText } from 'pixi.js';

const Background = () => {
  const view = useView();
  useEffect(() => {
    // the file repeats itself for half a second on both sides of the 60 second loop
    PixiSound.play('background', { loop: true, volume: 0.2, start: 0.5, end: 60.5 });
  }, []);
  return (
    <Container  name="background-img">
      {/* covers the whole screen without stretching the picture */}
      <Sprite
        image={manifest.assets.mainBg}
        anchor={0.5}
        x={view.x + view.width / 2}
        y={view.y + view.height / 2}
        scale={Math.max(view.width / 1280, view.height / 720)}
      />
      <Stars />
    </Container>
  );
};

export default Background;
