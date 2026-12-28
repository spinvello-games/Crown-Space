import { useState } from 'react';
import { Container, Graphics, Sprite, Text } from '@pixi/react';
import { TextStyle } from 'pixi.js';
import { useSelector } from 'react-redux';
import { manifest } from '../resources';
import ScrollContainer from '../components/ScroolContainer';
import { isMobileDevice, sceneHeight, sceneWidth } from '../constants';
import GameInfo from '../components/Rules/GameInfo';
import PayTable from '../components/Rules/PayTable';
import { colors } from '../components/BetBar/theme';
import { contentX } from '../components/Rules/theme';
import { useView } from '../services/viewport';

const tabWidth = isMobileDevice ? 150 : 200;
const tabHeight = isMobileDevice ? 38 : 46;
const tabsTop = isMobileDevice ? 18 : 22;
const listTop = tabsTop + tabHeight + 18;
// stops above the close button
const listHeight = sceneHeight - listTop - (isMobileDevice ? 66 : 80);

const tabStyle = fill =>
  new TextStyle({
    fontFamily: 'BarlowCondensedMedium',
    fontSize: isMobileDevice ? 16 : 20,
    letterSpacing: 2,
    fill,
  });
const idleStyle = tabStyle(colors.muted);
const activeStyle = tabStyle(colors.onAccent);

const tabs = ['GAME INFO', 'PAYTABLE'];

const drawBackdrop = view => g => {
  g.clear();
  g.beginFill(colors.panelDark, 0.6);
  g.drawRect(view.x, view.y, view.width, view.height);
  g.endFill();
};

const drawTabs = active => g => {
  g.clear();
  g.lineStyle(1.5, 0xffffff, 0.18);
  g.beginFill(colors.panelDark, 0.9);
  g.drawRoundedRect(-4, -4, tabWidth * 2 + 8, tabHeight + 8, tabHeight);
  g.endFill();
  g.lineStyle(0);
  g.beginFill(colors.accent);
  g.drawRoundedRect(active * tabWidth, 0, tabWidth, tabHeight, tabHeight / 2);
  g.endFill();
};

const RuleWrapper = () => {
  const [active, setActive] = useState(0);
  const view = useView();
  const ruleOpened = useSelector(state => state?.rulesOpened);

  return ruleOpened ? (
    <Container name="rules">
      <Sprite
        image={manifest.assets.mainBg}
        x={view.x}
        y={view.y}
        width={view.width}
        height={view.height}
      />
      {/* static, so presses don't reach the game underneath */}
      <Graphics draw={drawBackdrop(view)} eventMode="static" />
      <Container name="tabs" x={sceneWidth / 2 - tabWidth} y={tabsTop}>
        <Graphics draw={drawTabs(active)} />
        {tabs.map((title, i) => (
          <Container key={title} x={i * tabWidth}>
            <Text
              anchor={0.5}
              x={tabWidth / 2}
              y={tabHeight / 2}
              text={title}
              style={active === i ? activeStyle : idleStyle}
              resolution={2}
              eventMode="static"
              cursor="pointer"
              pointerdown={() => setActive(i)}
            />
          </Container>
        ))}
      </Container>
      <Container name="content" y={listTop}>
        <ScrollContainer
          height={listHeight}
          width={sceneWidth}
          contentX={contentX}
        >
          {active === 0 ? <GameInfo /> : <PayTable />}
        </ScrollContainer>
      </Container>
    </Container>
  ) : null;
};

export default RuleWrapper;
