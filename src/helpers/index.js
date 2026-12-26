import * as TWEEN from '@tweenjs/tween.js';
import { SOUND_KEY } from '../constants';
import { sound as PixiSound } from '@pixi/sound';
import { setSound } from '../controllers/dispatcherFunctions';
import { translations } from '../../public/translations';

export const buttonClickScaleTween = button => {
  new TWEEN.Tween({ scale: 1 })
    .to({ scale: 0.9 }, 100)
    .yoyo(true)
    .repeat(1)
    .onUpdate(({ scale }) => {
      // a button can unmount while still animating, e.g. menu items
      if (button.destroyed) return;
      button.scale.x = scale;
      button.scale.y = scale;
    })
    .onComplete(() => {})
    .start();
};

export const getQueryParams = () => {
  const params = new URLSearchParams(window.location.search);
  const result = {};

  for (const [key, value] of params.entries()) {
    result[key] = value;
  }

  if (result.Mode) {
    result.isDemo = result.Mode !== 'real';
  }
  return result;
};

export const formatNumber = (value, precision = 2) => {
  if (value === null || value === undefined || value === '') return '0';

  let str = String(value).replace(',', '.');

  let [int, frac = ''] = str.split('.');

  if (precision >= 0) {
    frac = frac.slice(0, precision);
  }

  int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return precision > 0 && frac ? `${int}.${frac}` : int;
};

export const isSoundEnabled = () => {
  const value = localStorage.getItem(SOUND_KEY);
  return value === null ? true : value === 'true';
};
export const setSoundEnabled = enabled => {
  if (enabled) {
    setSound(true);
    PixiSound.unmuteAll();
  } else {
    setSound(false);
    PixiSound.muteAll();
  }
  localStorage.setItem(SOUND_KEY, String(enabled));
};
export const toggleSound = () => {
  const newValue = !isSoundEnabled();
  setSoundEnabled(newValue);
  return newValue;
};
export const easeInQuad = x => {
  return 1 - Math.pow(1 - x, 5);
};
export const cubicBezier = (p1x, p1y, p2x, p2y) => {
  return function (t) {
    const cx = 3 * p1x;
    const bx = 3 * (p2x - p1x) - cx;
    const ax = 1 - cx - bx;

    const cy = 3 * p1y;
    const by = 3 * (p2y - p1y) - cy;
    const ay = 1 - cy - by;

    function sampleCurveX(t) {
      return ((ax * t + bx) * t + cx) * t;
    }

    function sampleCurveY(t) {
      return ((ay * t + by) * t + cy) * t;
    }

    function sampleCurveDerivativeX(t) {
      return (3 * ax * t + 2 * bx) * t + cx;
    }

    // Newton–Raphson to solve X for given t
    let x = t;
    for (let i = 0; i < 5; i++) {
      const dx = sampleCurveX(x) - t;
      if (Math.abs(dx) < 1e-6) break;
      const d = sampleCurveDerivativeX(x);
      if (Math.abs(d) < 1e-6) break;
      x -= dx / d;
    }

    return sampleCurveY(x);
  };
};

export function getStr(key, culture = 'en') {
  return translations[culture]?.[key] || translations['en']?.[key] || key;
}
