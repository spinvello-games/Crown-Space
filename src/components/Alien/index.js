import { Container, Sprite, useTick } from '@pixi/react';
import { useRef } from 'react';
import { isMobileDevice, sceneWidth } from '../../constants';
import { layout } from '../BetBar/theme';
import { manifest } from '../../resources';
import Shines from './Shines';

// size on screen, in the proportions of the picture
const WIDTH = isMobileDevice ? 76 : 170;
const HEIGHT = WIDTH * (395 / 420);

const HALF_WIDTH = WIDTH / 2;
const HALF_HEIGHT = HEIGHT / 2;

const area = {
  left: HALF_WIDTH,
  right: sceneWidth - HALF_WIDTH,
  top: HALF_HEIGHT,
  // never on or behind the bet panel
  bottom: layout.panel.y - HALF_HEIGHT,
};
// the open space beside the reels on web
const SIDE_WIDTH = 270;

const SPEED = 1.6;

const random = (min, max) => min + Math.random() * (max - min);

// the gaps on a phone screen: both sides of the logo and of the win text
const MOBILE_SPOTS = [
  { x: [38, 44], y: [40, 88] }, // top left
  { x: [331, 337], y: [40, 88] }, // top right
  { x: [40, 70], y: [386, 390] }, // bottom left
  { x: [305, 335], y: [386, 390] }, // bottom right
];
// frames spent hovering in a gap before flying on
const MOBILE_HOVER = 150;

const pickTarget = () => {
  if (isMobileDevice) {
    const spot = MOBILE_SPOTS[Math.floor(Math.random() * MOBILE_SPOTS.length)];
    return { x: random(...spot.x), y: random(...spot.y) };
  }

  let x = random(area.left, area.right);

  // on web most trips end beside the reels, where the alien can be seen
  if (Math.random() < 0.7) {
    x = random(area.left, SIDE_WIDTH - HALF_WIDTH);
    if (Math.random() < 0.5) x = sceneWidth - x;
  }

  return { x, y: random(area.top, area.bottom) };
};

const Alien = () => {
  const shipRef = useRef(null);
  const state = useRef(null);

  if (!state.current) {
    state.current = {
      ...pickTarget(),
      vx: 0,
      vy: 0,
      time: 0,
      hover: 0,
      target: pickTarget(),
    };
  }

  useTick(delta => {
    const ship = shipRef.current;
    if (!ship) return;

    const s = state.current;
    s.time += delta / 60;

    const dx = s.target.x - s.x;
    const dy = s.target.y - s.y;
    const distance = Math.hypot(dx, dy);
    // phones: slow down into the gap and stay a while, so it gets seen
    let speed = SPEED;
    if (isMobileDevice) {
      speed = Math.min(SPEED, distance * 0.04);
      if (distance < 10) s.hover += delta;
      if (s.hover > MOBILE_HOVER) {
        s.hover = 0;
        s.target = pickTarget();
      }
    } else if (distance < 40) {
      s.target = pickTarget();
    }

    // turns gradually towards the target, so the path stays curved
    const turn = Math.min((isMobileDevice ? 0.06 : 0.02) * delta, 1);
    s.vx += ((dx / (distance || 1)) * speed - s.vx) * turn;
    s.vy += ((dy / (distance || 1)) * speed - s.vy) * turn;
    s.x = Math.min(Math.max(s.x + s.vx * delta, area.left), area.right);
    s.y = Math.min(Math.max(s.y + s.vy * delta, area.top), area.bottom);

    ship.position.set(s.x, s.y + Math.sin(s.time * 2.5) * HEIGHT * 0.04);
    ship.rotation = (s.vx / SPEED) * 0.18;
  });

  return (
    <Container name="alien" ref={shipRef} eventMode="none">
      <Shines width={WIDTH} />
      <Sprite
        image={manifest.assets.alien}
        anchor={0.5}
        width={WIDTH}
        height={HEIGHT}
      />
      <Shines width={WIDTH} front />
    </Container>
  );
};

export default Alien;
