import { paylinesData } from '../../../paylines';
import { crownIconNum, GAME_STATUSES, iconStates } from '../../constants';
import { selectgameDataMatrix, selectWinData } from '../../store/selectors';
import { setGameStatus, setWinLineWithAmount } from '../../controllers';
import { StandardSpinManager } from '../spinManagerClass';
import { initRope, startRope, stopRope } from '../ropeService/rope';
import { sound as PixiSound } from '@pixi/sound';

const boardWidth = 5;
const boardHeight = 3;
let iterations = 0;
let nextLineTimeout = null;
let changeStatusTimeOut = null;
let interrupted = null;

export const handleWins = async winDatas => {
  const currentLineIndex = iterations % winDatas.length;
  const promises = [];
  const winData = winDatas[currentLineIndex];
  setWinLineWithAmount(winData); // for show win line on board bottom

  const winPattern = paylinesData.paylines[winData.line];
  startRope(winPattern);

  for (let j = 0; j < winData.count; j++) {
    const icon = StandardSpinManager.getActualIcon(
      winPattern[j].col,
      winPattern[j].row
    );
    if (!icon) continue;
    if (icon) {
      handleNoWin();
      // if (changeStatusTimeOut) clearTimeout(changeStatusTimeOut);
      changeStatusTimeOut = setTimeout(() => {
        icon.changeState(iconStates.win);
      }, 100);
    } else {
      icon._winData.listener = null;
      icon._winData.resolver = null;
      icon.changeState(iconStates.noWin);
    }
  }

  await Promise.all(promises);
  if (interrupted) return;
  iterations++;
  // if (winDatas.length > 1) {
  nextLineTimeout = setTimeout(() => {
    handleWins(winDatas);
  }, 1750);
  // }
};

const handleScatterWin = winDatas => {
  const { matrix } = selectgameDataMatrix();
  const arr = [];

  for (let i = 0; i < matrix.length; i++) {
    const row = matrix[i];

    for (let j = 0; j < row.length; j++) {
      const iconNum = row[j];

      if (iconNum === 10 || iconNum === 11) {
        const icon = StandardSpinManager.getActualIcon(i, j);
        arr.push({ row: j, col: i });
      }
    }
  }
  paylinesData.paylines[0] = arr;
};

const handleNoWin = () => {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) {
      const icon = StandardSpinManager.getActualIcon(j, i);
      if (icon) {
        icon.changeState(iconStates.noWin);
      }
    }
  }
};

const showAllWins = winDatas => {
  return new Promise(resolve => {
    // handleNoWin();
    PixiSound.play('win', { volume: 4 });
    for (let i = 0; i < winDatas.length; i++) {
      const winData = winDatas[i];
      if (winData.line === 0) {
        handleScatterWin(winDatas);
      }
      const winPattern = paylinesData.paylines[winData.line];
      for (let j = 0; j < winData.count; j++) {
        const icon = StandardSpinManager.getActualIcon(
          winPattern[j].col,
          winPattern[j].row
        );
        const winIcon = icon?.changeState(iconStates.win);
        winIcon.addListener('complete', () => {
          winIcon.clearListeners();
          resolve();
        });
      }
    }
  });
};

export const startWin = columns => {
  const { winDatas, autoPlay } = selectWinData();
  if (winDatas.length) {
    handleNoWin();
    initRope();
  }
  handleExpandWildAction(columns).then(() => {
    showAllWins(winDatas).then(() => {
      interrupted = false;
      iterations = 0;
      if (winDatas?.length) {
        handleWins(winDatas);
        setTimeout(() => {
          setGameStatus(GAME_STATUSES.START);
        }, 1750);
      }
    });
  });

  return !!winDatas.length;
};
export const stopWin = () => {
  clearTimeout(changeStatusTimeOut);
  clearTimeout(nextLineTimeout);
  interrupted = true;

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) {
      const icon = StandardSpinManager.getActualIcon(j, i);
      clearTimeout(nextLineTimeout);
      if (icon) {
        icon.changeState(iconStates.idle, 1);
      }
    }
  }
  stopRope();
};

const handleExpandWildAction = columns => {
  return new Promise(resolve => {
    const { winDatas, expandingWilds } = selectWinData();
    const isHasExpandWild = Boolean(
      expandingWilds.find(el => el === crownIconNum)
    );
    if (winDatas?.length > 0) {
      if (isHasExpandWild) {
        PixiSound.play('expandWild', { volume: 4 });

        expandingWilds.forEach((wild, index) => {
          if (wild === crownIconNum) {
            const collumnIcons = columns[index]._finalDrawIcons;
            collumnIcons.forEach(icon => {
              if (icon.iconNumber !== crownIconNum) {
                icon.children[0].play('appear');
                icon.children[0].addListener('complete', () => {
                  icon.changeIcon(crownIconNum);
                  setTimeout(() => {
                    resolve();
                  }, 50);
                });
              }
            });
          }
        });
      } else {
        resolve();
      }
    }
  });
};
