import { GAME_STATUSES, reelmovmentSpeed } from '../constants';
import {
  calculateReelParams,
  REEL_STOP_DELAYS_BY_SPEED,
  reelSpinningDurationBySpeed,
  slotParams,
} from '../constants/slotParams';
import {
  setGameResult,
  setGameStatus,
  setPendingDataToState,
} from '../controllers';
import {
  setIsBetButtonPressed,
  setIsForceStop,
} from '../controllers/dispatcherFunctions';
import { Reel } from './reelService/reelSpinService';
import { SpinIconNumberProvider } from './reelService/spinIconNumberProvider';
import { shouldPauseOnResult, startWin, stopWin } from './winService';
import { removeFromGameTimer, Timer } from './timer';
import {
  selecGameStatus,
  selecIsForceStop,
  selectReelsMovmentSpeed,
  selectWinData,
} from '../store/selectors';
import SharedDataService from './sharedDataService';
import { spinPanels, stopPanel } from './reelPanels';
import { sound as PixiSound } from '@pixi/sound';

let timeout = null;

let subs = [],
  spinning = false,
  forced = false,
  stopTimer = null,
  stoppedColumnsCount = 0,
  stopSequentially = false,
  columns = [],
  nextColumnStopTimerEvent = null,
  promiseSpinTimeEnded = null,
  resolveSpinTimeEnded = null,
  promiseSpinDataOutcome = null,
  resolveSpinDataOutcome = null,
  spinDuration = null,
  spinDirection = 1;
let sequentialStopEvents = [];
let DELAY_BETWEEN_REELS = null;
export class StandardSpinManager {
  /* ------------------------------------------------------------------ */
  /* PUBLIC API                                                          */
  /* ------------------------------------------------------------------ */

  startManager() {
    this.reset();
    spinning = false;

    columns.forEach(col => {
      col.fullUpdateFromResponseData();
    });
  }

  stopManager() {
    subs.forEach(u => u());
    columns.forEach(col => col.iconsToSpinContainer());
    // this.spinContainer.hide();
  }

  async startSpin() {
    const gameStatus = selecGameStatus();
    setGameResult(null);

    if (gameStatus !== GAME_STATUSES.START) return;

    this.reset();
    setGameStatus(GAME_STATUSES.SPINNING);
    stopWin();
    spinPanels();

    columns.forEach(column => {
      column.startSpin(spinDirection);
    });

    spinDirection = 1;
    this.startStoppingTimer();

    await promiseSpinTimeEnded;
    await promiseSpinDataOutcome;

    if (forced) {
      this.stopColumnsAtOnce();
    } else {
      const reelMovementMode = selectReelsMovmentSpeed();
      if (reelMovementMode === reelmovmentSpeed.FAST) {
        this.stopSpin();
      } else {
        this.stopColumnsSequentially();
      }
    }
  }

  // the player asked to stop: from the spin button or by a press on the screen
  forceStop() {
    setGameStatus(GAME_STATUSES.STOP);
    PixiSound.play('buttonClick');
    setIsForceStop(true);
    this.stopSpin();
  }

  stopSpin() {
    const reelMovementMode = selectReelsMovmentSpeed();
    const IsForceStop = selecIsForceStop();

    if (forced || slotParams?.minSpinDuration) return;

    forced = true;

    if (stopSequentially) {
      stopSequentially = false;
      if (nextColumnStopTimerEvent) {
        removeFromGameTimer(nextColumnStopTimerEvent);
      }
      this.stopColumnsAtOnce();
    } else if (reelMovementMode === reelmovmentSpeed.FAST) {
      if (nextColumnStopTimerEvent) {
        removeFromGameTimer(nextColumnStopTimerEvent);
      }
      if (!IsForceStop) {
        this.stopColumnsAtOnce();
      }
    } else {
      stopTimer.accelerate([0]);
    }
  }

  static areReelsStopped() {
    return stoppedColumnsCount === columns.length;
  }

  static getActualIcon(column, row) {
    return columns[column].getRowIcon(row);
  }

  /* ------------------------------------------------------------------ */
  /* INTERNAL LOGIC                                                      */
  /* ------------------------------------------------------------------ */

  initReels(spinContainer, winContainer) {
    const columnsCount = 5;
    const reelParams = calculateReelParams();

    for (
      let columnNumber = columnsCount - 1;
      columnNumber >= 0;
      columnNumber--
    ) {
      const reel = new Reel(
        columnNumber,
        spinContainer,
        winContainer,
        reelParams,
        new SpinIconNumberProvider(columnNumber)
      );

      reel.on('stopped', this.onColumnStop.bind(this));
      columns[columnNumber] = reel;
    }
  }

