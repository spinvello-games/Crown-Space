import store, { actions } from '../store';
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
  const { winData, expandingWilds, autoPlay } = getState();
  return { winDatas: winData, expandingWilds, autoPlay };
};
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
