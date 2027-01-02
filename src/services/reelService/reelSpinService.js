import { addToGameLoop, removeFromGameLoop } from '../gameUpdaterService';
import EventsEmitter from '../../lib/eventsEmitter';
import { iconStates, reelmovmentSpeed } from '../../constants';
import { TURBO_STOP } from '../../constants/slotParams';
import { Pool } from './pool';
import { SlotIcon } from '../slotIcon/slotIcon';
import {
  selectgameDataMatrix,
  selectReelsMovmentSpeed,
} from '../../store/selectors';
import { backInEase } from '../../constants/customEasings';
import { sound as PixiSound } from '@pixi/sound';
import { easeInQuad } from '../../helpers';

const START_SPEED = -5,
  START_LOOP_COUNT = 0,
  STOPPING_STEPS = 9,
  REVERSE_STEPS = 9,
  SETTLE_FRAMES = 8;
export class Reel extends EventsEmitter {
  constructor(
    index,
    slotSpinContainer,
    slotWinLayer,
    reelParams,
    iconNumberProvider,
    Icon = SlotIcon
  ) {
    super();

    Object.assign(this, reelParams);
    this.index = index;
    this._moveSpeed = reelParams.columnsMoveSpeed;
    this.initStore(index, slotSpinContainer, slotWinLayer, reelParams, Icon);
    this._direction = 1;
    this._finalDrawIcons = [];
    this._reelIcons = [];
    this.nextIconNumber = null;
    this.iconNumberProvider = iconNumberProvider;
    this.speedFactor = 1;
    // this.fullUpdateFromResponseData();
    this.startEasingDuration = 12; // frames over which we accelerate
    this.startEasingTick = 0; // current easing progress
    this.hasEasedIn = false;
    this.easeOvershoot = 1.70158;
    this.movementSpeed = 10;
  }
  initStore(index, slotSpinContainer, slotWinLayer, reelParams, Icon) {
    const xPosition =
      (Array.isArray(reelParams.columnPositions)
        ? reelParams.columnPositions[index]
        : reelParams.columnPositions) || 0;

    this._iconsStore = new Pool(
      nextNumber =>
        new Icon(
          {
            parent: slotSpinContainer,
            elementId: 'spinIcon_' + index + '_' + nextNumber,
            winParent: slotWinLayer,
            styles: { x: xPosition },
          },
          index
        )
    );
  }

  async startSpin(direction = 1) {
    this._direction = direction;
    this.movementSpeed = selectReelsMovmentSpeed();
    this.resetReel();
    this._moveSpeed *= this._direction;
    this._spinning = true;
    PixiSound.play('spin');
    //add new icon to the bottom if there is not enough drawing material at the bottom to move cards up.
    // if(needAddIconToBottom.call(this))addToReelIcons.call(this, getRandomSymbolNumber(), iconStates.idle, false);
    addToGameLoop(this.spinLoop, this);
  }

  spinLoop() {
    if (this._spinLoopCounter === START_LOOP_COUNT)
      this._moveSpeed = this.movementSpeed;
    // this.testSpeed /* this._direction * this.columnsMoveSpeed */;

    // if (this._spinLoopCounter === beforeAllowStopLoopCount) this.emit('canStop');
    this._spinLoopCounter++;
    this.move();
    this.takeOffObsoleteIcons();
    this.addIconIfNeed();
    if (this._stopping && this._finalDrawIcons.length > 0) {
      //get y position of outermost final icon
      const stopIconY =
        this._direction === 1
          ? this._finalDrawIcons[this._finalDrawIcons.length - 1].y
          : this._finalDrawIcons[0].y;
      const stopRowPosition =
        this._direction === 1
          ? this.finalPositions[this.finalPositions.length - 1]
          : this.finalPositions[0];
      //not allow it to pass behind reverse line
      const reverseLine =
        this._direction === 1
          ? stopRowPosition + this._bounce
          : stopRowPosition - this._bounce;
      if (
        this._direction === 1 &&
        this._reversing === false &&
        reverseLine - stopIconY < this._moveSpeed
      )
        this._moveSpeed = reverseLine - stopIconY;
      else if (
        this._direction === -1 &&
        this._reversing === false &&
        reverseLine - stopIconY > this._moveSpeed
      )
        this._moveSpeed = reverseLine - stopIconY;
      // when reached reverse line set reverse move speed

      if (
        this._reversing === false &&
        ((this._direction === 1 && stopIconY >= reverseLine) ||
          (this._direction === -1 && stopIconY <= reverseLine))
      ) {
        this._reversing = true;
      }
      if (this._reversing) {
        const t = Math.min(1, this._reverceLoops / this._reverseSteps);
        const easedT = easeInQuad(t);
        this._moveSpeed = -1 * this._direction * easedT;
        this._reverceLoops++;

        if (this._reverceLoops === this._reverseSteps) {
          this._moveSpeed = -1 * this._direction * easedT;
        } else if (this._reverceLoops - this._settleFrames > this._reverseSteps) {
          this.finalActions();
        }
      }
      // if (
      //   this._reversing === false &&
      //   ((this._direction === 1 && stopIconY >= reverseLine) ||
      //     (this._direction === -1 && stopIconY <= reverseLine))
      // ) {
      //   this._reversing = true;
      //   this._moveSpeed =
      //     -1 *
      //     this._direction *
      //     Math.abs((stopIconY - stopRowPosition) / this._reverseSteps);
      // }
      // if (this._reversing) {
      //   this._reverceLoops++;

      //   if (this._reverceLoops === this._reverseSteps) {
      //     this._moveSpeed = stopRowPosition - stopIconY;
      //   } else if (this._reverceLoops > this._reverseSteps) {
      //     this.finalActions();
      //   }
      // }
    }
  }

