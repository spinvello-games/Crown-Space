import { Container, Sprite, Text } from '@pixi/react';
import { manifest } from '../../resources';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import BetButton from './BetButton';
import AutoBetButton from './AutoBetButton';
import BetSelectButton from './BetSelectButton';
import QuickBets from './QuickBets';
import { useSelector } from 'react-redux';

const BetPart = () => {
  const popupName = useSelector(state => state.popup.name);
  return (
    <Container
      scale={1}
      name="betpart"
      y={isMobileDevice ? 545 : sceneHeight - 160}
      interactive={!popupName}
    >
      <QuickBets />
      <Container
        scale={isMobileDevice ? 1 : 1.2}
        name="bet-part"
        x={isMobileDevice ? sceneWidth / 2 : sceneWidth / 2 + 20}
      >
        <AutoBetButton />
        <BetButton />
        <BetSelectButton />
      </Container>
    </Container>
  );
};

export default BetPart;
