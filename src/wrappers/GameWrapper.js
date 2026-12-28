import SceneContainer from '../containers/sceneContainer';
import { Container, Graphics, useTick } from '@pixi/react';
import * as TWEEN from '@tweenjs/tween.js';
import { useSelector } from 'react-redux';
import { initAssets } from '../controllers';
import GameLoader from '../components/GameLoader';
import { loaderColors } from '../components/GameLoader/theme';
import { useEffect } from 'react';
import { manifest } from '../resources';
import { useView } from '../services/viewport';

initAssets();
let tweenTime = 0;

const GameWrapper = () => {
  const view = useView();
  useTick(delta => {
    tweenTime += delta * 1000;
    TWEEN.update(tweenTime);
  });

  const drawGraphic = graphic => {
    graphic.clear();
    graphic.beginFill(loaderColors.background);
    graphic.drawRect(view.x, view.y, view.width, view.height);
    graphic.endFill();
    return graphic;
  };

  const gameResourcesLoaded = useSelector(state => {
    return !state.assetsLoading && state.gameDataLoaded;
  });

  useEffect(() => {
    if (gameResourcesLoaded) {
      document.body.style.backgroundImage = `url(${manifest.assets.mainBg})`;
    }
  }, [gameResourcesLoaded]);

  return gameResourcesLoaded ? (
    <SceneContainer />
  ) : (
    <Container>
      <Graphics draw={drawGraphic} />
      <GameLoader />
    </Container>
  );
};

export default GameWrapper;
