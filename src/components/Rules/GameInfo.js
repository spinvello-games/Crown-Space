import { Container, Sprite, Text } from '@pixi/react';
import { TextStyle } from 'pixi.js';
import { sceneWidth } from '../../constants';
import { useEffect, useRef } from 'react';
import { manifest } from '../../resources';
import { useSelector } from 'react-redux';
import { getStr } from '../../helpers';
import { lang } from '../../App';

const titleStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fill: '#fff',
  fontSize: 18,
});

const descriptionStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fill: '#fff',
  fontSize: 14,
  wordWrap: true,
  wordWrapWidth: sceneWidth - 20,
});

const descriptionGameControlsStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fill: '#fff',
  fontSize: 14,
  wordWrap: true,
  wordWrapWidth: sceneWidth - 80,
});

const desc1 = `Royal Crown slot is a 5-reel, 10-line fixed game. The slot consists of 11 symbols - 1 of which is Expanding Wild and 2 are Scatters. All winning combinations are paid left to right, except for Scatters.`;
const desc2 = `All pays are for combinations of a kind. All pays are left to right on adjacent reels, on selected lines, beginning with the leftmost reel, except Scatters. Scatter wins are added to the payline wins. Highest payline and/or Scatter wins only paid. Line wins are multiplied by the bet value on the winning line. Scatter wins are multiplied by the total bet value. Malfunction voids all pays and plays. This game is random and the player's skill or dexterity does not affect its outcome.`;
const desc3 = `\t•\tA bet is made by pressing the “Start” button, or any of the Bet buttons.
\t•\tThrough the “Menu” button, the player accesses a screen where they can open the paytable and the help page.`;
const desc4 = `\t•\t“Balance" – this field displays the players balance;
\t•\t“Last Win” – this field displays the last total amount won from the lines in one rotation of the reels.
\t•\tWin Line field – this field is located below the reels. It shows the line number and the amount the player won from that combination.
\t•\tBet value - The amount displayed on each of the "bet value" buttons is the total amount for all paylines active at this moment. When activated, different values are displayed and the player can make their choice.`;

const desc5 = `\t•\tPayouts are displayed on the Paytable.
\t•\tScatter awards are independent from payline awards and are also added to the total amount paid.
\t•\tSimultaneous wins on different paylines are added.
\t•\tA malfunction voids all payments and playing.
\t•\tMin/Max Bet: %minBet% / %maxBet%`;

const desc6 = `\t•\tFull Game Recovery
In the event that the game is interrupted due to loss of connection, when the player accesses the game again, the unfinished game will be automatically resumed at the state it was in at the time immediately before the interruption.
*Cancellation
 In the event that the game is cancelled independently from the player, the moment the cancellation took place is considered to be the end of the game. Any funds accumulated will be automatically returned to the player.
`;

const desc7 = `\t•\tHow to use the autoplay feature
When the “Autoplay” button is pressed, the game goes into automatic mode with a limited range of number of spins. During Autoplay, there will be a countdown of the remaining number of spins inside the “Stop auto” button and when it reaches zero, the Autoplay feature will be automatically terminated. At any time, the player can disable the Autoplay feature by pressing the “Stop auto” button.`;

const desc8 = `The average return to Player of the game is 96%.`;

// Game Controls with Sprite
const betButtonDesc = `\t•\t Start - When activating the “Start” button, the reels start turning. If an amount had been won earlier, the “Start” button is replaced with the “stop” button.`;
const autoPlayDesc = `\t•\t Autoplay - When the “Autoplay” button is activated, the game goes into Autoplay mode.`;
const quickBetDesc = `\t•\t Bet options - When it opens, the player can choose from different bet options. The bet option currently selected is displayed there.`;
const menuIconDesc = `\t•\t Menu - Upon clicking on the "Menu" button, the player enters the "Settings" menu.`;
const exitIconDesc = `\t•\tExit - When activating this button, the player leaves the game. The button is inactive when the reels are rotating. If a sum is won during activation of the button, the amount won is added to the player's balance and the game is closed.`;
const soundIconDesc = `\t•\t Sound control - Upon activation of the button, the sound of the game is switched on/off, depending on its preceding condition.`;
const stopAutoPlay = `\t•\t Stop Autoplay - When the “Stop Auto” button is activated, the “Autoplay” game mode stops. This button is active only when the game is in Autoplay mode.`;
const fastPlayDesc = `\t•\t Fast Play - This button adjusts the stopping speed of the reels. The game supports 3 different stopping speed levels.`;
const closeIconDesc = `\t•\tClose - When activated, this button returns the player to the main screen.`;

