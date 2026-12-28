import { Container } from '@pixi/react';
import { useEffect, useRef } from 'react';
import { sound as PixiSound } from '@pixi/sound';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import { sceneHeight, sceneWidth } from '../../constants';
import { closePopup, setWinOdd } from '../../controllers';
import { getView, useView } from '../../services/viewport';
import store from '../../store';
import { getStages, getStageValues } from './BigWin/tiers';
import WinPresentation from './BigWin/WinPresentation';
import { createWinSounds } from './BigWin/sounds';

const DUCKED_MUSIC_VOLUME = 0.25;

// The popup sits in the middle of the scene, so shift the view to match
const centred = view => ({
  ...view,
  x: view.x - sceneWidth / 2,
  y: view.y - sceneHeight / 2,
});

const BigWinPopupsWrapper = () => {
  const popupRef = useRef(null);
  const showRef = useRef(null);
  const view = useView();

  useEffect(() => {
    // Read once: the next spin must not restart a show that is already running
    const { winOdd, gameData } = store.getState();
    const amount = Number(gameData?.totalWin || 0);
    const stages = getStages(winOdd);
    const textures = Object.fromEntries(
      stages.map(({ key }) => [key, getAssetsFromPixiCache(key)])
    );

    if (
      !popupRef.current ||
      !stages.length ||
      Object.values(textures).some(texture => !texture) ||
      amount <= 0
    ) {
      closePopup();
      return;
    }

    const sounds = createWinSounds();

    const show = new WinPresentation({
      stages,
      textures,
      values: getStageValues(stages, winOdd, amount),
      view: centred(getView()),
      onStage: ({ sound }) => sounds.tier(sound, true),
      onRise: sounds.rise,
      onSkip: sounds.skip,
      onDone: closePopup,
    });
    popupRef.current.addChild(show);
    showRef.current = show;

    PixiSound.volume('background', DUCKED_MUSIC_VOLUME);
    sounds.tier(stages[0].sound, false);

    return () => {
      showRef.current = null;
      show.destroy();
      sounds.stop();
      PixiSound.volume('background', 1);
      setWinOdd(null);
    };
  }, []);

  useEffect(() => {
    showRef.current?.resize(centred(view));
  }, [view]);

  return (
    <Container
      ref={popupRef}
      name="bigWinPopup"
      x={sceneWidth / 2}
      y={sceneHeight / 2}
    />
  );
};

export default BigWinPopupsWrapper;
