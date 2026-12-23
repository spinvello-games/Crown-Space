import { GAME_STATUSES } from '../../constants';

export default {
  setInitialState: (state, { payload }) => {
    state.gameData = payload;
    state.bet = payload.defaultBetAmount || payload.quickBets?.[0];
    state.gameDataLoaded = true;
    state.gameStatus = GAME_STATUSES.START;
  },
  setAssetsLoading: (state, { payload }) => {
    state.assetsLoading = payload;
  },
  setToken: (state, { payload }) => {
    state.token = payload;
  },
  setRefreshToken: (state, { payload }) => {
    state.refreshToken = payload;
  },
  setBet: (state, { payload }) => {
    state.bet = payload;
  },
  setPopupName: (state, { payload }) => {
    state.popup.name = payload;
  },
  setAutoPlayCount: (state, { payload }) => {
    state.autoPlay.count = payload;
  },
  decrementAutoPlayCount: state => {
    state.autoPlay.count -= 1;
    if (state.autoPlay.count < 1) {
      state.autoPlay.started = false;
    }
  },
  setAutoPlayStarted: (state, { payload }) => {
    state.autoPlay.started = payload;
  },
  setBalance: (state, { payload }) => {
    state.gameData.balance = payload;
  },
  setLoadingPercentage: (state, { payload }) => {
    state.loadingPercentage = payload;
  },
  setWinOdd: (state, { payload }) => {
    state.winOdd = payload;
  },
  setRulesOpened: (state, { payload }) => {
    state.rulesOpened = payload;
  },
  setSoundIsOn: (state, { payload }) => {
    state.soundIsOn = payload;
  },
};
