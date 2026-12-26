import { Container, Graphics, Text } from '@pixi/react';
import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { isMobileDevice } from '../../constants';
import { formatNumber, getStr } from '../../helpers';
import { lang } from '../../App';
import { Spine } from '../../services/elementTypes/spine';
import { getAssetsFromPixiCache } from '../../services/loadAssets';
import {
  bodyStyle,
  contentWidth,
  drawCard,
  gap,
  mutedStyle,
  nameStyle,
  pad,
  textHeight,
  valueStyle,
} from './theme';

// a still picture of a reel symbol, fitted into a square of `size`
const ReelSymbol = ({ id, size, x, y }) => {
  const ref = useRef(null);

  useEffect(() => {
    const spine = new Spine(getAssetsFromPixiCache(String(id)).spineData);
    spine.update(0);
    const bounds = spine.getLocalBounds();
    const scale = size / Math.max(bounds.width, bounds.height);
    spine.scale.set(scale);
    spine.position.set(
      -(bounds.x + bounds.width / 2) * scale,
      -(bounds.y + bounds.height / 2) * scale
    );
    ref.current.addChild(spine);

    // leaving the tab already destroys it along with its container
    return () => {
      if (!spine.destroyed) spine.destroy();
    };
  }, [id, size]);

  return <Container ref={ref} x={x} y={y} />;
};

// ids match the reel symbols listed in resources
const symbols = [
  { id: 1, name: 'Seven', counts: [5, 4, 3, 2] },
  { id: 3, name: 'Watermelon' },
  { id: 4, name: 'Strawberry' },
  { id: 5, name: 'Plum' },
  { id: 2, name: 'Grape' },
  { id: 8, name: 'Cherry' },
  { id: 6, name: 'Orange' },
  { id: 7, name: 'Lemon' },
];

const columns = isMobileDevice ? 2 : 4;
const cardWidth = (contentWidth - gap * (columns - 1)) / columns;
const iconSize = isMobileDevice ? 64 : 92;
const rowHeight = isMobileDevice ? 18 : 23;
const cardHeight = pad * 2 + iconSize + 36 + rowHeight * 4;

const SymbolCard = ({ symbol, x, y, payout }) => {
  const counts = symbol.counts || [5, 4, 3];
  const inset = isMobileDevice ? 26 : 44;
  const top = pad + iconSize + 36;

  return (
    <Container x={x} y={y}>
      <Graphics draw={drawCard(cardWidth, cardHeight)} />
      <ReelSymbol
        id={symbol.id}
        size={iconSize}
        x={cardWidth / 2}
        y={pad + iconSize / 2}
      />
      <Text
        anchor={{ x: 0.5, y: 0 }}
        x={cardWidth / 2}
        y={pad + iconSize + 6}
        text={symbol.name.toUpperCase()}
        style={nameStyle}
        resolution={2}
      />
      {counts.map((count, i) => (
        <Container key={count} y={top + i * rowHeight}>
          <Text
            x={inset}
            text={`x${count}`}
            style={mutedStyle}
            resolution={2}
          />
          <Text
            anchor={{ x: 1, y: 0 }}
            x={cardWidth - inset}
            text={payout(count)}
            style={valueStyle}
            resolution={2}
          />
        </Container>
      ))}
    </Container>
  );
};

// wild and scatters: stacked full width on mobile, side by side on web
const specialColumns = isMobileDevice ? 1 : 3;
const specialWidth =
  (contentWidth - gap * (specialColumns - 1)) / specialColumns;
const specialIcon = isMobileDevice ? 72 : 110;
const textWidth = isMobileDevice
  ? specialWidth - specialIcon - pad * 3
  : specialWidth - pad * 2;
const specialText = bodyStyle(textWidth, isMobileDevice ? 'left' : 'center');

const SpecialCard = ({ symbol, x, y, height }) => (
  <Container x={x} y={y}>
    <Graphics draw={drawCard(specialWidth, height, true)} />
    <ReelSymbol
      id={symbol.id}
      size={specialIcon}
      x={isMobileDevice ? pad + specialIcon / 2 : specialWidth / 2}
      y={isMobileDevice ? height / 2 : pad + specialIcon / 2}
    />
    <Container
      x={isMobileDevice ? pad * 2 + specialIcon : specialWidth / 2}
      y={isMobileDevice ? pad : pad + specialIcon + 10}
    >
      <Text
        anchor={{ x: isMobileDevice ? 0 : 0.5, y: 0 }}
        text={symbol.name.toUpperCase()}
        style={nameStyle}
        resolution={2}
      />
      <Text
        anchor={{ x: isMobileDevice ? 0 : 0.5, y: 0 }}
        y={30}
        text={symbol.description}
        style={specialText}
        resolution={2}
      />
    </Container>
  </Container>
);

const PayTable = () => {
  const { bet, currencyCode } = useSelector(state => ({
    bet: state.bet,
    currencyCode: state.gameData?.currencyCode || 'FUN',
  }));
  const payout = count => `${formatNumber(bet * count)} ${currencyCode}`;

  const specials = [
    { id: 9, name: 'Crown', description: getStr('crown_description', lang) },
    {
      id: 11,
      name: 'Scatter',
      description: getStr('scatter_description', lang).replace('&', payout(3)),
    },
    {
      id: 10,
      name: 'Scatter',
      description: [5, 4, 3].map(n => `x${n}   ${payout(n)}`).join('\n'),
    },
  ];

  const contentHeight = Math.max(
    ...specials.map(s => 30 + textHeight(s.description, specialText))
  );
  const specialHeight = isMobileDevice
    ? Math.max(specialIcon, contentHeight) + pad * 2
    : specialIcon + 10 + contentHeight + pad * 2;
  const specialRows = Math.ceil(specials.length / specialColumns);
  const gridTop = specialRows * (specialHeight + gap);

  return (
    <Container>
      {specials.map((symbol, i) => (
        <SpecialCard
          key={symbol.id}
          symbol={symbol}
          x={(i % specialColumns) * (specialWidth + gap)}
          y={Math.floor(i / specialColumns) * (specialHeight + gap)}
          height={specialHeight}
        />
      ))}
      {symbols.map((symbol, i) => (
        <SymbolCard
          key={symbol.id}
          symbol={symbol}
          payout={payout}
          x={(i % columns) * (cardWidth + gap)}
          y={gridTop + Math.floor(i / columns) * (cardHeight + gap)}
        />
      ))}
    </Container>
  );
};

export default PayTable;
