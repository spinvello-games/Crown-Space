import { useState } from 'react';
import { Container, Graphics } from '@pixi/react';
import { useSelector } from 'react-redux';
import { sound as PixiSound } from '@pixi/sound';
import {
  handleRedirectToExitPage,
  setRulesOpened,
  setSoundIsOn,
} from '../../controllers';
import RoundButton from '../BetBar/RoundButton';
import { colors, layout } from '../BetBar/theme';

const drawPanel = g => {
  g.clear();
  g.lineStyle(1.5, 0xffffff, 0.25);
  g.beginFill(colors.panelDark, 0.95);
  g.drawRoundedRect(-92, -34, 184, 68, 34);
  g.endFill();
};

// home, sound and rules live behind the menu button
const GameMenu = () => {
  const [open, setOpen] = useState(false);
  const rulesOpened = useSelector(state => state.rulesOpened);
  const soundIsOn = useSelector(state => state.soundIsOn);

  if (rulesOpened) {
    return (
      <RoundButton
        {...layout.close}
        icon="close"
        onPress={() => {
          PixiSound.play('buttonClick');
          setRulesOpened(false);
        }}
      />
    );
  }

  const item = (x, icon, onPress) => (
    <RoundButton x={x} y={0} size={46} icon={icon} onPress={onPress} />
  );

  return (
    <Container name="game-menu">
      {open && (
        <Container x={layout.menuPanel.x} y={layout.menuPanel.y}>
          <Graphics draw={drawPanel} eventMode="static" />
          {item(-56, soundIsOn ? 'soundOn' : 'soundOff', setSoundIsOn)}
          {item(0, 'info', () => {
            PixiSound.play('buttonClick');
            setOpen(false);
            setRulesOpened(true);
          })}
          {item(56, 'home', handleRedirectToExitPage)}
        </Container>
      )}
      <RoundButton
        {...layout.menu}
        icon={open ? 'close' : 'menu'}
        onPress={() => {
          PixiSound.play('buttonClick');
          setOpen(!open);
        }}
      />
    </Container>
  );
};

export default GameMenu;
