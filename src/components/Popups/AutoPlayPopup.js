import { Container, Sprite, Text } from '@pixi/react';
import { closePopup, setAutoPlayCount, setBet } from '../../controllers';
import { manifest } from '../../resources';
import { TextStyle } from 'pixi.js';
import { isMobileDevice, sceneWidth } from '../../constants';
import { useSelector } from 'react-redux';
import { sound as PixiSound } from '@pixi/sound';
import { useView } from '../../services/viewport';

const autoPlayCounts = [10, 25, 50, 100, 250];
const spriteWidth = 63;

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

const titleStyle = new TextStyle({
  fill: '#fff',
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 16,
  letterSpacing: 1,
});
const scaleSize = isMobileDevice ? 1 : 1.5;
const AutoPlayPopup = () => {
  const selectedCount = useSelector(state => state?.autoPlay?.count);
  const view = useView();
  return (
    <Container scale={scaleSize} y={view.y + view.height} x={sceneWidth / 2}>
      <Sprite
        image={manifest.assets.popupBgBottom}
        anchor={{ y: 1, x: 0.5 }}
        width={isMobileDevice ? view.width : 375}
      />
      <Text
        text="AUTOPLAY ROUNDS"
        y={-110}
        style={titleStyle}
        anchor={0.5}
        resolution={2}
      />
      <Container y={-85} x={-(spriteWidth * 2.5 + 30)}>
        {autoPlayCounts.map((count, index) => {
          const isSelected = count === selectedCount;
          return (
            <Container
              x={16 + index * 70.2}
              interactive
              pointerdown={e => {
                PixiSound.play('buttonClick');
                setAutoPlayCount(count);
                setTimeout(() => {
                  closePopup();
                }, 1000);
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
                text={count}
                style={isSelected ? selectedAmountStyle : amountStyle}
                anchor={0.5}
                x={spriteWidth / 2}
                y={24}
                resolution={2}
              />
            </Container>
          );
        })}
      </Container>
    </Container>
  );
};

export default AutoPlayPopup;
