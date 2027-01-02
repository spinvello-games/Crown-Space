import { invoke, isConnectionAlive } from "./index";
import { getQueryParams } from "../../helpers";
import {
  handleRedirectToExitPage,
  openPopup,
  setRefreshToken,
  setToken,
  setGameResult,
} from "../../controllers";
import { generateMockSpin } from "../mockDataService";
import { selectReelsMovmentSpeed } from "../../store/selectors";
import { reelmovmentSpeed } from "../../constants";
const { GameName, isDemo, PartnerId, OneTimeToken } = getQueryParams();

export const handleFetchRefreshToken = ({ refreshToken, token }) => {
  fetch(
    `https://launcher.yogames.win/api/token/refresh?refreshToken=${refreshToken}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      method: "POST",
    },
  )
    .then((resp) => resp.json())
    .then((resp) => {
      if (resp?.result?.accessToken) {
        setToken(resp?.result?.accessToken);
        setRefreshToken(resp?.result?.refreshToken);
      } else {
        handleRedirectToExitPage();
      }
    });
};

export const getToken = () => {
  if (isDemo) {
    return "demo";
  }

  return fetch(
    `https://launcher.yogames.win/api/token/otp?oneTimeToken=${OneTimeToken}`,
  )
    .then((resp) => {
      return resp.json();
    })
    .then((data) => {
      if (data?.result?.accessToken) {
        setToken(data?.result?.accessToken);
        setRefreshToken(data?.result?.refreshToken);
        return data?.result?.accessToken;
      } else {
        handleRedirectToExitPage();
      }
    });
};

export const getInitialState = () => {
  // TODO: change GameName after have correct game name.
  invoke("InitialState", { GameName: "ShiningCrown20", isDemo, PartnerId });
};

export const sendBet = ({ bet }) => {
  const mockMode = new URLSearchParams(window.location.search).get('Mode') !== 'real';

  if (mockMode) {
    const isTurbo = selectReelsMovmentSpeed() === reelmovmentSpeed.FAST;
    window.setTimeout(
      () => {
        setGameResult(generateMockSpin(bet));
      },
      isTurbo ? 100 : 650
    );
    return;
  }

  const payload = {
    ActionType: "Spin",
    Model: {
      Amount: bet,
      SpinData: { BuyBonus: false, DoubleChance: false },
    },
  };
  if (!isConnectionAlive()) {
    openPopup({ name: "ErrorPopup" });
    return;
  }

  invoke("GameAction", payload);
};

export const mockBet = ({ bet }) => {
  const spinResult = generateMockSpin(bet);
  setGameResult(spinResult);
};
