import { useState } from 'react';
import { Container, Sprite, Text } from '@pixi/react';
import { manifest } from '../resources';
import { TextStyle } from 'pixi.js';
import { useSelector } from 'react-redux';
import ScrollContainer from '../components/ScroolContainer';
import { sceneHeight, sceneWidth } from '../constants';
import GameInfo from '../components/Rules/GameInfo';
import PayTable from '../components/Rules/PayTable';
import { closePopup } from '../controllers';

const defaultTextStyle = new TextStyle({
  fill: '#fff',
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 18,
});
const activeTextStyle = new TextStyle({
  fill: '#FFA800',
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 18,
});

const RuleWrapper = () => {
  const [active, setActive] = useState(1);
  const ruleOpened = useSelector(state => state?.rulesOpened);
  return ruleOpened ? (
    <Container>
      <Sprite
        image={manifest.assets.mainBg}
        width={sceneWidth}
        height={sceneHeight}
      />
      <Sprite
        image={manifest.assets.blur}
        width={sceneWidth}
        height={sceneHeight}
      />
      <Container name="tabs" y={40}>
        <Container
          name="game-rule"
          interactive
          pointerdown={() => setActive(1)}
          x={100}
        >
          <Sprite
            image={
              active === 1
                ? manifest.assets.rulesActiveTab
                : manifest.assets.rulesTab
            }
            anchor={0.5}
          />
          <Text
            text="GAME INFO"
            anchor={0.5}
            style={active === 1 ? activeTextStyle : defaultTextStyle}
          />
        </Container>
        <Container
          name="paytable"
          x={270}
          interactive
          pointerdown={() => setActive(2)}
        >
          <Sprite
            image={
              active === 2
                ? manifest.assets.rulesActiveTab
                : manifest.assets.rulesTab
            }
            anchor={0.5}
          />
          <Text
            text="PAYTABLE"
            anchor={0.5}
            style={active === 2 ? activeTextStyle : defaultTextStyle}
          />
        </Container>
      </Container>
      <Container nam="content" x={20} y={100}>
        <ScrollContainer height={sceneHeight - 160} width={sceneWidth}>
          {active === 1 ? <GameInfo /> : <PayTable />}
        </ScrollContainer>
      </Container>
    </Container>
  ) : null;
};

export default RuleWrapper;
