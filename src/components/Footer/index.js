import { useEffect } from 'react';
import GameMenu from './GameMenu';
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

  return <GameMenu />;
};

export default Footer;
