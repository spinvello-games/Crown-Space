import React, { useEffect, useRef } from 'react';
import { Stage } from '@pixi/react';
import { ReactReduxContext } from 'react-redux';

import {
  getInitialState,
  getToken,
} from './services/connectionService/requests';
import { initConnection } from './services/connectionService';
import listeners from './services/connectionService/listeners';
import GameWrapper from './wrappers/GameWrapper';

import { initRendererService } from './services/renderer';
import { initGameLoopManager } from './services/gameUpdaterService';
import { initGameTimer } from './services/timer';
import { isMobileDevice } from './constants';
import { openPopup, refreshToken } from './controllers';
import OrientationChange from './components/OrientationChange';
import { getQueryParams } from './helpers';
import { setInitialState } from './controllers';
import { getMockInitialState } from './services/mockDataService';
import { initFrontendIntegration } from './services/frontendIntegrationService';

const { isDemo } = getQueryParams();
const params = new URLSearchParams(window.location.search);
const mockMode = params.get('Mode') !== 'real';

export const lang = params.get('Culture');
console.log(lang);

const options = {
  clearBeforeRender: false,
  antialias: true,
  autoScale: true,
  roundPixels: false,
  width: isMobileDevice ? 375 : 1280,
  height: isMobileDevice ? 667 : 720,
  backgroundColor: 0x00ff00,
};

const onMount = async app => {
  globalThis.__PIXI_APP__ = app;

  if (mockMode) {
    setInitialState(getMockInitialState());
    return;
  }

  if (isDemo) {
    await initConnection({
      url: `${process.env.REACT_APP_BACKEND_API_URL}?access_token=demo`,
      listeners,
      afterInitCallback: getInitialState,
    });
  } else {
    getToken().then(token => {
      if (token) {
        initConnection({
          url: `${process.env.REACT_APP_BACKEND_API_URL}?access_token=${token}`,
          listeners,
          afterInitCallback: getInitialState,
        });
      }

      setInterval(
        () => {
          refreshToken();
        },
        1000 * 60 * 5
      );
    });
  }
};

export default function App() {
  const ref = useRef();

  useEffect(() => {
    initFrontendIntegration()
  }, []);

  useEffect(() => {
    initRendererService(ref.current.app, options, ref.current.app.stage);
    initGameLoopManager(ref.current.app);
    initGameTimer(ref.current.app);

    ref.current.app.view.setAttribute('touch-action', 'none');
    ref.current.app.view.setAttribute('user-select', 'none');

    ref.current.app.view.addEventListener(
      'touchstart',
      e => {
        e.preventDefault();
        ref.current.app.view.addEventListener(
          'touchmove',
          e => e.preventDefault(),
          { passive: false }
        );
      },
      { passive: false }
    );
  }, []);

  window.addEventListener('offline', () => {
    console.log('connection lost');
    openPopup({ name: 'ErrorPopup' });
  });

  return (
    // fixed to the visible screen: 100vh is taller than that on iPhone
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <ReactReduxContext.Consumer>
        {value => (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              overflow: 'hidden',
            }}
          >
            <Stage
              ref={ref}
              width={options.width}
              height={options.height}
              onMount={onMount}
              // drawn at twice the stage size so it stays sharp on big and retina screens
              options={{ backgroundAlpha: 0, resolution: 2 }}
            >
              <ReactReduxContext.Provider value={value}>
                <GameWrapper />
              </ReactReduxContext.Provider>
            </Stage>
          </div>
        )}
      </ReactReduxContext.Consumer>
      <OrientationChange />
    </div>
  );
}