  stopSpin(forced = false) {
    if (this._stopping === false) {
      this.initFromResponseData();
      this._stopping = true;

      // console.log(this._stopping);

      if (forced && selectReelsMovmentSpeed() === reelmovmentSpeed.FAST) {
        this._moveSpeed = TURBO_STOP.speed * this._direction;
        this._bounce = TURBO_STOP.bounce;
        this._reverseSteps = TURBO_STOP.reverseSteps;
        this._settleFrames = TURBO_STOP.settleFrames;
        // a turbo spin is shorter than the take-off easing, cut it off
        this.hasEasedIn = true;
        this._spinLoopCounter = Math.max(this._spinLoopCounter, 1);
      } else if (forced) {
        this._reverseSteps = Math.floor(this._reverseSteps / 2);
      }
    }
  }

  getRowIcon(responseRow) {
    return this._finalDrawIcons[responseRow];
  }

  fullUpdateFromResponseData() {
    this._reelIcons.forEach(i => this._iconsStore.storeInstance(i));
    this._reelIcons.length = 0;
    this._finalDrawIcons.length = 0;
    this.initFromResponseData();
    this.finalDrawCardNumbers.forEach(cardNumber => {
      const i = this.addToReelIcons(cardNumber, iconStates.idle, false);
      this._finalDrawIcons.push(i);
    });
    this.finalPositions.forEach((position, index) => {
      this._reelIcons[index].y = position;
    });
  }

  move(distance) {
    if (distance === undefined) distance = this._moveSpeed;

    // BACK.OUT START EASING
    if (!this.hasEasedIn) {
      this.startEasingTick++;

      // t goes from 0 → 1
      const t = Math.min(1, this.startEasingTick / this.startEasingDuration);

      // Apply Back.out easing curve
      const eased = backInEase(t);

      distance = this._moveSpeed * eased;

      if (t >= 1) this.hasEasedIn = true;
    }

    // Move icons
    this._reelIcons.forEach(icon => {
      icon.y += distance;
    });
  }
  addIconIfNeed() {
    while (this.needAddIcon()) {
      const iconState = this._stopping
        ? iconStates.idle
        : this._spinning
          ? iconStates.spin
          : iconStates.idle;
      const icon = this.addToReelIcons(
        this.nextIconNumber,
        iconState,
        this._direction === 1
      );

      if (this._stopping && this.isFinalIcon) {
        this._direction === -1
          ? this._finalDrawIcons.push(icon)
          : this._finalDrawIcons.unshift(icon);
      }
    }
  }
  addToReelIcons(cardNumber, iconState, toTop = true) {
    const icon = this._iconsStore.getInstance();
    if (toTop) {
      const topIcon = this._reelIcons[0];
      if (topIcon) {
        // icon.y = topIcon.y - this.iconsHeight - this.iconsDistance;
        icon.y =
          topIcon.y -
          this._getIconMargin(cardNumber) -
          this._getIconMargin(topIcon.iconNumber);
      }
      this._reelIcons.unshift(icon);
    } else {
      const bottomIcon = this._reelIcons[this._reelIcons.length - 1];
      if (bottomIcon) {
        // icon.y = bottomIcon.y + this.iconsHeight + this.iconsDistance;
        icon.y =
          bottomIcon.y +
          this._getIconMargin(cardNumber) +
          this._getIconMargin(bottomIcon.iconNumber);
      }
      this._reelIcons.push(icon);
    }
    this.nextIconNumber = null;
    // icon.show();
    icon.changeIcon(cardNumber, iconState);
    return icon;
  }

  finalActions() {
    this._finalDrawIcons.forEach((icon, index) => {
      icon.y = this.finalPositions[index];
    });
    removeFromGameLoop(this.spinLoop, this);
    this.finalTransitionsBetweenIconStores();
    this.emit('stopped', this);
    this._spinning = false;
    //   gameEvents.emit('spinColumnStopped', this.index);
  }

