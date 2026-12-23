import { Container, Sprite, Text } from '@pixi/react';
import { TextStyle } from 'pixi.js';
import { sceneWidth } from '../../constants';
import { useEffect, useRef } from 'react';
import { manifest } from '../../resources';
import { useSelector } from 'react-redux';
import { formatNumber, getStr } from '../../helpers';
import { lang } from '../../App';

const titleStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fill: '#fff',
  fontSize: 18,
});

const descriptionStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fill: '#fff',
  fontSize: 14,
  wordWrap: true,
  wordWrapWidth: sceneWidth - 120,
});

const PayTable = () => {
  const { bet, currencyCode } = useSelector(state => ({
    bet: state.bet,
    currencyCode: state.gameData?.currencyCode || 'FUN',
  }));
  const { twoXBet, threeXBet, fourXBet, fiveXBet } = {
    twoXBet: `${formatNumber(bet * 2)} ${currencyCode}`,
    threeXBet: `${formatNumber(bet * 3)} ${currencyCode}`,
    fourXBet: `${formatNumber(bet * 4)} ${currencyCode}`,
    fiveXBet: `${formatNumber(bet * 5)} ${currencyCode}`,
  };

  const descCrown = getStr('crown_description', lang);
  const descStar = getStr(
    'scatter_description',
    lang
  ); /* `Anywhere on 1st, 3rd and 5th reels: (3x ${threeXBet})` */
  const descSeven = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}\n2 x ${twoXBet}`;
  const descWaterLemon = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;
  const descBell = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;
  const descPlum = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;
  const descGrape = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;
  const descCherry = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;
  const descDollar = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;
  const descOrange = `5 x ${fiveXBet}\n4 x ${fourXBet}\n3 x ${threeXBet}`;

  const blocks = [
    { icon: 'crown', title: 'Crown', description: descCrown },
    {
      icon: 'star',
      title: 'Scatter',
      description: descStar.replace('&', `${threeXBet}`),
    },
    { icon: 'dollar', title: 'Scatter', description: descDollar },
    { icon: 'seven', title: 'Seven', description: descSeven },
    { icon: 'waterlemon', title: 'Waterlemon', description: descWaterLemon },
    { icon: 'bell', title: 'Bell', description: descBell },
    { icon: 'plum', title: 'Plum', description: descPlum },
    { icon: 'grape', title: 'Grape', description: descGrape },
    { icon: 'cherry', title: 'Cherry', description: descCherry },
    { icon: 'orange', title: 'Orange', description: descOrange },
    { icon: 'lemon', title: 'Lemona', description: descOrange },
  ];

  const blockRefs = useRef([]);

  useEffect(() => {
    let currentY = 0;
    blockRefs.current.forEach(block => {
      if (!block) return;
      block.y = currentY;
      currentY += block.height + 20;
    });
  }, []);

  return (
    <Container>
      {blocks.map((block, i) => {
        return (
          <Container key={i} ref={el => (blockRefs.current[i] = el)}>
            <Sprite
              image={manifest.assets.rulesIcons[block.icon]}
              width={56}
              height={56}
            />
            <Container x={80}>
              <Text style={titleStyle} text={block.title} />
              <Text style={descriptionStyle} text={block.description} y={20} />
            </Container>
          </Container>
        );
      })}
    </Container>
  );
};

export default PayTable;