  startStoppingTimer() {
    stopTimer = new Timer();

    const reelMovementMode = selectReelsMovmentSpeed();
    if (reelMovementMode == reelmovmentSpeed.SLOW) {
      spinDuration = reelSpinningDurationBySpeed.slow;
    } else if (reelMovementMode == reelmovmentSpeed.MEDIUM) {
      spinDuration = reelSpinningDurationBySpeed.medium;
    } else {
      spinDuration = reelSpinningDurationBySpeed.fast;
    }
    stopTimer.add(spinDuration, resolveSpinTimeEnded);
  }

  // static createPromiseForDataOutcome() {
  //   promiseSpinDataOutcome = new Promise(res => (resolveSpinDataOutcome = res));
  // }

  reset() {
    setIsForceStop(false);
    promiseSpinDataOutcome = new Promise(res => (resolveSpinDataOutcome = res));
    SharedDataService.set('resolveSpinDataOutcome', resolveSpinDataOutcome);
    promiseSpinTimeEnded = new Promise(res => (resolveSpinTimeEnded = res));
    stoppedColumnsCount = 0;
    forced = false;
    stopSequentially = false;
    nextColumnStopTimerEvent = null;
  }

  stopColumnsSequentially() {
    stopSequentially = true;

    this.clearSequentialStopTimers();

    const reelMovementMode = selectReelsMovmentSpeed();
    if (reelMovementMode == reelmovmentSpeed.SLOW) {
      DELAY_BETWEEN_REELS = REEL_STOP_DELAYS_BY_SPEED.slow;
    } else if (reelMovementMode == reelmovmentSpeed.MEDIUM) {
      DELAY_BETWEEN_REELS = REEL_STOP_DELAYS_BY_SPEED.medium;
    } else {
      DELAY_BETWEEN_REELS = REEL_STOP_DELAYS_BY_SPEED.fast;
    }

    // schedule independent stops
    columns.forEach((col, i) => {
      const t = new Timer();
      const ev = t.add(i * DELAY_BETWEEN_REELS, () => {
        // If forced happened in the middle, do nothing
        if (!stopSequentially) return;
        col.stopSpin();
      });

      sequentialStopEvents.push(ev);
    });
  }

  stopColumnsAtOnce() {
    const { winDatas } = selectWinData();
    this.clearSequentialStopTimers();
    columns.forEach(column => {
      column.stopSpin(true);
    });

    // moving reels report the end themselves, see onColumnStop
    if (!winDatas?.length && StandardSpinManager.areReelsStopped()) {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        setGameStatus(GAME_STATUSES.START);
      }, 400);
    }

    setIsBetButtonPressed(false);
  }
  clearSequentialStopTimers() {
    if (!sequentialStopEvents?.length) return;

    sequentialStopEvents.forEach(ev => {
      // If your Timer.add() returns an event handle for removeFromGameTimer:
      removeFromGameTimer(ev);
      // If you switch to setTimeout later, you’d do: clearTimeout(ev)
    });

    sequentialStopEvents = [];
  }
  onColumnStop(reel) {
    stoppedColumnsCount++;
    const isLastColumn = stoppedColumnsCount === columns.length;

    PixiSound.play('reelStop');
    const numbers = reel._finalDrawIcons.map(icon => icon.iconNumber);
    if (numbers.includes(10) || numbers.includes(11)) {
      PixiSound.play('scatter');
    }
    if (numbers.includes(9)) {
      PixiSound.play('wild');
    }
    stopPanel(reel.index);
    if (stopSequentially && isLastColumn) {
      setPendingDataToState();
      setIsBetButtonPressed(false);
      const win = startWin(columns);

      if (!win) {
        if (timeout) clearTimeout(timeout);
        if (shouldPauseOnResult()) {
          timeout = setTimeout(() => setGameStatus(GAME_STATUSES.START), 800);
        } else {
          setGameStatus(GAME_STATUSES.START);
        }
      }
    } else if (forced && isLastColumn) {
      setPendingDataToState();
      const win = startWin(columns);

      if (!win) setGameStatus(GAME_STATUSES.START);
    }
  }

  onError() {
    if (spinning) {
      this.stopManager();
    }
  }
}
