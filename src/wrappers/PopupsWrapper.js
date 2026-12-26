import { Container, Sprite } from '@pixi/react';
import { manifest } from '../resources';
import { sceneHeight, sceneWidth } from '../constants';
import QuickBetsPopup from '../components/Popups/QuickBetsPopup';
import { useSelector } from 'react-redux';
import { closePopup } from '../controllers';
import { Rectangle } from 'pixi.js';
import AutoPlayPopup from '../components/Popups/AutoPlayPopup';
import BigWinPopupsWrapper from '../components/Popups/BigWinPopupsWrapper';
import ErrorPopup from '../components/Popups/ErrorPopup';
import WebBetPopup from '../components/Popups/WebBetPopup';
import { useEffect, useRef } from 'react';
import SharedDataService from '../services/sharedDataService';

const PopupsWrapper = () => {
  const popupBgLayerRef = useRef();
  const popupName = useSelector(state => state.popup.name);
  useEffect(() => {
    SharedDataService.set('popupBg', popupBgLayerRef.current);
    if (popupName !== 'bigWin' && popupName) {
      popupBgLayerRef.current.eventMode = 'static';
      popupBgLayerRef.current.on('pointerdown', closePopup);
    }
  }, [popupName]);
  return (
    popupName && (
      <Container>
        <Container
          interactive={true}
          eventMode="static"
          pointerdown={e => {
            e.stopPropagation();
          }}
          hitArea={new Rectangle(0, 0, sceneWidth, sceneHeight)}
        />
        <Sprite
          ref={popupBgLayerRef}
          image={manifest.assets.blur}
          width={sceneWidth}
          height={sceneHeight}
          // the web bet grid closes on outside click without dimming the game
          alpha={popupName === 'WebBetPopup' ? 0 : 1}
        />
        {popupName === 'WebBetPopup' && <WebBetPopup />}
        {popupName === 'QuickBetsPopup' && <QuickBetsPopup />}
        {popupName === 'AutoPlayPopup' && <AutoPlayPopup />}
        {popupName === 'ErrorPopup' && <ErrorPopup />}
        {popupName === 'bigWin' && <BigWinPopupsWrapper />}
      </Container>
    )
  );
};

export default PopupsWrapper;
