import { TextStyle } from 'pixi.js';
import { Container, Sprite, Text } from '@pixi/react';
import { useSelector } from 'react-redux';
import { closePopup, setBet } from '../../controllers';
import { manifest } from '../../resources';
import { isMobileDevice, sceneHeight, sceneWidth } from '../../constants';
import DataService from '../../services/DataService';
import { sound as PixiSound } from '@pixi/sound';

const spriteWidth = 63;
const itemsPerRow = 5;
const cellWidth = 70.2;
const cellHeight = 60;

// Styles...
const amountStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 22,
  fill: 'white',
});
const selectedAmountStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 22,
  fill: '#FFA800',
});
const currencyStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fontSize: 11,
  fill: 'white',
});
const selectedCurrencyStyle = new TextStyle({
  fontFamily: 'BarlowCondensedRegular',
  fontSize: 11,
  fill: '#FFA800',
});

const QuickBetsPopup = () => {
  const { quickBets, bet, currencyCode } = useSelector(state => ({
    quickBets: state.gameData?.quickBets || [],
    bet: state.bet,
    currencyCode: state.gameData?.currencyCode,
  }));

  return (
    <Container>
      <Sprite
        image={manifest.assets.blurv2}
        width={sceneWidth}
        height={sceneHeight}
        interactive={true}
        eventMode="static"
        pointerdown={closePopup}
      />
      <Container
        name="quickBetsPopup"
        y={100}
        x={isMobileDevice ? 0 : 390}
        scale={isMobileDevice ? 1 : 1.5}
      >
        {quickBets.map((value, index) => {
          const isSelected = bet === value;

          const row = Math.floor(index / itemsPerRow);
          const col = index % itemsPerRow;

          return (
            <Container
              x={16 + col * cellWidth}
              y={row * cellHeight}
              interactive
              pointerdown={e => {
                const scrollToBet = DataService.get('scrollToBet');
                setTimeout(() => {
                  closePopup();
                }, 1000);
                PixiSound.play('buttonClick');
                setBet(value);
                scrollToBet(value);
              }}
              key={index}
            >
              <Sprite
                image={
                  isSelected
                    ? manifest.assets.quickBetBtnSelectedBg
                    : manifest.assets.quickBetButtonBg
                }
              />

              <Text
                text={value}
                style={isSelected ? selectedAmountStyle : amountStyle}
                anchor={0.5}
                x={spriteWidth / 2}
                y={20}
              />

              <Text
                text={currencyCode}
                style={isSelected ? selectedCurrencyStyle : currencyStyle}
                anchor={0.5}
                x={spriteWidth / 2}
                y={35}
                alpha={isSelected ? 0.8 : 0.3}
              />
            </Container>
          );
        })}
      </Container>
    </Container>
  );
};

export default QuickBetsPopup;
