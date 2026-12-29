import { Container } from '@pixi/react';
import { Rectangle } from 'pixi.js';
import store from '../../store';
import { GAME_STATUSES } from '../../constants';
import { StandardSpinManager } from '../../services/spinManagerClass';
import { useView } from '../../services/viewport';

const spinManager = new StandardSpinManager();

const stopReels = () => {
  const { gameStatus, popup, rulesOpened } = store.getState();

  if (gameStatus !== GAME_STATUSES.SPINNING) return;
  if (popup.name || rulesOpened) return;
  // the status stays "spinning" while a win is shown, nothing to stop then
  if (StandardSpinManager.areReelsStopped()) return;

  spinManager.forceStop();
};

// A press anywhere on the screen stops the reels. Buttons and popups are drawn
// above this area, so they get their own presses.
const ForceStopArea = () => {
  const view = useView();

  return (
    <Container
      name="force-stop-area"
      eventMode="static"
      hitArea={new Rectangle(view.x, view.y, view.width, view.height)}
      pointerdown={stopReels}
    />
  );
};

export default ForceStopArea;
