export default {
  setGameStatus: (state, { payload }) => {
    state.gameStatus = payload;
  },
  setIsBetButtonPressed: (state, { payload }) => {
    state.isBetButtonPressed = payload;
  },
  setReelsMovementSpeed: (state, { payload }) => {
    state.reelsMovementSpeed = payload;
  },
  setWinData: (state, { payload }) => {
    state.winData = payload;
  },
  seExpandingWilds: (state, { payload }) => {
    state.expandingWilds = payload;
  },
  setWinLine: (state, { payload }) => {
    state.winLine = payload;
  },
  setMatrix: (state, { payload }) => {
    state.gameData.matrix = payload;
    // [
    //   [6, 6, 5],
    //   [6, 5, 5],
    //   [6, 6, 6],
    //   [8, 8, 1],
    //   [5, 5, 3],
    // ];
  },
  setTotalWin: (state, { payload }) => {
    state.gameData.totalWin = payload;
  },
  setLastWin: (state, { payload }) => {
    state.gameData.lastWin = payload;
    state.gameData.totalWin = null;
  },
  setPendingData: (state, { payload }) => {
    state.pendingData = payload;
  },
  setIsForceStop: (state, { payload }) => {
    state.gameData.isForceStop = payload;
  },
};