const GameInfo = () => {
  const { quickBets, currencyCode } = useSelector(state => {
    return {
      quickBets: state.gameData?.quickBets,
      currencyCode: state.gameData?.currencyCode,
    };
  });

  const changedDescriptionByBets = desc5
    .replace('%minBet%', `${quickBets[0]} ${currencyCode}`)
    .replace('%maxBet%', `${quickBets[quickBets?.length - 1]} ${currencyCode}`);

  const blocks = {
    Introduction: { title: 'INTRODUCTION', description: desc1 },
    HowToBet: { title: 'How to Bet', description: desc3 },
    PaylinesAndRules: { title: 'PAYLINES AND RULES', description: desc2 },
    GameControls: {
      title: 'Game Controls',
      description: {
        betButtonDesc: betButtonDesc,
        autoPlayDesc: autoPlayDesc,
        quickBetDesc: quickBetDesc,
        menuIconDesc: menuIconDesc,
        exitIconDesc: exitIconDesc,
        soundIconDesc: soundIconDesc,
        fastPlayDesc: fastPlayDesc,
        closeIconDesc: closeIconDesc,
        stopAutoPlay: stopAutoPlay,
        default: desc4,
      },
    },
    Rules: { title: 'Rules', description: changedDescriptionByBets },
    GameInterruptions: { title: 'Game Interruptions', description: desc6 },
    ResponsibleGaming: { title: 'Responsible Gaming', description: desc7 },
    ReturnToPlayer: { title: 'Return to Player', description: desc8 },
  };

  const blockRefs = useRef([]);

  useEffect(() => {
    let currentY = 0;
    Object.keys(blockRefs.current).forEach(blockName => {
      const block = blockRefs.current[blockName];
      if (!block) return;
      block.y = currentY;
      currentY += block.height + 20;
    });
  }, []);

  return (
    <Container>
      <Container
        key={blocks.Introduction.title}
        ref={el => (blockRefs.current[blocks.Introduction.title] = el)}
      >
        <Text style={titleStyle} text={getStr('intro_title', lang)} />
        <Text
          style={descriptionStyle}
          text={getStr('intro_description', lang)}
          y={titleStyle.fontSize + 10}
        />
      </Container>
      <Container
        key={blocks.HowToBet.title}
        ref={el => (blockRefs.current[blocks.HowToBet.title] = el)}
      >
        <Text
          style={titleStyle}
          text={getStr('bet_instructions_title', lang)}
        />
        <Text
          style={descriptionStyle}
          text={getStr('bet_action', lang)}
          y={titleStyle.fontSize + 10}
        />
      </Container>
      <Container
        key={blocks.PaylinesAndRules.title}
        ref={el => (blockRefs.current[blocks.PaylinesAndRules.title] = el)}
      >
        <Container y={40}>
          <Sprite
            x={20}
            image={manifest.assets.Rules_1}
            name={'Rules_1'}
            scale={0.25}
          />
          <Sprite
            x={80}
            image={manifest.assets.Rules_2}
            name={'Rules_1'}
            scale={0.25}
          />
          <Sprite
            x={140}
            image={manifest.assets.Rules_3}
            name={'Rules_1'}
            scale={0.25}
          />
          <Sprite
            x={200}
            image={manifest.assets.Rules_4}
            name={'Rules_1'}
            scale={0.25}
          />
          <Sprite
            x={260}
            image={manifest.assets.Rules_5}
            name={'Rules_1'}
            scale={0.25}
          />
        </Container>
        <Text style={titleStyle} text={getStr('paylines_rules_title', lang)} />
        <Text
          style={descriptionStyle}
          text={getStr('general_rules', lang)}
          y={titleStyle.fontSize + 60}
        />
      </Container>
      <Container
        key={blocks.GameControls.title}
        ref={el => (blockRefs.current[blocks.GameControls.title] = el)}
      >
        <Text style={titleStyle} text={getStr('controls_title', lang)} />
        <Container y={titleStyle.fontSize + 30}>
          <Container x={20}>
            <Sprite
              anchor={0.5}
              image={manifest.assets.betButtonBg}
              scale={0.3}
            />
            <Sprite
              y={-3}
              anchor={0.5}
              image={manifest.assets.spinIcon}
              scale={0.3}
            />
          </Container>
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('start_button', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 90}>
          <Container x={20}>
            <Sprite
              anchor={0.5}
              image={manifest.assets.betButtonBg}
              scale={0.3}
            />
            <Sprite
              y={-3}
              anchor={0.5}
              image={manifest.assets.autoBetIcon}
              scale={0.5}
            />
          </Container>
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('autoplay_button', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 150}>
          <Container x={20}>
            <Sprite
              anchor={0.5}
              image={manifest.assets.betButtonBg}
              scale={0.3}
            />
            <Sprite
              y={-3}
              anchor={0.5}
              image={manifest.assets.betSelectIconV2}
              scale={0.5}
            />
          </Container>
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('bet_options', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 210}>
          <Sprite
            x={20}
            anchor={0.5}
            image={manifest.assets.burgerIcon}
            scale={0.7}
          />
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('menu_button', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 270}>
          <Sprite
            x={20}
            anchor={0.5}
            image={manifest.assets.homeIcon}
            scale={0.7}
          />
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('exit_button', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 330}>
          <Sprite
            x={20}
            anchor={0.5}
            image={manifest.assets.soundOnIcon}
            scale={0.7}
          />
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('sound_control', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 390}>
          <Sprite
            x={20}
            anchor={0.5}
            image={manifest.assets.rulesSpeedImg}
            scale={0.3}
          />
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('fast_play', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 450}>
          <Sprite
            x={20}
            anchor={0.5}
            image={manifest.assets.xIcon}
            scale={0.7}
          />
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('close_button', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 510}>
          <Container x={20}>
            <Sprite
              anchor={0.5}
              image={manifest.assets.betButtonBg}
              scale={0.3}
            />
            <Sprite
              y={-3}
              anchor={0.5}
              image={manifest.assets.stopIcon}
              scale={0.3}
            />
          </Container>
          <Text
            anchor={{ y: 0.5, x: 0 }}
            x={40}
            style={descriptionGameControlsStyle}
            text={getStr('stop_autoplay', lang)}
          />
        </Container>
        <Container y={titleStyle.fontSize + 530}>
          <Text
            style={descriptionStyle}
            text={getStr('desc4', lang)}
            y={titleStyle.fontSize + 10}
          />
        </Container>
      </Container>

      <Container
        key={blocks.Rules.title}
        ref={el => (blockRefs.current[blocks.Rules.title] = el)}
      >
        <Text style={titleStyle} text={getStr('rules_list_title', lang)} />
        <Text
          style={descriptionStyle}
          text={getStr('desc8', lang)
            .replace('%minBet%', `${quickBets[0]} ${currencyCode}`)
            .replace(
              '%maxBet%',
              `${quickBets[quickBets?.length - 1]} ${currencyCode}`
            )}
          y={titleStyle.fontSize + 10}
        />
      </Container>
      <Container
        key={blocks.GameInterruptions.title}
        ref={el => (blockRefs.current[blocks.GameInterruptions.title] = el)}
      >
        <Text style={titleStyle} text={getStr('interruptions_title', lang)} />
        <Text
          style={descriptionStyle}
          text={getStr('desc5', lang)}
          y={titleStyle.fontSize + 10}
        />
      </Container>
      <Container
        key={blocks.ResponsibleGaming.title}
        ref={el => (blockRefs.current[blocks.ResponsibleGaming.title] = el)}
      >
        <Text
          style={titleStyle}
          text={getStr('responsible_gaming_title', lang)}
        />
        <Text
          style={descriptionStyle}
          text={getStr('desc7', lang)}
          y={titleStyle.fontSize + 10}
        />
      </Container>
      <Container
        key={blocks.ReturnToPlayer.title}
        ref={el => (blockRefs.current[blocks.ReturnToPlayer.title] = el)}
      >
        <Text style={titleStyle} text={getStr('rtp_title', lang)} />
        <Text
          style={descriptionStyle}
          text={getStr('rtp_description', lang)}
          y={titleStyle.fontSize + 10}
        />
      </Container>
    </Container>
  );
};

export default GameInfo;
