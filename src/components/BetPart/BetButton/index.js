import { useEffect, useRef } from 'react';
import { Container, Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { TextStyle } from 'pixi.js';

import { sound as PixiSound } from '@pixi/sound';
import {
  selectBetButtonData,
  selectReelsMovmentSpeed,
} from '../../../store/selectors';
import {
  setIsBetButtonPressed,
  setIsForceStop,
  setReelsMovementSpeed,
} from '../../../controllers/dispatcherFunctions';
import {
  handleBetButtonClick,
  setAutoPlayCount,
  setAutoPlayStarted,
  setGameStatus,
} from '../../../controllers';
import { GAME_STATUSES, reelmovmentSpeed } from '../../../constants';
import { StandardSpinManager } from '../../../services/spinManagerClass';
import RoundButton from '../../BetBar/RoundButton';
import { layout } from '../../BetBar/theme';
import useHold from './useHold';
import HoldHint from './HoldHint';
import SharedDataService from '../../../services/sharedDataService';

const countTextStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 30,
  fill: 'white',
  stroke: 'black',
  strokeThickness: 4,
});

// time to see the result before a held button spins again
const HOLD_SPIN_PAUSE = 200;

const standartSpinManager = new StandardSpinManager();

const BetButton = () => {
  const timeoutRef = useRef(null);
  const { isHolding, startHold } = useHold();

  const {
    isSpinning,
    isStopped,
    autoPlayCount,
    gameStatus,
    autoPlayStarted,
    popupName,
    bet,
    balance,
  } = useSelector(state => {
    return {
      gameStatus: state.gameStatus,
      isSpinning: state?.gameStatus === GAME_STATUSES.SPINNING,
      isStopped: state?.gameStatus === GAME_STATUSES.STOP,
      autoPlayCount: state?.autoPlay?.count,
      autoPlayStarted: state?.autoPlay?.started,
      bet: state?.bet,
      balance: state?.gameData?.balance,
      popupName: state?.popup?.name,
    };
  });
  const { isBetButtonPressed } = selectBetButtonData();

  const handleBet = () => {
    if (autoPlayStarted) {
      setAutoPlayCount(0);
      setAutoPlayStarted(false);
    }

    if (gameStatus === GAME_STATUSES.START) {
      if (autoPlayCount) {
        setAutoPlayStarted(true);
      }

      if (!isBetButtonPressed) {
        setIsBetButtonPressed(true);
        handleBetButtonClick();
        standartSpinManager.startSpin();
      }
    } else if (isSpinning) {
      setGameStatus(GAME_STATUSES.STOP);
      PixiSound.play('buttonClick');
      setIsForceStop(true);
      standartSpinManager.stopSpin();
    }
  };

  const popupOrRulesOpen = useSelector(
    state => Boolean(state.popup.name) || Boolean(state.rulesOpened)
  );

  // Space and Enter press the spin button; the ref keeps the listener current
  const pressByKey = useRef(null);
  pressByKey.current = () => {
    if (!isStopped && !popupOrRulesOpen) handleBet();
  };

  useEffect(() => {
    const onKeyDown = e => {
      if (e.code !== 'Space' && e.key !== 'Enter') return;
      e.preventDefault();
      // holding the key down must not keep spinning
      if (!e.repeat) pressByKey.current();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const reelsMovementSpeed = selectReelsMovmentSpeed();
    const isFast = reelsMovementSpeed === reelmovmentSpeed.FAST;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const canAutoPlay =
      autoPlayStarted && autoPlayCount && !isSpinning && !popupName;

    if (!canAutoPlay) return;

    if (isFast) {
      timeoutRef.current = setTimeout(() => {
        setIsBetButtonPressed(true);
        handleBetButtonClick();
        standartSpinManager.startSpin();
        setGameStatus(GAME_STATUSES.SPINNING);
      }, 800);
    } else {
      setIsBetButtonPressed(true);
      handleBetButtonClick();
      standartSpinManager.startSpin();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [autoPlayCount, autoPlayStarted, isSpinning, popupName]);

  const handlePress = () => {
    // a press that starts or stops autoplay must not start hold spins
    if (!autoPlayStarted && !autoPlayCount) startHold();
    handleBet();
  };

  const canHoldSpin =
    isHolding &&
    gameStatus === GAME_STATUSES.START &&
    !autoPlayCount &&
    !popupOrRulesOpen &&
    balance >= bet;

  // holding turns turbo on, releasing brings back the player's own speed
  useEffect(() => {
    if (!isHolding) return;

    const playerSpeed = selectReelsMovmentSpeed();
    setReelsMovementSpeed(reelmovmentSpeed.FAST);
    SharedDataService.set('isHoldSpin', true);
    return () => {
      setReelsMovementSpeed(playerSpeed);
      SharedDataService.set('isHoldSpin', false);
    };
  }, [isHolding]);

  // while the button is held, every finished spin starts the next one
  useEffect(() => {
    if (!canHoldSpin) return;

    let holdTimeout = null;
    const spin = () => {
      setIsBetButtonPressed(true);
      handleBetButtonClick();
      standartSpinManager.startSpin();
    };
    // after a fast stop the status changes while the reels still move
    const waitForReels = () => {
      holdTimeout = StandardSpinManager.areReelsStopped()
        ? setTimeout(spin, HOLD_SPIN_PAUSE)
        : setTimeout(waitForReels, 30);
    };
    waitForReels();

    return () => clearTimeout(holdTimeout);
  }, [canHoldSpin]);

  const showStop = isSpinning || autoPlayStarted;
  const showHoldHint =
    gameStatus === GAME_STATUSES.START && !autoPlayCount && !isHolding;
  const count = !!autoPlayCount && autoPlayStarted && (
    <Text text={autoPlayCount} anchor={0.5} style={countTextStyle} />
  );

  return (
    <Container name="bet-button" x={layout.spin.x} y={layout.spin.y}>
      <RoundButton
        x={0}
        y={0}
        size={layout.spin.size}
        kind="spin"
        icon={showStop ? 'stop' : 'spin'}
        alpha={isStopped ? 0.5 : 1}
        disabled={isStopped}
        onPress={handlePress}
      >
        {count}
        {showHoldHint && <HoldHint />}
      </RoundButton>
    </Container>
  );
};

export default BetButton;
