import { Container, Sprite, Text, Graphics } from '@pixi/react';
import { useEffect, useRef, useCallback } from 'react';
import { sound as PixiSound } from '@pixi/sound';
import { useSelector } from 'react-redux';
import { setBet } from '../../../controllers';
import { manifest } from '../../../resources';
import { TextStyle } from 'pixi.js';
import DataService from '../../../services/DataService';
import { isMobileDevice } from '../../../constants';

const spriteWidth = 63;
const scaleSize = isMobileDevice ? 1 : 1.2;

// Styles
const amountStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 22,
  fill: 'white',
});

const selectedAmountStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 22,
  fill: '#FFA800',
});

const currencyStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fontSize: 11,
  fill: 'white',
});

const selectedCurrencyStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fontSize: 11,
  fill: '#FFA800',
});

const QuickBets = () => {
  const { quickBets, bet, currencyCode, autoPlayStarted } = useSelector(
    state => ({
      quickBets: state?.gameData?.quickBets || [],
      bet: state.bet || 0,
      currencyCode: state?.gameData?.currencyCode,
      autoPlayStarted: state.autoPlay?.started,
    })
  );

  const scrollContainerRef = useRef(null);
  const maskRef = useRef(null);

  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);
  const currentXRef = useRef(0);

  const itemWidth = 70.2;
  const visibleItems = isMobileDevice ? 5 : 8;

  const maxScroll = 0;
  const minScroll = -((quickBets.length - visibleItems) * itemWidth);

  const scrollToBet = useCallback(
    value => {
      const index = quickBets.indexOf(value);
      if (index === -1) return;

      let targetX = -(index * itemWidth);

      if (targetX > maxScroll) targetX = maxScroll;
      if (targetX < minScroll) targetX = minScroll;

      currentXRef.current = targetX;

      if (scrollContainerRef.current) {
        scrollContainerRef.current.x = targetX;
      }
    },
    [quickBets]
  );

  useEffect(() => {
    DataService.add('scrollToBet', scrollToBet);
  }, [scrollToBet]);

  const onPointerDown = e => {
    draggingRef.current = true;
    movedRef.current = false;

    startXRef.current = e.data.global.x - currentXRef.current;
  };

  const onPointerMove = e => {
    if (!draggingRef.current) return;

    let newX = e.data.global.x - startXRef.current;

    if (Math.abs(newX - currentXRef.current) > 5) {
      movedRef.current = true;
    }

    if (newX > maxScroll) newX = maxScroll;
    if (newX < minScroll) newX = minScroll;

    currentXRef.current = newX;

    if (scrollContainerRef.current) {
      scrollContainerRef.current.x = newX;
    }
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  const draw = useCallback(g => {
    g.clear();
    g.beginFill(0xde3249);
    g.drawRect(0, 0, itemWidth * visibleItems + 30, 200);
    g.endFill();
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current && maskRef.current) {
      scrollContainerRef.current.mask = maskRef.current;
    }
  }, []);

  return (
    <Container
      scale={scaleSize}
      x={isMobileDevice ? 0 : 295}
      y={isMobileDevice ? -110 : -125}
      name="quick-bets"
    >
      <Graphics draw={draw} ref={maskRef} />

      <Container
        interactive
        cursor="pointer"
        ref={scrollContainerRef}
        pointerdown={onPointerDown}
        pointermove={onPointerMove}
        pointerup={onPointerUp}
        pointerupoutside={onPointerUp}
      >
        {quickBets.map((value, i) => {
          const isSelected = bet === value;

          return (
            <Container
              x={16 + i * itemWidth}
              key={i}
              interactive={!autoPlayStarted}
              scale={isMobileDevice ? 1.1 : 1}
              pointertap={() => {
                if (movedRef.current) return;

                PixiSound.play('buttonClick');
                setBet(value);
              }}
            >
              <Sprite
                alpha={autoPlayStarted ? 0.5 : 1}
                image={
                  isSelected
                    ? manifest.assets.quickBetBtnSelectedBg
                    : manifest.assets.quickBetButtonBg
                }
              />

              <Text
                text={value}
                style={isSelected ? selectedAmountStyle : amountStyle}
                anchor={0.5}
                x={spriteWidth / 2}
                y={20}
                alpha={autoPlayStarted ? 0.5 : 1}
              />

              <Text
                text={currencyCode}
                style={isSelected ? selectedCurrencyStyle : currencyStyle}
                anchor={0.5}
                x={spriteWidth / 2}
                y={35}
                alpha={autoPlayStarted ? 0.5 : isSelected ? 0.8 : 0.3}
              />
            </Container>
          );
        })}
      </Container>
    </Container>
  );
};

export default QuickBets;
