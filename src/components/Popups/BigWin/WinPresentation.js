import {
  BLEND_MODES,
  BitmapText,
  Container,
  Graphics,
  Sprite,
  Ticker,
} from 'pixi.js';
import AnimatedPicture, { createStillPart } from './AnimatedPicture';
import { CHARACTERS } from './characters';
import { ART_SIZE, INTRO_SECONDS } from './tiers';
import {
  coinTexture,
  confettiTexture,
  crownTexture,
  gemTexture,
  glowTexture,
  layerTexture,
  raysTexture,
  ringTexture,
  starTexture,
} from './textures';

const HOLD_SECONDS = 2.5;
const OUTRO_SECONDS = 0.35;
const SWAP_SECONDS = 0.35;
// how long before an upgrade `onRise` fires, the length of the rising sweep
const RISE_SECONDS = 0.7;
const NUMBER_MAX_WIDTH = 540;
const CONFETTI_COLORS = [0xffd84d, 0xff5fa2, 0x6fe3ff, 0xb98bff, 0x7dff9b];

const random = (min, max) => min + Math.random() * (max - min);
const clamp = value => Math.max(0, Math.min(1, value));
const easeOutQuad = t => 1 - (1 - t) * (1 - t);
const easeInBack = t => t * t * (2.7 * t - 1.7);
const easeOutBack = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const easeOutElastic = t =>
  t <= 0 || t >= 1
    ? clamp(t)
    : 2 ** (-9 * t) * Math.sin(((t * 10 - 0.75) * Math.PI * 2) / 3.2) + 1;

const createSprite = (texture, { x = 0, y = 0, tint, add, alpha, scale } = {}) => {
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.position.set(x, y);
  if (tint !== undefined) sprite.tint = tint;
  if (add) sprite.blendMode = BLEND_MODES.ADD;
  if (alpha !== undefined) sprite.alpha = alpha;
  if (scale !== undefined) sprite.scale.set(scale);
  return sprite;
};

// The whole big win show: entrance, upgrades through the tiers while counting,
// and exit. It owns no sound and no store access; the React wrapper wires those
// through callbacks.
export default class WinPresentation extends Container {
  // `stages` are the tiers to go through, `values` the counter at the end of each
  constructor({
    stages,
    textures,
    values,
    view,
    onStage,
    onRise,
    onSkip,
    onDone,
  }) {
    super();
    this.stages = stages;
    this.textures = textures;
    this.values = values;
    this.amount = values[values.length - 1];
    this.view = view;
    this.onStage = onStage;
    this.onRise = onRise;
    this.onSkip = onSkip;
    this.onDone = onDone;

    this.stageIndex = 0;
    this.tier = stages[0];
    this.time = 0;
    this.stageStart = 0;
    this.risen = false;
    this.finishedAt = null;
    this.outroAt = null;
    this.particles = [];
    this.coinDebt = 0;
    this.nextFirework = 1;
    this.nextGlint = INTRO_SECONDS;
    this.done = false;

    this.buildBackdrop();
    this.artLayer = new Container();
    this.addChild(this.artLayer);
    this.buildArt();
    this.buildOverlay();
    this.resize(view);
    this.burst(40);
    this.update(0);

    this.ticker = new Ticker();
    this.ticker.add(() =>
      this.update(Math.min(this.ticker.deltaMS / 1000, 0.05))
    );
    this.ticker.start();
  }

  buildBackdrop() {
    this.backdrop = new Container();
    this.halo = createSprite(glowTexture(), { add: true });
    this.rays = createSprite(raysTexture(), { add: true });
    this.counterRays = createSprite(raysTexture(), { add: true });
    this.backLayer = new Container();
    this.backdrop.addChild(this.halo, this.rays, this.counterRays);
    this.addChild(this.backdrop, this.backLayer);
  }

