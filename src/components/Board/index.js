import { Container, Sprite } from '@pixi/react';
import { useMemo } from 'react';
import { BLEND_MODES, Texture } from 'pixi.js';
import { isMobileDevice } from '../../constants';
import { registerPanel } from '../../services/reelPanels';

// one framed panel per reel, in scene pixels
const board = isMobileDevice
  ? {
      centers: [39.1, 113.3, 187.5, 261.7, 335.9],
      y: 128,
      width: 72,
      height: 224,
      radius: 9,
      border: 2.5,
      stars: 16,
    }
  : {
      centers: [279, 459.5, 640.5, 822, 1002],
      y: 72,
      width: 175,
      height: 542,
      radius: 22,
      border: 6,
      stars: 40,
    };

const PAD = 24; // room for the glow around a panel
const SHARP = 2;

// a window into space with a gold frame
const paintReel = () => {
  const { width, height, radius, border, stars } = board;
  const canvas = document.createElement('canvas');
  canvas.width = (width + PAD * 2) * SHARP;
  canvas.height = (height + PAD * 2) * SHARP;
  const g = canvas.getContext('2d');
  g.scale(SHARP, SHARP);
  g.translate(PAD, PAD);

  const panel = inset => {
    g.beginPath();
    g.roundRect(
      inset,
      inset,
      width - inset * 2,
      height - inset * 2,
      Math.max(0, radius - inset)
    );
  };

  const sky = g.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#141038');
  sky.addColorStop(0.5, '#2b1a5e');
  sky.addColorStop(1, '#120d36');
  g.save();
  g.shadowColor = 'rgba(255,176,40,0.75)';
  g.shadowBlur = PAD * SHARP * 0.8;
  panel(0);
  g.fillStyle = sky;
  g.fill();
  g.restore();

  // inside: a soft violet light along the edges and a few far stars
  g.save();
  panel(0);
  g.clip();
  g.shadowColor = '#9a4dff';
  g.shadowBlur = width * 0.22 * SHARP;
  g.lineWidth = 16;
  g.strokeStyle = '#6a2fd0';
  panel(-8);
  g.stroke();
  g.shadowBlur = 0;
  for (let i = 0; i < stars; i++) {
    g.fillStyle = `rgba(230,225,255,${0.15 + Math.random() * 0.45})`;
    g.beginPath();
    g.arc(
      Math.random() * width,
      Math.random() * height,
      0.4 + Math.random() * 0.9,
      0,
      Math.PI * 2
    );
    g.fill();
  }
  g.restore();

  const gold = g.createLinearGradient(0, 0, width, height);
  ['#fff3a0', '#e79a12', '#ffe36b', '#c9790a', '#ffef9a'].forEach((c, i) =>
    gold.addColorStop(i / 4, c)
  );
  panel(border / 2);
  g.lineWidth = border;
  g.strokeStyle = gold;
  g.stroke();
  panel(border);
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(60,20,0,0.85)';
  g.stroke();

  return Texture.from(canvas);
};

// the idle shine: the lit border and its glow outside, nothing inside
const paintHalo = () => {
  const { width, height, radius, border } = board;
  const canvas = document.createElement('canvas');
  canvas.width = (width + PAD * 2) * SHARP;
  canvas.height = (height + PAD * 2) * SHARP;
  const g = canvas.getContext('2d');
  g.scale(SHARP, SHARP);
  g.translate(PAD, PAD);

  g.shadowColor = '#ffc83d';
  g.shadowBlur = PAD * SHARP * 0.7;
  g.lineWidth = border * 1.5;
  g.strokeStyle = '#fff1a8';
  g.beginPath();
  g.roundRect(0, 0, width, height, radius);
  g.stroke();
  g.stroke(); // twice for a stronger glow

  g.shadowBlur = 0;
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.roundRect(border, border, width - border * 2, height - border * 2, radius);
  g.fill();

  return Texture.from(canvas);
};

const Board = () => {
  const textures = useMemo(() => board.centers.map(paintReel), []);
  const halo = useMemo(paintHalo, []);

  return (
    <Container name="board">
      {board.centers.map((x, i) => {
        // anchored in the middle so the panel can scale around its centre
        const place = {
          texture: textures[i],
          anchor: 0.5,
          x,
          y: board.y + board.height / 2,
          scale: 1 / SHARP,
        };
        return (
          <Container key={x}>
            <Sprite
              {...place}
              name={`reel_${i + 1}`}
              ref={sprite => registerPanel(i, 'frame', sprite)}
            />
            {/* a lit copy of the panel, faded in by the animations */}
            <Sprite
              {...place}
              name={`reel_glow_${i + 1}`}
              blendMode={BLEND_MODES.ADD}
              alpha={0}
              ref={sprite => registerPanel(i, 'glow', sprite)}
            />
            <Sprite
              {...place}
              texture={halo}
              name={`reel_halo_${i + 1}`}
              blendMode={BLEND_MODES.ADD}
              alpha={0}
              ref={sprite => registerPanel(i, 'halo', sprite)}
            />
          </Container>
        );
      })}
    </Container>
  );
};

export default Board;
