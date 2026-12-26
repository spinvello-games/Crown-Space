import { Container, Graphics, Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { Rectangle, TextStyle } from 'pixi.js';
import { sound as PixiSound } from '@pixi/sound';
import { openPopup, setBet } from '../../../controllers';
import { isMobileDevice } from '../../../constants';
import RoundButton from '../../BetBar/RoundButton';
import { colors, layout } from '../../BetBar/theme';

const labelStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: isMobileDevice ? 11 : 13,
  fill: colors.muted,
  letterSpacing: 2,
});

const valueStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: isMobileDevice ? 22 : 30,
  fill: colors.accent,
});

const { bet: pill } = layout;
const pillHitArea = new Rectangle(
  -pill.width / 2,
  -pill.height / 2,
  pill.width,
  pill.height
);

const drawPill = g => {
  g.clear();
  g.beginFill(colors.panelDark, 0.7);
  g.drawRoundedRect(
    -pill.width / 2,
    -pill.height / 2,
    pill.width,
    pill.height,
    pill.height / 3
  );
  g.endFill();
};

// "- BET +" with the quick bet grid behind the value and the coins button
const BetStepper = () => {
  const { quickBets, bet, autoPlayStarted } = useSelector(
    state => ({
      quickBets: state.gameData?.quickBets || [],
      bet: state.bet,
      autoPlayStarted: state.autoPlay?.started,
    }),
    (a, b) =>
      a.quickBets === b.quickBets &&
      a.bet === b.bet &&
      a.autoPlayStarted === b.autoPlayStarted
  );

  const index = quickBets.indexOf(bet);

  const step = delta => {
    PixiSound.play('buttonClick');
    setBet(quickBets[index + delta]);
  };

  const openQuickBets = () => {
    PixiSound.play('buttonClick');
    openPopup({ name: 'WebBetPopup' });
  };

  const stepButton = (delta, icon, place) => (
    <RoundButton
      {...place}
      icon={icon}
      kind="ring"
      disabled={autoPlayStarted || quickBets[index + delta] === undefined}
      onPress={() => step(delta)}
    />
  );

  return (
    <Container name="bet-stepper">
      {stepButton(-1, 'minus', layout.minus)}
      <Container
        x={pill.x}
        y={pill.y}
        alpha={autoPlayStarted ? 0.5 : 1}
        eventMode={autoPlayStarted ? 'none' : 'static'}
        cursor="pointer"
        hitArea={pillHitArea}
        pointerdown={openQuickBets}
      >
        <Graphics draw={drawPill} />
        <Text
          text="BET"
          anchor={0.5}
          y={-pill.height * 0.22}
          style={labelStyle}
          resolution={2}
        />
        <Text
          text={String(bet ?? '')}
          anchor={0.5}
          y={pill.height * 0.15}
          style={valueStyle}
          resolution={2}
        />
      </Container>
      {stepButton(1, 'plus', layout.plus)}
      <RoundButton
        {...layout.quick}
        icon="coins"
        disabled={autoPlayStarted}
        onPress={openQuickBets}
      />
    </Container>
  );
};

export default BetStepper;