  // Puts up the picture of the current tier
  buildArt() {
    const { tier } = this;
    const texture = this.textures[tier.key];
    this.halo.tint = tier.accent;
    this.rays.tint = tier.accent;
    const source = texture.baseTexture.resource.source;
    const half = ART_SIZE / 2;

    // `art` uses the artwork's own pixel coordinates
    this.art = new Container();
    this.art.pivot.set(half, half);

    this.picture = new AnimatedPicture(
      tier.key,
      source,
      CHARACTERS[tier.key]
    );
    this.art.addChild(this.picture);

    this.lights = tier.lights.map(([x, y]) =>
      createSprite(glowTexture(), {
        x,
        y,
        tint: 0xfff1b0,
        add: true,
        scale: 0.5,
      })
    );

    this.layers = {};
    Object.entries(tier.layers).forEach(([name, points]) => {
      const layer = new Sprite(
        layerTexture(`${tier.key}-${name}`, source, points, {
          removed: name === 'title' ? tier.antennas : [],
        })
      );
      const xs = points.map(([x]) => x);
      const ys = points.map(([, y]) => y);
      const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
      const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
      layer.anchor.set(centerX / ART_SIZE, centerY / ART_SIZE);
      layer.position.set(centerX, centerY);
      this.layers[name] = layer;
      this.art.addChild(layer);

      // the antennas reach over the title but stay with the alien
      if (name === 'title') {
        this.antennas = tier.antennas.map((outline, i) =>
          createStillPart(`${tier.key}-antenna${i}`, source, outline)
        );
        this.art.addChild(...this.antennas, ...this.lights);
      }
    });

    this.buildNumber();

    this.glintLayer = new Container();
    this.art.addChild(this.glintLayer);
    this.artLayer.addChild(this.art);
  }

  // The amount in the plaque, with copies behind it as an outline if needed
  buildNumber() {
    const { plaque, numberOutline } = this.tier;
    const createText = () => {
      const text = new BitmapText('0.00', {
        fontName: 'numbers',
        fontSize: 112,
        letterSpacing: -40,
      });
      text.anchor.set(0.5);
      return text;
    };

    this.number = new Container();
    this.number.position.set(plaque.x, plaque.y);
    if (numberOutline !== undefined) {
      [[-4, 0], [4, 0], [0, -4], [0, 4], [0, 8]].forEach(([x, y]) => {
        const edge = createText();
        edge.tint = numberOutline;
        edge.position.set(x, y);
        this.number.addChild(edge);
      });
    }
    this.number.addChild(createText());
    this.art.addChild(this.number);
  }

  // Swaps to a higher tier: the old picture bursts away as the new one lands
  showStage(index) {
    this.oldArt?.destroy({ children: true });
    this.oldArt = this.art;
    this.oldScale = this.art.scale.x;
    this.stageIndex = index;
    this.tier = this.stages[index];
    this.stageStart = this.time;
    this.risen = false;
    this.buildArt();
    this.setNumber(this.values[index - 1] ?? 0);
    this.burst(50);
    this.shockwave();
    this.onStage?.(this.tier);
  }

  buildOverlay() {
    this.frontLayer = new Container();
    this.flash = new Graphics();
    this.hit = new Graphics();
    this.hit.eventMode = 'static';
    this.hit.cursor = 'pointer';
    this.hit.on('pointerdown', () => this.tap());
    this.addChild(this.frontLayer, this.flash, this.hit);
  }

  // `view` is the visible area relative to the popup's centre, in scene units
  resize(view) {
    const { x: left, y: top } = view;
    this.bounds = {
      left,
      top,
      right: left + view.width,
      bottom: top + view.height,
    };
    this.unit = Math.min(view.width / 880, view.height / 950);

    this.flash.clear().beginFill(0xffffff).drawRect(left, top, view.width, view.height);
    this.hit.clear().beginFill(0xffffff, 0.001).drawRect(left, top, view.width, view.height);
  }

  tap() {
    if (this.time < INTRO_SECONDS || this.outroAt !== null) return;

    if (this.finishedAt === null) {
      // skipping jumps straight to the highest tier with the full amount
      this.onSkip?.();
      const last = this.stages.length - 1;
      if (this.stageIndex < last) {
        this.onStage = null;
        this.showStage(last);
      }
      this.finish();
    } else if (this.time - this.finishedAt > 0.4) {
      this.outroAt = this.time;
    }
  }

  setNumber(value) {
    const text = value.toFixed(2);
    this.number.children.forEach(child => {
      child.text = text;
      child.updateText();
    });
    const width = this.number.children.at(-1).textWidth;
    this.numberFit = width > NUMBER_MAX_WIDTH ? NUMBER_MAX_WIDTH / width : 1;
  }

  finish() {
    this.finishedAt = this.time;
    this.setNumber(this.amount);
    this.burst(60);
    this.shockwave();
  }

  spawn(layer, texture, options) {
    const {
      x, y, vx = 0, vy = 0, gravity = 0, life = 2, size = 1,
      spin = 0, flip = 0, tint, add, grow = 0, twinkle = false,
    } = options;
    const sprite = createSprite(texture, { x, y, tint, add, scale: size });
    sprite.rotation = twinkle ? 0 : random(0, Math.PI * 2);
    layer.addChild(sprite);
    this.particles.push({
      sprite, vx, vy, gravity, life, size, spin, flip, grow, twinkle, age: 0,
    });
  }

