import { paylinesData } from '../../../paylines';
import { crownIconNum, GAME_STATUSES, iconStates } from '../../constants';
import {
  selectgameDataMatrix,
  selectIsAutoPlaying,
  selectIsBigWin,
  selectWinData,
} from '../../store/selectors';
import { setGameStatus, setWinLineWithAmount } from '../../controllers';
import { StandardSpinManager } from '../spinManagerClass';
import { initRope, startRope, stopRope } from '../ropeService/rope';
import { sound as PixiSound } from '@pixi/sound';
import SharedDataService from '../sharedDataService';

const boardWidth = 5;
const boardHeight = 3;

// how long a win stays highlighted while the spin button is held
const HOLD_WIN_TIME = 500;
// the big win popup opens 1500 ms after the reels stop, wait until it is there
const HOLD_BIG_WIN_TIME = 1600;

let iterations = 0;
let nextLineTimeout = null;
// changes on every stopWin, so that an interrupted win show does not go on
let winRun = 0;

// scatters are not tied to a payline, so their positions come from the matrix
const getScatterPattern = symbol => {
  const { matrix } = selectgameDataMatrix();

  return matrix.flatMap((reel, col) =>
    reel.flatMap((iconNum, row) => (iconNum === symbol ? [{ col, row }] : []))
  );
};

// line 0 is a scatter win
const getWinPattern = ({ line, symbol }) =>
  line === 0 ? getScatterPattern(symbol) : paylinesData.paylines[line];

const highlightWin = winData =>
  getWinPattern(winData)
    .slice(0, winData.count)
    .map(({ col, row }) =>
      StandardSpinManager.getActualIcon(col, row)?.changeState(iconStates.win)
    );

export const handleWins = winDatas => {
  const winData = winDatas[iterations % winDatas.length];
  setWinLineWithAmount(winData); // for show win line on board bottom

  if (winData.line === 0) {
    stopRope();
  } else {
    startRope(getWinPattern(winData));
  }

  handleNoWin();
  highlightWin(winData);

  iterations++;
  nextLineTimeout = setTimeout(() => {
    handleWins(winDatas);
  }, 1750);
};

const handleNoWin = () => {
  for (let i = 0; i < boardHeight; i++) {
    for (let j = 0; j < boardWidth; j++) {
      const icon = StandardSpinManager.getActualIcon(j, i);
      if (icon) {
        icon.changeState(iconStates.noWin);
      }
    }
  }
};

// highlights the symbols of every win at once
const highlightAllWins = winDatas => {
  PixiSound.play('win');
  return winDatas.flatMap(highlightWin);
};

const showAllWins = winDatas => {
  return new Promise(resolve => {
    const winIcons = highlightAllWins(winDatas);
    if (!winIcons.length) resolve();

    winIcons.forEach(winIcon => {
      winIcon.addListener('complete', () => {
        winIcon.clearListeners();
        resolve();
      });
    });
  });
};

const isHoldSpin = () => SharedDataService.get('isHoldSpin');

// autoplay and hold spin start the next spin by themselves, so they have to
// leave time to see the result; a manual spin is never delayed
export const shouldPauseOnResult = () =>
  Boolean(isHoldSpin()) || selectIsAutoPlaying();

// no line by line show while the button is held, only the highlight
const showHoldWin = winDatas => {
  highlightAllWins(winDatas);
  return new Promise(resolve => {
    setTimeout(resolve, selectIsBigWin() ? HOLD_BIG_WIN_TIME : HOLD_WIN_TIME);
  });
};

export const startWin = columns => {
  const { winDatas } = selectWinData();
  if (!winDatas.length) return false;

  handleNoWin();
  initRope();

  const run = winRun;
  const isPaused = shouldPauseOnResult();
  // no spin until the expanding crowns are done
  if (!isPaused) setGameStatus(GAME_STATUSES.STOP);

  handleExpandWildAction(columns).then(() => {
    if (run !== winRun) return;
    // from here on the next spin may interrupt the win show at any moment
    if (!isPaused) setGameStatus(GAME_STATUSES.START);

    const showWin = isHoldSpin() ? showHoldWin : showAllWins;
    showWin(winDatas).then(() => {
      if (run !== winRun) return;

      // released in the meantime: show the lines as usual
      if (showWin === showHoldWin && isHoldSpin()) {
        setGameStatus(GAME_STATUSES.START);
        return;
      }

      iterations = 0;
      handleWins(winDatas);
      if (!isPaused) return;

      setTimeout(() => {
        if (run === winRun) setGameStatus(GAME_STATUSES.START);
      }, 1750);
    });
  });

  return true;
};

export const stopWin = () => {
  winRun++;
  clearTimeout(nextLineTimeout);

  for (let i = 0; i < boardHeight; i++) {
    for (let j = 0; j < boardWidth; j++) {
      const icon = StandardSpinManager.getActualIcon(j, i);
      if (icon) {
        icon.children[0].clearListeners();
        icon.changeState(iconStates.idle, 1);
      }
    }
  }
  stopRope();
};

const expandIcon = icon =>
  new Promise(resolve => {
    const spine = icon.children[0];
    spine.play('appear');
    spine.addListener('complete', () => {
      spine.clearListeners();
      icon.changeIcon(crownIconNum);
      setTimeout(resolve, 50);
    });
  });

// resolves at once when there is nothing to expand
const handleExpandWildAction = columns => {
  const { expandingWilds } = selectWinData();
  const iconsToExpand = expandingWilds.flatMap((wild, index) =>
    wild === crownIconNum
      ? columns[index]._finalDrawIcons.filter(
          icon => icon.iconNumber !== crownIconNum
        )
      : []
  );

  if (iconsToExpand.length) PixiSound.play('expandWild');

  return Promise.all(iconsToExpand.map(expandIcon));
};
