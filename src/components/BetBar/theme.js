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
      panel: { x: 10, y: 402, width: 355, height: 70 },
      minus: { x: 46, y: 437, size: 48 },
      bet: { x: 143, y: 437, width: 128, height: 48 },
      plus: { x: 240, y: 437, size: 48 },
      quick: { x: 321, y: 437, size: 48 },
      spin: { x: 188, y: 540, size: 116 },
      auto: { x: 70, y: 540, size: 58 },
      turbo: { x: 306, y: 540, size: 58 },
      menu: { x: 40, y: 628, size: 42 },
      close: { x: 344, y: 630, size: 40 },
      balance: { x: 188, y: 628, align: 0.5 },
      menuPanel: { x: 110, y: 572 },
      quickPopup: { x: 188, bottom: 396, width: 351 },
      win: { x: 8, y: 359, width: 359, height: 34 },
      winText: { x: 355, scale: 0.85 },
      lineInfo: { x: 125, scale: 0.85 },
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
      win: { x: 330, y: 564, width: 620, height: 40 },
      winText: { x: 928, scale: 1.2 },
      lineInfo: { x: 505, scale: 1.2 },
    };
