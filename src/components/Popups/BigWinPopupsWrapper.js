import { Container } from '@pixi/react';
import { useSelector } from 'react-redux';
import { useEffect, useRef } from 'react';
import { BitmapText, Ticker } from 'pixi.js';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import { closePopup, setWinOdd } from '../../controllers';
import { Spine } from '../../services/elementTypes/spine';
import SharedDataService from '../../services/sharedDataService';
import { sound as PixiSound } from '@pixi/sound';

const DURATION = 1800;

const getStep = winAmount => {
  if (winAmount < 1) return 0.01;
  if (winAmount < 5) return 0.05;
  if (winAmount < 50) return 0.53;
  return 2.33;
};

const formatValue = value => value.toFixed(2);

const BigWinPopupsWrapper = () => {
  const { winOdd, winAmount } = useSelector(state => ({
    winOdd: state.winOdd,
    winAmount: Number(state.gameData?.totalWin || 0),
  }));

  const popupRef = useRef(null);
  PixiSound.play('bigWin');
  useEffect(() => {
    if (!popupRef.current || winOdd < 2 || winAmount <= 0) return;

    let cancelled = false;
    let ticker = null;

    let popupName = '';
    if (winOdd >= 75) popupName = 'fantasticWin';
    else if (winOdd >= 30) popupName = 'bigWin';
    else if (winOdd >= 15) popupName = 'niceWin';

    const spineData = getAssetsFromPixiCache(popupName);
    const spine = new Spine(spineData?.spineData);
    spine.scale.set(0.5);
    popupRef.current.addChild(spine);

    const amount = new BitmapText('0.00', {
      fontName: 'numbers',
      fontSize: 105,
      letterSpacing: -38,
    });

    amount.anchor = { x: 0.5, y: 0.5 };
    amount.scale.y = -1;
    amount.y = 110;

    spine.getSlot('number').addChild(amount);

    let elapsed = 0;
    let currentValue = 0;
    const step = getStep(winAmount);

    ticker = new Ticker();
    ticker.add(() => {
      if (cancelled) return;

      elapsed += ticker.deltaMS;
      const progress = Math.min(elapsed / DURATION, 1);

      let value = progress * winAmount;

      if (value < winAmount) {
        value = Math.floor(value / step) * step;
      }

      currentValue = Math.min(value, winAmount);
      amount.text = formatValue(currentValue);

      if (progress === 1) {
        setTimeout(() => {
          closePopup();
        }, 2500);
        amount.text = formatValue(winAmount);
        ticker.stop();
      }
    });

    ticker.start();

    spine.play('start', false, 1, 0);
    spine.play('idle', true, 1, 1);
    spine.addListener('complete', () => {
      const popupBg = SharedDataService.get('popupBg');
      popupBg.eventMode = 'static';
      popupBg.on('pointerdown', () => {
        ticker.stop();
        amount.text = formatValue(winAmount);
        setTimeout(() => {
          closePopup();
        }, 500);
      });
    });
    return () => {
      cancelled = true;
      if (ticker) {
        ticker.stop();
        ticker.destroy();
        PixiSound.stop('bigWin');
      }
      popupRef.current?.removeChildren();
      setWinOdd(null);
    };
  }, [winOdd, winAmount]);

  return (
    <Container
      ref={popupRef}
      name="bigWinPopup"
      x={sceneWidth / 2}
      y={sceneHeight / 2}
      scale={isMobileDevice ? 0.75 : 1}
    />
  );
};

export default BigWinPopupsWrapper;
