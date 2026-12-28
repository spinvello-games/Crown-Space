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

const countTextStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 30,
  fill: 'white',
  stroke: 'black',
  strokeThickness: 4,
});

const standartSpinManager = new StandardSpinManager();

const BetButton = () => {
  const timeoutRef = useRef(null);

  const {
    isSpinning,
    isStopped,
    autoPlayCount,
    gameStatus,
    autoPlayStarted,
    popupName,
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

  const showStop = isSpinning || autoPlayStarted;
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
        onPress={handleBet}
      >
        {count}
      </RoundButton>
    </Container>
  );
};

export default BetButton;
