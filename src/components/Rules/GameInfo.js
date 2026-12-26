import { Container, Graphics, Sprite, Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { isMobileDevice } from '../../constants';
import { getStr } from '../../helpers';
import { lang } from '../../App';
import { manifest } from '../../resources';
import { discTexture, iconTexture } from '../BetBar/textures';
import { colors } from '../BetBar/theme';
import {
  bodyStyle,
  contentWidth,
  drawCard,
  gap,
  nameStyle,
  pad,
  textHeight,
  titleStyle,
} from './theme';

const innerWidth = contentWidth - pad * 2;
const body = bodyStyle(innerWidth);
const titleHeight = isMobileDevice ? 34 : 42;

// the translations carry tab-indented bullets meant for plain HTML
const clean = value =>
  value
    .replace(/\t•\t\s*/g, '•  ')
    .replace(/^ +/gm, '')
    .trim();

// the same round buttons the player sees on the bet panel
const controls = [
  { key: 'start_button', icon: 'spin', kind: 'spin' },
  { key: 'stop_autoplay', icon: 'stop', kind: 'spin' },
  { key: 'autoplay_button', icon: 'auto' },
  { key: 'bet_options', icon: 'coins' },
  { key: 'fast_play', icon: 'turbo' },
  { key: 'sound_control', icon: 'soundOn' },
  { key: 'menu_button', icon: 'menu' },
  { key: 'close_button', icon: 'close' },
  { key: 'exit_button', icon: 'home' },
];

const columns = isMobileDevice ? 1 : 2;
const cellWidth = (innerWidth - gap * (columns - 1)) / columns;
const discSize = isMobileDevice ? 38 : 48;
const cellText = bodyStyle(cellWidth - discSize - 14);

const layoutControls = () => {
  const cells = controls.map(control => {
    // every string reads "Name - description"
    const [name, ...rest] = clean(getStr(control.key, lang)).split(/\s[-—]\s/);
    const description = rest.join(' - ');
    const height = Math.max(discSize, 24 + textHeight(description, cellText));
    return { ...control, name, description, height };
  });

  let y = 0;
  for (let i = 0; i < cells.length; i += columns) {
    const row = cells.slice(i, i + columns);
    row.forEach((cell, column) => {
      cell.x = column * (cellWidth + gap);
      cell.y = y;
    });
    y += Math.max(...row.map(cell => cell.height)) + gap;
  }

  return { cells, height: y };
};

const Control = ({ x, y, icon, kind = 'ghost', name, description }) => {
  const c = discSize / 2;
  const iconColor = kind === 'spin' ? colors.onAccent : colors.text;

  return (
    <Container x={x} y={y}>
      <Sprite
        texture={discTexture(kind, discSize)}
        anchor={0.5}
        scale={0.5}
        x={c}
        y={c}
      />
      <Sprite
        texture={iconTexture(icon, Math.round(discSize * 0.48), iconColor)}
        anchor={0.5}
        scale={0.5}
        x={c}
        y={c}
      />
      <Container x={discSize + 14}>
        <Text text={name} style={nameStyle} resolution={2} />
        <Text y={24} text={description} style={cellText} resolution={2} />
      </Container>
    </Container>
  );
};

const paylineImages = [1, 2, 3, 4, 5];
const paylineScale = isMobileDevice ? 0.3 : 0.45;
const paylineStep = isMobileDevice ? innerWidth / 5 : 110;
const paylinesHeight = isMobileDevice ? 46 : 70;

const Paylines = () => (
  <Container
    x={(innerWidth - paylineStep * paylineImages.length) / 2 + paylineStep / 2}
  >
    {paylineImages.map((n, i) => (
      <Sprite
        key={n}
        image={manifest.assets[`Rules_${n}`]}
        anchor={{ x: 0.5, y: 0 }}
        scale={paylineScale}
        x={i * paylineStep}
      />
    ))}
  </Container>
);

const GameInfo = () => {
  const { quickBets, currencyCode } = useSelector(state => ({
    quickBets: state.gameData?.quickBets,
    currencyCode: state.gameData?.currencyCode,
  }));

  const rules = getStr('desc8', lang)
    .replace('%minBet%', `${quickBets?.[0]} ${currencyCode}`)
    .replace('%maxBet%', `${quickBets?.[quickBets.length - 1]} ${currencyCode}`);

  const { cells, height: controlsHeight } = layoutControls();

  const sections = [
    { title: 'intro_title', text: getStr('intro_description', lang) },
    { title: 'bet_instructions_title', text: getStr('bet_action', lang) },
    {
      title: 'paylines_rules_title',
      text: getStr('general_rules', lang),
      extra: <Paylines />,
      extraHeight: paylinesHeight,
    },
    {
      title: 'controls_title',
      extra: (
        <Container>
          {cells.map(({ key, ...cell }) => (
            <Control key={key} {...cell} />
          ))}
        </Container>
      ),
      extraHeight: controlsHeight,
      text: getStr('desc4', lang),
    },
    { title: 'rules_list_title', text: rules },
    { title: 'interruptions_title', text: getStr('desc5', lang) },
    { title: 'responsible_gaming_title', text: getStr('desc7', lang) },
    { title: 'rtp_title', text: getStr('rtp_description', lang), highlight: true },
  ];

  let y = 0;

  return (
    <Container>
      {sections.map(section => {
        const value = clean(section.text);
        const extraHeight = section.extraHeight || 0;
        const height =
          pad * 2 + titleHeight + extraHeight + textHeight(value, body);
        const top = y;
        y += height + gap;

        return (
          <Container key={section.title} y={top}>
            <Graphics
              draw={drawCard(contentWidth, height, section.highlight)}
            />
            <Container x={pad} y={pad}>
              <Text
                text={getStr(section.title, lang).toUpperCase()}
                style={titleStyle}
                resolution={2}
              />
              <Container y={titleHeight}>{section.extra}</Container>
              <Text
                y={titleHeight + extraHeight}
                text={value}
                style={body}
                resolution={2}
              />
            </Container>
          </Container>
        );
      })}
    </Container>
  );
};

export default GameInfo;
