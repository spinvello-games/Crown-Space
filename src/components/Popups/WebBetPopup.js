import { Container, Graphics, Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { Rectangle, TextStyle } from 'pixi.js';
import { sound as PixiSound } from '@pixi/sound';
import { closePopup, setBet } from '../../controllers';
import { colors, layout } from '../BetBar/theme';

const columns = 4;
const gap = 10;
const padding = 16;
const header = 40;
const cellHeight = 54;
const { x, bottom, width } = layout.quickPopup;
const cellWidth = (width - padding * 2 - gap * (columns - 1)) / columns;

const titleStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 16,
  fill: colors.muted,
  letterSpacing: 3,
});
const amountStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 24,
  fill: colors.text,
});
const selectedStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 24,
  fill: colors.onAccent,
});

const cellHitArea = new Rectangle(0, 0, cellWidth, cellHeight);

// quick bet grid above the BET control, one tap sets the bet
const WebBetPopup = () => {
  const quickBets = useSelector(state => state.gameData?.quickBets);
  const bet = useSelector(state => state.bet);
  const values = quickBets || [];
  const rows = Math.ceil(values.length / columns);
  const height = header + rows * (cellHeight + gap) - gap + padding;

  return (
    <Container name="quick-bet-popup" x={x - width / 2} y={bottom - height}>
      <Graphics
        // keeps clicks between the cells from closing the popup
        eventMode="static"
        draw={g => {
          g.clear();
          g.lineStyle(1.5, 0xffffff, 0.25);
          g.beginFill(colors.panelDark, 0.95);
          g.drawRoundedRect(0, 0, width, height, 22);
          g.endFill();
        }}
      />
      <Text
        text="QUICK BET"
        anchor={0.5}
        x={width / 2}
        y={header / 2 + 2}
        style={titleStyle}
        resolution={2}
      />
      {values.map((value, index) => (
        <Container
          key={value}
          x={padding + (index % columns) * (cellWidth + gap)}
          y={header + Math.floor(index / columns) * (cellHeight + gap)}
          eventMode="static"
          cursor="pointer"
          hitArea={cellHitArea}
          pointerdown={() => {
            PixiSound.play('buttonClick');
            setBet(value);
            closePopup();
          }}
        >
          <Graphics
            draw={g => {
              g.clear();
              g.lineStyle(1.5, value === bet ? 0xffffff : 0x6a63a0);
              g.beginFill(value === bet ? colors.accent : colors.panel);
              g.drawRoundedRect(0, 0, cellWidth, cellHeight, 14);
              g.endFill();
            }}
          />
          <Text
            text={String(value)}
            anchor={0.5}
            x={cellWidth / 2}
            y={cellHeight / 2}
            style={value === bet ? selectedStyle : amountStyle}
            resolution={2}
          />
        </Container>
      ))}
    </Container>
  );
};

export default WebBetPopup;
