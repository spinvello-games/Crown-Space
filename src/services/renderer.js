import * as PIXI from 'pixi.js';
import { isMobileDevice, sceneHeight, sceneWidth } from '../constants';
import { setView } from './viewport';

// space kept beside the design on phones, so the outer reel frames don't touch
const SIDE_MARGIN = 8;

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
    const container = this.canvas.parentElement;
    const { clientWidth: parentWidth, clientHeight: parentHeight } = container;
    if (isMobileDevice) {
      this.fill(parentWidth, parentHeight);
      return;
    }
    const scaleFactor = Math.min(
      parentWidth / this.width,
      window.innerHeight / this.height
    );
    const w = Math.round(this.width * scaleFactor),
      h = Math.round(this.height * scaleFactor);

    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }

  // the canvas covers the whole screen, the design is fitted and centred in it
  fill(width, height) {
    if (!width || !height) return;
    this.renderer.resize(width, height);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    const scale = Math.min(
      width / (sceneWidth + SIDE_MARGIN * 2),
      height / sceneHeight
    );
    const x = (width - sceneWidth * scale) / 2;
    const y = (height - sceneHeight * scale) / 2;
    this.root.scale.set(scale);
    this.root.position.set(x, y);

    setView({
      x: -x / scale,
      y: -y / scale,
      width: width / scale,
      height: height / scale,
    });
  }

  destroy() {
    this.renderer.destroy();
  }
}
