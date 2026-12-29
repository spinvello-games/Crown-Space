import { manifest } from "../resources";
import { loadAssets } from "../services/loadAssets";
import store, { actions } from "../store";
import {
  handleFetchRefreshToken,
  sendBet,
} from "../services/connectionService/requests";
import { getQueryParams, toggleSound } from "../helpers";
import SharedDataService from "../services/sharedDataService";
import { sound as PixiSound } from "@pixi/sound";
import { BIG_WIN_ODD, SOUND_KEY } from "../constants";

const { dispatch, getState } = store;
let timeout = null;
export const initAssets = async () => {
  const beforeLoadAsets = {
    ...manifest.assets,
    ...manifest.spines,
    ...manifest.fonts,
    ...manifest.bitmap,
  };
  manifest.sounds.forEach((sound) => {
    PixiSound.add(sound.name, {
      url: sound.path,
      preload: Boolean(sound.preload),
    });
  });

  await loadAssets(beforeLoadAsets);
};

export const setLastWin = () => {
  const { totalWin } = getState()?.gameData;
  if (totalWin) {
    dispatch(actions.setLastWin(totalWin));
  }
};

export const setInitialState = (payload) => {
  dispatch(actions.setInitialState(payload));
};
export const setToken = (payload) => dispatch(actions.setToken(payload));
export const setRefreshToken = (payload) =>
  dispatch(actions.setRefreshToken(payload));
export const setBet = (payload) => dispatch(actions.setBet(payload));
export const setAutoPlayCount = (payload) =>
  dispatch(actions.setAutoPlayCount(payload));
export const setAutoPlayStarted = (payload) =>
  dispatch(actions.setAutoPlayStarted(payload));

export const handleBetButtonClick = () => {
  const {
    bet,
    gameData: { balance },
  } = getState();
  if (timeout) clearTimeout(timeout);

  sendBet({ bet });
  dispatch(actions.setBalance(balance - bet));
  setLastWin();
  setWinLineWithAmount(null);
};

export const openPopup = ({ name }) => {
  dispatch(actions.setPopupName(name));
};
export const closePopup = () => {
  PixiSound.play("buttonClick");
  dispatch(actions.setPopupName(""));
};

export const setGameStatus = (status) => {
  dispatch(actions.setGameStatus(status));
};

export const setWinOdd = (odd) => {
  dispatch(actions.setWinOdd(odd));
};

export const setGameResult = (data) => {
  const { autoPlay } = getState();
  if (data) {
    if (autoPlay.count) {
      dispatch(actions.decrementAutoPlayCount());
    }

    const { result } = data;
    dispatch(actions.setMatrix(result?.result?.matrix));
    dispatch(actions.setWinData(result?.result?.additional?.wins));
    dispatch(
      actions.seExpandingWilds(result?.result?.additional?.expandingWild),
    );
    dispatch(actions.setPendingData(result));
    const resolveSpinDataOutcome = SharedDataService.get(
      "resolveSpinDataOutcome",
    );
    resolveSpinDataOutcome();
  } else {
    dispatch(actions.setMatrix(null));
    dispatch(actions.setWinData(null));
    dispatch(actions.seExpandingWilds(null));
    dispatch(actions.setPendingData(null));
  }
};

// Testing only: set to { winAmount, odd } to force a popup after every spin
// odd picks the popup: 15 = Big, 30 = Mega, 75 = Epic, 150 = Crown,
// 3000 and up = Max Win
const TEST_BIG_WIN = null;

export const setPendingDataToState = () => {
  const pendingData = getState()?.pendingData || {};
  const { balance, winAmount, odd } = { ...pendingData, ...TEST_BIG_WIN };

  if (winAmount) {
    dispatch(actions.setTotalWin(winAmount));
    setWinOdd(odd);
    if (odd >= BIG_WIN_ODD) {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        dispatch(actions.setPopupName("bigWin"));
      }, 1500);
    }
  }
  dispatch(actions.setBalance(balance));
};

export const setWinLineWithAmount = (winData) => {
  dispatch(actions.setWinLine(winData));
};

export const setRulesOpened = (value) => {
  dispatch(actions.setRulesOpened(value));
};

export const setSoundIsOn = () => {
  PixiSound.play("buttonClick");
  toggleSound();

  // dispatch(actions.setSoundIsOn());
};

export const refreshToken = () => {
  const { token, refreshToken } = getState();
  handleFetchRefreshToken({ refreshToken, token });
};

export const handleRedirectToExitPage = () => {
  const { ExitUrl } = getQueryParams();
  if (ExitUrl) {
    window.location.href = ExitUrl;
  } else {
    window.location.href =
      "https://launcher.yogames.win?partnerId=1&currency=USD&culture=en&gameName=RoyalCrown&mode=real&token=663e28ab467f0f2c4b813bd0";
  }
};
