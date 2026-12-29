import { Container, SimplePlane, Sprite } from 'pixi.js';
import { ART_SIZE } from './tiers';
import { getBox, layerTexture, stillTexture } from './textures';

// Brings the alien on the flat artwork to life. The hands are cut out and move
// over a picture without them, so the saucer and its glass stay still. The face
// is bent inside the head, the outline of the head does not move either.

const GRID = 97; // points per side of the picture
const HAND_GRID = 14; // points per side of a hand

const FACE_TURN = 5; // pixels
const FACE_NOD = 2.5; // pixels

const smooth = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

// One part of the artwork in its own place, to cover things that move behind it
export const createStillPart = (key, source, points) => {
  const box = getBox(points, 4);
  const sprite = new Sprite(layerTexture(key, source, points, { feather: 2, box }));
  sprite.position.set(box.x, box.y);
  return sprite;
};

// A picture on a grid of points that can be moved one by one
class BendablePicture extends SimplePlane {
  constructor(texture, size, { x, y, width, height }) {
    super(texture, size, size);
    this.autoResize = false;
    this.position.set(x, y);
    this.points = [];
    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        this.points.push({
          index: (row * size + column) * 2,
          x: x + (width * column) / (size - 1),
          y: y + (height * row) / (size - 1),
        });
      }
    }
  }

  // `move` gives the new place of a point, all in artwork pixels
  bend(move) {
    const buffer = this.geometry.getBuffer('aVertexPosition');
    this.points.forEach(point => {
      const [x, y] = move(point.x, point.y);
      buffer.data[point.index] = x - this.x;
      buffer.data[point.index + 1] = y - this.y;
    });
    buffer.update();
  }
}

export default class AnimatedPicture extends Container {
  constructor(key, source, character) {
    super();
    this.character = character;

    this.picture = new BendablePicture(
      stillTexture(`${key}-still`, source, character.hands, [
        ...character.front,
        ...character.behind,
      ]),
      GRID,
      { x: 0, y: 0, width: ART_SIZE, height: ART_SIZE }
    );
    // the rest of the picture never moves
    this.picture.points = this.picture.points.filter(({ x, y }) =>
      this.getFaceWeight(x, y)
    );

    this.hands = character.hands.map(({ outline }, i) => {
      const box = getBox(outline, 4);
      const texture = layerTexture(`${key}-hand${i}`, source, outline, {
        feather: 2,
        box,
      });
      return new BendablePicture(texture, HAND_GRID, box);
    });

    const front = character.front.map((points, i) =>
      createStillPart(`${key}-front${i}`, source, points)
    );

    this.addChild(this.picture, ...this.hands, ...front);
  }

  // 1 in the middle of the face, 0 from the outline of the head on
  getFaceWeight(x, y) {
    const { head } = this.character;
    const distance = Math.hypot((x - head.x) / head.rx, (y - head.y) / head.ry);
    return smooth((0.8 - distance) / 0.45);
  }

  update(time) {
    const faceX = Math.sin(time * 2.3) * FACE_TURN;
    const faceY = Math.sin(time * 4.6) * FACE_NOD;
    this.picture.bend((x, y) => {
      const weight = this.getFaceWeight(x, y);
      return [x + faceX * weight, y + faceY * weight];
    });

    this.character.hands.forEach((hand, i) => {
      const { swing, speed, reach, lift = 0, phase = 0 } = hand;
      const [elbowX, elbowY] = hand.elbow;
      const wave = Math.sin((time * speed + phase) * Math.PI * 2);
      // mostly away from the head, there is no room next to it
      const outwards = Math.sign(elbowX - this.character.head.x);
      const angle = outwards * swing * (0.35 + 0.65 * wave);

      this.hands[i].bend((x, y) => {
        const fromX = x - elbowX;
        const fromY = y - elbowY;
        const weight = smooth(Math.hypot(fromX, fromY) / reach);
        const cos = Math.cos(angle * weight);
        const sin = Math.sin(angle * weight);
        return [
          elbowX + fromX * cos - fromY * sin,
          elbowY + fromX * sin + fromY * cos + lift * wave * weight,
        ];
      });
    });
  }
}
