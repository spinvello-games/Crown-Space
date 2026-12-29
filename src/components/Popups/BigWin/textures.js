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

const WHOLE_ART = { x: 0, y: 0, width: ART_SIZE, height: ART_SIZE };

// Cuts one part of the artwork (title, plaque...) into its own texture with a
// soft edge, so it can be animated on top of the full picture. With a `box` the
// texture holds only that part of the artwork. The `removed` shapes are painted
// over: things that reach into the part but must not move with it.
export const layerTexture = (
  key,
  source,
  points,
  { feather = 10, box = WHOLE_ART, removed = [] } = {}
) =>
  cached(key, box.width, box.height, ctx => {
    ctx.translate(-box.x, -box.y);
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
    removed.forEach(outline => removePart(ctx, { outline, slope: 0 }));
  });

const FILL_MARGIN = 3; // pixels around a removed part, for its soft outline
const FILL_BORDER = 12; // pixels of clean picture needed around it
const MAX_CLIMB = 10; // pixels

// Whole pixels around a shape
export const getBox = (points, margin) => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.floor(Math.min(...xs) - margin);
  const y = Math.floor(Math.min(...ys) - margin);
  return {
    x,
    y,
    width: Math.ceil(Math.max(...xs) + margin) - x,
    height: Math.ceil(Math.max(...ys) + margin) - y,
  };
};

// Paints over one part with the picture around it. Every pixel is mixed from
// the nearest clean ones; sideways it follows `slope`, so that the edge of the
// cockpit goes on straight behind the removed part. The `kept` shapes are neither
// painted over nor used as a source.
const removePart = (ctx, { outline, slope }, kept = []) => {
  const box = getBox(outline, FILL_BORDER);
  const { width, height } = box;
  const getMask = (shapes, margin) => {
    const maskCtx = createCanvas(width, height).getContext('2d');
    maskCtx.translate(-box.x, -box.y);
    maskCtx.lineWidth = margin * 2;
    maskCtx.lineJoin = 'round';
    shapes.forEach(points => {
      tracePolygon(maskCtx, points);
      maskCtx.fill();
      maskCtx.stroke();
    });
    return maskCtx.getImageData(0, 0, width, height).data;
  };
  const removed = getMask([outline], FILL_MARGIN);
  const solid = getMask(kept, 0.5);
  const image = ctx.getImageData(box.x, box.y, width, height);
  const source = image.data.slice();
  const directions = [
    [-1, -slope, 3],
    [1, slope, 3],
    [0, -1, 0.1],
    [0, 1, 0.1],
  ];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      if (!removed[index + 3] || solid[index + 3] > 127) continue;

      const sum = [0, 0, 0, 0];
      let total = 0;
      directions.forEach(([stepX, stepY, priority]) => {
        let climb = 0; // goes up along the rim when it is in the way
        for (let distance = 1; ; distance++) {
          const px = x + stepX * distance;
          let py = Math.round(y + stepY * distance) - climb;
          if (px < 0 || py < 0 || px >= width || py >= height) return;
          while (stepX && climb < MAX_CLIMB && solid[(py * width + px) * 4 + 3]) {
            climb++;
            py--;
            if (py < 0) return;
          }
          const from = (py * width + px) * 4;
          if (solid[from + 3]) return;
          if (removed[from + 3]) continue;

          const weight = priority / distance ** 2;
          const alpha = source[from + 3];
          for (let i = 0; i < 3; i++) sum[i] += source[from + i] * alpha * weight;
          sum[3] += alpha * weight;
          total += weight;
          return;
        }
      });
      if (!sum[3]) continue;
      for (let i = 0; i < 3; i++) image.data[index + i] = sum[i] / sum[3];
      image.data[index + 3] = sum[3] / total;
    }
  }
  ctx.putImageData(image, box.x, box.y);
};

// The artwork without the given parts
export const stillTexture = (key, source, parts, kept) =>
  cached(key, ART_SIZE, ART_SIZE, ctx => {
    ctx.drawImage(source, 0, 0, ART_SIZE, ART_SIZE);
    parts.forEach(part => removePart(ctx, part, kept));
  });