  // Coins, gems and confetti thrown out of the middle of the popup
  burst(count) {
    const u = this.unit;
    for (let i = 0; i < count; i++) {
      const angle = random(-Math.PI, 0);
      const speed = random(350, 900) * u;
      const roll = Math.random();
      const base = {
        x: random(-80, 80) * u,
        y: random(0, 120) * u,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 1100 * u,
        life: random(1.3, 2.2),
      };
      const layer = i % 3 ? this.backLayer : this.frontLayer;

      if (roll < 0.45) {
        this.spawn(layer, coinTexture(), { ...base, size: random(0.5, 0.9) * u, flip: random(5, 11) });
      } else if (roll < 0.6) {
        this.spawn(layer, this.tier.crowns ? crownTexture() : gemTexture(), {
          ...base,
          size: random(0.6, 1) * u,
          tint: this.tier.crowns ? undefined : this.tier.gems,
          spin: random(-3, 3),
        });
      } else {
        this.spawn(layer, confettiTexture(), {
          ...base,
          size: random(0.6, 1.1) * u,
          tint: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          spin: random(-7, 7),
          flip: random(6, 14),
        });
      }
    }
  }

  shockwave() {
    this.spawn(this.backLayer, ringTexture(), {
      x: 0,
      y: 0,
      tint: this.tier.accent,
      add: true,
      size: this.unit,
      grow: 7 * this.unit,
      life: 0.7,
    });
  }

  rain(dt) {
    const u = this.unit;
    const { left, right, top } = this.bounds;
    this.coinDebt += dt * this.tier.coinRate;

    while (this.coinDebt >= 1) {
      this.coinDebt -= 1;
      const isCoin = Math.random() < 0.75;
      this.spawn(
        Math.random() < 0.8 ? this.backLayer : this.frontLayer,
        isCoin ? coinTexture() : this.tier.crowns ? crownTexture() : gemTexture(),
        {
          x: random(left, right),
          y: top - 40 * u,
          vx: random(-40, 40) * u,
          vy: random(120, 320) * u,
          gravity: 320 * u,
          life: 3,
          size: random(0.4, 0.8) * u,
          flip: isCoin ? random(4, 10) : 0,
          spin: isCoin ? 0 : random(-2, 2),
          tint: isCoin || this.tier.crowns ? undefined : this.tier.gems,
        }
      );
    }
  }

