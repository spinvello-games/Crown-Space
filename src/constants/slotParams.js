import { isMobileDevice } from './index';

export const slotParams = {
  iconWidth: 180,
  iconHeight: 180,
  iconsDistance: 1,
  gameWidth: 1440,
  gameHeight: 810,
  board: {
    width: 5,
    height: 3,
  },
  reelCenterXPositions: [],
  iconsCenterYPositions: [],
};

export function calculateReelParams() {
  const reverseLineOffset = 15;
  // const STOPPING_DISTANCE = 200;
  const iconsInReel = slotParams.board.height + 2;
  const iconsHeight = isMobileDevice ? 73 : 88;

  const iconsDistance = 1;
  const rows = slotParams.board.height;
  // taken from the designs: mobile in scene pixels (375 wide), web in half of
  // the 1280x720 pixels (its containers use scale 2)
  const finalPositions = isMobileDevice
    ? [166, 240, 314]
    : [82.5, 171.5, 260.5];
  const topLine = Math.floor(finalPositions[0] - iconsHeight / 2);
  const columnPositions = isMobileDevice
    ? [39.1, 113.3, 187.5, 261.7, 335.9]
    : [139.5, 229.75, 320.25, 411, 501];
  const bottomLine = rows * iconsHeight + (rows - 1) * iconsDistance;
  return {
    iconsInReel,
    iconsHeight,
    iconsDistance,
    topLine,
    columnPositions,
    bottomLine,
    takeOffLineOffset: 50,
    reverseLineOffset,
    iconMargins: { default: (iconsHeight + iconsDistance) / 2 },
    finalPositions,
  };
}

export const reelSpinningDurationBySpeed = {
  slow: 500,
  medium: 400,
  fast: 200,
};
// turbo: how the reels stop once the server has answered
export const TURBO_STOP = {
  speed: 70, // pixels per frame on the way to the result
  bounce: 5, // pixels the symbols go past their place
  reverseSteps: 2,
  settleFrames: 2,
};
export const REEL_STOP_DELAYS_BY_SPEED = {
  slow: 300,
  medium: 200,
  fast: 300,
};
