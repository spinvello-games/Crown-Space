import { Container, Graphics, Text } from '@pixi/react';
import { TextStyle } from 'pixi.js';
import { useSelector } from 'react-redux';
import { formatNumber, getStr } from '../../helpers';
import { isMobileDevice } from '../../constants';
import { useEffect, useRef } from 'react';
import { Spine } from '../../services/elementTypes/spine';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import { lang } from '../../App';
import { colors, layout } from '../BetBar/theme';

const labelStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: isMobileDevice ? 10 : 13,
  fill: colors.muted,
  letterSpacing: 2,
});
const balanceStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: isMobileDevice ? 17 : 24,
  fill: colors.text,
});
const winStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 18,
  fill: colors.accent,
});

const drawWinBar = g => {
  const { x, y, width, height } = layout.win;
  g.clear();
  g.lineStyle(1.5, 0xffffff, 0.2);
  g.beginFill(colors.panelDark, 0.75);
  g.drawRoundedRect(x, y, width, height, height / 2);
  g.endFill();
};

// the win bar under the board and the balance of the bet panel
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
  const win = totalWin || lastWin;
  const { balance: place, win: bar, winText } = layout;

  return (
    <Container name="balance-box">
      <Graphics draw={drawWinBar} />
      <Container x={place.x} y={place.y} name="balance">
        <Text
          anchor={{ x: place.align, y: 0.5 }}
          y={isMobileDevice ? -10 : -13}
          style={labelStyle}
          text={getStr('balance', lang).toUpperCase()}
          resolution={2}
        />
        <Text
          anchor={{ x: place.align, y: 0.5 }}
          y={isMobileDevice ? 6 : 9}
          style={balanceStyle}
          text={`${currencyCode} ${formatNumber(balance, precision)}`}
          resolution={2}
        />
      </Container>
      <Container
        ref={winSectionContRef}
        scale={winText.scale}
        x={winText.x}
        y={bar.y + bar.height / 2}
        name="last-win"
      >
        <Text
          anchor={{ x: 1, y: 0.5 }}
          style={winStyle}
          text={`${getStr(totalWin ? 'total_win' : 'lastWin', lang)}: ${win ? `${currencyCode} ${formatNumber(win, precision)}` : '-'}`}
          resolution={2}
        />
      </Container>
    </Container>
  );
};

export default BalanceBox;
