import { Texture } from 'pixi.js';
import { colors } from './theme';

const SHARP = 2;
const cache = new Map();

const cached = (key, width, height, draw) => {
  if (!cache.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = width * SHARP;
    canvas.height = height * SHARP;
    const g = canvas.getContext('2d');
    g.scale(SHARP, SHARP);
    draw(g);
    cache.set(key, Texture.from(canvas));
  }
  return cache.get(key);
};

// 24x24 line icons
const icons = {
  spin: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5',
  auto: 'M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3',
  turbo: 'M13 2L4 14h7l-1 8 9-12h-7z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  coins:
    'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  minus: 'M6 12h12',
  plus: 'M6 12h12M12 6v12',
  close: 'M6 6l12 12M18 6L6 18',
  soundOn: 'M4 9v6h4l5 4V5L8 9zM17 8a6 6 0 0 1 0 8',
  soundOff: 'M4 9v6h4l5 4V5L8 9zM16 9l6 6M22 9l-6 6',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v6M12 7.5v.01',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
};

export const iconTexture = (name, size, color) =>
  cached(`${name}-${size}-${color}`, size, size, g => {
    g.scale(size / 24, size / 24);
    g.lineWidth = 2.4;
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = g.fillStyle = color;
    if (name === 'stop') g.fillRect(5, 5, 14, 14);
    else g.stroke(new Path2D(icons[name]));
  });

const GLOW = 16; // room around the spin button

// round button backgrounds: ghost (dark), ring (accent border), spin
export const discTexture = (kind, size) =>
  cached(`disc-${kind}-${size}`, size + GLOW * 2, size + GLOW * 2, g => {
    const c = size / 2 + GLOW;
    const circle = radius => {
      g.beginPath();
      g.arc(c, c, radius, 0, Math.PI * 2);
    };
    if (kind === 'spin') {
      const fill = g.createRadialGradient(
        c - size * 0.15,
        c - size * 0.2,
        0,
        c,
        c,
        size / 2
      );
      fill.addColorStop(0, colors.accentLight);
      fill.addColorStop(0.55, colors.accent);
      fill.addColorStop(1, colors.accentDark);
      g.shadowColor = colors.accent;
      g.shadowBlur = GLOW * SHARP;
      circle(size / 2 - 2);
      g.fillStyle = fill;
      g.fill();
      g.shadowBlur = 0;
      g.lineWidth = Math.max(3, size * 0.035);
      g.strokeStyle = 'rgba(255,255,255,0.88)';
      g.stroke();
      return;
    }
    circle(size / 2 - 1);
    const ring = kind === 'ring';
    const fill = g.createLinearGradient(0, GLOW, 0, GLOW + size);
    fill.addColorStop(0, ring ? '#3b3566' : 'rgba(16,12,36,0.85)');
    fill.addColorStop(1, ring ? '#1c1838' : 'rgba(10,8,24,0.85)');
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = ring ? 2 : 1.5;
    g.strokeStyle = ring ? colors.accent : 'rgba(255,255,255,0.28)';
    g.stroke();
  });
