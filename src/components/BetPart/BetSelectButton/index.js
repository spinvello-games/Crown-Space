import { Container, Sprite } from '@pixi/react';
import { manifest } from '../../../resources';
import { useRef } from 'react';
import { buttonClickScaleTween } from '../../../helpers';
import { openPopup } from '../../../controllers';
import { useSelector } from 'react-redux';
import { sound as PixiSound } from '@pixi/sound';

const BetSelectButton = () => {
  const ref = useRef(null);
  const { autoPlayStarted } = useSelector(state => {
    return {
      autoPlayStarted: state?.autoPlay?.started,
    };
  });

  const pointerDown = () => {
    PixiSound.play('buttonClick');

    buttonClickScaleTween(ref.current);
    openPopup({ name: 'QuickBetsPopup' });
  };

  return (
    <Container
      alpha={autoPlayStarted ? 0.7 : 1}
      name="betSelectButton"
      ref={ref}
      interactive={!autoPlayStarted}
      pointerdown={pointerDown}
      x={100}
    >
      <Sprite
        anchor={0.5}
        image={manifest.assets.autobetButtonBg}
        name={'autobetButtonBg'}
      />
      <Sprite
        anchor={0.5}
        y={-5}
        image={manifest.assets.betSelectIconV2}
        name="betSelectIconV2"
      />
    </Container>
  );
};

export default BetSelectButton;
