import { Container, Sprite, Text } from '@pixi/react';
import { manifest } from '../../../resources';
import { useRef } from 'react';
import { TextStyle } from 'pixi.js';
import { isMobileDevice } from '../../../constants';

const reloadBtnStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 20,
  fill: 'white',
});
const textStyle = new TextStyle({
  fontFamily: 'BarlowCondensedMedium',
  fontSize: 20,
  fill: 'white',
  wordWrap: true,
  wordWrapWidth: 300,
  align: 'center',
});

const ErrorPopup = () => {
  const ref = useRef(null);
  return (
    <Container
      ref={ref}
      name="errorPopupContainer"
      x={isMobileDevice ? 187 : 720}
      y={isMobileDevice ? 295 : 405}
    >
      <Sprite
        anchor={0.5}
        image={manifest.assets.errorPopupBg}
        name="errorPopupBg"
      />
      <Text text="Connection lost." style={textStyle} anchor={0.5} y={-75} />
      <Text
        text="Your connection has been interrupted. Please reconnect.."
        style={textStyle}
        anchor={0.5}
        y={-20}
      />
      <Container name="errorBtnContainer" y={55}>
        <Sprite
          anchor={0.5}
          image={manifest.assets.errorPopupBtn}
          name="errorPopupBg"
          eventMode="static"
          cursor="pointer"
          pointerdown={() => {
            window.location.reload();
          }}
        />
        <Text text="RELOAD" style={reloadBtnStyle} anchor={0.5} y={-5} />
      </Container>
    </Container>
  );
};

export default ErrorPopup;
