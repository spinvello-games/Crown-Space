import { Container, Text } from '@pixi/react';
import { TextStyle } from 'pixi.js';
import { useSelector } from 'react-redux';
import { formatNumber, getStr } from '../../helpers';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import { useEffect, useRef } from 'react';
import { Spine } from '../../services/elementTypes/spine';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import { lang } from '../../App';

const text1 = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: '11px',
  fill: 'white',
});
const text2 = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: '16px',
  fill: 'white',
});

const scaleSize = isMobileDevice ? 1 : 1.3;
const BalanceBox = () => {
  const winCoinsRef = useRef();
  const winSectionContRef = useRef();
  const { balance, currencyCode, precision, totalWin, lastWin } = useSelector(
    state => state.gameData || {}
  );
  useEffect(() => {
    const winCoinSpineData = getAssetsFromPixiCache('winCoins');
    winCoinsRef.current = new Spine(winCoinSpineData.spineData);
    winCoinsRef.current.x = -15;
    winCoinsRef.current.visible = false;
    winSectionContRef.current.addChild(winCoinsRef.current);
  }, []);
  useEffect(() => {
    if (totalWin) {
      winCoinsRef.current.visible = true;

      winCoinsRef.current.play('coinSplash', false);
    }
  }, [totalWin]);
  return (
    <Container name="balance-box" y={isMobileDevice ? 405 : sceneHeight - 80}>
      <Container scale={scaleSize} x={isMobileDevice ? 15 : 310} name="balance">
        <Text
          style={text1}
          text={getStr('balance', lang)}
          y={-12}
          alpha={0.7}
          resolution={2}
        />
        <Text
          style={text2}
          text={`${currencyCode} ${formatNumber(balance, precision)}`}
        />
      </Container>
      <Container
        ref={winSectionContRef}
        scale={scaleSize}
        x={sceneWidth - (isMobileDevice ? 15 : 270)}
        name="last-win"
      >
        <Text
          anchor={{ x: 1 }}
          style={text1}
          text={totalWin ? getStr('total_win', lang) : getStr('lastWin', lang)}
          y={-12}
          alpha={0.7}
          resolution={2}
        />
        <Text
          anchor={{ x: 1 }}
          style={text2}
          text={`${totalWin ? `${currencyCode} ${formatNumber(totalWin, precision)}` : lastWin ? `${currencyCode} ${formatNumber(lastWin, precision)}` : '-'}`}
          resolution={2}
        />
      </Container>
    </Container>
  );
};

export default BalanceBox;
