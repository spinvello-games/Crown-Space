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
  const iconsHeight = 67;

  const iconsDistance = 1;
  const rows = slotParams.board.height;
  const finalPositions = [165, 232, 300];
  const topLine = Math.floor(finalPositions[0] - iconsHeight / 2);
  const columnPositions = [42, 115, 188, 261, 334];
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
  fast: 300,
};
export const REEL_STOP_DELAYS_BY_SPEED = {
  slow: 300,
  medium: 200,
  fast: 300,
};
