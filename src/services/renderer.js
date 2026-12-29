import * as PIXI from 'pixi.js';
import { isMobileDevice, sceneHeight, sceneWidth } from '../constants';
import { setView } from './viewport';

// space kept beside the design on phones, so the outer reel frames don't touch
const SIDE_MARGIN = isMobileDevice ? 8 : 0;

export const renderers = [];
export function initRendererService(app, gameRendererOptions, stage) {
  renderers.length = 0;
  renderers.push(
    new Renderer(gameRendererOptions, null, null, 'app', 0, app.renderer, stage)
  );

  const scaleAll = () => renderers.forEach(renderer => renderer.scale());
  window.addEventListener('resize', scaleAll);
  // fires when a phone browser shows or hides its toolbars
  window.visualViewport?.addEventListener('resize', scaleAll);
  scaleAll();
}
export class Renderer {
  /**
   * @param rendererOptions
   * @param canvasId
   * @param parentDOMElement
   * @param isStatic
   */
  constructor(
    rendererOptions,
    canvasId,
    parentDOMElement,
    id,
    zIndex,
    renderer,
    root
  ) {
    if (!renderer) renderer = PIXI.autoDetectRenderer(rendererOptions);
    const canvas = renderer.view;
    if (canvasId) canvas.id = canvasId;
    if (parentDOMElement) {
      if (typeof parentDOMElement === 'string')
        parentDOMElement = document.getElementById(parentDOMElement);
      if (parentDOMElement) parentDOMElement.appendChild(canvas);
    }
    this.renderer = renderer;
    this.canvas = canvas;
    canvas.style.position = 'absolute';
    canvas.style.zIndex = zIndex;
    this.id = id;
    this.width = rendererOptions.width;

    this.height = rendererOptions.height;
    this.autoScale = rendererOptions.autoScale;
    if (!root) root = new PIXI.Container();
    this.root = root;
    this.scale();
  }

  scale() {
    if (!this.canvas.parentElement || !this.autoScale) return;
    const { clientWidth, clientHeight } = this.canvas.parentElement;
    this.fill(clientWidth, clientHeight);
  }

  // the canvas covers the whole screen, the design is fitted and centred in it
  fill(width, height) {
    if (!width || !height) return;

    const scale = Math.min(
      width / (sceneWidth + SIDE_MARGIN * 2),
      height / sceneHeight
    );
    const view = {
      x: (sceneWidth - width / scale) / 2,
      y: (sceneHeight - height / scale) / 2,
      width: width / scale,
      height: height / scale,
    };

    // Phones draw in screen pixels. The web draws in scene units and lets the
    // browser stretch the canvas, so a big monitor is not more work to draw.
    const drawScale = isMobileDevice ? scale : 1;
    this.renderer.resize(view.width * drawScale, view.height * drawScale);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.root.scale.set(drawScale);
    this.root.position.set(-view.x * drawScale, -view.y * drawScale);

    setView(view);
  }

  destroy() {
    this.renderer.destroy();
  }
}