  firework() {
    const u = this.unit;
    const { left, right, top, bottom } = this.bounds;
    const x = random(left * 0.85, right * 0.85);
    const y = random(top * 0.85, bottom * 0.2);
    const tint = Math.random() < 0.5 ? this.tier.accent : this.tier.gems;

    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const speed = random(150, 260) * u;
      this.spawn(this.backLayer, glowTexture(), {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 180 * u,
        life: random(0.7, 1.1),
        size: 0.22 * u,
        tint,
        add: true,
      });
    }
  }

  glint() {
    const [x, y] = this.tier.glints[Math.floor(Math.random() * this.tier.glints.length)];
    this.spawn(this.glintLayer, starTexture(), {
      x,
      y,
      size: random(0.7, 1.2),
      life: 0.7,
      add: true,
      twinkle: true,
    });
  }

  updateParticles(dt) {
    this.particles = this.particles.filter(particle => {
      const { sprite } = particle;
      // sparkles go away together with the picture they were on
      if (sprite.destroyed) return false;
      particle.age += dt;
      const progress = particle.age / particle.life;

      if (progress >= 1) {
        sprite.destroy();
        return false;
      }

      particle.vy += particle.gravity * dt;
      sprite.x += particle.vx * dt;
      sprite.y += particle.vy * dt;
      sprite.rotation += particle.spin * dt;

      if (particle.twinkle) {
        sprite.scale.set(particle.size * Math.sin(progress * Math.PI));
        sprite.rotation = progress * 1.2;
      } else {
        const size = particle.size + particle.grow * easeOutQuad(progress);
        sprite.scale.set(size);
        if (particle.flip) {
          sprite.scale.x = size * Math.cos(particle.age * particle.flip);
        }
        sprite.alpha = particle.grow ? 1 - progress : clamp((1 - progress) * 4);
      }
      return true;
    });
  }

  update(dt) {
    if (this.done) return;
    this.time += dt;
    const { time, unit } = this;

    this.updateCounter();

    const counting = this.finishedAt === null;
    const outro =
      this.outroAt === null ? 0 : clamp((time - this.outroAt) / OUTRO_SECONDS);

    // entrance, hover and exit
    const local = time - this.stageStart;
    const enter = easeOutElastic(clamp(local / 1.1));
    this.art.scale.set(unit * (0.2 + 0.8 * enter) * (1 - 0.6 * easeInBack(outro)));
    this.art.y = Math.sin(time * 2) * 9 * unit;
    this.art.rotation = Math.sin(time * 1.3) * 0.015;
    this.alpha = 1 - outro * outro;
    this.picture.update(local);

    if (this.oldArt) {
      const swap = clamp(local / SWAP_SECONDS);
      this.oldArt.scale.set(this.oldScale * (1 + 0.5 * easeOutQuad(swap)));
      this.oldArt.alpha = 1 - swap;
      if (swap === 1) {
        this.oldArt.destroy({ children: true });
        this.oldArt = null;
      }
    }

    // title slams in and then breathes; a second punch when counting ends
    const beat = Math.max(0, Math.sin(time * 6.5)) ** 3;
    const slam = 1 - easeOutBack(clamp((local - 0.25) / 0.45));
    const punch = counting
      ? 0
      : Math.sin(clamp((time - this.finishedAt) / 0.4) * Math.PI);
    const { title, plaque, emblem } = this.layers;

    title.scale.set(1 + Math.max(0, slam) * 0.9 + 0.022 * beat + 0.12 * punch);
    title.alpha = clamp((local - 0.25) / 0.12);
    // the title covers the whole alien while it flies in
    this.antennas.forEach(antenna => {
      antenna.alpha = clamp((1.3 - title.scale.x) / 0.1);
    });
    plaque.scale.set(1.004 + (counting ? 0.012 * beat : 0) + 0.09 * punch);
    emblem?.scale.set(1.01 + 0.025 * (1 + Math.sin(time * 3.2)) + 0.14 * punch);

    const tick = counting && time > INTRO_SECONDS ? 0.035 * beat : 0;
    this.number.scale.set((this.numberFit || 1) * (1 + tick + 0.2 * punch));

    // UFO and antenna lights chase each other
    this.lights.forEach((light, i) => {
      const wave = 0.5 + 0.5 * Math.sin(time * 7 - i * 1.3);
      light.alpha = wave;
      light.scale.set(0.35 + 0.35 * wave);
    });

    // background
    const appear = clamp(time / 0.5);
    this.halo.scale.set(unit * (8 + Math.sin(time * 3) * 0.6));
    this.halo.alpha = 0.55 * appear;
    this.rays.scale.set(unit * 3.2 * easeOutQuad(appear));
    this.rays.rotation = time * 0.25;
    this.rays.alpha = 0.45;
    this.counterRays.scale.set(unit * 2.6 * easeOutQuad(appear));
    this.counterRays.rotation = -time * 0.15;
    this.counterRays.alpha = 0.14;

    this.flash.alpha = Math.max(0, 0.8 * (1 - local / 0.35));

    if (this.outroAt === null) {
      this.rain(dt);
      if (time >= this.nextFirework) {
        this.firework();
        this.nextFirework = time + this.tier.fireworkEvery * random(0.7, 1.3);
      }
      if (time >= this.nextGlint) {
        this.glint();
        this.nextGlint = time + random(0.12, 0.3);
      }
    }
    this.updateParticles(dt);

    if (outro === 1) {
      this.done = true;
      this.onDone?.();
    }
  }

  // Moves the number along and upgrades the tier when a stage runs out
  updateCounter() {
    const { time, stageIndex } = this;

    if (this.finishedAt !== null) {
      if (this.outroAt === null && time - this.finishedAt >= HOLD_SECONDS) {
        this.outroAt = time;
      }
      return;
    }

    const isLast = stageIndex === this.stages.length - 1;
    const delay = stageIndex === 0 ? INTRO_SECONDS : 0;
    const duration = INTRO_SECONDS + this.tier.countSeconds;
    const local = time - this.stageStart;

    if (!isLast && !this.risen && local >= duration - RISE_SECONDS) {
      this.risen = true;
      this.onRise?.();
    }

    if (local >= duration) {
      if (isLast) this.finish();
      else this.showStage(stageIndex + 1);
      return;
    }

    const progress = clamp((local - delay) / (duration - delay));
    const from = stageIndex ? this.values[stageIndex - 1] : 0;
    const to = this.values[stageIndex];
    // only the last stage slows down, so the upgrades keep their momentum
    const eased = isLast ? easeOutQuad(progress) : progress;
    this.setNumber(from + (to - from) * eased);
  }

  destroy() {
    this.ticker?.destroy();
    this.ticker = null;
    this.done = true;
    super.destroy({ children: true });
  }
}
