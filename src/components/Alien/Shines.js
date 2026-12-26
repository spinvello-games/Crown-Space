import { Container, Graphics, useTick } from '@pixi/react';
import { useRef } from 'react';
import { BLEND_MODES } from 'pixi.js';

// spots on the picture, measured from its middle in the original pixels
const PICTURE_WIDTH = 902;
const SPARKLES = [
  { x: -150, y: -275, size: 46 }, // glass dome
  { x: -335, y: -370, size: 34 }, // antenna tips
  { x: 195, y: -350, size: 34 },
  { x: 390, y: 5, size: 30 }, // saucer rim
  { x: -385, y: -25, size: 26 },
  { x: 150, y: -215, size: 24 },
];
const LIGHTS = [
  [-315, 95],
  [-164, 125],
  [-10, 145],
  [144, 145],
  [294, 135],
];

const drawGlow = g => {
  g.clear();
  // stacked faint ovals make a soft halo
  for (let i = 8; i > 0; i--) {
    g.beginFill(0x8ad8ff, 0.025);
    g.drawEllipse(0, 0, i * 68, i * 56);
    g.endFill();
  }
};

const drawLight = g => {
  g.clear();
  [
    [60, 0.12],
    [40, 0.22],
    [20, 0.5],
  ].forEach(([radius, alpha]) => {
    g.beginFill(0xffe08a, alpha);
    g.drawCircle(0, 0, radius);
    g.endFill();
  });
};

// a four-pointed star
const drawSparkle = size => g => {
  const waist = size * 0.14;
  g.clear();
  g.beginFill(0xffffff);
  g.drawPolygon([
    0,
    -size,
    waist,
    -waist,
    size,
    0,
    waist,
    waist,
    0,
    size,
    -waist,
    waist,
    -size,
    0,
    -waist,
    -waist,
  ]);
  g.endFill();
  g.beginFill(0xbfe9ff, 0.35);
  g.drawCircle(0, 0, size * 0.4);
  g.endFill();
};

const sparkleShapes = SPARKLES.map(({ size }) => drawSparkle(size));

// `front` draws what goes over the alien, otherwise the halo behind it
const Shines = ({ width, front = false }) => {
  const glowRef = useRef(null);
  const sparkleRefs = useRef([]);
  const lightRefs = useRef([]);
  const time = useRef(0);

  useTick(delta => {
    time.current += delta / 60;
    const t = time.current;

    if (glowRef.current) {
      glowRef.current.alpha = 0.7 + 0.3 * Math.sin(t * 2);
    }

    // the lights chase each other from left to right
    lightRefs.current.forEach((light, i) => {
      if (light) light.alpha = Math.max(0, Math.sin(t * 5 - i * 0.9));
    });

    // each sparkle flashes in turn: grows, turns and fades out
    sparkleRefs.current.forEach((sparkle, i) => {
      if (!sparkle) return;
      const phase = (t / 2.4 + i / SPARKLES.length) % 1;
      const flash = phase < 0.3 ? Math.sin((phase / 0.3) * Math.PI) : 0;
      sparkle.alpha = flash;
      sparkle.scale.set(flash);
      sparkle.rotation = phase * 3;
    });
  });

  const scale = width / PICTURE_WIDTH;

  if (!front) {
    return (
      <Container scale={scale}>
        <Graphics ref={glowRef} draw={drawGlow} />
      </Container>
    );
  }

  return (
    <Container scale={scale}>
      {LIGHTS.map(([x, y], i) => (
        <Graphics
          key={x}
          ref={el => (lightRefs.current[i] = el)}
          draw={drawLight}
          blendMode={BLEND_MODES.ADD}
          x={x}
          y={y}
          alpha={0}
        />
      ))}
      {SPARKLES.map(({ x, y }, i) => (
        <Graphics
          key={x}
          ref={el => (sparkleRefs.current[i] = el)}
          draw={sparkleShapes[i]}
          blendMode={BLEND_MODES.ADD}
          x={x}
          y={y}
          alpha={0}
        />
      ))}
    </Container>
  );
};

export default Shines;
