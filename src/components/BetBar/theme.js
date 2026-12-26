import { isMobileDevice } from '../../constants';

// Studio bet panel: change the colours here to re-skin it for another game
export const colors = {
  accent: '#ffc52e',
  accentLight: '#fff1a8',
  accentDark: '#d07800',
  onAccent: '#1a1030',
  text: '#ffffff',
  muted: '#aaa4cc',
  panel: 0x2a2358,
  panelDark: 0x0a0818,
};

// scene positions of every control
export const layout = isMobileDevice
  ? {
      // console: stepper and buttons share one rounded panel
      panel: { x: 10, y: 454, width: 355, height: 154, radius: 32 },
      minus: { x: 102, y: 479, size: 36 },
      bet: { x: 188, y: 479, width: 108, height: 36 },
      plus: { x: 274, y: 479, size: 36 },
      quick: { x: 343, y: 634, size: 42 },
      spin: { x: 188, y: 554, size: 102 },
      auto: { x: 92, y: 554, size: 44 },
      turbo: { x: 284, y: 554, size: 44 },
      menu: { x: 32, y: 634, size: 42 },
      close: { x: 344, y: 630, size: 40 },
      balance: { x: 188, y: 634, align: 0.5 },
      menuPanel: { x: 110, y: 578 },
      quickPopup: { x: 188, bottom: 456, width: 351 },
      win: { x: 38, y: 416, width: 299, height: 30 },
      winText: { x: 188, y: 392, scale: 1 },
      lineInfo: { x: 188, scale: 0.9 },
    }
  : {
      panel: { x: 90, y: 614, width: 1100, height: 92 },
      menu: { x: 146, y: 660, size: 56 },
      balance: { x: 196, y: 660, align: 0 },
      minus: { x: 486, y: 660, size: 58 },
      bet: { x: 617, y: 660, width: 190, height: 66 },
      plus: { x: 748, y: 660, size: 58 },
      quick: { x: 826, y: 660, size: 58 },
      turbo: { x: 954, y: 660, size: 62 },
      auto: { x: 1030, y: 660, size: 62 },
      spin: { x: 1160, y: 648, size: 134 },
      close: { x: 1232, y: 665, size: 52 },
      menuPanel: { x: 214, y: 572 },
      quickPopup: { x: 617, bottom: 606, width: 440 },
      // big win centred under the board, line win in the bar below it
      win: { x: 390, y: 579, width: 500, height: 32 },
      winText: { x: 640, y: 558, scale: 1 },
      lineInfo: { x: 640, scale: 1.2 },
    };
