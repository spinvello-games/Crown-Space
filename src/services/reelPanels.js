import * as TWEEN from '@tweenjs/tween.js';
import { addToGameLoop } from './gameUpdaterService';

// Animations of the framed panel behind each reel (Board component).
// The game logic calls these: a panel breathes while its reel spins and shines
// now and then while it rests.

const panels = [];

// an own group on a real millisecond clock: the shared TWEEN clock of
// GameWrapper runs so fast that tweens on it finish within one frame
const group = new TWEEN.Group();

// idle: every 10 seconds of rest a shine travels from the left reel to the
// right one and spills over the borders
const IDLE_EVERY = 10000; // ms
const SHINE_DURATION = 900; // ms, one reel
const SHINE_STEP = 200; // ms, delay from a reel to the next
let restingSince = performance.now();

const shine = (time, index) => {
  const rested = time - restingSince;
  if (rested < IDLE_EVERY) return 0;
  const t = (rested % IDLE_EVERY) - index * SHINE_STEP;
  if (t < 0 || t > SHINE_DURATION) return 0;
  return Math.sin((t / SHINE_DURATION) * Math.PI);
};

addToGameLoop(() => {
  const time = performance.now();
  group.update(time);
  panels.forEach((panel, i) => {
    if (panel.halo) panel.halo.alpha = panel.spinning ? 0 : shine(time, i);
  });
}, group);

export const registerPanel = (index, part, sprite) => {
  if (!sprite) return;
  panels[index] = panels[index] || { tweens: [] };
  panels[index][part] = sprite;
  if (part === 'frame') panels[index].scale = sprite.scale.x;
};

// zoom: 1 is the normal size, light: glow 0..1
const apply = (panel, { zoom, light }) => {
  [panel.frame, panel.glow].forEach(sprite => {
    sprite.scale.set(panel.scale * zoom);
  });
  panel.glow.alpha = light;
};

const rest = { zoom: 1, light: 0 };

const reset = panel => {
  panel.tweens.forEach(t => t.stop());
  panel.tweens = [];
  apply(panel, rest);
};

const tween = (panel, from, to, duration, { delay = 0, repeat = 0 } = {}) => {
  const state = { ...from };
  const t = new TWEEN.Tween(state, group)
    .to(to, duration)
    .delay(delay)
    .yoyo(true)
    .repeat(repeat)
    .easing(TWEEN.Easing.Sinusoidal.InOut)
    .onUpdate(() => apply(panel, state))
    .start(performance.now());
  panel.tweens.push(t);
  return t;
};

// spin start: the panels dip one after another, then breathe while spinning
export const spinPanels = () => {
  panels.forEach((panel, i) => {
    reset(panel);
    panel.spinning = true;
    tween(panel, rest, { zoom: 0.96, light: 0.45 }, 120, {
      delay: i * 50,
      repeat: 1,
    }).onComplete(() => {
      tween(panel, rest, { zoom: 1, light: 0.3 }, 260, {
        repeat: Infinity,
      });
    });
  });
};

// reel stop: its panel goes still and the idle shine comes back
export const stopPanel = index => {
  if (!panels[index]) return;
  reset(panels[index]);
  panels[index].spinning = false;
  restingSince = performance.now(); // counts from the last stopped reel
};
