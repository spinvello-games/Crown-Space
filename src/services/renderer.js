import * as PIXI from 'pixi.js';

export const renderers = [];
export function initRendererService(app, gameRendererOptions, stage) {
  renderers.length = 0;
  renderers.push(
    new Renderer(gameRendererOptions, null, null, 'app', 0, app.renderer, stage)
  );

  window.addEventListener('resize', () => {
    renderers.forEach(renderer => renderer.scale());
  });
  renderers.forEach(renderer => renderer.scale());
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
    const scaleFactor = Math.min(
      parentWidth / this.width,
      window.innerHeight / this.height
    );
    const w = Math.round(this.width * scaleFactor),
      h = Math.round(this.height * scaleFactor);

    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }
  destroy() {
    this.renderer.destroy();
  }
}
