import { isMobile } from 'pixi.js';

export const isMobileDevice = isMobile.phone;
export const sceneWidth = isMobileDevice ? 375 : 1280;
export const sceneHeight = isMobileDevice ? 667 : 720;

export const iconStates = {
  idle: 'idle',
  inactive: 'inactive',
  win: 'win',
  noWin: 'noWin',
  spin: 'spin',
  wined: 'wined',
  appear: '-appear',
  stop: 'stop',
};

export const reelmovmentSpeed = {
  SLOW: 30,
  MEDIUM: 35,
  FAST: 40,
};

export const crownIconNum = 9;
export const iconsData = {
  // '0': {file: 'emptyIcon.png', infoName:"symbol0", infoKey:'0'},
  1: {
    file: 'fanIcon.json',
    infoName: 'symbol1',
  },
  2: {
    file: 'luckyIcon.json',
    infoName: 'symbol2',
  },
  3: {
    file: 'origamiIcon.json',
    infoName: 'symbol3',
  },
  4: {
    file: 'stoneIcon.json',
    infoName: 'symbol4',
  },
  5: {
    file: 'lampIcon.json',
    infoName: 'symbol5',
  },
  6: {
    file: 'bambooIcon.json',
    infoName: 'symbol6',
  },
  7: {
    file: 'cookieIcon.json',
    infoName: 'symbol7',
  },
  8: {
    file: 'lotusIcon.json',
    infoName: 'symbol8',
  },
  9: {
    file: 'scatterIcon.json',
    infoName: 'symbol9',
  },
  10: {
    file: 'wildIcon.json',
    infoName: 'symbol10',
  },
};

export const GAME_STATUSES = {
  START: 'start',
  SPINNING: 'spinning',
  STOP: 'stop',
};

// from this multiplier up a win opens the big win popup
export const BIG_WIN_ODD = 15;

export const SOUND_KEY = 'soundEnabled';
