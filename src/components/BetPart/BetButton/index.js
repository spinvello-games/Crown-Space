import { useEffect, useRef } from 'react';
import { Container, Sprite, Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { TextStyle } from 'pixi.js';

import { manifest } from '../../../resources';
import { buttonClickScaleTween } from '../../../helpers';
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

const autoBetCountTextStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 16,
  fill: 'black',
});

const standartSpinManager = new StandardSpinManager();

const BetButton = () => {
  const ref = useRef();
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

      buttonClickScaleTween(ref.current);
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

  return (
    <Container
      name="bet-button"
      ref={ref}
      alpha={isStopped ? 0.5 : 1}
      interactive={!isStopped}
      pointerdown={isStopped ? null : handleBet}
    >
      <Sprite
        anchor={0.5}
        image={manifest.assets.betButtonBg}
        name={'betButtonBg'}
      />
      <Container name="betButtonIcon" y={-5}>
        {!isSpinning && !autoPlayStarted ? (
          <Sprite
            anchor={0.5}
            image={manifest.assets.spinIcon}
            name="spinIcon"
          />
        ) : (
          <Sprite
            anchor={0.5}
            image={manifest.assets.stopIcon}
            name="stopIcon"
          />
        )}
        {!!autoPlayCount && autoPlayStarted && (
          <Text
            text={autoPlayCount}
            anchor={0.5}
            style={autoBetCountTextStyle}
          />
        )}
      </Container>
    </Container>
  );
};

export default BetButton;
