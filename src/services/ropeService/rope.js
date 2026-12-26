import * as PIXI from 'pixi.js';
import { AnimatedSprite } from 'pixi.js';
import { getAssetsFromPixiCache } from '../loadAssets';
import { addToGameLoop, removeFromGameLoop } from '../gameUpdaterService';
import SharedDataService from '../sharedDataService';
import { StandardSpinManager } from '../spinManagerClass';

const ANIMATION_FRAME_RATE = 2;

let frames = [];
let framesCount = 0;

let ropeElement = null;
let spriteElement = null;

let currentFrameIndex = 0;
let loopTick = 0;

/* ================= INIT ================= */

export function initRope() {
  initFrames();
  initSprite();
}

function initFrames() {
  const textures = getAssetsFromPixiCache('rope')?.textures;
  frames = textures ? Object.values(textures) : [];
  framesCount = frames.length;
}

function initSprite() {
  if (!framesCount) return;

  spriteElement = new AnimatedSprite(frames);
  spriteElement.animationSpeed = 0.44;
  spriteElement.anchor.y = 0.5;
  spriteElement.loop = false;
  spriteElement.onComplete = onFinish;
  spriteElement.visible = false;
}

export function startRope(winPattern) {
  if (!framesCount || ropeElement) return;

  const ropeContainer = SharedDataService.get('ropeContainer');
  const points = buildRopePoints(winPattern);

  ropeElement = new PIXI.SimpleRope(frames[0], points);
  ropeContainer.addChild(ropeElement);

  currentFrameIndex = 0;
  loopTick = 0;

  addToGameLoop(animateRope);
}

export function stopRope() {
  stopRopeElement();
  onFinish();
}

function stopRopeElement() {
  removeFromGameLoop(animateRope);

  if (ropeElement) {
    ropeElement.destroy();
    ropeElement = null;
  }
}

function animateRope() {
  if (!ropeElement || !framesCount) return;

  if (loopTick % ANIMATION_FRAME_RATE === 0) {
    currentFrameIndex++;
  }

  if (currentFrameIndex >= framesCount) {
    stopRopeElement();
    onFinish();
    return;
  }

  const texture = frames[currentFrameIndex];
  if (texture) {
    ropeElement.texture = texture;
  }

  loopTick++;
}

function buildRopePoints(winPattern) {
  const points = winPattern.map(({ col, row }) => {
    const icon = StandardSpinManager.getActualIcon(col, row);
    return new PIXI.Point(icon.x, icon.y);
  });

  // extend left
  points.unshift(
    new PIXI.Point(points[0].x - 80, points[0].y),
    new PIXI.Point(points[0].x, points[0].y)
  );

  // extend right
  const last = points[points.length - 1];
  points.push(
    new PIXI.Point(last.x + 50, last.y),
    new PIXI.Point(last.x + 200, last.y)
  );

  return smoothPoints(points);
}

/* ================= ROUND CORNERS ================= */

// how far before a bend the curve starts, at most half of the segment
const CORNER_RADIUS = 45;
// SimpleRope spreads the texture evenly over the points, so keep them even
const POINT_SPACING = 6;

function smoothPoints(points) {
  const corners = points.filter(
    (point, i) => i === 0 || !point.equals(points[i - 1])
  );
  const path = [corners[0]];

  for (let i = 1; i < corners.length - 1; i++) {
    const corner = corners[i];
    const from = towards(corner, corners[i - 1]);
    const to = towards(corner, corners[i + 1]);

    for (let t = 0; t <= 1; t += 0.125) {
      const a = (1 - t) ** 2;
      const b = 2 * (1 - t) * t;
      const c = t ** 2;

      path.push(
        new PIXI.Point(
          a * from.x + b * corner.x + c * to.x,
          a * from.y + b * corner.y + c * to.y
        )
      );
    }
  }

  path.push(corners[corners.length - 1]);

  return spaceEvenly(path);
}

function towards(corner, other) {
  const distance = Math.hypot(other.x - corner.x, other.y - corner.y);
  const part = Math.min(CORNER_RADIUS / distance, 0.5);

  return new PIXI.Point(
    corner.x + (other.x - corner.x) * part,
    corner.y + (other.y - corner.y) * part
  );
}

function spaceEvenly(path) {
  const result = [path[0]];
  let travelled = 0;

  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1];
    const to = path[i];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    let next = POINT_SPACING - travelled;

    for (; next <= length; next += POINT_SPACING) {
      const part = next / length;
      result.push(
        new PIXI.Point(
          from.x + (to.x - from.x) * part,
          from.y + (to.y - from.y) * part
        )
      );
    }

    travelled = length - (next - POINT_SPACING);
  }

  result.push(path[path.length - 1]);

  return result;
}

function onFinish() {
  if (spriteElement) spriteElement.visible = false;
}
