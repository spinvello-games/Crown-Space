import { Container, Sprite } from '@pixi/react';
import { manifest } from '../../resources';
import { useEffect, useRef } from 'react';
import SpeedModes from '../SpeedModes';
import {
  handleRedirectToExitPage,
  setRulesOpened,
  setSoundIsOn,
} from '../../controllers';
import { useSelector } from 'react-redux';
import { isMobileDevice, sceneWidth } from '../../constants';
import { sound as PixiSound } from '@pixi/sound';
import { setSound } from '../../controllers/dispatcherFunctions';
import { isSoundEnabled } from '../../helpers';

const Footer = () => {
  useEffect(() => {
    if (isSoundEnabled()) {
      PixiSound.unmuteAll();
      setSound(true);
    }
    if (!isSoundEnabled()) {
      setSound(false);
      PixiSound.muteAll();
    }
  }, []);

  const ref = useRef();
  const rulesOpened = useSelector(state => state.rulesOpened);
  const soundIsOn = useSelector(state => state.soundIsOn);

  return (
    <Container ref={ref} name="footer" y={isMobileDevice ? 634 : 50}>
      <Sprite
        alpha={rulesOpened ? 0.5 : 1}
        anchor={{ y: 1, x: 0.5 }}
        name="homeIcon"
        x={isMobileDevice ? 20 : sceneWidth - 30}
        image={manifest.assets.homeIcon}
        interactive={!rulesOpened}
        pointerdown={handleRedirectToExitPage}
      />
      <SpeedModes />
      <Container x={isMobileDevice ? 360 : 1263}>
        <Sprite
          anchor={{ y: 1, x: 1 }}
          x={isMobileDevice ? -35 : 0}
          y={isMobileDevice ? 0 : 37}
          name="soundIcon"
          alpha={rulesOpened ? 0.5 : 1}
          interactive={!rulesOpened}
          pointerdown={setSoundIsOn}
          image={
            soundIsOn
              ? manifest.assets.soundOnIcon
              : manifest.assets.soundOffIcon
          }
        />
        <Container
          interactive
          pointerdown={() => {
            PixiSound.play('buttonClick');
            setRulesOpened(!rulesOpened);
          }}
        >
          <Sprite
            y={isMobileDevice ? 0 : 70}
            anchor={{ y: 1, x: 1 }}
            name="rules-icon"
            image={
              rulesOpened ? manifest.assets.xIcon : manifest.assets.burgerIcon
            }
          />
        </Container>
      </Container>
    </Container>
  );
};

export default Footer;
