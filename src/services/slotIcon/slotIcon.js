import { Container, Graphics } from 'pixi.js';
import { iconStates, isMobileDevice } from '../../constants';
import { IconsPool } from './iconsPool';
import { Spine } from '../elementTypes/spine';
import { getAssetsFromPixiCache } from '../loadAssets';

export const iconStateAnimations = {
  [iconStates.idle]: 'idle',
  [iconStates.spin]: 'blur',
  [iconStates.win]: 'win',
  [iconStates.stop]: /stop_\d+/,
  [iconStates.noWin]: 'noWin',
  [iconStates.appear]: 'appear',
  [iconStates.monkey]: /win_\d+/,
};
export const animationSpeeds = {
  [iconStates.idle]: 0,
  [iconStates.win]: 0.4,
  [iconStates.spin]: 0,
  [iconStates.noWin]: 0,
};
const pool = new IconsPool();
function randomHexColor() {
  // Generate a random 24-bit number (0x000000 to 0xFFFFFF)
  const num = Math.floor(Math.random() * 0xffffff);
  // Convert to hex, pad to 6 chars, and prepend 0x
  return '0x' + num.toString(16).padStart(6, '0');
}
export class SlotIcon extends Container {
  constructor(options) {
    super(options);

    const styles = { origin: 0.5, roundPixels: false };
    this.winParent = options.winParent;
    this.spinParent = options.parent;
    this.multi = false;
    this.spineIconNumber = 1;

    const randomIconNumber = Math.floor(Math.random() * 10) + 1;
    const iconSpineData = getAssetsFromPixiCache(String(randomIconNumber));

    const spine = new Spine(iconSpineData.spineData);
    // symbol sizes follow the designs
    spine.scale.set(isMobileDevice ? 0.5 : 0.575);
    this.x = options.styles.x;
    this.y = options.styles.y;
    this.addChild(spine);
    this.spinParent.addChild(this);
    // this.parent.addChild(this);
    this.iconNumber = null;
    this.loop = false;
    this.spine = null;
    this.currentState = null;
    // this.changeState(iconStates.idle);
    this.roundPixels = false;
    this.children.forEach(c => (c.roundPixels = false));
  }

  changeIcon(newNumber, state = iconStates.idle, startFrame) {
    if (newNumber === this.iconNumber) return;
    if (this.spine) {
      pool.store(this.iconNumber, this.spine);
      this.spine = null;
    }
    this.spineIconNumber = newNumber;

    this.iconNumber = newNumber;
    this.pivot.x = 0;
    this.pivot.y = 0;
    // if (iconsData[this.iconNumber] && iconsData[this.iconNumber].spine) {
    //   this.spine = pool.get(this.iconNumber, this);
    //   //this.spine.changeTexture(this.iconNumber.toString());
    //   this.icon.hide();
    // } else {

    // this.children[0].show();
    this.children[0].changeTexture(this.iconNumber.toString());
    // fit the win frame into a reel panel
    const cell = this.children[0].skeleton.findBone('cell');
    cell.data.scaleX = cell.scaleX = isMobileDevice ? 1.06 : 1.12;
    cell.data.scaleY = cell.scaleY = isMobileDevice ? 1.13 : 1.18;
    // }

    const iconValue = getIconValueFromIconNumber(newNumber);

    let newNum = this.iconNumber;
    this.changeState(state, startFrame, newNum);
  }

  changeState(state, trackPlace) {
    this.currentState = state;
    this.children[0].stop();
    this.changeToActualParent();

    this.children[0].play(
      iconStateAnimations[state],
      state === iconStates.win || state === iconStates.idle,
      1,
      trackPlace
    );
    return this.children[0];
  }
  changeToActualParent() {
    let parent;
    if (this.currentState === iconStates.win) {
      parent = this.winParent;
    } else {
      parent = this.spinParent;
    }
    if (parent !== this.parent) parent.addChild(this);
  }
  addOnCompleteHandler(handler, context = null, once = false) {
    if (this.spine) {
      this.spine.addListener('complete', handler, context);
      let spine = this.spine;
      return () => {
        spine.removeListener('complete', handler, context);
      };
    }
    const hh = this.icon.loop ? 'onLoop' : 'onComplete';
    if (this.iconNumber === specialIcons.emptyIcon) {
      handler.call(context);
      // addToGameTimer(100, handler, context);
    } else {
      const a = once
        ? () => {
            handler.call(context);
            this.icon[hh] = null;
          }
        : () => {
            handler.call(context);
          };
      this.icon[hh] = a;
    }
    return () => {
      this.icon[hh] = null;
    };
  }

  toSpinParent() {
    this.spinParent.addChild(this);
  }
  hide() {
    this.visible = false;
  }
  show() {
    this.visible = true;
  }
}
export function getIconValueFromIconNumber(iconNumber) {
  return Number(iconNumber.toString().split('-')[1] || 0);
}
