import { sound as PixiSound } from '@pixi/sound';

const CROSSFADE_MS = 900;
const SKIP_FADE_MS = 250;
const STEP_MS = 30;
const HIT_VOLUME = 0.8;

// The music and transition effects of one big win show. The old track is faded
// out under the new one, so there is no hole between two tiers.
export const createWinSounds = () => {
  let track = null;
  const fades = new Set();
  const used = new Set();

  const play = (alias, options) => {
    used.add(alias);
    return PixiSound.play(alias, options);
  };

  const fadeOut = duration => {
    const instance = track;
    track = null;
    // still loading: play() gave a promise, not something with a volume
    if (!instance || instance.then) return;

    const from = instance.volume;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += STEP_MS;
      instance.volume = from * Math.max(0, 1 - elapsed / duration);
      if (elapsed >= duration) {
        clearInterval(timer);
        fades.delete(timer);
        instance.stop();
      }
    }, STEP_MS);
    fades.add(timer);
  };

  return {
    rise: () => play('winRise', { volume: HIT_VOLUME }),
    // `upgrade` is false for the first tier, which has nothing to take over from
    tier: (alias, upgrade) => {
      fadeOut(CROSSFADE_MS);
      if (upgrade) play('winUp', { volume: HIT_VOLUME });
      track = play(alias);
    },
    skip: () => {
      fadeOut(SKIP_FADE_MS);
      PixiSound.stop('winRise');
      play('winEnd');
    },
    stop: () => {
      fades.forEach(clearInterval);
      fades.clear();
      used.forEach(alias => PixiSound.stop(alias));
      track = null;
    },
  };
};
