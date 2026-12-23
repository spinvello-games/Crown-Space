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

  return points;
}

function onFinish() {
  if (spriteElement) spriteElement.visible = false;
}
