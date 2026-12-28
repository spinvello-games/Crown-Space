import { Texture } from 'pixi.js';
import { ART_SIZE } from './tiers';

// Particle and effect textures drawn once on a canvas, so the popup needs no
// extra image files.

const cache = new Map();

const createCanvas = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const cached = (key, width, height, draw) => {
  if (!cache.has(key)) {
    const canvas = createCanvas(width, height);
    draw(canvas.getContext('2d'), width, height);
    cache.set(key, Texture.from(canvas));
  }
  return cache.get(key);
};

const tracePolygon = (ctx, points) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

export const glowTexture = () =>
  cached('glow', 128, 128, ctx => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });

export const starTexture = () =>
  cached('star', 96, 96, ctx => {
    ctx.translate(48, 48);
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.quadraticCurveTo(3, -3, 46, 0);
    ctx.quadraticCurveTo(3, 3, 0, 46);
    ctx.quadraticCurveTo(-3, 3, -46, 0);
    ctx.quadraticCurveTo(-3, -3, 0, -46);
    ctx.fill();
  });

export const coinTexture = () =>
  cached('coin', 72, 72, ctx => {
    const face = ctx.createLinearGradient(8, 8, 64, 64);
    face.addColorStop(0, '#fff3a6');
    face.addColorStop(0.5, '#ffc933');
    face.addColorStop(1, '#d98a0b');
    ctx.fillStyle = '#9a5b07';
    ctx.beginPath();
    ctx.arc(36, 36, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(36, 36, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff0a0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(36, 36, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff6c2';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 ? 6 : 14;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(36 + Math.cos(angle) * radius, 36 + Math.sin(angle) * radius);
    }
    ctx.fill();
  });

export const gemTexture = () =>
  cached('gem', 48, 60, ctx => {
    const facet = (color, points) => {
      ctx.fillStyle = color;
      tracePolygon(ctx, points);
      ctx.fill();
    };
    // white and grey facets so that a tint gives the gem its colour
    facet('#ffffff', [[24, 2], [46, 18], [24, 24], [2, 18]]);
    facet('#d4d4d4', [[2, 18], [24, 24], [24, 58]]);
    facet('#9c9c9c', [[46, 18], [24, 24], [24, 58]]);
  });

export const confettiTexture = () =>
  cached('confetti', 12, 24, ctx => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(1, 1, 10, 22);
  });

export const crownTexture = () =>
  cached('crown', 72, 56, ctx => {
    const gold = ctx.createLinearGradient(0, 0, 0, 56);
    gold.addColorStop(0, '#fff2a8');
    gold.addColorStop(1, '#e09a12');
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#8a5204';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    tracePolygon(ctx, [
      [8, 46], [4, 14], [22, 28], [36, 6], [50, 28], [68, 14], [64, 46],
    ]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0364f';
    [[36, 36], [20, 38], [52, 38]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  });

export const raysTexture = () =>
  cached('rays', 512, 512, ctx => {
    const gradient = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
    gradient.addColorStop(0, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.arc(256, 256, 256, angle, angle + Math.PI / 17);
      ctx.fill();
    }
  });

export const ringTexture = () =>
  cached('ring', 256, 256, ctx => {
    ctx.strokeStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(128, 128, 104, 0, Math.PI * 2);
    ctx.stroke();
  });

// Cuts one part of the artwork (title, plaque...) into its own texture with a
// soft edge, so it can be animated on top of the full picture.
export const layerTexture = (key, source, points, feather = 10) =>
  cached(key, ART_SIZE, ART_SIZE, ctx => {
    // A shadow cast from an off-canvas shape gives a blurred mask on every browser
    const offset = ART_SIZE * 2;
    ctx.shadowColor = '#000';
    ctx.shadowBlur = feather;
    ctx.shadowOffsetX = offset;
    tracePolygon(ctx, points.map(([x, y]) => [x - offset, y]));
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(source, 0, 0, ART_SIZE, ART_SIZE);
  });
