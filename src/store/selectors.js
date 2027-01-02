import store, { actions } from '../store';
import { BIG_WIN_ODD } from '../constants';
const { getState } = store;

const { state } = getState();
const selectBalance = state => state.balance;

export const selectBetButtonData = () => {
  const { isBetButtonPressed } = getState();

  return { isBetButtonPressed };
};
export const selectReelsMovmentSpeed = () => {
  const { reelsMovementSpeed } = getState();
  return reelsMovementSpeed;
};
export const selectWinData = () => {
  const { winData, expandingWilds } = getState();
  return { winDatas: winData || [], expandingWilds: expandingWilds || [] };
};
export const selectIsAutoPlaying = () => {
  const { autoPlay } = getState();
  return Boolean(autoPlay?.started && autoPlay?.count);
};
export const selectIsBigWin = () => getState().winOdd >= BIG_WIN_ODD;
export const selecGameStatus = () => {
  const { gameStatus } = getState();
  return gameStatus;
};

export const selectgameDataMatrix = () => {
  const {
    gameData: { matrix },
  } = getState();

  return { matrix };
};
export const selecIsForceStop = () => {
  const {
    gameData: { isForceStop },
  } = getState();

  return isForceStop;
};
