import { Container, Graphics } from '@pixi/react';
import { useSelector } from 'react-redux';
import BetButton from './BetButton';
import AutoBetButton from './AutoBetButton';
import BetStepper from './BetStepper';
import TurboButton from './TurboButton';
import { colors, layout } from '../BetBar/theme';

const drawPanel = g => {
  const { x, y, width, height, radius = height / 2 } = layout.panel;
  g.clear();
  g.lineStyle(1.5, 0xffffff, 0.22);
  g.beginFill(colors.panel, 0.88);
  g.drawRoundedRect(x, y, width, height, radius);
  g.endFill();
};

const BetPart = () => {
  const popupName = useSelector(state => state.popup.name);

  return (
    <Container name="betpart" interactive={!popupName}>
      <Graphics draw={drawPanel} />
      <BetStepper />
      <TurboButton />
      <AutoBetButton />
      <BetButton />
    </Container>
  );
};

export default BetPart;
