import { Container, Sprite, Text } from '@pixi/react';
import { manifest } from '../../../resources';
import { useRef } from 'react';
import { buttonClickScaleTween } from '../../../helpers';
import { openPopup } from '../../../controllers';
import { useSelector } from 'react-redux';
import { TextStyle } from 'pixi.js';
import { sound as PixiSound } from '@pixi/sound';

const autoPlayCountText = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 14,
  fill: 'white',
});

const AutoBetButton = () => {
  const { autoPlayCount, autoPlayStarted } = useSelector(state => {
    return {
      autoPlayCount: state?.autoPlay?.count,
      autoPlayStarted: state?.autoPlay?.started,
    };
  });
  const ref = useRef(null);
  const pointerDown = () => {
    PixiSound.play('buttonClick');
    buttonClickScaleTween(ref.current);
    openPopup({ name: 'AutoPlayPopup' });
  };

  return (
    <Container
      alpha={autoPlayStarted ? 0.7 : 1}
      ref={ref}
      interactive={!autoPlayStarted}
      pointerdown={pointerDown}
      name="autobetButton"
      x={-100}
    >
      <Sprite
        anchor={0.5}
        image={manifest.assets.autobetButtonBg}
        name={'autobetButtonBg'}
      />
      <Sprite
        anchor={0.5}
        y={-5}
        image={manifest.assets.autoBetIcon}
        name={'autoBetIcon'}
      />
      {!autoPlayStarted && !!autoPlayCount && (
        <Text
          text={autoPlayCount}
          style={autoPlayCountText}
          anchor={0.5}
          x={15}
          y={-20}
        />
      )}
    </Container>
  );
};

export default AutoBetButton;