  initFromResponseData() {
    const { matrix } = selectgameDataMatrix();
    const responseData =
      matrix?.[this.index]; /*  requests.getColumnCards(this.index); */
    if (!responseData) return;
    this.finalDrawCardNumbers = responseData.slice();
  }

  resetReel() {
    this.hasEasedIn = false;
    this.startEasingTick = 0;
    this._stopping = false;
    this._spinLoopCounter = 0;
    this._moveSpeed = START_SPEED;
    this._reverceLoops = 0;
    this._reversing = false;
    this._brakeSteps = STOPPING_STEPS;
    this._finalDrawCardNumbers = [];
    this._finalDrawIcons = [];
    this._reverseSteps = REVERSE_STEPS;
    this._settleFrames = SETTLE_FRAMES;
    this._bounce = this.reverseLineOffset;
    this.nextIconNumber = null;
    this.isFinalIcon = false;
  }

  needTakeOffIcon(outermostIconIndex) {
    if (outermostIconIndex === undefined) {
      outermostIconIndex = this.getOutermostIconIndex();
      if (outermostIconIndex < 0) return false;
    }

    const icon = this._reelIcons[outermostIconIndex];
    const half = this._getIconMargin(icon.iconNumber); // ✅ same logic as add and needAddIcon
    this.takeOffLineOffset = 300;
    return this._direction === 1
      ? icon.y - half > this.bottomLine + this.takeOffLineOffset
      : icon.y + half < this.topLine - this.takeOffLineOffset;
  }

  needAddIcon() {
    if (this.nextIconNumber === null) {
      let cardNumber, finalCard;
      if (this._stopping) {
        cardNumber =
          this._direction === -1
            ? this.finalDrawCardNumbers.shift()
            : this.finalDrawCardNumbers.pop();
        // this._debug('needAddIcon STOPPING', cardNumber);
        finalCard = cardNumber !== undefined;
      }
      if (cardNumber === undefined)
        cardNumber = this.iconNumberProvider.getNext(this.index);
      // this._debug('needAddIcon', cardNumber);
      this.nextIconNumber = cardNumber;
      this.isFinalIcon = finalCard;
    }
    const outermostIcon =
      this._direction === 1
        ? this._reelIcons[0]
        : this._reelIcons[this._reelIcons.length - 1];
    const distance =
      this._getIconMargin(outermostIcon.iconNumber) +
      this._getIconMargin(this.nextIconNumber) -
      this.iconsHeight / 2;
    return this._direction === 1
      ? // ? (outermostIcon.y - this.iconsHeight / 2 - this.iconsDistance) > this.topLine
        // : (outermostIcon.y + this.iconsHeight / 2 + this.iconsDistance) < this.bottomLine
        outermostIcon.y - distance > this.topLine
      : outermostIcon.y + distance < this.bottomLine;
  }

  takeOffObsoleteIcons() {
    let outermostIconIndex = this.getOutermostIconIndex();

    while (
      outermostIconIndex > -1 &&
      this.needTakeOffIcon(outermostIconIndex)
    ) {
      const icon = this._reelIcons[outermostIconIndex];

      // ✅ Do not remove "final" icons that are used for stopping math
      if (this._stopping && this._finalDrawIcons.includes(icon)) {
        break; // or return; depending on how you want it to behave
      }

      this._reelIcons.splice(outermostIconIndex, 1);
      this._iconsStore.storeInstance(icon);

      outermostIconIndex = this.getOutermostIconIndex();
    }
  }
  iconsToSpinContainer() {
    this._reelIcons.forEach(i => {
      i.changeState(iconStates.idle);
      // i.toSpinParent();
    });
  }

  getOutermostIconIndex() {
    return this._direction === -1
      ? this._reelIcons.length
        ? 0
        : -1
      : this._reelIcons.length - 1;
  }
  finalTransitionsBetweenIconStores() {
    this._reelIcons = this._reelIcons.filter(icon => {
      if (this._finalDrawIcons.indexOf(icon) === -1) {
        this._iconsStore.storeInstance(icon);
        return false;
      }
      return true;
    });
  }
  _getIconMargin(cardNumber) {
    return this.iconMargins[cardNumber.toString()] || this.iconMargins.default;
  }
  getSpecialIconIfExists(iconNumber) {
    for (let icon of this._reelIcons) {
      if (icon.iconNumber === iconNumber) return icon;
    }
    return null;
  }
  show() {
    this._reelIcons.forEach(i => i.show());
  }
  hide() {
    this._reelIcons.forEach(i => i.hide());
  }
  resetSpeed() {
    this.speedFactor = 1;
    this._iconsStore.forEach(ic => {
      ic.setSpeedFactor(this.speedFactor);
    });
  }
  _debug(...args) {
    if (this.index === 0) {
      console.log(...args);
    }
  }
}
