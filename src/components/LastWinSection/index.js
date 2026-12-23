import { Container, Text } from '@pixi/react';
import { isMobileDevice, sceneWidth } from '../../constants';
import { useEffect, useRef } from 'react';
import { Spine } from '../../services/elementTypes/spine';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import { TextStyle } from 'pixi.js';
import { useSelector } from 'react-redux';
import { getStr } from '../../helpers';
import { lang } from '../../App';

const placeYourBetStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fontSize: 16,
  fill: '#fff',
});

const textStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fontSize: 16,
  fill: '#fff',
});

const scaleSize = isMobileDevice ? 1 : 1.3;

const LastWinSection = () => {
  const { winLine, currency } = useSelector(state => {
    return {
      winLine: state.winLine,
      currency: state.gameData?.currencyCode,
    };
  });
  const iconsRef = useRef(null);

  useEffect(() => {
    if (winLine) {
      for (let i = 0; i < winLine.count; i++) {
        const icon = getAssetsFromPixiCache(String(winLine.symbol));
        const spine = new Spine(icon.spineData);
        spine.scale.set(0.2);
        spine.x = 25 * i;
        iconsRef.current.addChild(spine);
      }
    }

    return () => {
      iconsRef.current.children = [];
    };
  }, [winLine]);

  return (
    <Container
      scale={scaleSize}
      name="win-line"
      y={isMobileDevice ? 370 : 510}
      x={isMobileDevice ? sceneWidth / 2 : 665}
    >
      <Container>
        <Text
          anchor={0.5}
          name="line"
          text={winLine?.line ? `Line ${winLine?.line}` : ''}
          resolution={2}
          style={textStyle}
          x={-70}
        />
        <Container ref={iconsRef} x={-30} name="icons" />
        <Text
          anchor={0.5}
          name="win"
          text={`${currency} ${winLine?.lineWinAmount}`}
          resolution={2}
          style={textStyle}
          x={21 * winLine?.count}
        />
      </Container>
      {!winLine && (
        <Text
          name="board-bottom-text"
          text={getStr('place_bet', lang)}
          style={placeYourBetStyle}
          resolution={2}
          anchor={0.5}
        />
      )}
    </Container>
  );
};

export default LastWinSection;
